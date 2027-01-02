/* =====================================================================
   mtx-applets-c.js · Módulo C del Tema 1 “Matrices”
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/matrices/assets/mtx-applets-c.js

   Cubre los apartados 1.11, 1.12 y 1.13 del tema:

     1.11  Combinaciones lineales de filas. Filas dependientes e
           independientes.
     1.12  Rango de una matriz. Invariancia del rango frente a las
           operaciones elementales.
     1.13  Método de Gauss para el cálculo del rango. Rango de una
           matriz que depende de un parámetro.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (6)
   ---------------------------------------------------------------------
     combFilas    Combinaciones lineales de filas. El alumno elige los
                  coeficientes de F1 y F2 con dos deslizadores y ve
                  nacer la fila aF1 + bF2 elemento a elemento. En el
                  sentido contrario, escribe una tercera fila y el
                  applet averigua si es combinación lineal de las dos
                  primeras y con qué coeficientes exactos.
     dependencia  Filas dependientes e independientes. Sobre una matriz
                  editable dice qué filas aportan información nueva,
                  qué filas se pueden escribir en función de otras y
                  con qué combinación, escrita como igualdad
                  F_3 = 2F_1 - F_2.
     rango        Rango de una matriz: escalonado, filas con pivote,
                  filas nulas, y la cota rg(A) <= min(m, n) comparada
                  en una figura de barras con el número de filas y de
                  columnas.
     rangoLab     Laboratorio de operaciones elementales. El alumno
                  aplica las tres operaciones permitidas (cambiar dos
                  filas, multiplicar una fila por k distinto de 0,
                  sumar a una fila un múltiplo de otra) y comprueba
                  que el rango no cambia; además incluye la OPERACIÓN
                  PROHIBIDA (multiplicar una fila por 0), que sí puede
                  bajar el rango, para que se vea la diferencia.
     gaussRango   Método de Gauss para el rango, con dos modos:
                  · automático: todos los pasos en la notación
                    F_i -> F_i - k F_j, con los pivotes marcados,
                    recuento de filas nulas y rango;
                  · manual: el alumno propone la operación elemental,
                    el applet la valida, la aplica y le avisa si esa
                    operación no le acerca a la forma escalonada,
                    dándole además una pista del movimiento útil.
     rangoParam   Rango de una matriz con un parámetro k: valores
                  críticos exactos, tabla de casos con el rango de cada
                  uno, deslizador de k para ver el salto del rango y
                  recta de casos dibujada.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo  mtx-applets.js      (window.MTX)
     · la capa    mtx-applets-alg.js  (álgebra matricial exacta)

   De la capa de álgebra se usan literalmente, sin reimplementar nada:
     parseMat, matTxt, matTex, matDe, Mat, dimTex, dimTxt, matIgual,
     matNula, matIdentidad, matAleatoria, combFilas, filasIndependientes,
     rango, rangoPasos, gauss, opElemental, parseMatParam, evalMatParam,
     rangoParam, matParamTex, det, fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, txt, line, rect, circle, poly,
   leyenda, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DIDÁCTICOS Y DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con M.Frac (BigInt) de principio a fin: los
      coeficientes de una combinación lineal, los pivotes de Gauss y los
      valores críticos del parámetro salen como fracciones exactas
      (1/2, -5/3), nunca como decimales redondeados. La coma flotante
      solo se usa para colocar píxeles en las figuras.
   2. Matrices GRANDES: todas las matrices se muestran en display y con
      la clase .mtxc-caja, que fuerza celdas de fuente >= 20 px. Las
      figuras miden como poco 760 x 480 y sus rótulos van en negrita a
      19 px o más.
   3. Dentro de un <svg> NO hay KaTeX: en los <text> solo se escribe
      texto llano (“rg = 2”, “F3 = 2F1 - F2”, “k = -1/2” con el signo
      menos tipográfico U+2212). Las fórmulas bonitas van fuera del SVG.
   4. Convención española: coma decimal en los textos y {,} dentro de
      KaTeX (lo aportan M.nc y M.kf).
   5. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso explicativo
      dentro del applet, con un ejemplo copiable de entrada correcta.
   6. El título lo pone M.shell como “Applet · <titulo>”: los applets
      NO se numeran.

   Clases CSS propias: prefijo `mtxc-`, añadidas al final de
   mtx-applets.css sin tocar ninguna regla anterior.
   ===================================================================== */
