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
      console.error('[sistemes] sys-applets-a.js necessita sys-applets.js carregat abans.');
    }
    return;
  }
  if (!S.parseSistema || !S.plano) {
    if (window.console && console.error) {
      console.error('[sistemes] sys-applets-a.js necessita la capa sys-applets-lin.js carregada abans.');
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
          return '<div class="mx-info">Ajusta les dades per a veure el desenvolupament.</div>';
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
      label: etiqueta || 'Escenaris',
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
    'Escriu cada equació amb un signe <code>=</code> i les incògnites <code>x</code> i <code>y</code>. ' +
    'Pots col·locar els termes en l\'ordre que vulguis i posar incògnites en els dos membres: ' +
    '<code>2x-3y=5</code>, <code>4y+2x=6</code>, <code>3x=2y-1</code>, <code>x=3</code>. ' +
    'S\'admeten parèntesis (<code>2(x-1)+y=4</code>), coeficients enters (<code>-2</code>), ' +
    'decimals amb coma (<code>0,5x+y=2</code>) i fraccions (<code>x/2+y/3=1</code>). ' +
    'No escriguis <code>x^2</code> ni <code>xy</code>: en un sistema lineal les incògnites van soles i de grau 1.';

  var COMO_NUM =
    'Els nombres s\'escriuen com a enter (<code>3</code>, <code>-2</code>), decimal amb coma ' +
    '(<code>0,5</code>) o fracció (<code>3/4</code>).';

  /* Lee dos ecuaciones y devuelve el sistema 2×2 con vars fijas x, y. */
  function sis2(t1, t2) {
    var a = String(t1 === undefined ? '' : t1).trim();
    var b = String(t2 === undefined ? '' : t2).trim();
    if (a === '' || b === '') {
      throw Error('Falten equacions. Aquest applet necessita DUES equacions, una a cada casella, ' +
        'per exemple 2x+3y=12 i x-y=1.');
    }
    var s = S.parseSistema(a + '\n' + b, ['x', 'y']);
    if (s.m !== 2) {
      throw Error('S\'han llegit ' + s.m + ' equacions i aquí en calen exactament 2. ' +
        'Escriu una sola equació a cada casella, per exemple 2x+3y=12 i x-y=1.');
    }
    var i;
    for (i = 0; i < 2; i++) {
      if (s.ecus[i].trivial) {
        throw Error('En l\'equació (' + (i + 1) + ') han desaparegut les dues incògnites: en passar-ho tot ' +
          'a un membre queda una cosa del tipus 0 = 5. Escriu una equació amb x o amb y, per exemple 2x+3y=12.');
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
      { color: COL.azul, texto: 'equació (1)' },
      { color: COL.rojo, texto: 'equació (2)' }
    ];
  }

  function badgeTipo(t) {
    if (t === 'SCD') return S.badge('compatible determinat (SCD) · una única solució', 'si');
    if (t === 'SCI') return S.badge('compatible indeterminat (SCI) · infinites solucions', 'info');
    return S.badge('incompatible (SI) · cap solució', 'no');
  }
  function nombreGeom(t) {
    if (t === 'SCD') return 'rectes secants (es tallen en un punt)';
    if (t === 'SCI') return 'rectes coincidents (són la mateixa recta)';
    return 'rectes paral·leles (no es tallen mai)';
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
          r.ok ? S.badge('es compleix', 'si') : S.badge('no es compleix', 'no')
        ]
      };
    });
    return S.tabla(['Equació', 'Forma reduïda', 'Substituïm el punt', 'Ha de sortir', 'Es compleix?'],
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
      h += S.expr('Solució del sistema', S.puntoTex(res.sol[0], res.sol[1]));
      h += S.kvs([
        'x = ' + K(FT(res.sol[0])),
        'y = ' + K(FT(res.sol[1])),
        badgeTipo('SCD')
      ]);
      h += comprobacionHTML(s, res.sol);
    } else if (res.tipo === 'SCI') {
      h += S.expr('Infinites solucions', S.discute(s.A, s.b, ['x', 'y']).param.texParam);
      h += S.kvs([badgeTipo('SCI'), nombreGeom('SCI')]);
    } else {
      h += S.expr('Sense solució', '\\varnothing');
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
    S.shell(node, 'Comprovació de solucions',
      COMO_ECU + '<br>' +
      'Després escriu les coordenades del punt que vols provar: ' + COMO_NUM +
      ' Per exemple <code>x0 = 3</code> i <code>y0 = 2</code>, o <code>x0 = 1/2</code> i <code>y0 = 0,5</code>. ' +
      'Un punt és solució del <b>sistema</b> només si compleix <b>les dues</b> equacions alhora: ' +
      'observa què passa quan només en compleix una.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'px', label: 'x₀', type: 'text', value: '3', ancho: '6rem' },
        { id: 'py', label: 'y₀', type: 'text', value: '2', ancho: '6rem' },
        escenarios([
          { txt: 'sí que és solució: (3, 2)', tit: 'Compleix les dues equacions', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '3', py: '2' } },
          { txt: 'només compleix la (1)', tit: 'Punt d\'una recta però no de l\'altra', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '0', py: '4' } },
          { txt: 'no en compleix cap', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '1', py: '1' } },
          { txt: 'solució amb fraccions', tit: 'La solució no sempre és entera', set: { e1: '2x+y=4', e2: '4x-y=1', px: '5/6', py: '7/3' } },
          { txt: 'decimals amb coma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', px: '2', py: '2' } },
          { txt: 'rectes paral·leles (SI)', tit: 'Cap punt no pot complir les dues', set: { e1: 'x+y=2', e2: 'x+y=5', px: '1', py: '1' } },
          { txt: 'rectes coincidents (SCI)', tit: 'Infinits punts són solució', set: { e1: 'x+y=4', e2: '2x+2y=8', px: '1', py: '3' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var P = [F(String(v.px).trim() === '' ? '0' : v.px), F(String(v.py).trim() === '' ? '0' : v.py)];
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = enun('Sistema proposat i punt que es vol comprovar.');
        h += S.expr('Sistema', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.expr('Punt', 'P = ' + S.puntoTex(P[0], P[1]));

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
              ok ? S.badge('es compleix', 'si') : S.badge('no es compleix', 'no')
            ]
          });
        }
        h += S.paso(1, 'Substituïm $x = ' + FT(P[0]) + '$ e $y = ' + FT(P[1]) +
          '$ en cada equació i operem amb fraccions exactes.' +
          S.tabla(['Equació', 'Escrita en forma reduïda', 'Substitució', 'Valor obtingut', 'Valor exigit', 'Es compleix?'],
            filas, { thPrimera: false }));

        var veredicto;
        if (cuantas === 2) {
          veredicto = S.badge('P SÍ que és solució del sistema', 'si') +
            nota('El punt està en les dues rectes alhora, així que pertany a la intersecció: és solució del sistema.');
        } else if (cuantas === 1) {
          veredicto = S.badge('P NO és solució del sistema', 'no') +
            nota('Compte: amb complir <b>una</b> equació no n\'hi ha prou. El punt és sobre una de les rectes, ' +
              'però no sobre l\'altra, i la solució del sistema és el que tenen <b>en comú</b>.');
        } else {
          veredicto = S.badge('P NO és solució del sistema', 'no') +
            nota('El punt no està sobre cap de les dues rectes.');
        }
        h += S.paso(2, 'Veredicte: hi ha ' + cuantas + ' de 2 equacions satisfetes.<br>' + veredicto);

        var puntos = [{ x: P[0], y: P[1], etiqueta: 'P(' + S.etq(num(P[0]), 3) + ', ' + S.etq(num(P[1]), 3) + ')', color: cuantas === 2 ? COL.verde : COL.morado }];
        var leg = leyenda2(s).concat([{ color: cuantas === 2 ? COL.verde : COL.morado, texto: 'punt P' }]);
        if (d.tipo === 'SCD') {
          if (!(igualF(d.sol[0], P[0]) && igualF(d.sol[1], P[1]))) {
            puntos.push({ x: d.sol[0], y: d.sol[1], etiqueta: 'solució', color: COL.verde, dy: 22 });
            leg.push({ color: COL.verde, texto: 'solució del sistema' });
          }
          h += S.paso(3, 'La solució veritable del sistema és $' + S.puntoTex(d.sol[0], d.sol[1]) +
            '$: el punt on es tallen les dues rectes.' + S.kvs([badgeTipo('SCD')]));
        } else {
          h += S.paso(3, d.texto + S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo)]));
        }

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: puntos,
          leyenda: leg,
          titulo: 'Les dues rectes i el punt P',
          label: 'Rectes del sistema i punt comprovat',
          cap: 'Ser solució del sistema significa estar sobre les dues rectes alhora.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     2 · unaEcuacion · Una ecuación, infinitas soluciones
     ================================================================== */
  R.unaEcuacion = function (node) {
    S.shell(node, 'Una equació, infinites solucions',
      'Escriu <b>una sola</b> equació lineal amb dues incògnites. ' + COMO_ECU + '<br>' +
      'Tria després a partir de quin valor enter de $x$ comença la taula i quants punts vols. ' +
      'Fixa\'t que a cada valor de $x$ li correspon un valor de $y$: per això hi ha ' +
      '<b>infinites</b> solucions i totes juntes formen una recta.',
      [
        { id: 'ecu', label: 'Equació', type: 'text', value: '2x+3y=12', ancho: '15rem' },
        { id: 'x0', label: 'x inicial', type: 'number', value: -2, min: -20, max: 20, step: 1, ancho: '8rem' },
        { id: 'np', label: 'nº de punts', type: 'number', value: 6, min: 2, max: 10, step: 1, ancho: '8rem' },
        escenarios([
          { txt: '2x+3y=12', set: { ecu: '2x+3y=12', x0: -2, np: 6 } },
          { txt: 'x-y=1', tit: 'Pendent 1', set: { ecu: 'x-y=1', x0: -2, np: 6 } },
          { txt: '3x=2y-1 (ordre lliure)', set: { ecu: '3x=2y-1', x0: -2, np: 6 } },
          { txt: '0,5x+y=3 (decimals)', set: { ecu: '0,5x+y=3', x0: -2, np: 6 } },
          { txt: 'x/2+y/3=1 (fraccions)', set: { ecu: 'x/2+y/3=1', x0: -2, np: 6 } },
          { txt: 'y=4 (recta horitzontal)', set: { ecu: 'y=4', x0: -2, np: 6 } },
          { txt: 'x=3 (recta vertical)', tit: 'Aquí no es pot aïllar y', set: { ecu: 'x=3', x0: -2, np: 6 } }
        ])
      ],
      guarda(function (v) {
        var e = S.parseEcu(String(v.ecu || '').trim(), ['x', 'y']);
        if (e.trivial) {
          throw Error('En aquesta equació han desaparegut les dues incògnites. Escriu una equació amb x o amb y, ' +
            'per exemple 2x+3y=12.');
        }
        var x0 = S.entero(v.x0, -20, 20, 'El valor inicial de x');
        var np = S.entero(v.np, 2, 10, 'El nombre de punts');
        var r = S.rectaDe(e.coef[0], e.coef[1], e.b);

        var h = enun('Una equació lineal amb dues incògnites no té una sola solució: té infinites parelles $(x, y)$.');
        h += S.expr('Equació (ja reduïda)', S.ecuTex(e.coef, e.b, ['x', 'y']));

        var xs = [], i;
        for (i = 0; i < np; i++) xs.push(x0 + i);

        if (esCero(r.b)) {
          var xf = r.c.entre(r.a);
          h += S.paso(1, 'Aquí el coeficient de $y$ és $0$: l\'equació no depèn de $y$. ' +
            'S\'aïlla directament $x$ i queda una <b>recta vertical</b>.' + KD('x = ' + FD(xf)));
          var tv0 = tablaValores(r, xs);
          h += S.paso(2, 'Qualsevol valor de $y$ val: la $x$ sempre és la mateixa.' +
            tablaValoresHTML(tv0, 'Algunes solucions'));
          h += S.paso(3, 'Totes aquestes parelles estan alineades: formen la recta vertical $x = ' + FT(xf) + '$.');
          h += fig(S.plano({
            W: 820, H: 560,
            rectas: [{ a: r.a, b: r.b, c: r.c, color: COL.azul, etiqueta: 'x = ' + S.etq(num(xf), 3) }],
            puntos: tv0.puntos.map(function (p, k) { return { x: p.x, y: p.y, etiqueta: 'P' + (k + 1), color: COL.rojo }; }),
            titulo: 'L\'equació és una recta vertical',
            label: 'Recta vertical associada a l\'equació',
            cap: 'Cada punt marcat és una de les infinites solucions.'
          }));
          return h;
        }

        var m = r.a.opuesto().entre(r.b), n = r.c.entre(r.b);
        h += S.paso(1, 'Aïllem $y$ per poder anar donant valors a $x$: passem el terme en $x$ a l\'altre membre ' +
          'i dividim entre el coeficient de $y$.' +
          KD('y = \\dfrac{' + FT(r.c) + ' - ' + (esCero(r.a) ? '0' : (FT(r.a) + 'x')) + '}{' + FT(r.b) + '} \\quad\\Longrightarrow\\quad ' +
            S.explicitaTex(r)));
        h += S.kvs([
          'pendent m = ' + K(FT(m)),
          'ordenada en l\'origen n = ' + K(FT(n)),
          S.badge('forma explícita y = m x + n', 'info')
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
        h += S.paso(2, 'Donem valors enters a $x$ i calculem la $y$ corresponent. ' +
          'Cada fila és una solució diferent de l\'equació.' +
          S.tabla(['x', 'Substituïm', 'y', 'Solució (x, y)'], filas, { thPrimera: false }));

        h += S.paso(3, 'En portar aquests punts al pla es veu que estan alineats: el conjunt de <b>totes</b> ' +
          'les solucions de l\'equació és una recta. Per això una sola equació no determina un punt, ' +
          'i cal una segona equació per tenir un sistema amb solució única.',
          'ap-paso-clave');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: [{ a: r.a, b: r.b, c: r.c, color: COL.azul, etiqueta: etiquetaRecta(r) }],
          puntos: tv.puntos.map(function (p, k) {
            return { x: p.x, y: p.y, etiqueta: 'P' + (k + 1), color: COL.rojo };
          }),
          leyenda: [{ color: COL.azul, texto: 'solucions de l\'equació' }],
          titulo: 'Les infinites solucions formen una recta',
          label: 'Recta de solucions de l\'equació',
          cap: 'Els punts de la taula són només ' + tv.puntos.length + ' dels infinits punts de la recta.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     3 · sistemaLab · Laboratorio de sistemas 2×2
     ================================================================== */
  R.sistemaLab = function (node) {
    S.shell(node, 'Laboratori de sistemes 2×2',
      'Mou els controls lliscants dels sis coeficients del sistema ' +
      '$\\left\\{\\begin{array}{l} a x + b y = c \\\\ a\'x + b\'y = c\' \\end{array}\\right.$ ' +
      'i observa alhora tres coses: la classificació del sistema, la comparació de les raons ' +
      '$a/a\'$, $b/b\'$ i $c/c\'$, i la posició de les dues rectes. ' +
      'Tots els coeficients són enters entre −6 i 6. ' +
      'Prova de deixar iguals les raons de $x$ i $y$ però diferent la dels termes independents.',
      [
        { id: 'a1', label: 'a', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b1', label: 'b', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'c1', label: 'c', type: 'range', value: 5, min: -12, max: 12, step: 1 },
        { id: 'a2', label: "a'", type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b2', label: "b'", type: 'range', value: -1, min: -6, max: 6, step: 1 },
        { id: 'c2', label: "c'", type: 'range', value: 1, min: -12, max: 12, step: 1 },
        escenarios([
          { txt: 'secants (SCD)', tit: 'Raons de x i y diferents', set: { a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 } },
          { txt: 'paral·leles (SI)', tit: 'Mateixes raons en x i y, diferent en c', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 10 } },
          { txt: 'coincidents (SCI)', tit: 'Les tres raons iguals', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 8 } },
          { txt: 'una recta horitzontal', set: { a1: 0, b1: 1, c1: 3, a2: 2, b2: -1, c2: 1 } },
          { txt: 'una recta vertical', set: { a1: 1, b1: 0, c1: 2, a2: 1, b2: 3, c2: 5 } },
          { txt: 'solució fraccionària', set: { a1: 2, b1: 3, c1: 4, a2: 5, b2: -1, c2: 2 } },
          { txt: 'totes dues per l\'origen', tit: 'Sistema homogeni: sempre compatible', set: { a1: 1, b1: 2, c1: 0, a2: 3, b2: -1, c2: 0 } }
        ])
      ],
      guarda(function (v) {
        var a1 = S.entero(v.a1, -6, 6, 'El coeficient a'), b1 = S.entero(v.b1, -6, 6, 'El coeficient b');
        var c1 = S.entero(v.c1, -12, 12, 'El terme independent c');
        var a2 = S.entero(v.a2, -6, 6, "El coeficient a'"), b2 = S.entero(v.b2, -6, 6, "El coeficient b'");
        var c2 = S.entero(v.c2, -12, 12, "El terme independent c'");
        if (a1 === 0 && b1 === 0) {
          throw Error('En la primera equació, a i b no poden ser 0 alhora: 0x + 0y = c no és una recta. ' +
            'Mou el control lliscant d\'a o el de b.');
        }
        if (a2 === 0 && b2 === 0) {
          throw Error("En la segona equació, a' i b' no poden ser 0 alhora: 0x + 0y = c' no és una recta. " +
            "Mou el control lliscant d'a' o el de b'.");
        }
        var A = S.matDe([[a1, b1], [a2, b2]]), b = [F(c1), F(c2)];
        var d = S.discute(A, b, ['x', 'y']);
        var s = { A: A, b: b };

        var h = S.expr('Sistema', S.sisTex(A, b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo),
          'rg(A) = ' + K(String(d.rA)), 'rg(A|B) = ' + K(String(d.rAb)), 'incògnites n = ' + K('2')]);

        function razon(p, q) {
          if (q === 0) return p === 0 ? '<span class="ap-note">0/0 (indeterminada)</span>' : '<span class="ap-note">no es pot dividir entre 0</span>';
          return K(FT(new Frac(p, q)));
        }
        h += S.paso(1, 'Comparem els coeficients de les dues equacions terme a terme.' +
          S.tabla(['Raó', 'Quocient', 'Valor'], [
            ['$a/a\'$', K(a1 + ' / ' + a2), razon(a1, a2)],
            ['$b/b\'$', K(b1 + ' / ' + b2), razon(b1, b2)],
            ['$c/c\'$', K(c1 + ' / ' + c2), razon(c1, c2)]
          ], { thPrimera: false }) +
          nota('Quan algun denominador és 0 la raó no es pot escriure: per això convé comparar amb ' +
            '<b>productes creuats</b>, que sempre funcionen.'));

        var cx = a1 * b2 - a2 * b1;
        var cy = b1 * c2 - b2 * c1;
        var cz = a1 * c2 - a2 * c1;
        h += S.paso(2, 'Productes creuats (equivalin a comparar les raons sense dividir):' +
          KD('a b\' - a\'b = ' + cx + ', \\qquad a c\' - a\'c = ' + cz + ', \\qquad b c\' - b\'c = ' + cy) +
          (cx !== 0
            ? 'Com $ab\' - a\'b \\neq 0$, les raons $a/a\'$ i $b/b\'$ són <b>diferents</b>: les rectes es tallen.'
            : (cy === 0 && cz === 0
              ? 'Els tres productes en creu són $0$: les tres raons coincideixen i les dues equacions són la <b>mateixa recta</b>.'
              : 'Les raons de $x$ i $y$ coincideixen però la dels termes independents no: rectes <b>paral·leles</b> diferents.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'Com $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$, el sistema és <b>compatible determinat</b>: ' +
            'una única solució, ' + K(S.puntoTex(d.sol[0], d.sol[1])) + '.';
        } else if (d.tipo === 'SCI') {
          conclusion = 'Com $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$, la segona equació és la primera ' +
            'multiplicada per un nombre: sobra informació i el sistema és <b>compatible indeterminat</b>.';
        } else {
          conclusion = 'Com $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} \\neq \\dfrac{c}{c\'}$, les dues equacions es contradiuen: ' +
            'el sistema és <b>incompatible</b>.';
        }
        h += S.paso(3, conclusion + '<br>' + d.texto, 'ap-paso-clave');
        if (d.tipo === 'SCD') h += S.expr('Solució', S.puntoTex(d.sol[0], d.sol[1]));
        if (d.tipo === 'SCI') h += S.expr('Solucions (amb un paràmetre)', d.param.texParam);
        if (d.tipo === 'SI') h += S.expr('Conjunt de solucions', '\\varnothing');

        var puntos = [];
        if (d.tipo === 'SCD') puntos.push({ x: d.sol[0], y: d.sol[1], etiqueta: S.puntoTex ? ('(' + S.etq(num(d.sol[0]), 3) + ', ' + S.etq(num(d.sol[1]), 3) + ')') : '', color: COL.verde });
        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: puntos,
          leyenda: leyenda2(s),
          titulo: nombreGeom(d.tipo),
          label: 'Les dues rectes del sistema',
          cap: 'Mou els controls lliscants i observa com canvia la posició relativa de les rectes.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     4 · equivalentes · Sistemas equivalentes
     ================================================================== */
  var TRANS = [
    { value: 'mult1', label: 'Multiplicar l\'equació (1) per k' },
    { value: 'mult2', label: 'Multiplicar l\'equació (2) per k' },
    { value: 'suma', label: 'Substituir (2) per (2) + k·(1)' },
    { value: 'resta', label: 'Substituir (2) per (2) − k·(1)' },
    { value: 'inter', label: 'Intercanviar les dues equacions' },
    { value: 'cero', label: '⚠ PROHIBIDA: multiplicar l\'equació (1) per 0' },
    { value: 'copia', label: '⚠ PROHIBIDA: substituir (2) per una còpia de (1)' }
  ];

  R.equivalentes = function (node) {
    S.shell(node, 'Sistemes equivalents',
      'Dos sistemes són <b>equivalents</b> quan tenen exactament les mateixes solucions. ' +
      COMO_ECU + '<br>' +
      'Tria una transformació i un nombre $k$ (' + COMO_NUM + ') i compara la solució abans i després. ' +
      'Les dues últimes transformacions de la llista estan marcades com a prohibides: comprova-ho tu mateix.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'op', label: 'Transformació', type: 'select', options: TRANS, value: 'mult1', ancho: '17rem' },
        { id: 'k', label: 'k', type: 'text', value: '3', ancho: '6rem' },
        escenarios([
          { txt: 'multiplicar (1) per 3', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult1', k: '3' } },
          { txt: 'multiplicar (2) per 1/2', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult2', k: '1/2' } },
          { txt: '(2) + 2·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'suma', k: '2' } },
          { txt: '(2) − 1·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'resta', k: '1' } },
          { txt: 'intercanviar equacions', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'inter', k: '1' } },
          { txt: '⚠ multiplicar (1) per 0', tit: 'Es perd una equació', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'cero', k: '0' } },
          { txt: '⚠ duplicar l\'equació (1)', tit: 'Es perd informació', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'copia', k: '1' } },
          { txt: 'sistema incompatible', set: { e1: 'x+y=2', e2: '2x+2y=7', op: 'mult1', k: '2' } }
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
          texto = 'Multipliquem els <b>dos membres</b> de l\'equació (1) per $k = ' + FT(k) + '$. ' +
            'Multiplicar una equació per un nombre diferent de zero no en canvia les solucions, ' +
            'perquè l\'operació es pot desfer dividint entre $k$.';
        } else if (op === 'mult2') {
          if (esCero(k)) { prohibida = true; }
          g1 = f1.slice(); g2 = esc1(f2, k);
          texto = 'Multipliquem els dos membres de l\'equació (2) per $k = ' + FT(k) + '$.';
        } else if (op === 'suma') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k));
          texto = 'Substituïm l\'equació (2) per $(2) ' + (k.n < 0n ? '- ' + FT(k.opuesto()) : '+ ' + FT(k)) + '\\cdot(1)$. ' +
            'Si un punt compleix (1) i (2), també compleix aquesta suma; i es pot tornar enrere restant, ' +
            'així que el sistema nou té les mateixes solucions.';
        } else if (op === 'resta') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k.opuesto()));
          texto = 'Substituïm l\'equació (2) per $(2) ' + (k.n < 0n ? '+ ' + FT(k.opuesto()) : '- ' + FT(k)) + '\\cdot(1)$. És la mateixa idea que sumar, ' +
            'amb el signe canviat: continua sent reversible.';
        } else if (op === 'inter') {
          g1 = f2.slice(); g2 = f1.slice();
          texto = 'Intercanviem l\'ordre de les dues equacions. L\'ordre en què s\'escriuen no influeix ' +
            'en absolut: el conjunt de solucions és el mateix.';
        } else if (op === 'cero') {
          prohibida = true;
          g1 = esc1(f1, new Frac(0)); g2 = f2.slice();
          texto = 'Multipliquem l\'equació (1) per $0$. L\'equació es converteix en $0 = 0$, ' +
            'que <b>no diu res</b>: hem esborrat una condició. Aquesta transformació està prohibida.';
        } else {
          prohibida = true;
          g1 = f1.slice(); g2 = f1.slice();
          texto = 'Substituïm l\'equació (2) per una còpia de la (1). La informació de la segona equació ' +
            'desapareix: aquesta transformació tampoc és vàlida.';
        }

        var A2, b2, valido = true, dNuevo = null;
        try {
          A2 = S.matDe([[g1[0], g1[1]], [g2[0], g2[1]]]);
          b2 = [g1[2], g2[2]];
          dNuevo = S.discute(A2, b2, ['x', 'y']);
        } catch (err) { valido = false; }

        var dViejo = S.discute(s.A, s.b, ['x', 'y']);

        var h = enun('Comparem el sistema de partida amb el sistema transformat.');
        h += rejilla2([
          tarjeta('Sistema original', KD(S.sisTex(s.A, s.b, ['x', 'y'])) +
            S.kvs([badgeTipo(dViejo.tipo)]) +
            (dViejo.tipo === 'SCD' ? S.expr('Solució', S.puntoTex(dViejo.sol[0], dViejo.sol[1]))
              : (dViejo.tipo === 'SCI' ? S.expr('Solucions', dViejo.param.texParam) : S.expr('Solucions', '\\varnothing')))),
          tarjeta('Sistema transformat',
            (valido ? KD(S.sisTex(A2, b2, ['x', 'y'])) : '<p class="ap-note">El resultat ja no és un sistema llegible.</p>') +
            (dNuevo ? S.kvs([badgeTipo(dNuevo.tipo)]) : '') +
            (dNuevo ? (dNuevo.tipo === 'SCD' ? S.expr('Solució', S.puntoTex(dNuevo.sol[0], dNuevo.sol[1]))
              : (dNuevo.tipo === 'SCI' ? S.expr('Solucions', dNuevo.param.texParam) : S.expr('Solucions', '\\varnothing'))) : ''),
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
          ? S.badge('els dos sistemes són EQUIVALENTS', 'si') +
          nota('El conjunt de solucions no ha canviat. Aquesta és la idea que sosté tots els mètodes ' +
            'de resolució: es va substituint el sistema per un altre equivalent més senzill fins que la ' +
            'solució es llegeix d\'un cop d\'ull.')
          : S.badge('els dos sistemes NO són equivalents', 'no') +
          nota('El conjunt de solucions ha canviat, així que la transformació no és vàlida. ' +
            'En perdre una equació el sistema es torna compatible indeterminat: admet solucions ' +
            'que l\'original no tenia.'),
          mismas ? '' : 'ap-paso-avi');

        if (prohibida) {
          h += S.paso(3, 'Regla que cal recordar: només són transformacions vàlides ' +
            '<b>multiplicar una equació per un nombre diferent de 0</b>, ' +
            '<b>sumar a una equació un múltiple d\'una altra</b> e ' +
            '<b>intercanviar equacions</b>. Tota la resta pot perdre o inventar solucions.',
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
          puntos: dViejo.tipo === 'SCD' ? [{ x: dViejo.sol[0], y: dViejo.sol[1], etiqueta: 'solució original', color: COL.verde }] : [],
          leyenda: [
            { color: COL.azul, texto: 'equació (1)' },
            { color: COL.rojo, texto: 'equació (2)' },
            { color: COL.verde, texto: "equació (1')", dash: '8 6' },
            { color: COL.morado, texto: "equació (2')", dash: '8 6' }
          ],
          titulo: 'Abans i després de la transformació',
          label: 'Rectes del sistema original i del transformat',
          cap: 'Si la transformació és vàlida, les rectes noves continuen passant pel mateix punt de tall.'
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
      return nota('En aquesta equació la incògnita triada no apareix, així que l\'applet ha canviat l\'elecció per tu.');
    }
    if (c.d === 1n && (c.n === 1n || c.n === -1n)) {
      return nota('Bona elecció: el coeficient de $' + vars[iv] + '$ en l\'equació (' + (e0 + 1) +
        ') és $' + FT(c) + '$, així que en aïllar <b>no apareixen fraccions</b>. Sempre que puguis, ' +
        'aïlla una incògnita el coeficient de la qual sigui $1$ o $-1$.');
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
      return nota('Es pot fer, però en aïllar $' + vars[iv] + '$ en l\'equació (' + (e0 + 1) +
        ') apareixen denominadors. Hauria estat més còmode aïllar $' + vars[mejor.va] +
        '$ en l\'equació (' + (mejor.ec + 1) + '), el coeficient del qual és $' + FT(s.A.a[mejor.ec][mejor.va]) + '$.');
    }
    return nota('En aquest sistema cap coeficient és $1$ ni $-1$: les fraccions són inevitables ' +
      'amb la substitució, i potser convé el mètode de reducció.');
  }

  R.sustitucion = function (node) {
    S.shell(node, 'Mètode de substitució',
      COMO_ECU + '<br>' +
      'Tria quina incògnita vols aïllar i en quina de les dues equacions. ' +
      'L\'applet aïlla, substitueix en l\'altra equació, resol l\'equació d\'una incògnita que ' +
      'resulta i torna enrere. Prova les quatre combinacions: totes porten a la mateixa solució, ' +
      'però unes donen comptes molt més nets que d\'altres.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Aïllar', type: 'select', options: [{ value: 'x', label: 'la incògnita x' }, { value: 'y', label: 'la incògnita i' }], value: 'x', ancho: '11rem' },
        { id: 'ec', label: 'En l\'equació', type: 'select', options: [{ value: '1', label: '(1)' }, { value: '2', label: '(2)' }], value: '2', ancho: '8rem' },
        escenarios([
          { txt: 'elecció còmoda: x en (2)', tit: 'Coeficient 1', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'elecció incòmoda: x en (1)', tit: 'Apareixen fraccions', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '1' } },
          { txt: 'aïllar y en (2)', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y', ec: '2' } },
          { txt: 'coeficients decimals', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', des: 'y', ec: '1' } },
          { txt: 'amb fraccions', set: { e1: 'x/2+y/3=1', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'incompatible (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'x', ec: '1' } },
          { txt: 'indeterminat (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'x', ec: '1' } },
          { txt: 'falta una incògnita', tit: 'L\'applet corregeix l\'elecció', set: { e1: 'y=4', e2: '2x-y=0', des: 'x', ec: '1' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'y') ? 'y' : 'x';
        var desde = (String(v.ec) === '2') ? 1 : 0;
        var res = S.sustitucion(s.A, s.b, { despejar: des, desde: desde, vars: ['x', 'y'] });

        var h = enun('Idea del mètode: <b>aïllar una incògnita</b> en una equació i <b>portar aquesta expressió</b> ' +
          'a l\'altra, per a quedar-nos amb una sola incògnita.');
        h += S.kvs([
          'incògnita aïllada: ' + K(res.despejada),
          'equació usada: ' + K('(' + (res.ecuacion || desde + 1) + ')'),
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
          titulo: 'Comprovació gràfica',
          label: 'Rectes del sistema i solució obtinguda per substitució',
          cap: 'El punt obtingut amb el càlcul és exactament el tall de les dues rectes.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     6 · igualacion · Método de igualación
     ================================================================== */
  R.igualacion = function (node) {
    S.shell(node, 'Mètode d\'igualació',
      COMO_ECU + '<br>' +
      'Tria la incògnita que s\'aïlla <b>a les dues equacions</b>. Com que les dues expressions valen ' +
      'el mateix (aquesta incògnita), es poden igualar entre si i desapareix una incògnita. ' +
      'Aquest mètode és especialment còmode quan el sistema ja ve amb una incògnita aïllada, ' +
      'com $y = 2x-1$ e $y = -x+5$.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Aïllar a totes dues', type: 'select', options: [{ value: 'x', label: 'la incògnita x' }, { value: 'y', label: 'la incògnita i' }], value: 'y', ancho: '13rem' },
        escenarios([
          { txt: 'aïllar y', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y' } },
          { txt: 'aïllar x', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x' } },
          { txt: 'ja aïllades: y=2x-1, y=-x+5', tit: 'El cas ideal per igualar', set: { e1: 'y=2x-1', e2: 'y=-x+5', des: 'y' } },
          { txt: 'amb fraccions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', des: 'y' } },
          { txt: 'decimals amb coma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', des: 'y' } },
          { txt: 'incompatible (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'y' } },
          { txt: 'indeterminat (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'y' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'x') ? 'x' : 'y';
        var res = S.igualacion(s.A, s.b, { despejar: des, vars: ['x', 'y'] });

        var h = enun('Idea del mètode: aïllar <b>la mateixa incògnita</b> a les dues equacions i igualar ' +
          'les dues expressions obtingudes.');
        h += S.kvs(['incògnita aïllada en les dues: ' + K(res.despejada), badgeTipo(res.tipo)]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('El pas clau és el segon: com les dues expressions són iguals a $' + res.despejada +
          '$, han de ser iguals entre si. Aquí és on desapareix una incògnita.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: res.tipo === 'SCD' ? [{ x: res.sol[0], y: res.sol[1], etiqueta: '(' + S.etq(num(res.sol[0]), 3) + ', ' + S.etq(num(res.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'Comprovació gràfica',
          label: 'Rectes del sistema i solució obtinguda per igualació',
          cap: 'Igualar les dues expressions aïllades equival a buscar l\'altura comuna de les dues rectes.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     7 · reduccion · Método de reducción
     ================================================================== */
  R.reduccion = function (node) {
    S.shell(node, 'Mètode de reducció',
      COMO_ECU + '<br>' +
      'Tria quina incògnita vols <b>fer desaparèixer</b>. L\'applet calcula el m.c.m. dels seus dos ' +
      'coeficients, multiplica cada equació pel nombre necessari perquè quedin oposats i suma ' +
      'les dues equacions. És el mètode més ràpid quan els coeficients d\'una incògnita ja són ' +
      'iguals o oposats, com en $3x+2y=7$ i $3x-2y=1$.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: '5x-2y=11', ancho: '13rem' },
        { id: 'eli', label: 'Eliminar', type: 'select', options: [{ value: 'x', label: 'la incògnita x' }, { value: 'y', label: 'la incògnita i' }], value: 'y', ancho: '11rem' },
        escenarios([
          { txt: 'eliminar y (m.c.m. de 3 i 2)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'y' } },
          { txt: 'eliminar x (m.c.m. de 2 i 5)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'x' } },
          { txt: 'coeficients ja oposats', tit: 'N\'hi ha prou amb sumar', set: { e1: '3x+2y=7', e2: '3x-2y=1', eli: 'y' } },
          { txt: 'coeficients iguals', tit: 'N\'hi ha prou amb restar', set: { e1: 'x+4y=9', e2: 'x-2y=3', eli: 'x' } },
          { txt: 'amb fraccions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', eli: 'y' } },
          { txt: 'decimals amb coma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', eli: 'x' } },
          { txt: 'incompatible (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', eli: 'x' } },
          { txt: 'indeterminat (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', eli: 'x' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var eli = (v.eli === 'x') ? 'x' : 'y';
        var res = S.reduccion(s.A, s.b, { eliminar: eli, vars: ['x', 'y'] });

        var h = enun('Idea del mètode: multiplicar cada equació per un nombre perquè els coeficients ' +
          'd\'una incògnita quedin <b>oposats</b>; en sumar, aquesta incògnita se\'n va.');
        h += S.kvs([
          'incògnita eliminada: ' + K(res.eliminada),
          'multiplicador de (1): ' + K(FT(res.m1)),
          'multiplicador de (2): ' + K(FT(res.m2)),
          badgeTipo(res.tipo)
        ]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('Multiplicar una equació sencera per un nombre diferent de zero i sumar dues equacions són ' +
          'transformacions que donen un sistema <b>equivalent</b>: per això el resultat és vàlid. ' +
          'Aquest mateix mecanisme, repetit de forma ordenada, és el mètode de Gauss.');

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
          titulo: 'Comprovació gràfica',
          label: 'Rectes del sistema i solució obtinguda per reducció',
          cap: 'L\'equació que queda després de sumar talla les dues rectes just en el seu punt comú.'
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
      '<div class="sys-min-txt">Solució del sistema</div>' +
      '<div class="sys-min-tex">' +
      (res.tipo === 'SCD'
        ? KD(S.puntoTex(res.sol[0], res.sol[1]))
        : (res.tipo === 'SCI' ? 'infinites solucions' : 'sense solució')) + '</div></div>';
    return tarjeta(titulo + ' · ' + res.pasos.length + ' passos', cuerpo, clase);
  }

  R.comparaMetodos = function (node) {
    S.shell(node, 'Els tres mètodes en paral·lel',
      COMO_ECU + '<br>' +
      'El mateix sistema es resol alhora per <b>substitució</b>, <b>igualació</b> i <b>reducció</b>. ' +
      'Els tres donen sempre la mateixa solució (si n\'hi ha): el que canvia és la comoditat dels càlculs. ' +
      'Al final l\'applet raona quin convé en aquest sistema concret.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'hi ha un coeficient 1', tit: 'Guanya la substitució', set: { e1: '2x+3y=12', e2: 'x-y=1' } },
          { txt: 'coeficients oposats', tit: 'Guanya la reducció', set: { e1: '3x+2y=7', e2: '5x-2y=1' } },
          { txt: 'ja aïllades', tit: 'Guanya la igualació', set: { e1: 'y=2x-1', e2: 'y=-x+5' } },
          { txt: 'sense coeficients còmodes', set: { e1: '2x+3y=4', e2: '5x-7y=1' } },
          { txt: 'amb fraccions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4' } },
          { txt: 'decimals amb coma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2' } },
          { txt: 'incompatible (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7' } },
          { txt: 'indeterminat (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var d = S.discute(s.A, s.b, ['x', 'y']);
        var h = S.expr('Sistema', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo)]);

        var cartas = [], resS = null, resI = null, resR = null;
        try { resS = S.sustitucion(s.A, s.b, { despejar: 'x', vars: ['x', 'y'] }); } catch (e1) { resS = null; }
        try { resI = S.igualacion(s.A, s.b, { despejar: 'y', vars: ['x', 'y'] }); } catch (e2) { resI = null; }
        try { resR = S.reduccion(s.A, s.b, { eliminar: 'y', vars: ['x', 'y'] }); } catch (e3) { resR = null; }

        cartas.push(resS ? resumenMetodo(resS, 'Substitució', 'sys-col') :
          tarjeta('Substitució', '<p class="ap-note">No es pot aplicar a aquest sistema.</p>', 'sys-col'));
        cartas.push(resI ? resumenMetodo(resI, 'Igualació', 'sys-col') :
          tarjeta('Igualació', '<p class="ap-note">No es pot aplicar: la incògnita no apareix en les dues equacions.</p>', 'sys-col'));
        cartas.push(resR ? resumenMetodo(resR, 'Reducció', 'sys-col') :
          tarjeta('Reducció', '<p class="ap-note">No es pot aplicar a aquest sistema.</p>', 'sys-col'));
        h += rejilla3(cartas);

        var iguales = true, ref = null;
        [resS, resI, resR].forEach(function (r) {
          if (!r) return;
          if (!ref) { ref = r; return; }
          if (r.tipo !== ref.tipo) iguales = false;
          else if (r.tipo === 'SCD' && !(igualF(r.sol[0], ref.sol[0]) && igualF(r.sol[1], ref.sol[1]))) iguales = false;
        });
        h += S.paso(1, iguales
          ? S.badge('els tres mètodes coincideixen', 'si') +
          nota('No podia ser d\'una altra forma: els tres es limiten a anar substituint el sistema per un altre ' +
            'equivalent, i els sistemes equivalents tenen les mateixes solucions.')
          : S.badge('revisa les dades: els mètodes no coincideixen', 'no'));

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
          reco = 'reducció';
          motivo = 'els coeficients de $' + ((opuestosX || igualesX) ? 'x' : 'y') + '$ ja són ' +
            ((opuestosX || opuestosY) ? 'oposats' : 'iguals') + ', així que n\'hi ha prou amb ' +
            ((opuestosX || opuestosY) ? 'sumar' : 'restar') + ' les dues equacions i no cal multiplicar per res.';
        } else if (unos.length) {
          reco = 'substitució';
          motivo = 'la incògnita $' + unos[0].va + '$ té coeficient $\\pm 1$ en l\'equació (' + unos[0].ec +
            '), així que en aïllar-la no apareix cap denominador.';
          if (yaDespejadas) {
            motivo += ' També seria molt còmoda la <b>igualació</b>, perquè $y$ s\'aïlla netament en les dues equacions.';
          }
        } else if (yaDespejadas) {
          reco = 'igualació';
          motivo = 'la incògnita $y$ s\'aïlla sense fraccions en les dues equacions, i n\'hi ha prou amb igualar les dues expressions.';
        } else {
          reco = 'reducció';
          motivo = 'cap coeficient és $1$ ni $-1$: aïllar produiria fraccions des del primer pas, ' +
            'mentre que la reducció treballa només amb productes i sumes de nombres enters.';
        }
        h += S.paso(2, 'En aquest sistema convé aplicar la <b>' + reco + '</b>, perquè ' + motivo,
          'ap-paso-clave');
        h += nota('Regla pràctica: si alguna incògnita té coeficient $1$ o $-1$, substitució; ' +
          'si els coeficients d\'una incògnita són iguals o oposats, reducció; ' +
          'si el sistema ja ve amb la mateixa incògnita aïllada en les dues equacions, igualació.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: d.tipo === 'SCD' ? [{ x: d.sol[0], y: d.sol[1], etiqueta: '(' + S.etq(num(d.sol[0]), 3) + ', ' + S.etq(num(d.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'La mateixa solució pels tres camins',
          label: 'Rectes del sistema comparat pels tres mètodes',
          cap: 'El resultat geomètric no depèn del mètode triat.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     9 · metodoGrafico · Método gráfico
     ================================================================== */
  R.metodoGrafico = function (node) {
    S.shell(node, 'Mètode gràfic',
      COMO_ECU + '<br>' +
      'L\'applet aïlla $y$ a cada equació, construeix una taula de valors, dibuixa les dues rectes ' +
      'i llegeix la solució en el punt de tall. Usa la casella per a veure o amagar les taules i el ' +
      'control lliscant per a ampliar o reduir la finestra del dibuix. ' +
      'Recorda que el mètode gràfic dóna la solució <b>aproximada</b>: només és exacta quan el tall ' +
      'cau sobre un punt de coordenades enteres.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'zoom', label: 'finestra ±', type: 'range', value: 8, min: 4, max: 20, step: 1 },
        { id: 'tab', label: 'veure taules de valors', type: 'check', value: true },
        escenarios([
          { txt: 'tall enter (3, 2)', set: { e1: 'x+y=5', e2: 'x-y=1', zoom: 8, tab: true } },
          { txt: 'tall fraccionari', tit: 'La lectura gràfica només aproxima', set: { e1: '2x+3y=4', e2: '5x-7y=1', zoom: 8, tab: true } },
          { txt: 'una recta horitzontal', set: { e1: 'y=3', e2: '2x-y=1', zoom: 8, tab: true } },
          { txt: 'una recta vertical', set: { e1: 'x=2', e2: 'x+2y=8', zoom: 8, tab: true } },
          { txt: 'paral·leles (SI)', set: { e1: 'x+2y=4', e2: '2x+4y=10', zoom: 10, tab: true } },
          { txt: 'coincidents (SCI)', set: { e1: 'x+2y=4', e2: '2x+4y=8', zoom: 10, tab: true } },
          { txt: 'decimals amb coma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', zoom: 10, tab: true } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var z = S.entero(v.zoom, 4, 20, 'La finestra');
        var verTab = (v.tab === true || v.tab === 'true');
        var r1 = S.rectaDe(s.A.a[0][0], s.A.a[0][1], s.b[0]);
        var r2 = S.rectaDe(s.A.a[1][0], s.A.a[1][1], s.b[1]);
        var c = S.corte(r1, r2);
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = S.expr('Sistema', S.sisTex(s.A, s.b, ['x', 'y']));

        h += S.paso(1, 'Escrivim cada equació en <b>forma explícita</b> $y = m x + n$ ' +
          '(si el coeficient de $y$ és 0 la recta és vertical i s\'escriu $x = k$).' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}'));

        var xs = [-2, -1, 0, 1, 2, 3];
        if (verTab) {
          var tv1 = tablaValores(r1, xs), tv2 = tablaValores(r2, xs);
          h += S.paso(2, 'Donem valors a $x$ i calculem $y$: amb dos punts ja es pot traçar la recta, ' +
            'però convé calcular algun més per a comprovar que estan alineats.' +
            rejilla2([
              tarjeta('Taula de l\'equació (1)', tablaValoresHTML(tv1, esCero(r1.b) ? 'la x és constant: recta vertical' : 'valors de la recta (1)')),
              tarjeta('Taula de l\'equació (2)', tablaValoresHTML(tv2, esCero(r2.b) ? 'la x és constant: recta vertical' : 'valors de la recta (2)'))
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
          titulo: 'Les dues rectes del sistema',
          label: 'Resolució gràfica del sistema',
          cap: 'La solució del sistema es llegeix en el punt on es tallen les dues rectes.'
        }));

        if (c.tipo === 'punto') {
          h += S.paso(verTab ? 3 : 2, 'Les rectes es tallen en un punt. Les seves coordenades exactes s\'obtenen ' +
            'resolent el sistema; el dibuix serveix per a <b>veure</b> i comprovar la solució.' +
            S.expr('Solució', S.puntoTex(c.x, c.y)) +
            S.kvs(['x = ' + K(FT(c.x)), 'y = ' + K(FT(c.y)), badgeTipo('SCD')]) +
            (c.x.d === 1n && c.y.d === 1n
              ? nota('Aquí les coordenades són enteres, així que es llegeixen bé a la gràfica.')
              : nota('Les coordenades no són enteres: a la gràfica només es poden estimar ' +
                '($x \\approx ' + S.kf(num(c.x), 3) + '$, $i \\approx ' + S.kf(num(c.y), 3) + '$). ' +
                'Aquest és el punt feble del mètode gràfic.')),
            'ap-paso-clave');
          h += comprobacionHTML(s, [c.x, c.y]);
        } else if (c.tipo === 'paralelas') {
          h += S.paso(verTab ? 3 : 2, 'Les dues rectes tenen el mateix pendent i diferent ordenada en l\'origen: ' +
            'són <b>paral·leles</b> i no es tallen. El sistema no té solució.' +
            S.kvs([badgeTipo('SI'), nombreGeom('SI')]), 'ap-paso-clave');
        } else {
          h += S.paso(verTab ? 3 : 2, 'Les dues equacions donen <b>la mateixa recta</b>: tots els seus punts són solució. ' +
            'El sistema té infinites solucions.' +
            S.expr('Solucions', d.tipo === 'SCI' ? d.param.texParam : S.explicitaTex(r1)) +
            S.kvs([badgeTipo('SCI'), nombreGeom('SCI')]), 'ap-paso-clave');
        }
        return h;
      }));
  };

  /* ==================================================================
     10 · tresCasos · Los tres casos gráficos
     ================================================================== */
  var CASOS = [
    ['SCD', 'Rectes secants', 'Un únic punt en comú. El sistema és compatible determinat (SCD): ' +
      'té una sola solució. Les raons compleixen $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$.'],
    ['SI', 'Rectes paral·leles', 'Cap punt en comú. El sistema és incompatible (SI): no té solució. ' +
      'Les raons compleixen $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} \\neq \\dfrac{c}{c\'}$.'],
    ['SCI', 'Rectes coincidents', 'Infinits punts en comú, tots els de la recta. El sistema és ' +
      'compatible indeterminat (SCI). Les raons compleixen $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$.']
  ];
  function cajasCasos(activo) {
    return '<div class="sys-casos">' + CASOS.map(function (c) {
      return '<div class="sys-caso' + (c[0] === activo ? ' sys-on' : '') + '">' +
        '<div class="sys-caso-tit">' + esc(c[1]) + ' · ' + c[0] + '</div>' +
        '<div class="sys-caso-txt">' + c[2] + '</div></div>';
    }).join('') + '</div>';
  }

  R.tresCasos = function (node) {
    S.shell(node, 'Els tres casos gràfics',
      'Dues rectes del pla només poden estar de tres maneres: tallar-se en un punt, ser paral·leles o ' +
      'ser la mateixa recta. Aquests tres casos corresponen exactament als tres tipus de sistema. ' +
      COMO_ECU + '<br>' +
      'Usa els botons d\'escenari per saltar d\'un cas a un altre, o escriu les teves pròpies equacions i ' +
      'comprova en quin cas cauen.',
      [
        { id: 'e1', label: 'Equació (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equació (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'secants · SCD', tit: 'Una única solució', set: { e1: 'x+y=5', e2: 'x-y=1' } },
          { txt: 'paral·leles · SI', tit: 'Cap solució', set: { e1: 'x+2y=4', e2: '2x+4y=10' } },
          { txt: 'coincidents · SCI', tit: 'Infinites solucions', set: { e1: 'x+2y=4', e2: '2x+4y=8' } },
          { txt: 'secants perpendiculars', set: { e1: 'y=2x-1', e2: 'x+2y=6' } },
          { txt: 'paral·leles horitzontals', set: { e1: 'y=2', e2: 'y=-3' } },
          { txt: 'paral·leles verticals', set: { e1: 'x=1', e2: 'x=4' } },
          { txt: 'coincidents amb fraccions', set: { e1: 'x/2+y/2=2', e2: 'x+y=4' } },
          { txt: 'gairebé paral·leles', tit: 'Es tallen molt lluny', set: { e1: '100x+201y=1', e2: '100x+200y=0' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var d = S.discute(s.A, s.b, ['x', 'y']);
        var r1 = S.rectaDe(s.A.a[0][0], s.A.a[0][1], s.b[0]);
        var r2 = S.rectaDe(s.A.a[1][0], s.A.a[1][1], s.b[1]);
        var c = S.corte(r1, r2);

        var h = S.expr('Sistema', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo),
          'punts en comú: ' + K(d.tipo === 'SCD' ? '1' : (d.tipo === 'SI' ? '0' : '\\infty'))]);
        h += cajasCasos(d.tipo);

        var A1 = s.A.a[0][0], B1 = s.A.a[0][1], C1 = F(s.b[0]);
        var A2 = s.A.a[1][0], B2 = s.A.a[1][1], C2 = F(s.b[1]);
        var pAB = A1.por(B2).menos(A2.por(B1));
        var pAC = A1.por(C2).menos(A2.por(C1));
        var pBC = B1.por(C2).menos(B2.por(C1));

        h += S.paso(1, 'Comparem els coeficients amb productes creuats, que valen encara que algun coeficient sigui 0.' +
          KD('a b\' - a\'b = ' + FT(pAB) + ', \\qquad a c\' - a\'c = ' + FT(pAC) + ', \\qquad b c\' - b\'c = ' + FT(pBC)) +
          (esCero(pAB)
            ? 'El primer és $0$: les dues rectes tenen la <b>mateixa direcció</b>.'
            : 'El primer no és $0$: les direccions són <b>diferents</b> i per tant les rectes es tallen.'));

        h += S.paso(2, 'Els pendents (o la verticalitat) confirmen l\'anterior.' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}') +
          (c.tipo === 'punto'
            ? 'Pendents diferents: les rectes es creuen una sola vegada.'
            : (c.tipo === 'paralelas'
              ? 'Mateix pendent i ordenada a l\'origen diferent: mai no es troben.'
              : 'Mateix pendent i mateixa ordenada a l\'origen: és una única recta escrita de dues maneres.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'Hi ha exactament <b>un</b> punt que compleix les dues equacions: ' +
            KD(S.puntoTex(d.sol[0], d.sol[1])) +
            'Geometria i àlgebra diuen el mateix: un punt de tall ⟺ una única solució.';
        } else if (d.tipo === 'SI') {
          conclusion = 'No hi ha <b>cap</b> punt que compleixi les dues equacions alhora. ' +
            'En resoldre apareix un absurd del tipus $0 = c$ amb $c \\neq 0$: això és, algebraicament, ' +
            'el paral·lelisme de les rectes.';
        } else {
          conclusion = 'Tots els punts de la recta compleixen les dues equacions. ' +
            'En resoldre apareix la identitat $0 = 0$, senyal que la segona equació no afegeix ' +
            'informació nova. Les solucions s\'escriuen amb un paràmetre: ' + KD(d.param.texParam);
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
          label: 'Posició relativa de les dues rectes',
          cap: 'Secants → SCD · paral·leles → SI · coincidents → SCI.'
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
