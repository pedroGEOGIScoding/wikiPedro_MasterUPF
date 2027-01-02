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
      console.error('[sistemes] sys-applets-c.js necessita sys-applets.js (nucli) carregat abans.');
    }
    return;
  }
  if (!S.parseInec || !S.vertices || !S.noLineal) {
    if (window.console && console.error) {
      console.error('[sistemes] sys-applets-c.js necessita sys-applets-lin.js (capa lineal) carregat abans.');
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
      throw Error((nombre || 'El nombre') + ' està buit. Escriu un enter (3), un decimal amb coma (0,5) o una fracció (3/4).');
    }
    try {
      return S.fracDe(s);
    } catch (e) {
      throw Error((nombre || 'El nombre') + ': ' + e.message);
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
          return aviso('Escriu les dades a les caselles de dalt o prem un dels botons d\'escenari.');
        }
        return h;
      } catch (e) {
        if (window.SYS && window.SYS.log) window.SYS.log.push({ applet: 'mòdul C', error: (e && e.message) || String(e) });
        return errorHTML(e, ayuda);
      }
    };
  }

  var AYUDA_INEC = 'Recorda com s\'escriuen les inequacions: <code>2x-3y&lt;=6</code>, ' +
    '<code>x&gt;=0</code>, <code>y&lt;x+2</code>, <code>3x+2y&gt;12</code>. ' +
    'Els símbols són <code>&lt;=</code>, <code>&gt;=</code>, <code>&lt;</code> i <code>&gt;</code>.';
  var AYUDA_CURVA = 'Recorda com s\'escriuen les equacions: <code>y=x^2-1</code>, ' +
    '<code>x^2+y^2=25</code>, <code>xy=6</code>, <code>2x-y=1</code>. ' +
    'La potència s\'escriu amb <code>^</code> i el producte d\'incògnites com <code>xy</code> o <code>x*y</code>.';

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
        S.badge(ok ? 'es compleix' : 'no es compleix', ok ? 'si' : 'no')
      ];
    });
    return S.tabla(['Inequació', 'Substituint el punt', 'Es compleix?'], filas, { thPrimera: false });
  }

  /* ==================================================================
     1 · semiplano · una inecuación lineal es un semiplano
     ================================================================== */
  R.semiplano = function (node) {
    return S.shell(node, 'Una inequació és un semiplà',
      'Escriu una inequació lineal amb les dues incògnites, tal com s\'escriu al quadern: ' +
      '<code>2x-3y&lt;=6</code>, <code>x&gt;=0</code>, <code>y&lt;x+2</code> o <code>3x+2y&gt;12</code>. ' +
      'Els símbols vàlids són <code>&lt;=</code> (menor o igual), <code>&gt;=</code> (major o igual), ' +
      '<code>&lt;</code> i <code>&gt;</code>. Després tria un <b>punt de prova</b> escrivint els dos ' +
      'coordenades (s\'admeten enters, decimals amb coma i fraccions: <code>3</code>, <code>-2</code>, ' +
      '<code>0,5</code>, <code>3/4</code>). Observa tres coses: si la frontera es dibuixa contínua o ' +
      'discontínua, què passa en substituir el punt i a quin costat de la recta queda l\'ombrejat.',
      [
        { id: 'inec', label: 'Inequació', type: 'text', value: '2x-3y<=6', place: '2x-3y<=6', ancho: '15rem' },
        { id: 'px', label: 'x del punt de prova', type: 'text', value: '0', ancho: '8rem' },
        { id: 'py', label: 'y del punt de prova', type: 'text', value: '0', ancho: '8rem' },
        { id: 'ver', label: 'Ombrejar el semiplà', type: 'check', value: true },
        {
          type: 'presets', list: [
            {
              label: '2x − 3y ≤ 6', title: 'Frontera contínua: els punts de la recta sí que valen',
              apply: function (c) { c.inec.value = '2x-3y<=6'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'y < x + 2', title: 'Frontera discontínua: la recta queda fora',
              apply: function (c) { c.inec.value = 'y<x+2'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'x ≥ 0', title: 'Semiplà vertical: la condició de no negativitat',
              apply: function (c) { c.inec.value = 'x>=0'; c.px.value = '2'; c.py.value = '1'; }
            },
            {
              label: '3x + 2y > 12', title: 'Desigualtat estricta amb l\'origen fora',
              apply: function (c) { c.inec.value = '3x+2y>12'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'y ≤ 4', title: 'Semiplà horitzontal',
              apply: function (c) { c.inec.value = 'y<=4'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'Punt sobre la frontera', title: 'El punt (3,0) és just sobre la recta 2x − 3y = 6',
              apply: function (c) { c.inec.value = '2x-3y<=6'; c.px.value = '3'; c.py.value = '0'; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var I = S.parseInec(v.inec);
        var x0 = leeNum(v.px, 'L\'abscissa del punt de prova');
        var y0 = leeNum(v.py, 'L\'ordenada del punt de prova');
        var h = '';

        h += S.expr('Inequació proposada', S.inecTex(I));

        /* --- paso 1 · la recta frontera --- */
        var rectaTex = S.rectaTex({ a: I.a, b: I.b, c: I.c });
        var expl = S.explicitaTex({ a: I.a, b: I.b, c: I.c });
        h += S.paso(1,
          'Canviem el signe de desigualtat per un igual: així obtenim la <strong>recta frontera</strong>, ' +
          'que divideix el pla en dos semiplans.<br>' + KD(rectaTex) +
          'Aïllada queda ' + K(expl) + '.');

        /* --- paso 2 · continua o discontinua --- */
        h += S.paso(2,
          (estricta(I.rel)
            ? 'La desigualtat és <strong>estricta</strong> (' + RELTX[I.rel] + '), així que els punts de la ' +
              'recta <strong>no</strong> pertanyen a la solució: la frontera es dibuixa <strong>discontínua</strong>.'
            : 'La desigualtat <strong>no és estricta</strong> (' + RELTX[I.rel] + '), així que els punts de la ' +
              'recta <strong>sí</strong> pertanyen a la solució: la frontera es dibuixa <strong>contínua</strong>.'),
          'ap-paso-clave');

        /* --- paso 3 · el punto de prueba --- */
        var val = I.a.por(x0).mas(I.b.por(y0));
        var cumple = S.cumple(I, x0, y0);
        var enFrontera = val.cmp(I.c) === 0;
        h += S.paso(3,
          'Substituïm el punt de prova ' + K(S.puntoTex(x0, y0)) + ' en el primer membre:' +
          KD(fTex(I.a) + '\\cdot\\left(' + fTex(x0) + '\\right) + ' +
            fTex(I.b) + '\\cdot\\left(' + fTex(y0) + '\\right) = ' + fTex(val)) +
          'i comparem amb ' + K(fTex(I.c)) + ': ' + K(fTex(val) + ' ' + RELTEX[I.rel] + ' ' + fTex(I.c)) +
          ' és ' + (cumple ? '<strong>cert</strong>' : '<strong>fals</strong>') + '.');

        h += cajas([{
          clase: cumple ? 'eq-ok' : 'eq-ko',
          html: '<b>' + (cumple ? 'El punt de prova SÍ que compleix la inequació' : 'El punt de prova NO compleix la inequació') + '</b><br>' +
            (enFrontera
              ? 'A més, és just <b>sobre la recta frontera</b>' +
                (estricta(I.rel)
                  ? ', i com la desigualtat és estricta queda exclòs: no serveix com a punt de prova.'
                  : ', que en aquest cas sí que forma part de la solució. Per a decidir l\'ombrejat convé ' +
                    'triar un punt que no estigui en la recta.')
              : 'Per tant, el semiplà solució és <b>' + (cumple ? 'conté' : 'no conté') +
                '</b> a aquest punt.')
        }]);

        /* --- paso 4 · el sombreado --- */
        h += S.paso(4,
          'Ombregem el semiplà correcte. Un truc ràpid: si l\'origen ' + K('(0,0)') +
          ' no és a la recta, prova-ho sempre; els càlculs són immediats.', 'ap-paso-clave');

        var opciones = {
          W: 760, H: 540,
          titulo: 'Semiplà solució de ' + I.txt,
          rectas: [frontera(I, COL.azulOsc, S.rectaTex({ a: I.a, b: I.b, c: I.c }))],
          puntos: [{
            x: num(x0), y: num(y0), color: cumple ? COL.verde : COL.rojo,
            etiqueta: 'P(' + S.etq(num(x0), 2) + ', ' + S.etq(num(y0), 2) + ')'
          }],
          leyenda: [
            [COL.azulOsc, 'frontera ' + (estricta(I.rel) ? '(discontínua: no entra)' : '(contínua: sí que entra)')],
            [cumple ? COL.verde : COL.rojo, 'punt de prova ' + (cumple ? 'que compleix' : 'que no compleix')]
          ],
          label: 'Semiplà definit per ' + I.txt,
          cap: 'La zona acolorida recull <em>tots</em> els punts del pla que compleixen la inequació: ' +
            'són infinits, i per això la solució es descriu amb una regió i no amb una llista.'
        };
        if (v.ver) {
          opciones.regiones = [{ inecs: [I], color: COL.azul, alfa: 0.22, etiqueta: 'solució' }];
        }
        h += S.plano(opciones);

        h += S.kvs([
          'Frontera: ' + (estricta(I.rel) ? 'discontínua' : 'contínua'),
          'Punt de prova: ' + (cumple ? 'compleix' : 'no compleix'),
          'Semiplà: el ' + (cumple ? 'del punt' : 'contrari al punt')
        ]);
        h += nota('Canvia el símbol de la desigualtat (p. ex. <code>&lt;=</code> a <code>&gt;=</code>) ' +
          'i comprova que l\'ombreig salta a l\'altre costat de la mateixa recta.');
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     2 · recinto · intersección de semiplanos
     ================================================================== */
  R.recinto = function (node) {
    return S.shell(node, 'Recinte d\'un sistema d\'inequacions',
      'Escriu <b>fins a cinc inequacions, una en cada línia</b>, exactament igual que en el quadern: ' +
      '<code>x&gt;=0</code>, <code>y&gt;=0</code>, <code>x+y&lt;=6</code>, <code>2x-3y&lt;=6</code>, ' +
      '<code>y&lt;x+2</code>. El recinte solució és la <b>intersecció</b> de tots els semiplans: els ' +
      'punts que compleixen totes les condicions alhora. L\'applet calcula els vèrtexs de forma exacta ' +
      '(amb fraccions), avisa si el recinte és buit o no fitat i comprova un punt condició a condició.',
      [
        {
          id: 'sis', label: 'Sistema d\'inequacions (una per línia)', type: 'textarea', rows: 5,
          value: 'x>=0\ny>=0\nx+y<=6\n2x+y<=8', ancho: '19rem'
        },
        { id: 'px', label: 'x del punt', type: 'text', value: '2', ancho: '7rem' },
        { id: 'py', label: 'y del punt', type: 'text', value: '2', ancho: '7rem' },
        { id: 'verV', label: 'Marca els vèrtexs', type: 'check', value: true },
        {
          type: 'presets', list: [
            {
              label: 'Recinte triangular', title: 'x>=0, y>=0, x+y<=6',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6'; c.px.value = '2'; c.py.value = '2'; }
            },
            {
              label: 'Recinte de producció', title: 'Quatre condicions: el polígon típic de programació lineal',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.px.value = '2'; c.py.value = '3'; }
            },
            {
              label: 'Amb vèrtexs fraccionaris', title: 'Els talls no cauen en punts enters',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'; c.px.value = '1'; c.py.value = '1'; }
            },
            {
              label: 'Recinte no fitat', title: 'Falta una condició que tanqui la regió',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y>=4'; c.px.value = '3'; c.py.value = '3'; }
            },
            {
              label: 'Recinte buit', title: 'Dues condicions incompatibles',
              apply: function (c) { c.sis.value = 'x+y<=2\nx+y>=6\nx>=0'; c.px.value = '1'; c.py.value = '1'; }
            },
            {
              label: 'Amb desigualtat estricta', title: 'Una vora queda fora del recinte',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\ny<x+2\nx+y<=5'; c.px.value = '1'; c.py.value = '2'; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var L = S.parseInecs(v.sis);
        if (L.length > 5) {
          throw Error('Has escrit ' + L.length + ' inequacions. En aquest applet caben com a màxim 5, ' +
            'una per línia, perquè la figura i la taula de vèrtexs es llegeixin bé.');
        }
        if (L.length < 2) {
          throw Error('Amb una sola inequació tens un semiplà, no un recinte. Escriu almenys dos ' +
            'línies, per exemple:\nx>=0\ny>=0\nx+y<=6');
        }
        var x0 = leeNum(v.px, 'L\'abscissa del punt'), y0 = leeNum(v.py, 'L\'ordenada del punt');
        var h = '';

        /* --- el sistema en LaTeX --- */
        h += S.expr('Sistema d\'inequacions',
          '\\left\\{\\begin{array}{l}' + L.map(function (I) { return S.inecTex(I); }).join(' \\\\ ') +
          '\\end{array}\\right.');

        h += S.paso(1,
          'Cada línia és un <strong>semiplà</strong>: la seva frontera és la recta que s\'obté en posar ' +
          'el signe igual. Les tracem totes, contínues o discontínues segons el signe.');

        var filasR = L.map(function (I, i) {
          return [
            '(' + (i + 1) + ')',
            '$' + S.inecTex(I) + '$',
            '$' + S.rectaTex({ a: I.a, b: I.b, c: I.c }) + '$',
            estricta(I.rel) ? 'discontínua' : 'contínua'
          ];
        });
        h += S.tabla(['#', 'Inequació', 'Recta frontera', 'Traç'], filasR, { thPrimera: false });

        /* --- factibilidad --- */
        var fact = hayFactible(L);
        var V = [];
        try { V = S.vertices(L); } catch (e) { V = []; }

        h += S.paso(2,
          'El recinte és la <strong>intersecció</strong> dels semiplans: cal complir-les totes alhora. ' +
          'Els seus <strong>vèrtexs</strong> són els talls de dues fronteres que a més satisfan la resta de condicions.');

        if (!fact.hay) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>Recinte buit</b><br>No hi ha cap punt del pla que compleixi totes les condicions ' +
              'alhora: les inequacions són <b>incompatibles</b>. Comprova si dues d\'elles demanen coses ' +
              'contràries (per exemple $x+y\\le 2$ i $x+y\\ge 6$).'
          }]);
        } else if (!V.length) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>Recinte sense vèrtexs</b><br>Hi ha punts que compleixen totes les condicions, però cap ' +
              'parella de fronteres es talla dins del recinte: la regió és una banda o un semiplà, sense cantonades.'
          }]);
        } else {
          var filasV = V.map(function (p, i) {
            var rectas = p.rectas.filter(function (r, k, arr) { return arr.indexOf(r) === k; })
              .map(function (r) { return '(' + (r + 1) + ')'; }).join(' i ');
            return [
              '$V_{' + (i + 1) + '}$',
              '$' + fTex(p.x) + '$',
              '$' + fTex(p.y) + '$',
              '$' + p.tex + '$',
              rectas,
              p.abierto ? S.badge('exclòs', 'no') : S.badge('inclòs', 'si')
            ];
          });
          h += S.tabla(['Vèrtex', '$x$', '$y$', 'Coordenades exactes', 'Tallen les rectes', 'Pertany?'],
            filasV, { thPrimera: false });
          if (V.some(function (p) { return p.abierto; })) {
            h += nota('Els vèrtexs marcats com a <b>exclosos</b> estan sobre una frontera discontínua: ' +
              'el recinte s\'acosta a ells tant com es vulgui, però no els conté.');
          }
        }

        /* --- acotado o no --- */
        var acot = false;
        try { acot = S.recintoAcotado(L); } catch (e) { acot = false; }
        h += S.paso(3,
          fact.hay
            ? (acot
              ? 'El recinte és <strong>fitat</strong>: cap dins d\'un cercle suficientment gran, ' +
                'de manera que és un polígon amb un nombre finit de vèrtexs.'
              : 'El recinte és <strong>no fitat</strong>: s\'estén indefinidament en alguna direcció. ' +
                'En un problema d\'optimització això pot fer que no existeixi màxim (o que no existeixi mínim).')
            : 'En ser el recinte buit, no té sentit parlar de vèrtexs ni de fitació.',
          'ap-paso-clave');

        /* --- comprobación del punto --- */
        var dentro = L.every(function (I) { return S.cumple(I, x0, y0); });
        h += S.paso(4, 'Comprovem el punt ' + K(S.puntoTex(x0, y0)) +
          ' condició a condició: només pertany al recinte si les compleix <strong>totes</strong>.');
        h += tablaComprueba(L, x0, y0);
        h += cajas([{
          clase: dentro ? 'eq-ok' : 'eq-ko',
          html: '<b>' + (dentro ? 'El punt pertany al recinte' : 'El punt NO pertany al recinte') + '</b><br>' +
            (dentro
              ? 'Compleix les ' + L.length + ' condicions, així que està en la zona acolorida.'
              : 'N\'hi ha prou que falli una sola condició per a quedar-ne fora: fixa\'t en la fila marcada en vermell.')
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
          titulo: fact.hay ? 'Recinte factible' : 'Les condicions no deixen cap punt',
          rectas: L.map(function (I, i) { return frontera(I, i < 2 ? COL.gris || COL.eje : COL.azul, '(' + (i + 1) + ')'); }),
          puntos: puntos,
          leyenda: [
            [COL.azul, 'fronteres del recinte'],
            [dentro ? COL.verde : COL.rojo, 'punt comprovat']
          ],
          label: 'Recinte definit pel sistema d\'inequacions',
          cap: 'La regió acolorida és el conjunt solució del sistema: la intersecció de tots els semiplans.'
        };
        if (fact.hay) opts.regiones = [{ inecs: L, color: COL.verde, alfa: 0.24, etiqueta: 'recinte' }];
        h += S.plano(opts);

        h += S.kvs([
          'Inequacions: ' + L.length,
          'Vèrtexs: ' + V.length,
          'Recinte: ' + (!fact.hay ? 'buit' : (acot ? 'fitat' : 'no fitat')),
          'Punt: ' + (dentro ? 'dins' : 'fora')
        ]);
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     3 · optimiza · valores extremos sobre el recinto
     ================================================================== */
  R.optimiza = function (node) {
    return S.shell(node, 'Valors extrems sobre el recinte',
      'Escriu el <b>recinte</b> amb fins a cinc inequacions (una per línia, com <code>x&gt;=0</code>, ' +
      '<code>y&gt;=0</code>, <code>x+y&lt;=6</code>) i els coeficients de la <b>funció objectiu</b> ' +
      '$F = p\\,x + q\\,y$ (admeten enters, decimals amb coma i fraccions: <code>3</code>, <code>0,5</code>, ' +
      '<code>3/2</code>). L\'applet calcula $F$ en cada vèrtex amb valors exactes, destaca el màxim i el ' +
      'mínim i dibuixa una <b>recta de nivell</b> $F = k$ que pots fer lliscar per veure com escombra el recinte: ' +
      'l\'òptim s\'assoleix quan la recta de nivell toca el recinte per darrera vegada.',
      [
        {
          id: 'sis', label: 'Recinte (una inequació per línia)', type: 'textarea', rows: 5,
          value: 'x>=0\ny>=0\nx+y<=6\n2x+y<=8', ancho: '18rem'
        },
        { id: 'p', label: 'p (coeficient de x)', type: 'text', value: '3', ancho: '7rem' },
        { id: 'q', label: 'q (coeficient de y)', type: 'text', value: '2', ancho: '7rem' },
        { id: 't', label: 'Recta de nivell (posició)', type: 'range', min: 0, max: 100, step: 2, value: 50 },
        {
          type: 'presets', list: [
            {
              label: 'F = 3x + 2y', title: 'Màxim en un vèrtex interior de la vora',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '3'; c.q.value = '2'; c.t.value = 60; }
            },
            {
              label: 'F = x + y', title: 'La recta de nivell és paral·lela a una aresta: hi ha empat',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '1'; c.q.value = '1'; c.t.value = 80; }
            },
            {
              label: 'Cost mínim', title: 'Recinte no fitat: existeix mínim però no màxim',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y>=4\n2x+y>=6'; c.p.value = '2'; c.q.value = '3'; c.t.value = 30; }
            },
            {
              label: 'Vèrtexs fraccionaris', title: 'Els òptims no cauen en punts enters',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'; c.p.value = '5'; c.q.value = '4'; c.t.value = 70; }
            },
            {
              label: 'Objectiu amb fraccions', title: 'F = 3/2 x + 1/2 y',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '3/2'; c.q.value = '1/2'; c.t.value = 50; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var L = S.parseInecs(v.sis);
        if (L.length > 5) {
          throw Error('Has escrit ' + L.length + ' inequacions. En aquest applet caben com a màxim 5, una per línia.');
        }
        var p = leeNum(v.p, 'El coeficient p'), q = leeNum(v.q, 'El coeficient q');
        if (p.n === 0n && q.n === 0n) {
          throw Error('Si p = 0 i q = 0 la funció objectiu val sempre 0 i no hi ha res a optimitzar. ' +
            'Escriu per exemple p = 3 i q = 2 per a estudiar F = 3x + 2y.');
        }
        var fact = hayFactible(L);
        if (!fact.hay) {
          return S.expr('Funció objectiu', 'F = ' + S.ecuTex([p, q], FZ(), ['x', 'y']).split('=')[0]) +
            cajas([{
              clase: 'eq-ko',
              html: '<b>El recinte és buit</b><br>No hi ha cap punt que compleixi totes les condicions, ' +
                'així que la funció objectiu no es pot avaluar enlloc. Revisa les inequacions: ' +
                'segurament dues d\'elles es contradiuen.'
            }]) + nota(AYUDA_INEC);
        }
        var E = S.evalObjetivo(L, { p: p, q: q });
        var objTex = 'F = ' + S.ecuTex([p, q], FZ(), ['x', 'y']).split(' = ')[0];
        var h = S.expr('Funció objectiu', objTex);

        h += S.paso(1,
          'Dibuixem el recinte factible i localitzem els seus <strong>vèrtexs</strong>. En un problema de ' +
          'programació lineal l\'òptim, si existeix, s\'assoleix sempre en un vèrtex (o en tota una aresta, ' +
          'si la recta de nivell és paral·lela a ella).');

        if (!E.vertices.length) {
          return h + cajas([{
            clase: 'eq-ko',
            html: '<b>El recinte no té vèrtexs</b><br>És una banda o un semiplà sense cantonades; ' +
              'en aquest cas la funció objectiu no assoleix ni màxim ni mínim en un punt aïllat. ' +
              'Afegeix condicions com $x\\ge 0$ i $y\\ge 0$ per a tancar-lo.'
          }]) + nota(AYUDA_INEC);
        }

        h += S.paso(2, 'Avaluem ' + K(objTex) + ' en cada vèrtex, amb valors exactes.');
        var filas = E.vertices.map(function (w, i) {
          var esMax = E.max && w.valor.cmp(E.max.valor) === 0;
          var esMin = E.min && w.valor.cmp(E.min.valor) === 0;
          return {
            clase: esMax ? 'ap-ok-row' : '',
            celdas: [
              '$V_{' + (i + 1) + '}$',
              '$' + w.tex.split('\\Rightarrow')[0] + '$',
              '$' + (function () {
                var par = function (f) { var t = fTex(f); return t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t; };
                return fTex(p) + '\\cdot' + par(w.x) + ' + ' + par(q) + '\\cdot' + par(w.y);
              })() + '$',
              '<b>$' + fTex(w.valor) + '$</b>',
              (esMax ? S.badge('màxim', 'si') : '') + (esMin ? S.badge('mínim', 'info') : '')
            ]
          };
        });
        h += S.tabla(['Vèrtex', 'Coordenades', 'Substitució', '$F$', ''], filas, { thPrimera: false });

        var acot = E.acotado;
        h += S.paso(3,
          'Comparem els valors obtinguts.<br>' +
          'Màxim: ' + K('F = ' + fTex(E.max.valor)) + ' en ' + K(S.puntoTex(E.max.x, E.max.y)) + '.<br>' +
          'Mínim: ' + K('F = ' + fTex(E.min.valor)) + ' en ' + K(S.puntoTex(E.min.x, E.min.y)) + '.' +
          (E.empatesMax.length > 1
            ? '<br>Hi ha <strong>empat en el màxim</strong> entre ' + E.empatesMax.length + ' vèrtexs: ' +
              'la recta de nivell és paral·lela a aquesta aresta i tots els seus punts són òptims.'
            : '') +
          (E.empatesMin.length > 1
            ? '<br>Hi ha <strong>empat en el mínim</strong> entre ' + E.empatesMin.length + ' vèrtexs.'
            : ''),
          'ap-paso-clave');

        if (!acot) {
          h += aviso('<b>Compte:</b> el recinte és <b>no fitat</b>. Els valors de la taula són els dels ' +
            'vèrtexs, però en allunyar-se per la part oberta la funció objectiu pot créixer (o decréixer) sense ' +
            'límit: un dels dos extrems podria no existir. Comprova cap a on creix $F$ movent la ' +
            'recta de nivell.');
        }

        /* --- recta de nivel deslizante --- */
        var vmin = E.min.valor, vmax = E.max.valor;
        var t = Number(v.t);
        if (!isFinite(t)) t = 50;
        var kNivel = vmin.mas(vmax.menos(vmin).por(fr(Math.round(t), 100)));
        h += S.paso(4,
          'La <strong>recta de nivell</strong> ' + K('F = k') + ' reuneix els punts on la funció objectiu ' +
          'val el mateix. Totes les rectes de nivell són paral·leles entre si; en lliscar-les, l\'últim punt del ' +
          'recinte que toquen és l\'òptim. Ara ' + K('k = ' + fTex(kNivel)) + '.');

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
          titulo: 'Recinte, vèrtexs i recta de nivell F = ' + S.etq(num(kNivel), 2),
          regiones: [{ inecs: L, color: COL.azul, alfa: 0.20, etiqueta: 'recinte' }],
          rectas: L.map(function (I) { return frontera(I, COL.azul); }).concat([
            /* rectas paralelas: cada rótulo en un punto distinto de su
               recta, para que no se pisen cuando los niveles se juntan */
            { a: p, b: q, c: kNivel, color: COL.naranja || COL.rojo, ancho: 4, dash: '12 8', pos: 0.80, etiqueta: 'F = ' + S.etq(num(kNivel), 2), noAjusta: true },
            { a: p, b: q, c: E.max.valor, color: COL.rojo, ancho: 2.4, dash: '4 6', pos: 0.30, etiqueta: 'F màx', noAjusta: true },
            { a: p, b: q, c: E.min.valor, color: COL.verde, ancho: 2.4, dash: '4 6', pos: 0.55, etiqueta: 'F mín', noAjusta: true }
          ]),
          puntos: puntos,
          leyenda: [
            [COL.naranja || COL.rojo, 'recta de nivell lliscant'],
            [COL.rojo, 'nivell del màxim'],
            [COL.verde, 'nivell del mínim']
          ],
          label: 'Optimització lineal sobre el recinte factible',
          cap: 'En desplaçar la recta de nivell en la direcció en què creix $F$, l\'últim punt del recinte ' +
            'que es toca és el màxim; en la direcció contrària, el mínim.'
        });

        h += S.resultado(S.nc(E.max.valorNum, 4), 'valor màxim de F');
        h += S.kvs([
          'Vèrtexs: ' + E.vertices.length,
          'Màxim: F = ' + S.nc(E.max.valorNum, 4) + ' en (' + S.nc(E.max.xv, 3) + ', ' + S.nc(E.max.yv, 3) + ')',
          'Mínim: F = ' + S.nc(E.min.valorNum, 4) + ' en (' + S.nc(E.min.xv, 3) + ', ' + S.nc(E.min.yv, 3) + ')',
          'Recinte: ' + (acot ? 'fitat' : 'no fitat')
        ]);
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     4 · utilidades para los sistemas no lineales
     ================================================================== */
  var ESCENARIOS = [
    { label: 'Recta i paràbola', e1: 'y=x^2-1', e2: 'y=2x+2', title: 'Dos talls: l\'equació resultant és de segon grau' },
    { label: 'Recta tangent', e1: 'y=x^2', e2: 'y=2x-1', title: 'Una única solució: la recta és tangent a la paràbola' },
    { label: 'Sense tall', e1: 'y=x^2+2', e2: 'y=x-1', title: 'El discriminant és negatiu: no hi ha solució real' },
    { label: 'Recta i circumferència', e1: 'x^2+y^2=25', e2: 'x+y=7', title: 'Talls d\'una recta amb una circumferència' },
    { label: 'Circumferència i eix', e1: 'x^2+y^2=25', e2: 'x=3', title: 'L\'equació lineal dóna directament x' },
    { label: 'Hipèrbola xy = 6', e1: 'xy=6', e2: 'x+y=5', title: 'Producte constant: apareix la hipèrbola' },
    { label: 'Dues circumferències', e1: 'x^2+y^2=25', e2: 'x^2+y^2-6x-8y=-21', title: 'En restar desapareixen els quadrats' },
    { label: 'Amb solució a descartar', e1: 'xy=12', e2: 'x+y=-8', title: 'Les dues solucions són negatives: en un problema de mesures no valen' },
    { label: 'Circumferència i hipèrbola', e1: 'x^2+y^2=13', e2: 'xy=6', title: 'Quatre solucions: la circumferència talla les dues branques' }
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
        s.exacto ? S.badge('valor exacte', 'si') : S.badge('valor aproximat', 'info')
      ];
    });
    return S.tabla(['Solució', 'Parell exacte', 'Aproximació decimal', 'Tipus de nombre'], filas, { thPrimera: false });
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
      titulo: opts.titulo || 'Les dues corbes i els seus punts de tall',
      curvas: N.curvas.map(function (C, i) {
        return { curva: C, color: curvaColor(i), etiqueta: null, ancho: 3.4 };
      }),
      puntos: puntos,
      leyenda: [
        [curvaColor(0), 'primera equació'],
        [curvaColor(1), 'segona equació'],
        [COL.verde, 'solucions del sistema']
      ],
      label: 'Sistema no lineal representat en el pla',
      cap: opts.cap || 'Resoldre el sistema és cercar els punts comuns a les dues corbes: ' +
        'les solucions algebraiques i els talls de la figura són el mateix.'
    });
  }

  /* ==================================================================
     5 · noLinealGraf · sistemas no lineales en el plano
     ================================================================== */
  R.noLinealGraf = function (node) {
    return S.shell(node, 'Sistemes no lineals en el pla',
      'Escriu les dues equacions tal qual: <code>y=x^2-1</code>, <code>x^2+y^2=25</code>, <code>xy=6</code>, ' +
      '<code>2x-y=1</code>, <code>x=3</code>. La potència s\'escriu amb <code>^</code> i el producte de ' +
      'incògnites com <code>xy</code> o <code>x*y</code>; s\'admeten fraccions (<code>3/4</code>) i decimals ' +
      'amb coma (<code>0,5</code>). Cada equació és una <b>corba</b>: recta, paràbola, circumferència o ' +
      'hipèrbola. Les solucions del sistema són exactament els <b>punts comuns</b> a les dues corbes, així ' +
      'que basta mirar la figura per a saber quantes hi ha abans de calcular res.',
      [
        { id: 'e1', label: 'Primera equació', type: 'text', value: 'y=x^2-1', place: 'y=x^2-1', ancho: '13rem' },
        { id: 'e2', label: 'Segona equació', type: 'text', value: 'y=2x+2', place: 'y=2x+2', ancho: '13rem' },
        { id: 'verTabla', label: 'Mostra la taula de solucions', type: 'check', value: true },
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
        var h = S.expr('Sistema proposat',
          '\\left\\{\\begin{array}{l}' + c1.tex + ' \\\\ ' + c2.tex + '\\end{array}\\right.');

        h += S.tabla(['Equació', 'Forma reconeguda', 'Tipus de corba'], [
          ['(1)', '$' + c1.tex + '$', nombreCurva(c1)],
          ['(2)', '$' + c2.tex + '$', nombreCurva(c2)]
        ], { thPrimera: false });

        var N = S.noLineal(v.e1, v.e2);
        var n = N.soluciones.length;

        h += S.paso(1,
          'Identifiquem les dues corbes: ' + nombreCurva(c1) + ' i ' + nombreCurva(c2) + '. ' +
          'Abans de resoldre, convé imaginar quants talls hi pot haver: ' +
          (c1.tipo === 'recta' || c2.tipo === 'recta'
            ? 'una recta i una circumferència es tallen com a màxim en dos punts; una recta i una paràbola, també.'
            : 'dues corbes de segon grau diferents es poden tallar en fins a quatre punts.'));
        h += S.paso(2,
          N.tipo === 'infinitas'
            ? 'Les dues equacions descriuen la mateixa corba: hi ha <strong>infinites solucions</strong>.'
            : (n === 0
              ? 'Les corbes <strong>no es tallen</strong>: el sistema no té solució real.'
              : 'Les corbes es tallen en <strong>' + n + ' punt' + (n === 1 ? '' : 's') + '</strong>' +
                (n === 1 ? ': són tangents o només es toquen en un lloc.' : '.')),
          'ap-paso-clave');

        h += cajas([{
          clase: n ? 'eq-ok' : 'eq-ko',
          html: '<b>Nombre de solucions: ' + (N.tipo === 'infinitas' ? 'infinites' : n) + '</b><br>' +
            'Cada punt de tall de la figura és un parell ' + K('(x, y)') + ' que compleix les dues equacions alhora.'
        }]);

        if (v.verTabla && n) h += tablaSoluciones(N);
        h += figuraNoLineal(N, {});

        h += S.kvs([
          'Corba 1: ' + nombreCurva(c1),
          'Corba 2: ' + nombreCurva(c2),
          'Solucions: ' + (N.tipo === 'infinitas' ? 'infinites' : n)
        ]);
        if (c1.tipo === 'recta' || c2.tipo === 'recta') {
          h += nota('Prova a moure la recta canviant el seu terme independent (p. ex. <code>y=2x+2</code> ' +
            '→ <code>y=2x-3</code>) i observa com els dos talls s\'acosten, s\'ajunten en un de sol (tangència) ' +
            'i acaben desapareixent.');
        }
        return h;
      }, AYUDA_CURVA));
  };

  function nombreCurva(C) {
    switch (C.tipo) {
      case 'recta': return 'recta';
      case 'parabola': return 'paràbola';
      case 'circunferencia': return 'circunferencia';
      case 'hiperbola': return 'hipèrbola';
      case 'elipse': return 'elipse';
      case 'punto': return 'un únic punt';
      case 'vacia': return 'cap punt del pla';
      default: return 'corba de segon grau';
    }
  }

  /* ==================================================================
     6 · noLinealPaso · resolución paso a paso y descarte
     ================================================================== */
  var RESTRICCIONES = [
    { value: 'no', label: 'Cap: valen totes les solucions' },
    { value: 'pos', label: 'x > 0 i y > 0 (mesures, preus, quantitats)' },
    { value: 'nneg', label: 'x ≥ 0 e y ≥ 0 (no negatives)' },
    { value: 'ent', label: 'x i y enteres (nombre d\'objectes)' }
  ];
  function descarta(s, modo) {
    var ex = 1e-9;
    if (modo === 'pos') {
      if (!(s.xv > ex && s.yv > ex)) return 'el context exigeix valors estrictament positius';
    } else if (modo === 'nneg') {
      if (s.xv < -ex || s.yv < -ex) return 'el context no admet valors negatius';
    } else if (modo === 'ent') {
      if (Math.abs(s.xv - Math.round(s.xv)) > 1e-9 || Math.abs(s.yv - Math.round(s.yv)) > 1e-9) {
        return 'el context demana nombres enters';
      }
    }
    return null;
  }

  R.noLinealPaso = function (node) {
    return S.shell(node, 'Resolució de sistemes no lineals',
      'Escriu les dues equacions com en el quadern: <code>y=x^2-1</code>, <code>x^2+y^2=25</code>, ' +
      '<code>xy=6</code>, <code>2x-y=1</code>. L\'applet aplica el <b>mètode de substitució</b>: aïlla una ' +
      'incògnita en l\'equació més senzilla, la porta a l\'altra, resol l\'equació d\'una sola incògnita ' +
      'que queda i recupera l\'altra coordenada. Si totes dues són de segon grau i es pot eliminar un ' +
      'quadrat restant-les, aplica la reducció. Després <b>comprova</b> cada parell en les dues equacions ' +
      'inicials i, si tries una restricció de context, <b>descarta</b> les solucions que no tenen sentit ' +
      '(una longitud negativa, un nombre d\'objectes fraccionari...).',
      [
        { id: 'e1', label: 'Primera equació', type: 'text', value: 'x^2+y^2=25', ancho: '13rem' },
        { id: 'e2', label: 'Segona equació', type: 'text', value: 'x+y=7', ancho: '13rem' },
        { id: 'rest', label: 'Restricció del context', type: 'select', value: 'no', options: RESTRICCIONES },
        { id: 'verFig', label: 'Mostra la figura', type: 'check', value: true },
        {
          type: 'presets', list: ESCENARIOS.map(function (E) {
            return {
              label: E.label, title: E.title,
              apply: function (c) {
                c.e1.value = E.e1; c.e2.value = E.e2;
                c.rest.value = (E.label === 'Amb solució a descartar') ? 'pos' : 'no';
              }
            };
          }).concat([
            {
              label: 'Problema del rectangle', title: 'Àrea 12 i perímetre 14: els costats han de ser positius',
              apply: function (c) { c.e1.value = 'xy=12'; c.e2.value = 'x+y=7'; c.rest.value = 'pos'; }
            }
          ])
        }
      ],
      seguro(function (v) {
        var N = S.noLineal(v.e1, v.e2);
        var h = S.expr('Sistema', N.sistemaTex);

        /* --- los pasos que devuelve la capa lineal --- */
        N.pasos.forEach(function (p, i) {
          h += S.paso(i + 1, p.desc + (p.tex ? KD(p.tex) : ''),
            i === N.pasos.length - 1 ? 'ap-paso-clave' : '');
        });

        if (N.tipo === 'infinitas') {
          h += cajas([{
            clase: 'eq-ok',
            html: '<b>El sistema té infinites solucions</b><br>' +
              'Les dues equacions descriuen la mateixa corba: tots els seus punts compleixen totes dues.'
          }]);
          if (v.verFig) h += figuraNoLineal(N, {});
          return h;
        }

        if (!N.soluciones.length) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>El sistema no té solució real</b><br>' +
              'L\'equació d\'una sola incògnita a la qual s\'arriba no té arrels reals: geomètricament, ' +
              'les dues corbes no es tallen.'
          }]);
          if (v.verFig) h += figuraNoLineal(N, {});
          return h;
        }

        /* --- comprobación de cada par --- */
        h += sub('Comprovació de les solucions');
        h += nota('Comprovar és obligatori: en elevar al quadrat o en substituir poden aparèixer parells que ' +
          'no compleixen les equacions de partida.');
        var filasC = N.soluciones.map(function (s, i) {
          var celdas = ['$P_{' + (i + 1) + '} = ' + s.tex + '$'];
          [0, 1].forEach(function (j) {
            var C = N.curvas[j], ok, detalle;
            if (esFrac(s.x) && esFrac(s.y)) {
              var r = residuoExacto(C, s.x, s.y);
              ok = r.n === 0n;
              detalle = ok ? 'es compleix exactament' : 'da ' + S.nc(num(r), 4) + ' en comptes de 0';
            } else {
              var rn = residuo(C, s.xv, s.yv);
              ok = Math.abs(rn) < 1e-7;
              detalle = ok ? 'es compleix (comprovació decimal)' : 'da ' + S.nc(rn, 4) + ' en comptes de 0';
            }
            celdas.push(S.badge(ok ? 'correcte' : 'falla', ok ? 'si' : 'no') + ' ' + detalle);
          });
          return celdas;
        });
        h += S.tabla(['Parell obtingut', 'En l\'equació (1)', 'En l\'equació (2)'], filasC, { thPrimera: false });

        /* --- descarte por contexto --- */
        var modo = v.rest || 'no';
        var descartadas = [], validas = [];
        N.soluciones.forEach(function (s, i) {
          var motivo = descarta(s, modo);
          descartadas[i] = !!motivo;
          if (!motivo) validas.push(i);
        });
        h += sub('Solucions vàlides en el context');
        if (modo === 'no') {
          h += aviso('No has posat cap restricció: <b>les ' + N.soluciones.length + ' solucions són ' +
            'vàlides</b> com a parells de nombres. Tria una restricció al desplegable per veure com es ' +
            'descarten les que no encaixarien en un problema real.');
        } else {
          var lista = N.soluciones.map(function (s, i) {
            var motivo = descarta(s, modo);
            return {
              clase: motivo ? 'eq-ko' : 'eq-ok',
              html: '<b>' + (motivo ? 'Es descarta' : 'S\'accepta') + '</b><br>' + K(s.tex) + '<br>' +
                '<span class="ap-nota">' + (motivo
                  ? 'Matemàticament compleix el sistema, però ' + motivo + '.'
                  : 'Compleix el sistema i també la condició del context.') + '</span>'
            };
          });
          h += cajas(lista);
          h += S.kvs([
            'Solucions del sistema: ' + N.soluciones.length,
            'Acceptades: ' + validas.length,
            'Descartades: ' + (N.soluciones.length - validas.length)
          ]);
        }

        var texFinal = validas.length
          ? validas.map(function (i) { return 'P_{' + (i + 1) + '} = ' + N.soluciones[i].tex; }).join(', \\quad ')
          : '\\varnothing';
        h += S.expr('Solució final', texFinal);

        if (v.verFig) {
          h += figuraNoLineal(N, {
            descartadas: descartadas,
            titulo: 'Talls de les dues corbes' + (modo === 'no' ? '' : ' (buits: solucions descartades)'),
            cap: 'Els punts massissos són les solucions acceptades; els buits, les que el context obliga a rebutjar.'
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
    { value: 'clasifica', label: 'Classificar un sistema 2×2' },
    { value: 'resolver2', label: 'Resoldre un 2×2 per substitució o reducció' },
    { value: 'gauss3', label: 'Sistema 3×3 pel mètode de Gauss' },
    { value: 'rango', label: 'Rang d\'una matriu' },
    { value: 'recinto', label: 'Recinte d\'inequacions' },
    { value: 'semiplano', label: 'Semiplà: el punt compleix?' },
    { value: 'nolineal', label: 'Sistema no lineal' },
    { value: 'problema', label: 'Problema contextualitzat' }
  ];
  var CLAVES_Q = TIPOS_Q.map(function (t) { return t.value; });
  /* Repasos que alternan varios tipos de cuestión */
  var GRUPOS_Q = [
    { value: 'lineales', label: 'Repàs de sistemes lineals', tipos: ['clasifica', 'resolver2', 'gauss3'] },
    { value: 'inecuaciones', label: 'Repàs d\'inequacions', tipos: ['recinto', 'semiplano'] }
  ];
  function grupoQ(tipo) {
    var g = GRUPOS_Q.filter(function (x) { return x.value === tipo; });
    return g.length ? g[0] : null;
  }
  function nombreTipo(tipo) {
    if (tipo === 'aleatorio') return 'aleatori (tot el tema)';
    if (grupoQ(tipo)) return grupoQ(tipo).label;
    var f = TIPOS_Q.filter(function (t) { return t.value === tipo; });
    return f.length ? f[0].label : 'aleatori (tot el tema)';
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
      titulo: 'Classificar un sistema 2×2',
      enun: 'Classifica aquest sistema com a compatible determinat (<b>SCD</b>), compatible indeterminat ' +
        '(<b>SCI</b>) o incompatible (<b>SI</b>):' + KD(S.sisTex(S.matDe(A), B, ['x', 'y'])),
      pide: 'Escriu SCD, SCI o SI.',
      modo: 'texto',
      clave: D.tipo,
      alias: {
        SCD: ['scd', 'compatible determinat', 'determinado', 'compatible determinat', 'determinat', 'consistent and determinate', 'consistent determinate', 'determinate', 'independent', 'consistent independent'],
        SCI: ['sci', 'compatible indeterminat', 'indeterminado', 'compatible indeterminat', 'indeterminat', 'consistent and indeterminate', 'consistent indeterminate', 'indeterminate', 'dependent', 'consistent dependent'],
        SI: ['si', 'incompatible', 'inconsistent']
      },
      pista: 'Compara les raons $\\dfrac{a}{a\'}$, $\\dfrac{b}{b\'}$ i $\\dfrac{c}{c\'}$, o calcula el determinant de la matriu de coeficients.',
      explica: function () {
        var hh = S.expr('Sistema', S.sisTex(S.matDe(A), B, ['x', 'y']));
        hh += S.paso(1, 'Calculem els rangs amb el mètode de Gauss.' +
          KD('\\operatorname{rg}(A) = ' + D.rA + ', \\quad \\operatorname{rg}(A|B) = ' + D.rAb + ', \\quad n = ' + D.n));
        hh += S.paso(2, D.texto, 'ap-paso-clave');
        if (D.tipo === 'SCD') hh += S.expr('Solució', D.solTex);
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
    var metodo = eligeDe(rnd, ['substitució', 'reducció', 'igualació']);
    return {
      tipo: 'resolver2',
      titulo: 'Resol un sistema 2×2',
      enun: 'Resol pel mètode de <b>' + metodo + '</b>:' + KD(S.sisTex(S.matDe(A), B, ['x', 'y'])),
      pide: 'Escriu els dos valors separats per un espai, primer $x$ i després $y$. Exemple: <code>3 -2</code>',
      modo: 'lista',
      valores: [x, y],
      pista: 'Amb el mètode de ' + metodo + ' arribes a una equació amb una sola incògnita; després substitueix per a trobar l\'altra.',
      explica: function () {
        var Ma = S.matDe(A), Bf = B.map(function (u) { return fr(u); });
        var res = metodo === 'substitució' ? S.sustitucion(Ma, Bf, { despejar: 'x', desde: 0 })
          : (metodo === 'igualació' ? S.igualacion(Ma, Bf, { despejar: 'y' })
            : S.reduccion(Ma, Bf, { eliminar: 'x' }));
        var hh = '';
        res.pasos.forEach(function (p, i) { hh += S.paso(i + 1, p.desc + (p.tex ? KD(p.tex) : '')); });
        hh += S.expr('Solució', 'x = ' + x + ', \\quad y = ' + y);
        hh += S.plano({
          W: 720, H: 520,
          rectas: [
            { a: a, b: b, c: B[0], color: COL.azulOsc, etiqueta: '(1)' },
            { a: a2, b: b2, c: B[1], color: COL.rojo, etiqueta: '(2)' }
          ],
          puntos: [{ x: x, y: y, etiqueta: 'solució (' + x + ', ' + y + ')', color: COL.verde }],
          label: 'Les dues rectes del sistema i el seu punt de tall',
          cap: 'La solució del sistema és el punt on es tallen les dues rectes.'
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
      titulo: 'Sistema 3×3 pel mètode de Gauss',
      enun: 'Resol pel mètode de Gauss:' + KD(S.sisTex(M, B, ['x', 'y', 'z'])),
      pide: 'Escriu els tres valors separats per espais, en l\'ordre $x$, $y$, $z$. Exemple: <code>1 -2 3</code>',
      modo: 'lista',
      valores: [x, y, z],
      pista: 'Escriu la matriu ampliada i fes zeros per sota de la diagonal amb operacions $F_i \\to F_i - k F_j$.',
      explica: function () {
        var Bf = B.map(function (u) { return fr(u); });
        var res = S.resuelve(M, Bf, ['x', 'y', 'z']);
        var hh = S.expr('Matriu ampliada', res.matrizTex);
        res.pasos.forEach(function (p, i) {
          hh += S.paso(i + 1, p.desc + (p.op ? ' &nbsp; ' + K(p.op) : '') + KD(S.matTex(p.M, { aug: 1 })));
        });
        hh += S.paso(res.pasos.length + 1, res.texto, 'ap-paso-clave');
        hh += S.expr('Solució', 'x = ' + x + ', \\quad y = ' + y + ', \\quad z = ' + z);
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
      titulo: 'Rang d\'una matriu',
      enun: 'Calcula el rang d\'aquesta matriu:' + KD(S.matTex(M)),
      pide: 'Escriu un nombre enter: 0, 1, 2 o 3.',
      modo: 'lista',
      valores: [rg],
      pista: 'Escalona la matriu per Gauss: el rang és el nombre de files no nul·les que queden (nombre de pivots).',
      explica: function () {
        var G = S.gauss(M, {});
        var hh = '';
        G.pasos.forEach(function (p, i) {
          hh += S.paso(i + 1, p.desc + (p.op ? ' &nbsp; ' + K(p.op) : '') + KD(S.matTex(p.M)));
        });
        hh += S.paso(G.pasos.length + 1,
          'Hi ha <strong>' + rg + '</strong> pivot' + (rg === 1 ? '' : 's') + ', així que ' +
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
      titulo: 'Vèrtexs d\'un recinte',
      enun: 'Quants <b>vèrtexs</b> té el recinte definit per aquest sistema d\'inequacions?' +
        KD('\\left\\{\\begin{array}{l}' + L.map(function (I) { return S.inecTex(I); }).join(' \\\\ ') + '\\end{array}\\right.'),
      pide: 'Escriu un nombre enter.',
      modo: 'lista',
      valores: [V.length],
      pista: 'Els vèrtexs són els talls de dues fronteres que a més compleixen totes les altres condicions. ' +
        'Dibuixa el recinte: en el primer quadrant, amb dues restriccions, sol ser un triangle o un quadrilàter.',
      explica: function () {
        var hh = S.tabla(['Vèrtex', 'Coordenades exactes'], V.map(function (p, i) {
          return ['$V_{' + (i + 1) + '}$', '$' + p.tex + '$'];
        }), { thPrimera: false });
        hh += S.plano({
          W: 720, H: 520,
          regiones: [{ inecs: L, color: COL.verde, alfa: 0.22, etiqueta: 'recinte' }],
          rectas: L.map(function (I) { return frontera(I, COL.azul); }),
          puntos: V.map(function (p, i) { return { x: p.xv, y: p.yv, etiqueta: 'V' + (i + 1), color: COL.azulOsc }; }),
          label: 'Recinte factible de la qüestió',
          cap: 'El recinte és un polígon amb ' + V.length + ' vèrtexs.'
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
      titulo: 'Semiplà i punt',
      enun: 'El punt ' + K('(' + x0 + ', ' + y0 + ')') + ' compleix la inequació ' + K(S.inecTex(I)) + '?',
      pide: 'Escriu <code>sí</code> o <code>no</code>.',
      modo: 'texto',
      clave: ok ? 'SI' : 'NO',
      alias: {
        SI: ['si', 'sí', 'cumple', 'verdadero', 'v', 'yes', 'y', 'true', 'compleix', 'cert', 'it does'],
        NO: ['no', 'falso', 'f', 'no compleix', 'fals', 'false', 'no compleix', 'it does not']
      },
      pista: 'Substitueix les coordenades del punt en el primer membre i compara amb el segon.',
      explica: function () {
        var val = I.a.por(fr(x0)).mas(I.b.por(fr(y0)));
        var hh = S.paso(1, 'Substituïm el punt en el primer membre.' +
          KD(fTex(I.a) + '\\cdot(' + x0 + ') + ' + fTex(I.b) + '\\cdot(' + y0 + ') = ' + fTex(val)));
        hh += S.paso(2, 'Comparem: ' + K(fTex(val) + ' ' + RELTEX[I.rel] + ' ' + fTex(I.c)) + ' és ' +
          (ok ? '<strong>cert</strong>: el punt sí que compleix la inequació.'
            : '<strong>fals</strong>: el punt no compleix la inequació.'), 'ap-paso-clave');
        hh += S.plano({
          W: 720, H: 520,
          regiones: [{ inecs: [I], color: COL.azul, alfa: 0.22 }],
          rectas: [frontera(I, COL.azulOsc, S.rectaTex({ a: I.a, b: I.b, c: I.c }))],
          puntos: [{ x: x0, y: y0, etiqueta: 'P(' + x0 + ', ' + y0 + ')', color: ok ? COL.verde : COL.rojo }],
          label: 'Semiplà i punt de prova',
          cap: 'El punt està ' + (ok ? 'dins' : 'fora') + ' de la zona ombrejada.'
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
      titulo: 'Sistema no lineal',
      enun: 'Quantes solucions reals té aquest sistema?' + KD(N.sistemaTex),
      pide: 'Escriu un nombre enter: 0, 1 o 2.',
      modo: 'lista',
      valores: [N.soluciones.length],
      pista: 'Aïlla una incògnita en l\'equació lineal, substitueix en l\'altra i estudia el signe del ' +
        'discriminant de l\'equació de segon grau que queda.',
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
          txt: 'En una excursió al museu entren ' + T + ' persones i es paguen ' + Rr + ' € en total. ' +
            'L\'entrada d\'adult costa ' + pa + ' € i la de nen, ' + pn + ' €. ' +
            'Quants adults i quants nens han entrat?',
          incog: 'x = nombre d\'adults, y = nombre de nens',
          sisA: [[1, 1], [pa, pn]], sisB: [T, Rr],
          val: [adultos, ninos],
          orden: 'primer els adults i després els nens'
        };
      },
      function () {
        var gall = dado(rnd, 4, 15), con = dado(rnd, 3, 12);
        return {
          txt: 'En un corral hi ha gallines i conills. Es compten ' + (gall + con) + ' caps i ' +
            (2 * gall + 4 * con) + ' potes. Quantes gallines i quants conills hi ha?',
          incog: 'x = nombre de gallines, y = nombre de conills',
          sisA: [[1, 1], [2, 4]], sisB: [gall + con, 2 * gall + 4 * con],
          val: [gall, con],
          orden: 'primer les gallines i després els conills'
        };
      },
      function () {
        var a = dado(rnd, 5, 30), b = dado(rnd, 1, 20);
        return {
          txt: 'La suma de dos nombres és ' + (a + b) + ' i la seva diferència és ' + (a - b) + '. ' +
            'Quins són aquests dos nombres?',
          incog: 'x = nombre més gran, y = nombre més petit',
          sisA: [[1, 1], [1, -1]], sisB: [a + b, a - b],
          val: [a, b],
          orden: 'primer el major i després el menor'
        };
      }
    ];
    var P = plantillas[Math.floor(rnd() * plantillas.length) % plantillas.length]();
    return {
      tipo: 'problema',
      titulo: 'Problema contextualitzat',
      enun: '<p>' + P.txt + '</p>',
      pide: 'Escriu els dos nombres separats per un espai (' + P.orden + '). Exemple: <code>7 5</code>',
      modo: 'lista',
      valores: P.val,
      pista: 'Tria les incògnites (' + P.incog + '), tradueix cada frase de l\'enunciat en una equació i resol el sistema.',
      explica: function () {
        var M = S.matDe(P.sisA), Bf = P.sisB.map(function (u) { return fr(u); });
        var hh = S.paso(1, 'Triem les incògnites: ' + P.incog + '.');
        hh += S.paso(2, 'Traduïm l\'enunciat al llenguatge algebraic.' + KD(S.sisTex(M, P.sisB, ['x', 'y'])));
        var res = S.reduccion(M, Bf, { eliminar: 'x' });
        res.pasos.forEach(function (p, i) { hh += S.paso(i + 3, p.desc + (p.tex ? KD(p.tex) : '')); });
        hh += S.paso(res.pasos.length + 3,
          'Interpretem el resultat en el context (' + P.incog + '):<br>' +
          K('x = ' + P.val[0] + ', \\; y = ' + P.val[1]) + '.', 'ap-paso-clave');
        return hh;
      }
    };
  }

  function generaCuestion(tipo, semilla, indice) {
    var rnd = mulberry32((semilla * 7919 + indice * 104729) | 0);
    var t = tipo;
    var lista = t === 'aleatorio' ? CLAVES_Q : (grupoQ(t) ? grupoQ(t).tipos : null);
    if (lista) t = lista[Math.floor(rnd() * lista.length) % lista.length];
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
        return { ok: false, leido: null, msg: 'No he entès la teva resposta. ' + Q.pide };
      }
      return { ok: clave === Q.clave, leido: clave };
    }
    /* Se aceptan «3 -2», «3; -2», «3, -2» y el par entre paréntesis «(3,-2)» */
    var trozos = s.replace(/^\((.*)\)$/, '$1').split(/\s*;\s*|,\s+|\s+/).filter(function (u) { return u !== ''; });
    if (trozos.length === 1 && Q.valores.length > 1 && trozos[0].indexOf(',') >= 0) {
      trozos = trozos[0].split(',').filter(function (u) { return u !== ''; });
    }
    var nums;
    try {
      nums = trozos.map(function (u) { return num(S.fracDe(u)); });
    } catch (e) {
      return { ok: false, leido: null, msg: 'No he sabut llegir la teva resposta. ' + Q.pide };
    }
    if (nums.length !== Q.valores.length) {
      return {
        ok: false, leido: nums.map(function (u) { return S.nc(u, 4); }).join(', '),
        msg: 'Has escrit ' + nums.length + (nums.length === 1 ? ' valor' : ' valors') + ' i fan falta ' +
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

    return S.shell(node, 'Autoavaluació del tema',
      'Un generador de qüestions de <b>tot el tema</b>: classificar un sistema, resoldre un 2×2, Gauss 3×3, ' +
      'rang d\'una matriu, recintes d\'inequacions, semiplans, sistemes no lineals i problemes ' +
      'contextualitzats. La <b>llavor</b> fixa les qüestions: amb la mateixa llavor i el mateix nombre de ' +
      'qüestió sempre surt el mateix, així que tota la classe pot treballar amb la llavor que digui el ' +
      'professor. Escriu la resposta a la casella (els nombres, separats per espais; les classificacions, ' +
      'com <code>SCD</code>, <code>SCI</code> o <code>SI</code>) i es corregeix a l\'instant. ' +
      'Fes clic a <b>Següent qüestió</b> per avançar i <b>Mostra la solució</b> només després d\'intentar-ho.',
      [
        {
          id: 'tipo', label: 'Tipus de qüestió', type: 'select', value: 'aleatorio',
          options: [{ value: 'aleatorio', label: 'Aleatori (tot el tema)' }].concat(TIPOS_Q, GRUPOS_Q)
        },
        { id: 'semilla', label: 'Llavor', type: 'number', value: 2026, min: 1, max: 9999, step: 1 },
        { id: 'resp', label: 'La teva resposta', type: 'text', value: '', place: 'escriu aquí', ancho: '11rem' },
        {
          id: 'bSig', type: 'button', label: 'Següent qüestió',
          click: function (c) { indice++; reinicia(c); }
        },
        { id: 'bVer', type: 'button', label: 'Mostra la solució', click: function () { verSol = true; } },
        {
          type: 'presets', list: [
            {
              label: 'Qüestió anterior', title: 'Torna a la qüestió anterior de la mateixa llavor',
              apply: function (c) { indice = Math.max(1, indice - 1); reinicia(c); }
            },
            {
              label: 'Reinicia el marcador', title: 'Posa a zero els encerts i torna a la primera qüestió',
              apply: function (c) { marcador = {}; indice = 1; reinicia(c); }
            },
            {
              label: 'Llavor nova a l\'atzar', title: 'Canvia la llavor i comença una altra tanda',
              apply: function (c) { c.semilla.value = String(1 + Math.floor(Math.random() * 9999)); indice = 1; reinicia(c); }
            },
            {
              label: 'Repàs de sistemes lineals', title: 'Només classificació, 2×2 i Gauss',
              apply: function (c) { c.tipo.value = 'lineales'; indice = 1; reinicia(c); }
            },
            {
              label: 'Repàs d\'inequacions', title: 'Només recintes i semiplans',
              apply: function (c) { c.tipo.value = 'inecuaciones'; indice = 1; reinicia(c); }
            },
            {
              label: 'Repàs de sistemes no lineals', title: 'Només sistemes no lineals',
              apply: function (c) { c.tipo.value = 'nolineal'; indice = 1; reinicia(c); }
            }
          ]
        }
      ],
      seguro(function (v) {
        var semilla = Math.max(1, Math.min(9999, Math.round(Number(v.semilla) || 2026)));
        var tipo = v.tipo || 'aleatorio';
        var Q = generaCuestion(tipo, semilla, indice);

        var h = '<div class="ap-enun"><b>Qüestió ' + indice + ' · ' + S.esc(Q.titulo) + '</b>' +
          '<div class="sysc-semilla">llavor ' + semilla + ' · qüestió ' + indice +
          ' &nbsp;·&nbsp; identificador ' + S.esc(Q.clavePregunta) + '</div>' +
          Q.enun + '</div>';
        h += aviso('<b>Què es demana:</b> ' + Q.pide);

        var res = corrigeQ(Q, v.resp);
        if (res) {
          if (res.msg) {
            h += cajas([{ clase: 'eq-ko', html: res.msg }]);
          } else {
            marcador[Q.clavePregunta] = res.ok;
            h += cajas([{
              clase: res.ok ? 'eq-ok' : 'eq-ko',
              html: '<b>' + (res.ok ? 'Correcte' : 'Encara no') + '</b><br>He llegit: <code>' +
                S.esc(String(res.leido)) + '</code><br><span class="ap-nota">' +
                (res.ok ? 'La resposta coincideix amb la de l\'applet.'
                  : 'Revisa els signes i l\'ordre dels valors. Pista: ' + Q.pista) + '</span>'
            }]);
          }
        } else {
          h += nota('<b>Pista:</b> ' + Q.pista);
        }

        if (verSol) {
          h += sub('Solució raonada');
          h += Q.explica();
        }

        var claves = Object.keys(marcador);
        var aciertos = claves.filter(function (k) { return marcador[k]; }).length;
        var pct = claves.length ? Math.round(100 * aciertos / claves.length) : 0;
        h += S.resultado(aciertos + ' / ' + claves.length, 'qüestions encertades');
        h += S.kvs([
          'Llavor: ' + semilla,
          'Qüestió: ' + indice,
          'Tipus: ' + nombreTipo(tipo),
          'Contestades: ' + claves.length,
          'Encerts: ' + aciertos,
          'Percentatge: ' + pct + ' %'
        ]);
        h += nota('El marcador compta cada qüestió una sola vegada: si corregeixes la resposta, es desa ' +
          'l\'últim resultat. Canvia la llavor per practicar amb una tanda completament nova.');
        return h;
      }, 'Escriu la resposta tal com es demana a dalt: els nombres separats per espais (<code>3 -2</code>) ' +
        'o la classificació en lletres (<code>SCD</code>).'));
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
        g: 'Càrrega', n: 'El KaTeX està disponible a la pàgina',
        esperado: 'window.katex definit', v: !!window.katex, opc: true,
        avisa: 'Sense KaTeX les fórmules es veuen com a text pla, però els càlculs continuen sent correctes.'
      },
      { g: 'Càrrega', n: 'Nucli sys-applets.js', esperado: 'window.SYS amb shell i Frac', v: !!(S.shell && S.Frac) },
      { g: 'Càrrega', n: 'Capa lineal sys-applets-lin.js', esperado: 'S.lineal = true', v: S.lineal === true },
      {
        g: 'Càrrega', n: 'Mòdul A (apartats 4.1 a 4.6)', esperado: 'S.extraA = true', v: S.extraA === true, opc: true,
        avisa: 'Aquest mòdul es carrega en les pàgines dels apartats 4.1 a 4.6; si estàs en una altra pàgina és normal que no aparegui.'
      },
      {
        g: 'Càrrega', n: 'Mòdul B (apartats 4.7 a 4.11)', esperado: 'S.extraB = true', v: S.extraB === true, opc: true,
        avisa: 'Aquest mòdul es carrega en les pàgines dels apartats 4.7 a 4.11; si estàs en una altra pàgina és normal que no aparegui.'
      },
      { g: 'Càrrega', n: 'Mòdul C (apartats 4.12 a 4.14)', esperado: 'S.extraC = true', v: S.extraC === true },
      {
        g: 'Lectura', n: 'Lectura d\'una equació', esperado: '2x-3y=5 → coeficients 2 i −3',
        v: ok(function () {
          var E = S.parseEcu('2x-3y=5', ['x', 'y']);
          return E.coef[0].val() === 2 && E.coef[1].val() === -3 && E.b.val() === 5;
        })
      },
      {
        g: 'Lectura', n: 'Ordre lliure i parèntesi', esperado: '2(x-1)+y=4 → 2x+y=6',
        v: ok(function () {
          var E = S.parseEcu('2(x-1)+y=4', ['x', 'y']);
          return E.coef[0].val() === 2 && E.coef[1].val() === 1 && E.b.val() === 6;
        })
      },
      {
        g: 'Lectura', n: 'Lectura d\'una inequació', esperado: '2x-3y<=6 → a=2, b=−3, c=6',
        v: ok(function () {
          var I = S.parseInec('2x-3y<=6');
          return I.a.val() === 2 && I.b.val() === -3 && I.c.val() === 6 && I.rel === '<=';
        })
      },
      {
        g: 'Àlgebra', n: 'Sistema 2×2 compatible determinat', esperado: 'x = 2, y = 1',
        v: ok(function () {
          var D = S.resuelve(S.matDe([[1, 1], [2, -1]]), [new F(3), new F(3)], ['x', 'y']);
          return D.tipo === 'SCD' && D.sol[0].val() === 2 && D.sol[1].val() === 1;
        })
      },
      {
        g: 'Àlgebra', n: 'Sistema incompatible', esperado: 'tipus SI',
        v: ok(function () {
          return S.discute(S.matDe([[1, 1], [2, 2]]), [new F(1), new F(5)], ['x', 'y']).tipo === 'SI';
        })
      },
      {
        g: 'Àlgebra', n: 'Sistema compatible indeterminat', esperado: 'tipus SCI, 1 grau de llibertat',
        v: ok(function () {
          var D = S.discute(S.matDe([[1, 1], [2, 2]]), [new F(3), new F(6)], ['x', 'y']);
          return D.tipo === 'SCI' && D.gl === 1;
        })
      },
      {
        g: 'Àlgebra', n: 'Gauss en un 3×3', esperado: 'rang 3 i solució única',
        v: ok(function () {
          var M = S.matDe([[1, 1, 1], [1, -1, 2], [2, 1, -1]]);
          var D = S.resuelve(M, [new F(6), new F(5), new F(1)], ['x', 'y', 'z']);
          return D.rA === 3 && D.tipo === 'SCD' && D.gauss.pasos.length > 1;
        })
      },
      {
        g: 'Àlgebra', n: 'Determinant 3×3 (Sarrus)', esperado: 'det = 1',
        v: ok(function () { return S.det(S.matDe([[1, 2, 3], [0, 1, 4], [5, 6, 0]])).val() === 1; })
      },
      {
        g: 'Àlgebra', n: 'Rang d\'una matriu amb files proporcionals', esperado: 'rang 1',
        v: ok(function () { return S.rango(S.matDe([[1, 2, 3], [2, 4, 6], [-1, -2, -3]])) === 1; })
      },
      {
        g: 'Àlgebra', n: 'Mètode de reducció amb m.c.m.', esperado: 'x = 2, y = 3',
        v: ok(function () {
          var Rd = S.reduccion(S.matDe([[2, 3], [3, -1]]), [new F(13), new F(3)], { eliminar: 'x' });
          return Rd.tipo === 'SCD' && Rd.sol[0].val() === 2 && Rd.sol[1].val() === 3;
        })
      },
      {
        g: 'Geometria', n: 'Tall de dues rectes', esperado: 'punt (2, 1)',
        v: ok(function () {
          var c = S.corte({ a: 1, b: 1, c: 3 }, { a: 2, b: -1, c: 3 });
          return c.tipo === 'punto' && c.x.val() === 2 && c.y.val() === 1;
        })
      },
      {
        g: 'Geometria', n: 'Vèrtexs d\'un recinte triangular', esperado: '3 vèrtexs exactes',
        v: ok(function () { return S.vertices(S.parseInecs('x>=0\ny>=0\nx+y<=6')).length === 3; })
      },
      {
        g: 'Geometria', n: 'Vèrtexs amb coordenades fraccionàries', esperado: 'apareix una fracció',
        v: ok(function () {
          var V = S.vertices(S.parseInecs('x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'));
          return V.some(function (p) { return p.x.d !== 1n || p.y.d !== 1n; });
        })
      },
      {
        g: 'Geometria', n: 'Recinte fitat i no fitat', esperado: 'true i false',
        v: ok(function () {
          return S.recintoAcotado(S.parseInecs('x>=0\ny>=0\nx+y<=6')) === true &&
            S.recintoAcotado(S.parseInecs('x>=0\ny>=0\nx+y>=4')) === false;
        })
      },
      {
        g: 'Geometria', n: 'Optimització sobre els vèrtexs', esperado: 'màxim F = 18 en (0, 6)',
        v: ok(function () {
          var E = S.evalObjetivo(S.parseInecs('x>=0\ny>=0\nx+y<=6'), { p: 1, q: 3 });
          return E.max.valor.val() === 18 && E.max.x.val() === 0 && E.max.y.val() === 6;
        })
      },
      {
        g: 'Geometria', n: 'Punt dins d\'un semiplà', esperado: '(0,0) compleix 2x−3y≤6',
        v: ok(function () { return S.cumple(S.parseInec('2x-3y<=6'), 0, 0) === true; })
      },
      {
        g: 'No lineals', n: 'Reconeixement d\'una circumferència', esperado: 'centre (0,0), radio 5',
        v: ok(function () {
          var C = S.curva('x^2+y^2=25');
          return C.tipo === 'circunferencia' && Math.abs(C.radio - 5) < 1e-9;
        })
      },
      {
        g: 'No lineals', n: 'Recta i paràbola', esperado: '2 solucions',
        v: ok(function () { return S.noLineal('y=x^2-1', 'y=2x+2').soluciones.length === 2; })
      },
      {
        g: 'No lineals', n: 'Recta tangent a una paràbola', esperado: '1 solució',
        v: ok(function () { return S.noLineal('y=x^2', 'y=2x-1').soluciones.length === 1; })
      },
      {
        g: 'No lineals', n: 'Sistema sense solució real', esperado: '0 solucions',
        v: ok(function () { return S.noLineal('y=x^2+2', 'y=x-1').soluciones.length === 0; })
      },
      {
        g: 'No lineals', n: 'Hipèrbola xy = 6 amb una recta', esperado: '2 solucions',
        v: ok(function () { return S.noLineal('xy=6', 'x+y=5').soluciones.length === 2; })
      },
      {
        g: 'Figures', n: 'S.plano genera un SVG gran', esperado: 'viewBox de 760×540',
        v: ok(function () {
          var svg = S.plano({ W: 760, H: 540, rectas: [{ a: 1, b: 1, c: 3 }] });
          return svg.indexOf('viewBox="0 0 760 540"') > 0 && svg.indexOf('<svg') >= 0;
        })
      },
      {
        g: 'Figures', n: 'Regions ombrejades', esperado: 'polígon amb transparència',
        v: ok(function () {
          var svg = S.plano({ regiones: [{ inecs: S.parseInecs('x>=0\ny>=0\nx+y<=6') }] });
          return svg.indexOf('fill-opacity') > 0 && svg.indexOf('<polygon') > 0;
        })
      },
      {
        g: 'Applets', n: 'Els set applets del mòdul C estan registrats',
        esperado: 'semiplano, recinto, optimiza, noLinealGraf, noLinealPaso, autoevaluacion, diagnostico',
        v: ['semiplano', 'recinto', 'optimiza', 'noLinealGraf', 'noLinealPaso', 'autoevaluacion', 'diagnostico']
          .every(function (k) { return typeof R[k] === 'function'; })
      },
      {
        g: 'Applets', n: 'Missatges d\'error didàctics', esperado: 'una entrada mal escrita avisa a l\'alumne',
        v: ok(function () {
          try { S.parseInec('2x-3y'); return false; } catch (e) {
            return /desigualdad|Escribe|escribe/.test(e.message);
          }
        })
      }
    ];
  }

  R.diagnostico = function (node) {
    return S.shell(node, 'Diagnòstic del motor',
      'Aquesta fitxa comprova que el tema ha carregat bé i que el motor de càlcul respon. La primera part ' +
      'diu quins arxius s\'han carregat (nucli, capa d\'àlgebra lineal i mòduls A, B i C d\'applets). ' +
      'La segona executa comprovacions internes: lectura d\'equacions i inequacions, Gauss, rangs, ' +
      'determinants, vèrtexs de recintes, optimització i sistemes no lineals. ' +
      'Si alguna fila surt en vermell, reviseu l\'ordre dels <code>&lt;script&gt;</code> a ' +
      '<code>assets/_scripts.html</code>: primer <code>sys-applets.js</code>, després ' +
      '<code>sys-applets-lin.js</code> i finalment els mòduls.',
      [
        { id: 'soloFallos', label: 'Mostra només el que falla', type: 'check', value: false },
        { id: 'verAvisos', label: 'Mostra els avisos registrats', type: 'check', value: true },
        {
          type: 'presets', list: [
            { label: 'Repeteix les comprovacions', title: 'Torna a executar tota la bateria', apply: function () {} },
            {
              label: 'Mostra-ho tot', title: 'Mostra també les comprovacions correctes',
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

        h += S.resultado(bien + ' / ' + oblig.length, 'comprovacions essencials superades');
        h += cajas([{
          clase: mal === 0 ? 'eq-ok' : 'eq-ko',
          html: mal === 0
            ? '<b>Tot correcte</b><br>El nucli, la capa d\'àlgebra lineal i els applets responen com s\'espera.' +
              (ausentes ? '<br><span class=\"ap-nota\">Hi ha ' + ausentes + (ausentes === 1 ? ' element opcional sense carregar (fila marcada' : ' elements opcionals sense carregar (files marcades') +
                ' com a <em>opcional' + (ausentes === 1 ? '' : 's') + '</em>): no afecta els càlculs d\'aquesta pàgina.</span>' : '')
            : '<b>Hi ha ' + mal + (mal === 1 ? ' comprovació que no passa' : ' comprovacions que no passen') + '</b><br>' +
              'Les files en vermell de la taula indiquen quina part del motor no està disponible. ' +
              'El més habitual és que falti un fitxer o que l\'ordre de càrrega no sigui el correcte.'
        }]);

        var grupos = [];
        P.forEach(function (p) { if (grupos.indexOf(p.g) < 0) grupos.push(p.g); });
        grupos.forEach(function (g) {
          var filas = P.filter(function (p) { return p.g === g && (!v.soloFallos || !p.v); })
            .map(function (p) {
              var estado = p.v ? S.badge('correcte', 'si')
                : (p.opc ? S.badge('opcional: no carregat', 'info') : S.badge('falla', 'no'));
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
          h += S.tabla(['Comprovació', 'Resultat esperat', 'Estat'], filas, { thPrimera: false });
        });

        h += S.kvs([
          'Nucli: ' + (S.shell ? 'carregat' : 'absent'),
          'Capa lineal: ' + (S.lineal === true ? 'cargada' : 'ausente'),
          'Mòdul A: ' + (S.extraA === true ? 'carregat' : 'absent'),
          'Mòdul B: ' + (S.extraB === true ? 'carregat' : 'absent'),
          'Mòdul C: ' + (S.extraC === true ? 'carregat' : 'absent'),
          'Comprovacions essencials: ' + bien + ' correctes, ' + mal + ' amb fallada',
          'Elements opcionals sense carregar: ' + ausentes
        ]);

        if (v.verAvisos) {
          var log = (S.log || []);
          h += sub('Avisos registrats pels applets d\'aquesta pàgina');
          if (!log.length) {
            h += aviso('Cap applet ha registrat errors en aquesta pàgina.');
          } else {
            h += S.tabla(['Applet', 'Avís'], log.slice(-12).map(function (e) {
              return [S.esc(String(e.applet)), S.esc(String(e.error))];
            }), { thPrimera: false });
            h += nota('Els avisos solen venir d\'entrades escrites a mig fer mentre es tecleja: no són ' +
              'errors del motor si desapareixen en completar l\'expressió.');
          }
        }
        return h;
      }, 'Si aquesta fitxa no es dibuixa, el problema és al mateix nucli: revisa la consola del navegador.'));
  };

  /* ==================================================================
     9 · registro terminado
     ================================================================== */
  S.extraC = true;
  if (S.monta) S.monta();
})();