(function () {
  'use strict';

  var M = window.MTX;
  if (!M) {
    if (window.console && console.error) {
      console.error('[matrices] mtx-applets-c.js needs mtx-applets.js loaded before.');
    }
    return;
  }

  var R = M.registry;
  var K = M.K, KD = M.KD, COL = M.COL;
  var Frac = M.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a la capa de álgebra: si falta, el aviso es claro. */
  function alg() {
    if (!M.parseMat || !M.rangoPasos || !M.opElemental) {
      throw Error('The matrix algebra layer (mtx-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    return M;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return alg().fracTex(f, true); }
  /* F_i -> F_i + k F_j:  « + 3 », « - \frac{1}{2} » o « + » si k = 1 */
  function sumaCoef(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' - ' : ' + ') + (abs === '1' ? '' : abs);
  }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function negF(f) { return (f.n < 0n) !== (f.d < 0n); }
  function igF(a, b) {
    if (a.irracional || b.irracional) return Math.abs(a.val() - b.val()) < 0.006;
    return a.cmp(b) === 0;
  }
  function numF(f) { return f.irracional ? f.val() : Number(f.n) / Number(f.d); }

  /* Fracción exacta en TEXTO LLANO, para los rótulos de los SVG:
     “8/5”, “−3/5”, “2”. Signo menos tipográfico U+2212. */
  function fracTxt(f) {
    if (f.irracional) return f.txt();
    var n = String(f.n), d = String(f.d), neg = false;
    if (n.charAt(0) === '-') { n = n.slice(1); neg = !neg; }
    if (d.charAt(0) === '-') { d = d.slice(1); neg = !neg; }
    return (neg ? '\u2212' : '') + n + (d === '1' ? '' : '/' + d);
  }
  /* Número corriente en texto llano con coma decimal y menos U+2212. */
  function numTxt(x) { return M.etq(x, 3); }

  /* Botones de escenario a partir de una lista { txt, tip, set, extra } */
  function chips(list) {
    return {
      type: 'presets',
      list: list.map(function (p) {
        return {
          label: p.txt, title: p.tip || '',
          apply: function (ctl) {
            Object.keys(p.set || {}).forEach(function (k) {
              var el = ctl[k];
              if (!el) return;
              if (el.type === 'checkbox') el.checked = !!p.set[k];
              else el.value = String(p.set[k]);
              if (typeof el._sincroniza === 'function') el._sincroniza();
            });
            if (p.extra) p.extra(ctl);
          }
        };
      })
    };
  }

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad mtxc-err">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
        return '<div class="mx-bad mtxc-err">' + M.esc(m) + '</div>';
      }
    };
  }

  /* Caja con rótulo (>= 16 px, negrita por CSS) y matriz en display,
     con celdas grandes: es el envoltorio estándar del módulo. */
  function caja(label, tex) {
    return '<div class="mtxc-caja">' + M.expr(label, tex) + '</div>';
  }
  function parrafo(html) { return '<p class="mtxc-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="mtxc-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="mtxc-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="mtxc-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="ap-ok mtxc-bien">' + html + '</p>'; }

  /* Nombre de fila en TeX y en texto llano. */
  function fTex(i) { return 'F_{' + (i + 1) + '}'; }
  function fTxt(i) { return 'F' + (i + 1); }
  /* Pasa los índices de fila de F1/F2 a F₁/F₂ en rótulos de texto llano. */
  var SUB_DIG = { '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084',
    '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089' };
  function subIndices(s) {
    return String(s).replace(/F(\d)/g, function (_, d) { return 'F' + (SUB_DIG[d] || d); });
  }

  /* ------------------------------------------------------------------
     Lectura de matrices con límites de tamaño y avisos didácticos.
     Se apoya en M.parseMat, que ya admite espacios, comas, tabuladores,
     “;” y saltos de línea, enteros, decimales y fracciones.
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Write the matrix by rows: <code>1 2 3; 4 5 6</code> ' +
    '(or one row per line).';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the ' +
        'rows with “;” or with a line break. For example: 1 2 3; 4 5 6.');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This applet works with a maximum of ' + maxF + ' rows and you have written ' + A.f +
        '. Remove a row: with ' + maxF + ' rows everything is much easier to see on screen.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This applet works with a maximum of ' + maxC + ' columns and you have written ' + A.c +
        '. Remove a column so the matrix looks large and readable.');
    }
    return A;
  }

  /* Lee UNA sola fila (una matriz 1×n). */
  function leeFila(txtIn, etiqueta, maxC) {
    var A = leeM(txtIn, etiqueta, 1, maxC || 6);
    if (A.f !== 1) {
      throw Error(etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1) + ' is a single row: ' +
        'write its elements separated by spaces, for example 1 2 3.');
    }
    return A.a[0];
  }

  /* Matriz (objeto Mat) construida a partir de varias filas de Frac. */
  function deFilas(filas) { return new (alg().Mat)(filas.map(function (f) { return f.slice(); })); }

  /* TeX de una combinación de filas: 2F_1 - \frac{1}{2}F_3 */
  function combTex(coefs, indices) {
    var s = '', primero = true;
    coefs.forEach(function (c, q) {
      if (c === null || c === undefined || cero(c)) return;
      var idx = indices ? indices[q] : q;
      var ab = negF(c) ? c.opuesto() : new Frac(c.n, c.d);
      var uno = (ab.n === 1n && ab.d === 1n);
      var signo = negF(c) ? (primero ? '-' : ' - ') : (primero ? '' : ' + ');
      s += signo + (uno ? '' : FT(ab)) + fTex(idx);
      primero = false;
    });
    return primero ? '0' : s;
  }
  /* La misma combinación en TEXTO LLANO, para los rótulos de los SVG. */
  function combTxt(coefs, indices) {
    var s = '', primero = true;
    coefs.forEach(function (c, q) {
      if (c === null || c === undefined || cero(c)) return;
      var idx = indices ? indices[q] : q;
      var ab = negF(c) ? c.opuesto() : new Frac(c.n, c.d);
      var uno = (ab.n === 1n && ab.d === 1n);
      var signo = negF(c) ? (primero ? '\u2212' : ' \u2212 ') : (primero ? '' : ' + ');
      s += signo + (uno ? '' : fracTxt(ab)) + fTxt(idx);
      primero = false;
    });
    return primero ? '0' : s;
  }

  /* ------------------------------------------------------------------
     FIGURA 1 · las filas de una matriz, en cajas grandes.
     filas = [{etq:'F1', vals:[Frac…], col, fondo, nota}]
     Todos los rótulos van en TEXTO LLANO (nunca TeX dentro del SVG).
     ------------------------------------------------------------------ */
  function figFilas(filas, opts) {
    opts = opts || {};
    var ncol = 0;
    filas.forEach(function (f) { ncol = Math.max(ncol, f.vals.length); });
    var cw = 106, ch = 64, x0 = 168, y0 = 118, dy = ch + 30;
    var notas = filas.some(function (f) { return !!f.nota; }) ? 320 : 60;
    var W = Math.max(760, x0 + ncol * cw + notas);
    var H = Math.max(480, y0 + filas.length * dy + 96);
    var b = M.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    b += M.txt(W / 2, 62, opts.titulo || 'The rows of the matrix', {
      size: 25, weight: 'bold', fill: COL.azulOsc
    });
    filas.forEach(function (f, i) {
      var y = y0 + i * dy;
      var col = f.col || COL.azul;
      b += M.txt(x0 - 30, y + ch * 0.68, f.etq, {
        size: 23, weight: 'bold', fill: col, anchor: 'end'
      });
      for (var j = 0; j < f.vals.length; j++) {
        b += M.rect(x0 + j * cw + 6, y, cw - 12, ch, f.fondo || '#f7fbff', col, { r: 9, sw: 2.2 });
        b += M.txt(x0 + j * cw + cw / 2, y + ch * 0.68, fracTxt(f.vals[j]), {
          size: 25, weight: 'bold', fill: COL.texto
        });
      }
      if (f.nota) {
        b += M.txt(x0 + f.vals.length * cw + 24, y + ch * 0.68, f.nota, {
          size: 20, weight: 'bold', fill: col, anchor: 'start'
        });
      }
    });
    if (opts.pie) {
      b += M.txt(W / 2, H - 42, opts.pie, { size: 20, weight: 'bold', fill: COL.gris });
    }
    return M.svgWrap(b, W, H, opts.label || 'Rows of a matrix', opts.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 2 · barras comparativas (rango frente a filas y columnas).
     items = [{etq:'filas m', valor:3, col}]
     ------------------------------------------------------------------ */
  function figBarras(items, opts) {
    opts = opts || {};
    var maxv = 1, i;
    items.forEach(function (it) { maxv = Math.max(maxv, it.valor); });
    var x0 = 300, dy = 92, y0 = 128;
    var W = 960;
    var H = Math.max(480, y0 + items.length * dy + 90);
    var largo = W - x0 - 140;
    var b = M.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    b += M.txt(W / 2, 62, opts.titulo || 'Comparison', { size: 25, weight: 'bold', fill: COL.azulOsc });
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      var y = y0 + i * dy;
      var w = Math.max(6, largo * it.valor / maxv);
      b += M.txt(x0 - 26, y + 34, it.etq, { size: 21, weight: 'bold', fill: COL.texto, anchor: 'end' });
      b += M.rect(x0, y, largo, 52, '#f4f8fb', COL.guia, { r: 8, sw: 1.4 });
      b += M.rect(x0, y, w, 52, it.col || COL.azul, 'none', { r: 8, op: 0.85 });
      b += M.txt(x0 + w + 22, y + 34, String(it.valor), {
        size: 24, weight: 'bold', fill: it.col || COL.azul, anchor: 'start'
      });
    }
    if (opts.pie) {
      b += M.txt(W / 2, H - 40, opts.pie, { size: 20, weight: 'bold', fill: COL.gris });
    }
    return M.svgWrap(b, W, H, opts.label || 'Comparison bars', opts.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 3 · recta de casos del parámetro k.
     criticos = [{valor:Frac, rango:int}] (ordenados), generico = int.
     Las posiciones NO son a escala: se reparten a intervalos iguales
     para que los rótulos nunca se pisen.
     ------------------------------------------------------------------ */
  function figRectaK(criticos, generico, kv, letra) {
    letra = letra || 'k';
    var W = 980, H = 480, y = 268;
    var xi = 96, xf = W - 96;
    var b = M.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    b += M.txt(W / 2, 62, 'Cases for the parameter ' + letra + ' and rank in each one', {
      size: 25, weight: 'bold', fill: COL.azulOsc
    });
    b += M.line(xi, y, xf, y, COL.eje, 3.2);
    b += M.poly([[xf, y], [xf - 20, y - 10], [xf - 20, y + 10]], COL.eje, COL.eje, 1);
    b += M.txt(xf + 4, y - 22, letra, { size: 22, weight: 'bold', fill: COL.eje, anchor: 'end' });

    var n = criticos.length;
    var pos = [], i;
    for (i = 0; i < n; i++) pos.push(xi + (xf - xi) * (i + 1) / (n + 1));

    /* zonas: rango genérico */
    var zonas = [];
    for (i = 0; i <= n; i++) {
      var a = (i === 0) ? xi : pos[i - 1];
      var c = (i === n) ? xf - 24 : pos[i];
      zonas.push((a + c) / 2);
    }
    zonas.forEach(function (x) {
      b += M.txt(x, y + 62, 'rank = ' + generico, { size: 22, weight: 'bold', fill: COL.verde });
    });

    for (i = 0; i < n; i++) {
      b += M.line(pos[i], y - 44, pos[i], y + 22, COL.rojo, 2.6, '6 5');
      b += M.circle(pos[i], y, 11, COL.rojo, '#ffffff', 3);
      b += M.txt(pos[i], y - 58, letra + ' = ' + fracTxt(criticos[i].valor), {
        size: 22, weight: 'bold', fill: COL.rojo
      });
      b += M.txt(pos[i], y - 96, 'rank = ' + criticos[i].rango, {
        size: 22, weight: 'bold', fill: COL.rojo
      });
    }
    if (!n) {
      b += M.txt(W / 2, y - 62, 'there is no critical value', {
        size: 22, weight: 'bold', fill: COL.gris
      });
    }

    /* marcador del valor actual del deslizador */
    var xk = null;
    for (i = 0; i < n; i++) if (kv !== null && igF(criticos[i].valor, kv)) xk = pos[i];
    if (xk === null && kv !== null) {
      var z = 0;
      for (i = 0; i < n; i++) if (numF(kv) > numF(criticos[i].valor)) z = i + 1;
      xk = zonas[z];
    }
    if (xk !== null) {
      b += M.poly([[xk, y + 108], [xk - 15, y + 138], [xk + 15, y + 138]], COL.morado, COL.morado, 1);
      b += M.txt(xk, y + 170, 'current ' + letra + ' = ' + fracTxt(kv), {
        size: 22, weight: 'bold', fill: COL.morado
      });
    }
    return M.svgWrap(b, W, H, 'Number line for the parameter ' + letra,
      'The red dots are the critical values: the rank drops there. Between them, the rank is the generic one.');
  }

  /* ------------------------------------------------------------------
     Utilidades de escalonado usadas por gaussRango en modo manual.
     ------------------------------------------------------------------ */
  function primerNoNulo(fila) {
    for (var j = 0; j < fila.length; j++) if (!cero(fila[j])) return j;
    return fila.length;              /* fila nula: “pivote en el infinito” */
  }
  function esEscalonada(A) {
    var ant = -1, i;
    for (i = 0; i < A.f; i++) {
      var p = primerNoNulo(A.a[i]);
      if (p === A.c) { ant = A.c; continue; }   /* nula: todo lo que siga debe ser nulo */
      if (p <= ant) return false;
      ant = p;
    }
    return true;
  }
  /* Cuántas parejas de filas están “desordenadas”: mide lo lejos que
     estamos de la forma escalonada. */
  function desorden(A) {
    var d = 0, i, j;
    for (i = 0; i < A.f; i++) {
      for (j = i + 1; j < A.f; j++) {
        var pi = primerNoNulo(A.a[i]), pj = primerNoNulo(A.a[j]);
        if (pj < A.c && pj <= pi) d++;
      }
    }
    return d;
  }
  /* Sugerencia del siguiente movimiento útil hacia la escalonada. */
  function sugerencia(A) {
    var i, j;
    for (i = 0; i < A.f; i++) {
      var pi = primerNoNulo(A.a[i]);
      for (j = i + 1; j < A.f; j++) {
        var pj = primerNoNulo(A.a[j]);
        if (pj === A.c) continue;
        if (pj < pi) {
          return 'row ' + (j + 1) + ' starts before row ' + (i + 1) + ': swap them with ' +
            K('F_{' + (i + 1) + '} \\leftrightarrow F_{' + (j + 1) + '}') + '.';
        }
        if (pj === pi) {
          var k = A.a[j][pj].entre(A.a[i][pi]);
          return 'make the element in row ' + (j + 1) + ', column ' + (pj + 1) + ' zero with ' +
            K('F_{' + (j + 1) + '} \\to F_{' + (j + 1) + '}' + sumaCoef(FT(k.opuesto())) + 'F_{' + (i + 1) + '}') + '.';
        }
      }
    }
    return '';
  }

  /* Aplica la operación PROHIBIDA (multiplicar una fila por 0). */
  function porCero(A, i) {
    var B = A.copia(), j;
    for (j = 0; j < B.c; j++) B.a[i][j] = F0();
    return B;
  }

  /* Lista de pasos de Gauss ya formateada, con matrices grandes. */
  function pasosGauss(G, desde) {
    var h = '';
    G.pasos.forEach(function (p, i) {
      if (desde && i < desde) return;
      var cuerpo = (p.op ? '<div class="mtxc-op">' + KD(p.op) + '</div>' : '') +
        '<div class="mtxc-caja">' + KD(alg().matTex(p.M)) + '</div>';
      h += M.paso(i === 0 ? 'start' : String(i), '<p>' + p.desc + '</p>' + cuerpo,
        i === 0 ? 'mtxc-paso0' : '');
    });
    return h;
  }

  /* Filas nulas de una matriz (índices desde 0). */
  function filasNulas(A) {
    var out = [], i, j, nula;
    for (i = 0; i < A.f; i++) {
      nula = true;
      for (j = 0; j < A.c; j++) if (!cero(A.a[i][j])) { nula = false; break; }
      if (nula) out.push(i);
    }
    return out;
  }

  /* Escenarios didácticos comunes (matrices con nombre). */
  var ESC = {
    maximo: '1 2 3; 0 1 4; 0 0 5',
    deficiente: '1 2 3; 2 4 6; 1 1 1',
    proporcionales: '1 2 3; 3 6 9',
    combinacion: '1 2 0; 0 1 1; 2 5 1',
    nula: '0 0 0; 0 0 0; 0 0 0',
    cuatro: '1 2 3 4; 2 4 6 8; 1 0 1 0; 3 2 5 4',
    fracciones: '1/2 1 3/2; 1 2 3; 0 1 -1'
  };

  /* ==================================================================
     1 · Tema 1.11 · combinaciones lineales de filas
     ================================================================== */
  R.combFilas = function (node) {
    return M.shell(node, 'Linear row combinations',
      'A <b>linear combination</b> of the rows ' + K('F_1') + ' and ' + K('F_2') + ' is a row of the form ' +
      K('aF_1 + bF_2') + '. ' + EJEMPLO + ' Here each row is written separately, with its elements separated by ' +
      'spaces (<code>1 2 3</code>); integers (<code>-2</code>), decimals (<code>0.5</code>) and ' +
      'fractions (<code>3/4</code>) are allowed. Move the sliders for ' + K('a') + ' and ' + K('b') +
      ' to watch the resulting row appear element by element. In the <b>reverse direction</b>, write a ' +
      'third row ' + K('F_3') + ' and the applet finds out whether it is a linear combination of the first two, and with ' +
      'exactly which coefficients.',
      [
        { id: 'f1', label: 'Row F₁', type: 'text', value: '1 2 3', ancho: '12rem' },
        { id: 'f2', label: 'Row F₂', type: 'text', value: '2 -1 0', ancho: '12rem' },
        { id: 'a', label: 'Coefficient of F₁', type: 'range', min: -5, max: 5, step: 0.5, value: 2, ancho: '13rem' },
        { id: 'b', label: 'Coefficient b of F₂', type: 'range', min: -5, max: 5, step: 0.5, value: 1, ancho: '13rem' },
        { id: 'f3', label: 'Row F₃ (is it a combination of F₁ and F₂?)', type: 'text', value: '4 3 6', ancho: '14rem' },
        chips([
          {
            txt: 'Maximum rank · F₃ independent', tip: 'the three rows provide new information',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '0 0 1', a: 2, b: 1 }
          },
          {
            txt: 'F₃ = 2F₁ + F₂', tip: 'one row is a combination of the other two',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '4 3 6', a: 2, b: 1 }
          },
          {
            txt: 'Proportional rows', tip: 'F₂ = 3F₁: there is only one direction',
            set: { f1: '1 2 3', f2: '3 6 9', f3: '2 4 6', a: 1, b: 1 }
          },
          {
            txt: 'Zero combination · a = b = 0', tip: 'the zero row is the trivial combination',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '0 0 0', a: 0, b: 0 }
          },
          {
            txt: 'Fractional coefficients', tip: 'a = 0.5 and b = -1.5',
            set: { f1: '2 4 6', f2: '1 -1 3', f3: '1/2 7/2 -3/2', a: 0.5, b: -1.5 }
          },
          {
            txt: 'Rows of four elements', tip: 'the idea does not depend on the number of columns',
            set: { f1: '1 0 2 -1', f2: '0 1 1 3', f3: '2 3 7 7', a: 2, b: 3 }
          }
        ])
      ],
      safe(function (v) {
        var f1 = leeFila(v.f1, 'the row F₁', 6);
        var f2 = leeFila(v.f2, 'the row F₂', 6);
        if (f1.length !== f2.length) {
          throw Error('The two rows must have the same number of elements in order to combine them: ' +
            'F₁ has ' + f1.length + ' and F₂ has ' + f2.length + '. Add or remove items, for example ' +
            'F₁ = 1 2 3 and F₂ = 2 -1 0.');
        }
        var a = FR(String(v.a)), b = FR(String(v.b));
        var n = f1.length, j;

        /* --- sentido directo: aF1 + bF2 --- */
        var res = [];
        for (j = 0; j < n; j++) res.push(a.por(f1[j]).mas(b.por(f2[j])));

        var h = titulo('Forward direction: building the combination ' + K('aF_1 + bF_2'));
        h += parrafo('The two starting rows and the coefficients chosen are ' +
          K('a = ' + FT(a)) + ' and ' + K('b = ' + FT(b)) + '. A linear combination is ' +
          '<b>column by column</b>: each element of the new row comes from the elements that occupy ' +
          'that same place in ' + K('F_1') + ' and ' + K('F_2') + '.');
        h += caja('Row F₁', alg().matTex(deFilas([f1])));
        h += caja('Row F₂', alg().matTex(deFilas([f2])));
        /* El rótulo de la caja es TEXTO LLANO (expr lo escapa): hay que
           usar combTxt, que ya resuelve el signo (“− 3/2” y no “+ -3/2”)
           en lugar de concatenar TeX de FT(). */
        h += caja('Combination ' + subIndices(combTxt([a, b], [0, 1])),
          combTex([a, b], [0, 1]) + ' = ' + alg().matTex(deFilas([res])));

        var filasTbl = [];
        for (j = 0; j < n; j++) {
          filasTbl.push([
            'column ' + (j + 1),
            K(FT(f1[j])), K(FT(f2[j])),
            /* Factores y sumandos negativos entre paréntesis:
               “2 \cdot 2 + 1 \cdot (−1) = 3”, nunca “2⋅2+1⋅−1=3”. */
            K(M.parNegTex(FT(a)) + ' \\cdot ' + M.parNegTex(FT(f1[j])) + ' + ' +
              M.parNegTex(FT(b)) + ' \\cdot ' + M.parNegTex(FT(f2[j])) +
              ' = ' + FT(res[j]))
          ]);
        }
        h += M.tabla(['Position', 'Element of F₁', 'Element of F₂', 'Calculation and result'], filasTbl);

        h += figFilas([
          { etq: 'F1', vals: f1, col: COL.azul, nota: 'first row' },
          { etq: 'F2', vals: f2, col: COL.teal, nota: 'second row' },
          {
            etq: 'R', vals: res, col: COL.morado, fondo: '#f6f2fb',
            nota: 'R = ' + combTxt([a, b], [0, 1])
          }
        ], {
          titulo: 'Row R is the linear combination of F1 and F2',
          pie: 'a = ' + fracTxt(a) + '   ·   b = ' + fracTxt(b),
          label: 'Linear combination of two rows',
          cap: 'Each entry of ' + K('R') + ' is obtained from the elements in the same column of ' +
            K('F_1') + ' and ' + K('F_2') + '.'
        });

        if (cero(a) && cero(b)) {
          h += aviso('With ' + K('a = b = 0') + ' we get the <b>zero row</b>. It is the ' +
            '<b>trivial</b> linear combination: the zero row is always a linear combination of any other rows, which is why ' +
            'a row of zeros never adds anything to the rank.');
        } else if (cero(b)) {
          h += parrafo('Since ' + K('b = 0') + ', the combination is just a <b>multiple</b> of ' + K('F_1') +
            ': all rows thus obtained are proportional to each other.');
        }

        var prop = null;
        if (!f1.every(cero) && !f2.every(cero)) {
          var q = null, ok = true;
          for (j = 0; j < n; j++) {
            if (cero(f1[j]) && cero(f2[j])) continue;
            if (cero(f1[j]) || cero(f2[j])) { ok = false; break; }
            var t = f2[j].entre(f1[j]);
            if (q === null) q = t; else if (!igF(q, t)) { ok = false; break; }
          }
          if (ok && q !== null) prop = q;
        }
        if (prop) {
          h += aviso('Beware: these two rows are <b>proportional</b>, ' + K('F_2 = ' + FT(prop) + 'F_1') +
            '. All linear combinations are multiples of ' + K('F_1') + ': however many coefficients you ' +
            'try, no “new” row will come out. Two proportional rows only give rank 1.');
        }

        /* --- sentido inverso: ¿es F3 combinación de F1 y F2? --- */
        var s3 = String(v.f3 === undefined ? '' : v.f3).trim();
        h += titulo('Reverse direction: given ' + K('F_3') + ', is it a linear combination of ' + K('F_1') +
          ' and ' + K('F_2') + '?');
        if (s3 === '') {
          h += parrafo('Type a third row in the field <b>Row F₃</b> (e.g. <code>4 3 6</code>) ' +
            'and the applet sets up the system ' + K('xF_1 + yF_2 = F_3') + ' and solves it.');
          return h;
        }
        var f3 = leeFila(s3, 'the row F₃', 6);
        if (f3.length !== n) {
          throw Error('The row F₃ should have the same number of elements as F₁ and F₂ (' + n +
            '), and you have written ' + f3.length + '. For example, with F₁ = 1 2 3 write F₃ = 4 3 6.');
        }
        var A3 = deFilas([f1, f2, f3]);
        var C = alg().combFilas(A3, 2);
        var r12 = alg().rango(deFilas([f1, f2]));
        var r123 = alg().rango(A3);

        h += caja('The three rows together form the matrix', alg().matTex(A3));
        h += parrafo('Asking whether ' + K('F_3') + ' is a linear combination of ' + K('F_1') + ' and ' + K('F_2') +
          ' amounts to asking whether the system ' + K('xF_1 + yF_2 = F_3') + ' (one equation per column) ' +
          '<b>has a solution</b>.');
        if (C.dependiente) {
          h += '<div class="mtxc-tipo">' + M.badge('it is a linear combination', 'si') + '</div>';
          h += caja('Relationship found', C.tex);
          h += parrafo(M.texifica(C.explicacion));
        } else {
          h += '<div class="mtxc-tipo">' + M.badge('it is not a linear combination', 'no') + '</div>';
          h += parrafo(M.texifica(C.explicacion));
        }
        h += M.kvs([
          'rank of the first two rows = <b>' + r12 + '</b>',
          'rank of all three rows = <b>' + r123 + '</b>',
          C.dependiente ? 'the rank <b>does not go up</b> when adding F₃' : 'the rank <b>goes up</b> when adding F₃'
        ]);
        h += figFilas([
          { etq: 'F1', vals: f1, col: COL.azul, nota: 'provides information' },
          { etq: 'F2', vals: f2, col: r12 === 2 ? COL.teal : COL.rojo, nota: r12 === 2 ? 'provides information' : 'depends on F1' },
          {
            etq: 'F3', vals: f3, col: C.dependiente ? COL.rojo : COL.verde,
            fondo: C.dependiente ? '#fdf3f3' : '#f2fbf4',
            nota: C.dependiente ? combTxt(C.coef.slice(0, 2), [0, 1]) === '0'
              ? 'F3 = zero row' : 'F3 = ' + combTxt(C.coef.slice(0, 2), [0, 1])
              : 'independent'
          }
        ], {
          titulo: 'The three rows and their relationship',
          pie: 'rank of the matrix = ' + r123,
          label: 'Dependent or independent rows',
          cap: C.dependiente
            ? 'The red row can be written with the other two: it can be crossed out without changing the rank.'
            : 'The three rows are independent: none is obtained from the others.'
        });
        h += parrafo('<b>Key idea.</b> Adding to a matrix a row that is a linear combination of those already ' +
          'there <b>does not change the rank</b>: that row provides no new information. That is exactly what ' +
          'Gauss\'s method does when it turns it into a row of zeros.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 1.11 · filas dependientes e independientes
     ================================================================== */
  R.dependencia = function (node) {
    return M.shell(node, 'Dependent and independent rows',
      EJEMPLO + ' Elements can be integers (<code>-2</code>), decimals (<code>0.5</code>) or ' +
      'fractions (<code>3/4</code>). The applet says <b>which rows are independent</b> (provide new ' +
      'information), <b>which rows depend on others</b> and writes the relationship as an equality, of the type ' +
      K('F_3 = 2F_1 - F_2') + '. Remember: a set of rows is <b>dependent</b> when at least one of them ' +
      'can be written as a linear combination of the others.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 0\n0 1 1\n2 5 1', ancho: '17rem'
        },
        { id: 'detalle', label: 'View the row-by-row analysis', type: 'check', value: true },
        chips([
          { txt: 'Maximum rank · all independent', tip: 'rank 3 with 3 rows', set: { A: ESC.maximo.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Deficient rank', tip: 'one redundant row', set: { A: ESC.deficiente.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Proportional rows', tip: 'F₂ = 3F₁', set: { A: ESC.proporcionales.replace(/; /g, '\n'), detalle: true } },
          { txt: 'One row is a combination of the other two', tip: 'F₃ = 2F₁ + F₂', set: { A: ESC.combinacion.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Zero matrix', tip: 'rank 0: no row contributes anything', set: { A: ESC.nula.replace(/; /g, '\n'), detalle: true } },
          { txt: '4×4 matrix', tip: 'two dependent rows', set: { A: ESC.cuatro.replace(/; /g, '\n'), detalle: true } },
          { txt: 'With fractions', tip: 'F₁ = ½F₂', set: { A: ESC.fracciones.replace(/; /g, '\n'), detalle: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var FI = alg().filasIndependientes(A);
        var indep = {}, i;
        FI.indices.forEach(function (k) { indep[k] = true; });
        var depDe = {};
        FI.dependencias.forEach(function (d) { depDe[d.fila] = d; });

        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A), alg().matTex(A));
        h += M.kvs([
          'rows: <b>' + A.f + '</b>',
          'columns: <b>' + A.c + '</b>',
          'independent rows: <b>' + FI.rango + '</b>',
          'rank: <b>' + FI.rango + '</b>'
        ]);

        h += titulo('Which rows provide new information');
        var filasTbl = A.a.map(function (fila, idx) {
          var esInd = !!indep[idx];
          return {
            celdas: [
              K(fTex(idx)),
              K(alg().matTex(deFilas([fila]))),
              esInd ? M.badge('independent', 'si') : M.badge('dependent', 'no'),
              esInd
                ? 'cannot be obtained from the previous rows'
                : (depDe[idx] ? K(depDe[idx].tex) : 'is a linear combination of the other rows')
            ],
            clase: esInd ? 'mtxc-ok' : 'mtxc-ko'
          };
        });
        h += M.tabla(['Row', 'Elements', 'Does it provide information?', 'Relationship'], filasTbl);

        h += figFilas(A.a.map(function (fila, idx) {
          var esInd = !!indep[idx];
          return {
            etq: fTxt(idx), vals: fila,
            col: esInd ? COL.azul : COL.rojo,
            fondo: esInd ? '#f7fbff' : '#fdf3f3',
            nota: esInd ? 'independent'
              : (depDe[idx] ? fTxt(idx) + ' = ' + combTxt(depDe[idx].coef, depDe[idx].base) : 'dependent')
          };
        }), {
          titulo: 'Independent (blue) and dependent (red) rows',
          pie: 'rank = ' + FI.rango + ' of a possible maximum of ' + Math.min(A.f, A.c),
          label: 'Dependent and independent rows',
          cap: 'The red rows can be crossed out without changing the rank: they say nothing that the blue ones don\'t.'
        });

        if (v.detalle) {
          h += titulo('Row-by-row analysis');
          h += parrafo('For each row we set up the system “are there coefficients that express it in terms of the ' +
            'others?”. If the system has a solution, the row is dependent; if it is inconsistent, it is independent.');
          A.a.forEach(function (fila, idx) {
            var C = alg().combFilas(A, idx);
            var cuerpo = '<p>' + M.texifica(C.explicacion) + '</p>';
            if (C.dependiente && C.tex) cuerpo += '<div class="mtxc-caja">' + KD(C.tex) + '</div>';
            h += M.paso(fTxt(idx), cuerpo, C.dependiente ? 'mtxc-paso-dep' : 'mtxc-paso-ind');
          });
        }

        h += titulo('Conclusion');
        if (FI.rango === 0) {
          h += aviso('All rows are zero: the matrix is the <b>zero matrix</b> and its rank is ' + K('0') +
            '. It is the only case of rank zero.');
        } else if (A.f === 1) {
          h += bien('There is only one row and it is not zero, so ' + K('\\operatorname{rank}(A) = 1') + '.');
        } else if (FI.rango === A.f) {
          h += bien('The ' + A.f + ' rows are <b>linearly independent</b>: none can be written with ' +
            'the others, so ' + K('\\operatorname{rank}(A) = ' + FI.rango) + ' it is the largest possible with ' +
            A.f + ' rows.');
        } else {
          h += parrafo((A.f - FI.rango === 1 ? 'One row is <b>redundant</b>: it is a linear combination of the ' :
            (A.f - FI.rango) + ' rows are <b>redundant</b>: they are linear combinations of the ') +
            'others. That leaves ' + FI.rango + (FI.rango === 1 ? ' independent row' : ' independent rows') + ', so ' +
            K('\\operatorname{rank}(A) = ' + FI.rango) + '.');
          h += parrafo('The rows that form the “basis” chosen by the applet are ' +
            FI.indices.map(function (k) { return K(fTex(k)); }).join(', ') + '. Others could be chosen: what ' +
            'never changes is <b>how many</b> independent rows there are, and that number is the rank.');
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 1.12 · rango de una matriz
     ================================================================== */
  R.rango = function (node) {
    return M.shell(node, 'Rank of a matrix',
      'The <b>rank</b> of a matrix is the number of linearly independent rows it has, and it matches ' +
      'the number of non-zero rows left after row reduction. ' + EJEMPLO + ' Integers, decimals ' +
      '(<code>0.5</code>) and fractions (<code>3/4</code>) are allowed. The applet row-reduces, points out the rows that contribute ' +
      'new information and those that don\'t, and checks the bound ' + K('\\operatorname{rank}(A) \\le \\min(m, n)') +
      '. If the matrix has a parameter, use the applet “Rank of a matrix with a parameter” in section 1.13.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n2 4 6\n1 1 1', ancho: '17rem'
        },
        { id: 'pasos', label: 'See the row reduction step by step', type: 'check', value: true },
        chips([
          { txt: 'Maximum Rank', tip: 'rank 3 in a 3×3', set: { A: ESC.maximo.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Deficient rank', tip: 'rank 2 in a 3×3', set: { A: ESC.deficiente.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Proportional rows', tip: 'rank 1', set: { A: ESC.proporcionales.replace(/; /g, '\n'), pasos: true } },
          { txt: 'One row is a combination of two others', tip: 'rank 2', set: { A: ESC.combinacion.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Zero matrix', tip: 'rank 0', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: '4×4 matrix', tip: 'the bound is 4', set: { A: ESC.cuatro.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rectangular 2×4', tip: 'the rank cannot go beyond 2', set: { A: '1 2 3 4\n0 1 2 3', pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var P = alg().rangoPasos(A);
        var FI = alg().filasIndependientes(A);
        var cota = Math.min(A.f, A.c);

        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A), alg().matTex(A));
        h += M.resultado(K('\\operatorname{rank}(A) = ' + P.rango), 'rank of the matrix');

        if (v.pasos) {
          h += titulo('Row reduction by Gauss\'s method');
          h += parrafo('Only <b>elementary row operations</b> are used, which do not change the rank: swap ' +
            'two rows, multiply a row by a number other than zero and add to a row a ' +
            'multiple of another (' + K('F_i \\to F_i - kF_j') + ').');
          h += pasosGauss(P.pasos ? { pasos: P.pasos } : { pasos: [] }, 0);
        }
        h += caja('Row echelon form, with the pivots marked',
          alg().matTex(P.fin, { marca: P.pivotes }));
        h += parrafo(M.texifica(P.resumen));

        h += titulo('Which rows provide new information');
        var indep = {};
        FI.indices.forEach(function (k) { indep[k] = true; });
        var depDe = {};
        FI.dependencias.forEach(function (d) { depDe[d.fila] = d; });
        h += M.tabla(['Row', 'Does it provide new information?', 'Why'],
          A.a.map(function (fila, idx) {
            var esInd = !!indep[idx];
            return {
              celdas: [
                K(fTex(idx)),
                esInd ? M.badge('yes', 'si') : M.badge('no', 'no'),
                esInd ? 'it is independent of the others'
                  : (depDe[idx] ? K(depDe[idx].tex) : 'is a linear combination of the other rows')
              ],
              clase: esInd ? 'mtxc-ok' : 'mtxc-ko'
            };
          }));

        h += titulo('Rank versus number of rows and columns');
        h += figBarras([
          { etq: 'rows: m = ' + A.f, valor: A.f, col: COL.azul },
          { etq: 'columns: n = ' + A.c, valor: A.c, col: COL.teal },
          { etq: 'bound min(m, n)', valor: cota, col: COL.naranja },
          { etq: 'rank of A', valor: P.rango, col: COL.verde }
        ], {
          titulo: 'The rank never exceeds min(m, n)',
          pie: 'rank(A) = ' + P.rango + '   ≤   min(' + A.f + ', ' + A.c + ') = ' + cota,
          label: 'Rank, rows, columns and bound',
          cap: 'The rank counts independent rows, and there can be no more than ' + K('m') + ' nor more than ' +
            K('n') + ': hence the bound ' + K('\\operatorname{rank}(A) \\le \\min(m,n)') + '.'
        });
        h += M.kvs([
          'rows m = <b>' + A.f + '</b>',
          'columns n = <b>' + A.c + '</b>',
          'min(m, n) = <b>' + cota + '</b>',
          'rank(A) = <b>' + P.rango + '</b>',
          'zero rows after row reduction = <b>' + P.filasNulas.length + '</b>'
        ]);
        if (P.rango === cota) {
          h += bien('The rank is the <b>maximum possible</b> for this dimension: ' +
            K('\\operatorname{rank}(A) = \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. The matrix is said to have <b>maximum rank</b> or full rank.');
        } else {
          h += aviso('The rank is <b>less than</b> the bound: ' +
            K('\\operatorname{rank}(A) = ' + P.rango + ' < \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. That means ' + (A.f - P.rango === 1 ? '1 row depends' : (A.f - P.rango) + ' rows depend') + ' on the others.');
        }
        if (A.f === A.c) {
          var d = alg().det(A);
          h += parrafo('Since it is square of order ' + A.f + ', you can also look at the determinant: ' +
            K('|A| = ' + FT(d)) + '. ' + (cero(d)
              ? 'Since ' + K('|A| = 0') + ', the matrix is <b>singular</b> and its rank is less than the order.'
              : 'Since ' + K('|A| \\ne 0') + ', the matrix is <b>regular</b> and its rank is the full order, ' +
              K(String(A.f)) + '.'));
        }
        h += parrafo('<b>Key idea.</b> The rank measures the <b>genuinely different information</b> in the ' +
          'matrix. It doesn\'t matter how you row-reduce it: the number of non-zero rows left is always the ' +
          'same. In the next topic you will see that it also equals the order of the largest non-zero minor.');
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 1.12 · el rango y las operaciones elementales
     ================================================================== */
  R.rangoLab = function (node) {
    var hist = [];

    function op1(hist) { hist.length = 0; }

    return M.shell(node, 'Rank does not change with elementary operations',
      'The <b>three elementary row operations</b> are: swapping two rows, multiplying a row ' +
      'by a number ' + K('k \\ne 0') + ' and adding to a row a multiple of another. None of the three changes the ' +
      'rank. There is a fourth operation, <b>forbidden</b>: multiplying a row by ' + K('0') +
      '. That one can lower it, which is why it is not allowed. ' + EJEMPLO + ' The rows are numbered from 1; the multiplier ' +
      K('k') + ' accepts integers (<code>3</code>), decimals (<code>0.5</code>), fractions ' +
      '(<code>3/4</code>) and negative numbers (<code>-2</code>). Choose the operation and press <b>Apply operation</b>; ' +
      'you can <b>Undo</b> or <b>Start again</b>. If the matrix has a parameter, use the applet “Rank of a matrix with a parameter” in section 1.13.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 3,
          value: '1 2 3\n2 1 0\n1 1 1', ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Operation', type: 'select', value: 'sumar', ancho: '20rem',
          options: [
            { value: 'sumar', label: 'allowed: Fi → Fi + k · Fj' },
            { value: 'cambiar', label: 'allowed: Fi ↔ Fj' },
            { value: 'multiplicar', label: 'allowed: Fi → k·Fi (k ≠ 0)' },
            { value: 'cero', label: 'FORBIDDEN: Fi → 0·Fi' }
          ]
        },
        { id: 'i', label: 'Row Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Row Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplier k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Apply operation', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Start again', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Maximum rank · row addition', tip: 'F₂ → F₂ − 2F₁ does not change the rank',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Deficient rank', tip: 'rank 2: whatever you do, it stays',
            set: { A: ESC.deficiente.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Proportional rows', tip: 'rank 1',
            set: { A: ESC.proporcionales.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-3' }, extra: op1
          },
          {
            txt: 'One row is a combination of two others', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), tipo: 'sumar', i: 3, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Swap two rows', tip: 'F₁ ↔ F₃',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 3, k: '1' }, extra: op1
          },
          {
            txt: 'Multiply by 1/2', tip: 'k ≠ 0: the rank is preserved',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'multiplicar', i: 3, j: 1, k: '1/2' }, extra: op1
          },
          {
            txt: 'PROHIBITED: Multiply by 0', tip: 'the rank drops: that is why it is not allowed',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cero', i: 2, j: 1, k: '0' }, extra: op1
          },
          {
            txt: 'Zero matrix', tip: 'rank 0: nothing changes',
            set: { A: ESC.nula.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 2, k: '1' }, extra: op1
          },
          {
            txt: '4×4 matrix', tip: 'a bigger example',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          }
        ])
      ],
      safe(function (v) {
        var A0 = leeM(v.A, 'the matrix', 5, 6);
        var r0 = alg().rango(A0);

        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A0), alg().matTex(A0));
        h += M.resultado(K('\\operatorname{rank} = ' + r0), 'starting Rank');
        h += titulo('Operations applied');
        h += parrafo('Each step shows the operation in mathematical notation, the resulting matrix and its rank. ' +
          'Look at the last column: as long as you use the three allowed operations, the rank <b>does not move</b>.');

        var actual = A0.copia();
        var lista = '', avisos = [], huboProhibida = false, filasTbl = [], nOk = 0;

        /* Los avisos NO se acumulan: solo se muestra el de la última
           acción del alumno (el último elemento del historial). Antes se
           reimprimían todos los errores del historial en cada repintado. */
        function anota(idx, msg) {
          avisos.length = 0;
          if (idx === hist.length - 1) avisos.push(msg);
        }

        hist.forEach(function (o, idx) {
          var i = o.i, j = o.j;
          if (!isFinite(i) || i < 0 || i >= actual.f) {
            anota(idx, 'The row Fi you have chosen (' + (i + 1) + ') does not exist: this matrix has ' +
              actual.f + ' rows, numbered from 1 to ' + actual.f + '.');
            return;
          }
          var antes = alg().rango(actual), res, texOp, desc, prohibida = false;
          if (o.tipo === 'cero') {
            prohibida = true;
            huboProhibida = true;
            res = { M: porCero(actual, i), valida: true };
            texOp = 'F_{' + (i + 1) + '} \\to 0 \\cdot F_{' + (i + 1) + '}';
            desc = '<b>Forbidden</b> operation: we multiply row ' + (i + 1) + ' by ' + K('0') +
              ', which makes it the zero row.';
          } else {
            res = alg().opElemental(actual, { tipo: o.tipo, i: i, j: j, k: o.k });
            if (!res.valida) { anota(idx, res.error); return; }
            texOp = res.tex;
            desc = res.desc;
          }
          actual = res.M;
          var despues = alg().rango(actual);
          nOk++;
          lista += M.paso(String(nOk),
            '<p>' + M.texifica(desc) + '</p>' +
            '<div class="mtxc-op">' + KD(texOp) + '</div>' +
            '<div class="mtxc-caja">' + KD(alg().matTex(actual)) + '</div>' +
            '<p>' + (despues === antes
              ? 'Rank before and after: ' + K(String(antes)) + ' and ' + K(String(despues)) + '. <b>It hasn\'t changed.</b>'
              : 'Careful: the rank has gone from ' + K(String(antes)) + ' to ' + K(String(despues)) +
              '. This can only happen with an operation that is not elementary.') + '</p>',
            prohibida ? 'mtxc-paso-mal' : (despues === antes ? 'mtxc-paso-ind' : 'mtxc-paso-mal'));
          filasTbl.push({
            celdas: [
              String(nOk), K(texOp),
              prohibida ? M.badge('not allowed', 'no') : M.badge('allowed', 'si'),
              K(String(antes)) + ' → ' + K(String(despues)),
              despues === antes ? M.badge('the rank is preserved', 'si') : M.badge('the rank changes', 'no')
            ],
            clase: despues === antes ? 'mtxc-ok' : 'mtxc-ko'
          });
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('You have not applied any operation yet: choose one from the drop-down menu, ' +
          'adjust the rows and multiplier, and press <b>Apply operation</b>.');

        h += caja('Current matrix', alg().matTex(actual));
        var rF = alg().rango(actual);
        h += M.kvs([
          'starting rank = <b>' + r0 + '</b>',
          'current rank = <b>' + rF + '</b>',
          'valid operations applied = <b>' + nOk + '</b>',
          'zero rows now = <b>' + filasNulas(actual).length + '</b>'
        ]);

        if (filasTbl.length) {
          h += titulo('Summary: what happened to the rank');
          h += M.tabla(['Step', 'Operation', 'Type', 'Rank before → after', 'Preserved?'], filasTbl);
        }

        h += titulo('The three allowed ones and the forbidden one');
        h += M.tabla(['Operation', 'Notation', 'Does the rank change?', 'Why'], [
          {
            celdas: ['Swap two rows', K('F_i \\leftrightarrow F_j'), M.badge('no', 'si'),
              'the rows are the same, just in a different order: there are just as many independent rows'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Multiply a row by ' + K('k \\ne 0'), K('F_i \\to kF_i'), M.badge('no', 'si'),
              'the new row and the old row are proportional: one is obtained from the other, so the information is the same'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Add to a row a multiple of another', K('F_i \\to F_i + kF_j'), M.badge('no', 'si'),
              'can be undone by subtracting ' + K('kF_j') + ': the two matrices have the same linear combinations of rows'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['<b>FORBIDDEN</b>: multiply a row by ' + K('0'), K('F_i \\to 0 \\cdot F_i'),
              M.badge('yes, it can lower it', 'no'),
              'the row disappears (becomes zero) and there is no way to get it back: information is lost'],
            clase: 'mtxc-ko'
          }
        ]);

        if (huboProhibida) {
          h += aviso('You have used the <b>forbidden</b> operation. Look at what happened: by multiplying a ' +
            'row by ' + K('0') + ' that row becomes the zero row, and ' +
            (rF < r0
              ? 'the rank has fallen from ' + K(String(r0)) + ' to ' + K(String(rF)) + '.'
              : 'the rank has been preserved because that row already depended on the others; in general it drops.') +
            ' The operation is irreversible: from a row of zeros you cannot go back. That is why the ' +
            'definition requires ' + K('k \\ne 0') + '.');
        }
        if (rF === r0) {
          h += bien('The rank is still ' + K(String(r0)) + ': all the matrices you\'ve been getting are ' +
            '<b>row-equivalent</b> to the starting one.');
        } else {
          h += aviso('The rank has changed (from ' + K(String(r0)) + ' to ' + K(String(rF)) + '): that shows that ' +
            'one of the operations applied <b>was not elementary</b>.');
        }
        h += parrafo('<b>Key idea.</b> Since the three operations allowed do not change the rank, they can be ' +
          'used freely to simplify the matrix. That is the whole secret of Gauss\'s method: turn ' +
          'the matrix into a much simpler one with the <b>same rank</b>.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 1.13 · método de Gauss para el rango
     ================================================================== */
  R.gaussRango = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return M.shell(node, 'Gauss\'s method for the rank',
      'Putting a matrix into echelon form means making each row start with more zeros than the previous one. The number of ' +
      'non-zero rows left is the <b>rank</b>. ' + EJEMPLO + ' Integers, decimals ' +
      '(<code>0.5</code>) and fractions (<code>3/4</code>). In <b>automatic mode</b> you will see all the steps ' +
      'with notation ' + K('F_i \\to F_i - kF_j') + ' and with the pivots marked. In <b>manual mode</b> you choose ' +
      'the operation yourself (type, rows and multiplier ' + K('k') + '): the applet checks it, applies it and tells you ' +
      'if it does not bring you closer to echelon form. Rows are numbered from 1. If the matrix has a parameter, use the next applet.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n2 5 8\n3 7 11', ancho: '17rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '11rem',
          options: [{ value: 'auto', label: 'automatic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operation (manual mode)', type: 'select', value: 'sumar', ancho: '18rem',
          options: [
            { value: 'sumar', label: 'Fi → Fi + k ·Fj' },
            { value: 'cambiar', label: 'Fi ↔ Fj' },
            { value: 'multiplicar', label: 'Fi → k·Fi (k ≠ 0)' }
          ]
        },
        { id: 'i', label: 'Row Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Row Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplier k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Apply operation', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Start again', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Maximum Rank', tip: 'three pivots',
            set: { A: ESC.maximo.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Deficient rank · one zero row', tip: 'rank 2 in a 3×3',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Proportional rows', tip: 'rank 1',
            set: { A: '1 2 3\n2 4 6\n3 6 9', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'One row is a combination of two others', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'We need to swap rows', tip: 'the first pivot is 0',
            set: { A: '0 2 1\n1 1 1\n2 -1 3', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Zero matrix', tip: 'rank 0',
            set: { A: ESC.nula.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: '4×4 matrix', tip: 'already in echelon form',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Practice in manual mode', tip: 'you start the echelon',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'manual', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: limpia
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A), alg().matTex(A));

        if (v.modo === 'auto') {
          var G = alg().gauss(A, { aug: 0 });
          var nulas = filasNulas(G.fin);
          h += titulo('Automatic row reduction');
          h += parrafo('In each step an element below a pivot is made zero with the operation ' +
            K('F_i \\to F_i - kF_j') + ', or two rows are swapped when the pivot turns out to be zero (or to use an integer pivot). None of these ' +
            'operations changes the rank.');
          h += pasosGauss(G, 0);
          h += caja('Row echelon form, with the pivots marked',
            alg().matTex(G.fin, { marca: G.pivotes }));

          h += titulo('The pivots');
          h += G.pivotes.length
            ? M.tabla(['Pivot', 'Row', 'Column', 'Value'], G.pivotes.map(function (p) {
              return [K('a_{' + (p[0] + 1) + (p[1] + 1) + '}'), 'row ' + (p[0] + 1),
                'column ' + (p[1] + 1), K(FT(G.fin.a[p[0]][p[1]]))];
            }))
            : parrafo('There is no pivot: all elements are zero, so the rank is ' + K('0') + '.');
          h += parrafo('A <b>pivot</b> is the first non-zero element in each row of the echelon matrix. ' +
            'The <b>number of pivots</b> is the rank.');

          h += M.kvs([
            'rows = <b>' + A.f + '</b>',
            'columns = <b>' + A.c + '</b>',
            'pivots = <b>' + G.pivotes.length + '</b>',
            'zero rows = <b>' + nulas.length + '</b>',
            'rank(A) = <b>' + G.rango + '</b>'
          ]);
          h += M.resultado(K('\\operatorname{rank}(A) = ' + G.rango), 'rank of the matrix');
          if (nulas.length) {
            h += parrafo('We are left with ' + nulas.length + (nulas.length === 1 ? ' zero row' : ' zero rows') + ' (row ' +
              nulas.map(function (i) { return i + 1; }).join(', row ') + ' of the echelon matrix). ' +
              'Each row of zeros reveals a row that was a <b>linear combination</b> of the others: it contributed nothing.');
          } else {
            h += bien('No zero row is left: all ' + A.f + ' rows were independent and the rank is ' +
              K(String(G.rango)) + '.');
          }
          h += figFilas(G.fin.a.map(function (fila, idx) {
            var nula = fila.every(cero);
            return {
              etq: 'F' + (idx + 1) + '\u2032', vals: fila,
              col: nula ? COL.rojo : COL.verde,
              fondo: nula ? '#fdf3f3' : '#f2fbf4',
              nota: nula ? 'zero row: does not count' : 'row with pivot: counts'
            };
          }), {
            titulo: 'The echelon matrix, row by row',
            pie: 'rank = number of non-zero rows = ' + G.rango,
            label: 'Rows of the echelon matrix',
            cap: 'The rank is the number of green rows: those with pivots.'
          });
          return h;
        }

        /* -------------------- modo manual -------------------- */
        h += titulo('Manual mode: you choose the operation');
        h += parrafo('Choose the type of operation, the rows and the multiplier, and press <b>Apply operation</b>. ' +
          'The applet checks that the operation is legal (for example, it does not allow multiplying by ' + K('0') +
          ' or adding to a row a multiple of itself), applies it and tells you whether you have got closer to echelon ' +
          'form. With <b>Undo</b> you remove the last move and with <b>Start again</b> you go back to the beginning.');

        var actual = A.copia(), avisos = [], lista = '', nOk = 0;
        var dAnt = desorden(actual);
        /* Un solo aviso: el de la última acción. Sin acumulación. */
        function anota(idx, msg) {
          avisos.length = 0;
          if (idx === hist.length - 1) avisos.push(msg);
        }
        hist.forEach(function (o, idx) {
          if (!isFinite(o.i) || o.i < 0 || o.i >= actual.f) {
            anota(idx, 'The chosen row Fi (' + (o.i + 1) + ') does not exist: this matrix has ' + actual.f +
              ' rows, numbered from 1 to ' + actual.f + '.');
            return;
          }
          var res = alg().opElemental(actual, { tipo: o.tipo, i: o.i, j: o.j, k: o.k });
          if (!res.valida) { anota(idx, res.error); return; }
          var dPrev = desorden(actual);
          var rPrev = alg().rango(actual);
          actual = res.M;
          var dNue = desorden(actual);
          var rNue = alg().rango(actual);
          nOk++;
          var juicio;
          if (esEscalonada(actual)) {
            juicio = '<span class="mtxc-bien">With this operation, the matrix is now <b>in echelon form</b>.</span>';
          } else if (dNue < dPrev) {
            juicio = '<span class="mtxc-bien">Good move: you have got closer to echelon form.</span>';
          } else {
            juicio = '<span class="mtxc-mal">Careful: this operation is legal, but <b>it does not bring you closer</b> to echelon ' +
              'form (there ' + (dNue === 1 ? 'is still 1 pair' : 'are still ' + dNue + ' pairs') + ' of badly ordered rows). Try to turn into zero an ' +
              'element that is <b>below</b> a pivot.</span>';
          }
          lista += M.paso(String(nOk),
            '<p>' + M.texifica(res.desc) + '</p>' +
            '<div class="mtxc-op">' + KD(res.tex) + '</div>' +
            '<div class="mtxc-caja">' + KD(alg().matTex(actual)) + '</div>' +
            '<p>Rank: ' + K(String(rPrev)) + ' → ' + K(String(rNue)) + ' (Elementary operations do not ' +
            'change it). ' + juicio + '</p>',
            dNue < dPrev || esEscalonada(actual) ? 'mtxc-paso-ind' : 'mtxc-paso-mal');
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('You have not applied any operation yet: this is the starting matrix. ' +
          'Try with ' + K('F_2 \\to F_2 - 2F_1') + ' entering Fi = 2, Fj = 1 and k = -2.');
        h += caja('Current matrix', alg().matTex(actual));

        var Gm = alg().gauss(actual, { aug: 0 });
        var nulasM = filasNulas(actual);
        h += M.kvs([
          'operations applied = <b>' + nOk + '</b>',
          'current rank = <b>' + alg().rango(actual) + '</b>',
          'starting rank = <b>' + alg().rango(A) + '</b>',
          'zero rows now = <b>' + nulasM.length + '</b>',
          'pairs of badly ordered rows = <b>' + desorden(actual) + '</b>'
        ]);
        if (esEscalonada(actual)) {
          h += bien('The matrix is now <b>in echelon form</b>. Each non-zero row starts further to the right than the ' +
            'previous one. Count the non-zero rows: ' + K('\\operatorname{rank}(A) = ' + alg().rango(actual)) + '.');
        } else {
          var s = sugerencia(actual);
          h += s ? pista(s) : pista('carry on making zeros below the pivots with ' +
            K('F_i \\to F_i - kF_j') + '.');
        }
        h += parrafo('Compare with the result of automatic mode: whatever path you take, when you row-reduce you ' +
          'are always left with ' + K(String(Gm.rango)) + ' non-zero rows. The rank <b>does not depend on the path</b>.');
        h += M.resultado(K('\\operatorname{rank}(A) = ' + alg().rango(A)), 'rank of the starting matrix');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 1.13 · rango de una matriz con un parámetro
     ================================================================== */
  R.rangoParam = function (node) {
    return M.shell(node, 'Rank of a matrix with a parameter',
      'Write the matrix by rows using the letter <code>k</code> as the parameter: for example ' +
      '<code>1 2; k 4</code>, or <code>k 1 1; 1 k 1; 1 1 k</code> (one row per line, or rows separated by “;”). ' +
      'Each element can be a number (<code>3</code>, <code>-2</code>, <code>0.5</code>, <code>3/4</code>) ' +
      'or an expression in ' + K('k') + ' (<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>). ' +
      'The applet calculates the exact <b>critical values</b> of the parameter, shows the <b>table of cases</b> with ' +
      'the rank in each one and, with the slider, lets you move ' + K('k') + ' to watch <b>the rank jump</b>.',
      [
        {
          id: 'A', label: 'Matrix with parameter k (one row per line)', type: 'textarea', rows: 3,
          value: 'k 1 1\n1 k 1\n1 1 k', ancho: '18rem'
        },
        { id: 'kv', label: 'Value of k', type: 'range', min: -4, max: 4, step: 0.5, value: 1, ancho: '15rem' },
        chips([
          { txt: 'Two critical values', tip: '1 k; k 1 → k = 1 and k = -1', set: { A: '1 k\nk 1', kv: 1 } },
          { txt: 'Maximum rank except for one value', tip: 'k 1 1; 1 k 1; 1 1 k', set: { A: 'k 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'A single critical value', tip: '1 1 1; 1 k 1; 1 1 k', set: { A: '1 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'No critical values', tip: 'the rank does not depend on k', set: { A: '1 0 k\n0 1 0', kv: 2 } },
          { txt: 'Proportional rows if k = 2', tip: '1 2; k 2k', set: { A: '1 2\nk 2', kv: 2 } },
          { txt: 'Rectangular 2×3', tip: 'the bound is 2', set: { A: '1 2 k\n2 4 2', kv: 1 } },
          { txt: '4×4 matrix with a parameter', tip: 'a longer study', set: { A: 'k 1 0 0\n1 k 0 0\n0 0 1 1\n0 0 1 k', kv: 1 } }
        ])
      ],
      safe(function (v) {
        var s = String(v.A === undefined ? '' : v.A).trim();
        if (s === '') {
          throw Error('Write the matrix with a parameter by rows, for example 1 2; k 4, or k 1 1; 1 k 1; 1 1 k. ' +
            'Elements can be numbers or expressions in k such as k-1, 2k+3 or k^2.');
        }
        var P = alg().parseMatParam(s, 'k');
        if (P.f > 4 || P.c > 4) {
          throw Error('To keep the parameter study fast and readable, this applet supports matrices of ' +
            'up to 4 rows and 4 columns, and the one you have written is ' + P.f + '×' + P.c +
            '. Try k 1 1; 1 k 1; 1 1 k.');
        }
        var Q = alg().rangoParam(P, 'k');
        var kv = FR(String(v.kv));
        var Ak = alg().evalMatParam(P, kv);
        var rk = alg().rango(Ak);
        var cota = Math.min(P.f, P.c);

        var h = caja('Matrix with a parameter, of size ' + P.f + ' × ' + P.c, alg().matParamTex(P));
        h += parrafo('The matrix depends on ' + K('k') + ', and its rank may also depend on ' + K('k') +
          '. The strategy is always the same: work out the rank in the <b>general case</b> and then ' +
          'study separately the <b>critical values</b>, those at which all the minors of the ' +
          'order reached vanish, so the rank drops.');

        h += titulo('General case and critical values');
        h += M.kvs([
          'generic rank = <b>' + Q.generico + '</b>',
          'bound min(m, n) = <b>' + cota + '</b>',
          'critical values = <b>' + Q.criticos.length + '</b>'
        ]);
        if (Q.criticos.length) {
          h += caja('Critical values of the parameter',
            Q.criticos.map(function (c) { return c.tex; }).join(', \\quad '));
        } else {
          h += bien('This matrix <b>has no critical values</b>: its rank is ' +
            K('\\operatorname{rank}(A) = ' + Q.generico) + ' for <b>any</b> value of ' + K('k') +
            '. There are not always separate cases: you have to check it, not assume it.');
        }

        h += titulo('Table of cases');
        h += M.tabla(['Case', 'Rank', 'Explanation'], Q.tabla.map(function (t) {
          var suyo = (t.rango === rk) && (
            (t.condicion.indexOf('\\ne') >= 0 || t.condicion.indexOf('\\in') >= 0)
              ? !Q.criticos.some(function (c) { return igF(c.valor, kv); })
              : Q.criticos.some(function (c) { return igF(c.valor, kv) && c.rango === t.rango; })
          );
          return {
            celdas: [M.texifica(t.caso), K('\\operatorname{rank}(A) = ' + t.rango), M.texifica(t.explicacion)],
            clase: suyo ? 'mtxc-ok' : ''
          };
        }));
        h += caja('Summary of the discussion', Q.tex);

        h += titulo('Move k and watch the rank jump');
        h += parrafo('The slider takes values from ' + K('-4') + ' to ' + K('4') + ' in steps of 0.5, so ' +
          'it can land exactly on a critical value or between two of them. Its current value is ' +
          K('k = ' + FT(kv)) + '.' + (Q.criticos.some(function (c) { return c.valor.irracional; }) ? ' Irrational critical values cannot be reached exactly with the slider: their rank is shown in the table above.' : ''));
        h += caja('Matrix for k = ' + kv.txt(), alg().matTex(Ak));
        h += M.resultado(K('\\operatorname{rank}(A) = ' + rk), 'rank for k = ' + M.nc(numF(kv), 3));
        var esCritico = Q.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h += aviso('You are exactly at a <b>critical value</b>. For ' + K('k = ' + FT(kv)) + ' the rank drops from ' +
            K(String(Q.generico)) + ' to ' + K(String(rk)) + ': some row has become a linear combination of ' +
            'the others. Move the slider a little and you will see the rank go up again.');
        } else if (rk === Q.generico) {
          h += bien('For ' + K('k = ' + FT(kv)) + ' we are in the <b>general case</b>: the rank is ' +
            K(String(Q.generico)) + '.' + (Q.criticos.some(function (c) { var x = c.valor.val(); return !c.valor.irracional && Math.abs(x) <= 4 && Math.abs(2 * x - Math.round(2 * x)) < 1e-9; }) ? ' Try setting the slider to a critical value to see the jump.' : ''));
        } else {
          h += aviso('For ' + K('k = ' + FT(kv)) + ' the rank is ' + K(String(rk)) +
            ', different from the generic rank ' + K(String(Q.generico)) + '.');
        }

        var FIk = alg().filasIndependientes(Ak);
        if (FIk.dependencias.length) {
          h += parrafo('With this value of ' + K('k') + ' there are rows that depend on others: ' +
            FIk.dependencias.map(function (d) { return K(d.tex); }).join(', ') + '.');
        }

        h += figRectaK(Q.criticos, Q.generico, kv, 'k');
        h += figFilas(Ak.a.map(function (fila, idx) {
          var esInd = FIk.indices.indexOf(idx) >= 0;
          return {
            etq: fTxt(idx), vals: fila,
            col: esInd ? COL.azul : COL.rojo,
            fondo: esInd ? '#f7fbff' : '#fdf3f3',
            nota: esInd ? 'independent' : 'depends on the others'
          };
        }), {
          titulo: 'The matrix for k = ' + fracTxt(kv),
          pie: 'rank = ' + rk,
          label: 'Matrix with the parameter substituted',
          cap: 'When ' + K('k') + ' is replaced by a specific number, the matrix is an ordinary matrix, and its rank ' +
            'is calculated as usual, by row reduction.'
        });

        h += parrafo('<b>How to write this in an exam.</b> First calculate the rank in the general case ' +
          '(looking for a non-zero minor). Then solve the equation that makes that minor zero: its solutions are ' +
          'the critical values. Finally, substitute each critical value and recalculate the rank. The ' +
          'answer is always given by cases, as in the table above, and it must be <b>justified</b>.');
        return h;
      }));
  };

  /* ==================================================================
     7 · cierre del módulo
     ================================================================== */
  M.extraC = true;
  if (M.monta) M.monta();
})();
