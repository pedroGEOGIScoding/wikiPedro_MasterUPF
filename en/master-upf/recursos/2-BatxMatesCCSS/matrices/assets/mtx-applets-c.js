/* =====================================================================
   mtx-applets-c.js · Módulo C del Tema 1 «Matrices»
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
      texto llano («rg = 2», «F3 = 2F1 - F2», «k = -1/2» con el signo
      menos tipográfico U+2212). Las fórmulas bonitas van fuera del SVG.
   4. Convención española: coma decimal en los textos y {,} dentro de
      KaTeX (lo aportan M.nc y M.kf).
   5. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso explicativo
      dentro del applet, con un ejemplo copiable de entrada correcta.
   6. El título lo pone M.shell como «Applet · <titulo>»: los applets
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
        'Reload the page; if the notice continues, notify the teacher.');
    }
    return M;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return alg().fracTex(f, true); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function negF(f) { return (f.n < 0n) !== (f.d < 0n); }
  function igF(a, b) { return a.cmp(b) === 0; }
  function numF(f) { return Number(f.n) / Number(f.d); }

  /* Fracción exacta en TEXTO LLANO, para los rótulos de los SVG:
     «8/5», «−3/5», «2». Signo menos tipográfico U+2212. */
  function fracTxt(f) {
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
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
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
     «;» y saltos de línea, enteros, decimales y fracciones.
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Write the matrix in rows: <code>1 2 3; 4 5 6</code> ' +
    '(or one row per line).';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the Matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' in rows, separating the elements with spaces and ' +
        'rows with ";" or with a line break. For example: 1 2 3; 4 5 6.');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This app works with a maximum of ' + maxF + ' lines and you\'ve written ' + A.f +
        '. Remove any row: with ' + maxF + ' everything looks much better on the screen.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This app works with a maximum of ' + maxC + ' columns and you have written ' + A.c +
        '. Remove any columns to make the matrix look large y readable.');
    }
    return A;
  }

  /* Lee UNA sola fila (una matriz 1×n). */
  function leeFila(txtIn, etiqueta, maxC) {
    var A = leeM(txtIn, etiqueta, 1, maxC || 6);
    if (A.f !== 1) {
      throw Error(etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1) + ' is a single row: ' +
        'writes its elements separated by spaces, for example 1 2 3.');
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
    return M.svgWrap(b, W, H, opts.label || 'Comparative Bars', opts.cap || '');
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
    b += M.txt(W / 2, 62, 'Parameter cases ' + letra + ' and rank in each', {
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
      b += M.txt(x, y + 62, 'rg = ' + generico, { size: 22, weight: 'bold', fill: COL.verde });
    });

    for (i = 0; i < n; i++) {
      b += M.line(pos[i], y - 44, pos[i], y + 22, COL.rojo, 2.6, '6 5');
      b += M.circle(pos[i], y, 11, COL.rojo, '#ffffff', 3);
      b += M.txt(pos[i], y - 58, letra + ' = ' + fracTxt(criticos[i].valor), {
        size: 22, weight: 'bold', fill: COL.rojo
      });
      b += M.txt(pos[i], y - 96, 'rg = ' + criticos[i].rango, {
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
      b += M.txt(xk, y + 170, letra + ' actual = ' + fracTxt(kv), {
        size: 22, weight: 'bold', fill: COL.morado
      });
    }
    return M.svgWrap(b, W, H, 'Parameter case line ' + letra,
      'The red dots are the critical values: in them the low range. Among them, the range is generic.');
  }

  /* ------------------------------------------------------------------
     Utilidades de escalonado usadas por gaussRango en modo manual.
     ------------------------------------------------------------------ */
  function primerNoNulo(fila) {
    for (var j = 0; j < fila.length; j++) if (!cero(fila[j])) return j;
    return fila.length;              /* fila nula: «pivote en el infinito» */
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
  /* Cuántas parejas de filas están «desordenadas»: mide lo lejos que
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
          return 'the row ' + (j + 1) + ' start before the line ' + (i + 1) + ': change them with ' +
            K('F_{' + (i + 1) + '} \\leftrightarrow F_{' + (j + 1) + '}') + '.';
        }
        if (pj === pi) {
          var k = A.a[j][pj].entre(A.a[i][pi]);
          return 'make the row element zero ' + (j + 1) + ', column ' + (pj + 1) + ' with ' +
            K('F_{' + (j + 1) + '} \\to F_{' + (j + 1) + '} - ' + FT(k) + 'F_{' + (i + 1) + '}') + '.';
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
      h += M.paso(i === 0 ? 'inicio' : String(i), '<p>' + p.desc + '</p>' + cuerpo,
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
    return M.shell(node, 'Linear Row Combinations',
      'One <b>linear Combination</b> of the rows ' + K('F_1') + ' and ' + K('F_2') + ' is a row of the type ' +
      K('aF_1 + bF_2') + '. ' + EJEMPLO + ' Here each row is written separately, with its elements separated by ' +
      'spaces (<code>1 2 3</code>); integers (<code>-2</code>), decimals with commas (<code>0.5</code>), and ' +
      'fractions (<code>3/4</code>). Move sliders from ' + K('a') + ' and of ' + K('b') +
      ' to see the resulting row born element by element. In the <b>the opposite direction</b>, write one ' +
      'third row ' + K('F_3') + ' and the applet finds out if it is a linear combination of the first two and ' +
      'what exact coefficients? In the applet with parameter you can use <code>k</code>: <code>1 2; k 4</code>.',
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
            txt: 'F₃ = 2F₁ + F₂', tip: 'one row combination of the other two',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '4 3 6', a: 2, b: 1 }
          },
          {
            txt: 'Proportional rows', tip: 'F₂ = 3F₁: there is only one address',
            set: { f1: '1 2 3', f2: '3 6 9', f3: '2 4 6', a: 1, b: 1 }
          },
          {
            txt: 'Null combination · a = b = 0', tip: 'the null row is the trivial combination',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '0 0 0', a: 0, b: 0 }
          },
          {
            txt: 'Fractional coefficients', tip: 'a = 0,5 y b = -1,5',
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
            'F₁ it has ' + f1.length + ' and F₂ has ' + f2.length + '. Add or remove items, for example ' +
            'F₁ = 1 2 3 y F₂ = 2 -1 0.');
        }
        var a = FR(String(v.a)), b = FR(String(v.b));
        var n = f1.length, j;

        /* --- sentido directo: aF1 + bF2 --- */
        var res = [];
        for (j = 0; j < n; j++) res.push(a.por(f1[j]).mas(b.por(f2[j])));

        var h = titulo('Direct Sense: Building the Combination ' + K('aF_1 + bF_2'));
        h += parrafo('The two starting rows and the coefficients chosen are ' +
          K('a = ' + FT(a)) + ' and ' + K('b = ' + FT(b)) + '. A linear combination is ' +
          '<b>column by column</b>: each element in the new row exits from the elements it occupies ' +
          'that same place in ' + K('F_1') + ' and ' + K('F_2') + '.');
        h += caja('Row F₁', alg().matTex(deFilas([f1])));
        h += caja('Row F₂', alg().matTex(deFilas([f2])));
        /* El rótulo de la caja es TEXTO LLANO (expr lo escapa): hay que
           usar combTxt, que ya resuelve el signo («− 3/2» y no «+ -3/2»)
           en lugar de concatenar TeX de FT(). */
        h += caja('Combination ' + subIndices(combTxt([a, b], [0, 1])),
          combTex([a, b], [0, 1]) + ' = ' + alg().matTex(deFilas([res])));

        var filasTbl = [];
        for (j = 0; j < n; j++) {
          filasTbl.push([
            'column ' + (j + 1),
            K(FT(f1[j])), K(FT(f2[j])),
            /* Factores y sumandos negativos entre paréntesis:
               «2 \cdot 2 + 1 \cdot (−1) = 3», nunca «2⋅2+1⋅−1=3». */
            K(M.parNegTex(FT(a)) + ' \\cdot ' + M.parNegTex(FT(f1[j])) + ' + ' +
              M.parNegTex(FT(b)) + ' \\cdot ' + M.parNegTex(FT(f2[j])) +
              ' = ' + FT(res[j]))
          ]);
        }
        h += M.tabla(['Position', 'Element of F₁', 'Element of F₂', 'Account and result'], filasTbl);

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
          cap: 'Each box of ' + K('R') + ' is obtained with the elements that are in the same column of ' +
            K('F_1') + ' and ' + K('F_2') + '.'
        });

        if (cero(a) && cero(b)) {
          h += aviso('With ' + K('a = b = 0') + ' come Out <b>null row</b>. It is the linear combination ' +
            '<b>trivia</b>: the null row is always a linear combination of any other rows, and so ' +
            'a row of zeros never adds anything to the range.');
        } else if (cero(b)) {
          h += parrafo('Being ' + K('b = 0') + ', the combination is only one <b>multiple</b> of ' + K('F_1') +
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
            '. All linear combinations are multiples of ' + K('F_1') + 'For many coefficients that ' +
            'try, no "new" row will come out. Two proportional rows only provide rank 1.');
        }

        /* --- sentido inverso: ¿es F3 combinación de F1 y F2? --- */
        var s3 = String(v.f3 === undefined ? '' : v.f3).trim();
        h += titulo('Opposite Sense: given ' + K('F_3') + 'It is a linear combination of ' + K('F_1') +
          ' and ' + K('F_2') + '?');
        if (s3 === '') {
          h += parrafo('Type a third row in the field <b> Row F₃</b> (e.g. <code>4 3 6</code>) ' +
            'and the applet raises the system ' + K('xF_1 + yF_2 = F_3') + ' and solve it.');
          return h;
        }
        var f3 = leeFila(s3, 'the row F₃', 6);
        if (f3.length !== n) {
          throw Error('The row F₃ should have the same number of elements as F₁ and F₂ (' + n +
            '), and you have written ' + f3.length + '. For example, with F₁ = 1 2 3 writes F₃ = 4 3 6.');
        }
        var A3 = deFilas([f1, f2, f3]);
        var C = alg().combFilas(A3, 2);
        var r12 = alg().rango(deFilas([f1, f2]));
        var r123 = alg().rango(A3);

        h += caja('The three rows together form the matrix', alg().matTex(A3));
        h += parrafo('Wondering if ' + K('F_3') + ' is a linear combination of ' + K('F_1') + ' and ' + K('F_2') +
          ' ask yourself if the system ' + K('xF_1 + yF_2 = F_3') + ' (one equation per column) ' +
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
          'rg of the first two rows = <b>' + r12 + '</b>',
          'rg of all three rows = <b>' + r123 + '</b>',
          C.dependiente ? 'the Range <b>does not go up</b> adding F₃' : 'the rank <b>up </b> when adding F₃'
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
          titulo: 'The Three Rows and Their Relationship',
          pie: 'rank of the matriz = ' + r123,
          label: 'Dependent or independent rows',
          cap: C.dependiente
            ? 'The red row can be written with the other two: it can be crossed out without changing the range.'
            : 'The three rows are independent: none is obtained from the others.'
        });
        h += parrafo('<b>Key idea.</b> Add to an matrix a row that is a linear combination of those already ' +
          'they are <b>does not change the range</b>: that row does not provide new information. That\'s exactly what he does ' +
          'gauss\'s method by converting it into a row of zeroes.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 1.11 · filas dependientes e independientes
     ================================================================== */
  R.dependencia = function (node) {
    return M.shell(node, 'Dependent and independent rows',
      EJEMPLO + ' Elements can be integers (<code>-2</code>), decimals with commas (<code>0.5</code>), or ' +
      'fractions (<code>3/4</code>). The applet says <b>which rows are independent</b> (provide information ' +
      'new), <b>which rows depend on others </b> and writes the relationship in the form of equality, of the type ' +
      K('F_3 = 2F_1 - F_2') + '. Remember: a set of rows is <b>dependent</b> when any of them are ' +
      'can be written as a linear combination of the others. In the applet with parameter you can use ' +
      '<code>k</code>: <code>1 2; k 4</code>.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 0\n0 1 1\n2 5 1', ancho: '17rem'
        },
        { id: 'detalle', label: 'View the studio row by row', type: 'check', value: true },
        chips([
          { txt: 'Maximum rank · all independent', tip: 'rank 3 with 3 rows', set: { A: ESC.maximo.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Poor rank', tip: 'a Leftover Row', set: { A: ESC.deficiente.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Proportional rows', tip: 'F₂ = 3F₁', set: { A: ESC.proporcionales.replace(/; /g, '\n'), detalle: true } },
          { txt: 'One row combination of the other two', tip: 'F₃ = 2F₁ + F₂', set: { A: ESC.combinacion.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Null matrix', tip: 'rank 0: no row contributes anything', set: { A: ESC.nula.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Matrix 4×4', tip: 'two dependent rows', set: { A: ESC.cuatro.replace(/; /g, '\n'), detalle: true } },
          { txt: 'With fractions', tip: 'F₁ = ½F₂', set: { A: ESC.fracciones.replace(/; /g, '\n'), detalle: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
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
              esInd ? M.badge('independiente', 'si') : M.badge('dependiente', 'no'),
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
          pie: 'rank = ' + FI.rango + ' of a maximum possible ' + Math.min(A.f, A.c),
          label: 'Dependent and independent rows',
          cap: 'Red lines can be crossed out without the range changing: they don’t say anything other than blue.'
        });

        if (v.detalle) {
          h += titulo('Studio row by row');
          h += parrafo('For each row the system is proposed "are there coefficients that write it with the ' +
            '“Other?” If the system has a solution, the row is dependent; if it is inconsistent, it is independent.');
          A.a.forEach(function (fila, idx) {
            var C = alg().combFilas(A, idx);
            var cuerpo = '<p>' + M.texifica(C.explicacion) + '</p>';
            if (C.dependiente && C.tex) cuerpo += '<div class="mtxc-caja">' + KD(C.tex) + '</div>';
            h += M.paso(fTxt(idx), cuerpo, C.dependiente ? 'mtxc-paso-dep' : 'mtxc-paso-ind');
          });
        }

        h += titulo('Conclusion');
        if (FI.rango === 0) {
          h += aviso('All rows are null: the matrix is the <b>null matrix</b> and its range is ' + K('0') +
            '. It\'s the only zero-rank case.');
        } else if (FI.rango === A.f) {
          h += bien('The ' + A.f + ' rows are <b>linearly independent</b>: none can be written with ' +
            'the others, so ' + K('\\operatorname{rg}(A) = ' + FI.rango) + ' it is the largest possible with ' +
            A.f + ' rows.');
        } else {
          h += parrafo('There are ' + (A.f - FI.rango) + ' row(s) that <b>leftovers</b>: are a linear combination of the ' +
            'others. Remains ' + FI.rango + ' independent rows, then ' +
            K('\\operatorname{rg}(A) = ' + FI.rango) + '.');
          h += parrafo('The rows that form the "base" chosen by the applet are ' +
            FI.indices.map(function (k) { return K(fTex(k)); }).join(', ') + '. Others could be chosen: what ' +
            'it never changes it is <b>how many</b> there are independent rows, and that number is the range.');
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 1.12 · rango de una matriz
     ================================================================== */
  R.rango = function (node) {
    return M.shell(node, 'Rank of a matrix',
      'The <b>rank</b> of a matrix is the number of linearly independent rows it has, and matches ' +
      'the number of non-zero rows left when staggered. ' + EJEMPLO + ' Integer values, decimals with commas ' +
      '(<code>0.5</code>) and fractions (<code>3/4</code>). The staggered applet points out the rows that contribute ' +
      'new information and those that do not, and check the ' + K('\\operatorname{rg}(A) \\le \\min(m, n)') +
      '. In the applet with parameter you can use <code>k</code>: <code>1 2; k 4</code>.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n2 4 6\n1 1 1', ancho: '17rem'
        },
        { id: 'pasos', label: 'See the staggered step by step', type: 'check', value: true },
        chips([
          { txt: 'Maximum Rank', tip: 'rank 3 in one 3×3', set: { A: ESC.maximo.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Poor rank', tip: 'rank 2 in one 3×3', set: { A: ESC.deficiente.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Proportional rows', tip: 'rank 1', set: { A: ESC.proporcionales.replace(/; /g, '\n'), pasos: true } },
          { txt: 'A row combination of two others', tip: 'rank 2', set: { A: ESC.combinacion.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Null matrix', tip: 'rank 0', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Matrix 4×4', tip: 'the height is 4', set: { A: ESC.cuatro.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rectangular 2×4', tip: 'the range cannot go beyond 2', set: { A: '1 2 3 4\n0 1 2 3', pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var P = alg().rangoPasos(A);
        var FI = alg().filasIndependientes(A);
        var cota = Math.min(A.f, A.c);

        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A), alg().matTex(A));
        h += M.resultado(K('\\operatorname{rg}(A) = ' + P.rango), 'rank of the matrix');

        if (v.pasos) {
          h += titulo('Stepped by Gaussian method');
          h += parrafo('Only <b> elementary row operations</b> are used, which do not change the range: change ' +
            'multiply a row by a number other than zero and add to a row a ' +
            'multiple of another (' + K('F_i \\to F_i - kF_j') + ').');
          h += pasosGauss(P.pasos ? { pasos: P.pasos } : { pasos: [] }, 0);
        }
        h += caja('Stepped shape, with pivots marked',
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

        h += titulo('Range versus number of rows and columns');
        h += figBarras([
          { etq: 'rows: m = ' + A.f, valor: A.f, col: COL.azul },
          { etq: 'columns: n = ' + A.c, valor: A.c, col: COL.teal },
          { etq: 'dimension min(m, n)', valor: cota, col: COL.naranja },
          { etq: 'rank of A', valor: P.rango, col: COL.verde }
        ], {
          titulo: 'The range never exceeds min(m, n)',
          pie: 'rg(A) = ' + P.rango + '   ≤   min' + A.f + ', ' + A.c + ') = ' + cota,
          label: 'Rank, rows, columns and height',
          cap: 'The range counts independent rows, and there can be no more than ' + K('m') + ' not more than ' +
            K('n') + ': hence the dimension ' + K('\\operatorname{rg}(A) \\le \\min(m,n)') + '.'
        });
        h += M.kvs([
          'rows m = <b>' + A.f + '</b>',
          'columns n = <b>' + A.c + '</b>',
          'min(m),n) = <b>' + cota + '</b>',
          'rg(A) = <b>' + P.rango + '</b>',
          'null rows when staggered = <b>' + P.filasNulas.length + '</b>'
        ]);
        if (P.rango === cota) {
          h += bien('The range is the <b>maximum possible</b> for this dimension: ' +
            K('\\operatorname{rg}(A) = \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. The matrix is said to have <b>maximum rank</b> or full rank.');
        } else {
          h += aviso('The range is <b> less than </b> than the dimension: ' +
            K('\\operatorname{rg}(A) = ' + P.rango + ' < \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. That means ' + (A.f - P.rango) + ' row(s) depend on the others.');
        }
        if (A.f === A.c) {
          var d = alg().det(A);
          h += parrafo('Being square of order ' + A.f + ' you can also look at the determinant: ' +
            K('|A| = ' + FT(d)) + '. ' + (cero(d)
              ? 'As ' + K('|A| = 0') + ', the matrix is <b>singular</b> and its rank is less than the order.'
              : 'As ' + K('|A| \\ne 0') + ', the matrix is <b>regular</b> and its rank is the full order, ' +
              K(String(A.f)) + '.'));
        }
        h += parrafo('<b>Key idea.</b> The range measures the <b>really different information</b> what\'s in the ' +
          'matrix. It doesn’t matter which way it steps: the number of non-zero rows left is always the same ' +
          'himself. In the next topic you will see that it also matches the order of the non-zero minor major.');
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 1.12 · el rango y las operaciones elementales
     ================================================================== */
  R.rangoLab = function (node) {
    var hist = [];

    function op1(hist) { hist.length = 0; }

    return M.shell(node, 'Range does not change with elementary operations',
      'The <b>three elementary row operations</b> are: changing two rows of site, multiplying one row ' +
      'by a number ' + K('k \\ne 0') + ' and add to one row a multiple of another. None of the three changes the ' +
      'rank. There is a fourth operation, <b> prohibited</b>: multiplying a row by ' + K('0') +
      '. That one can lower it, and that\'s why it\'s not worth it. ' + EJEMPLO + ' The rows are numbered from 1; the multiplier ' +
      K('k') + ' admit integers (<code>3</code>), decimals with comma (<code>0.5</code>), fractions ' +
      '(<code>3/4</code>) and negatives (<code>-2</code>). Choose the operation and press <b>Apply operation</b>; ' +
      'you can <b>Undo</b> or <b>Reset</b>. In the applet with parameter you can use <code>k</code>: ' +
      '<code>1 2; k 4</code>.',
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
          id: 'aplicar', label: 'Apply Operation', type: 'button',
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
        { id: 'reiniciar', label: 'Reset', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Maximum rank · sum of rows', tip: 'F₂ → F₂ − 2F₁ does not change the range',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Poor rank', tip: 'rank 2: Whatever you do, stick to it',
            set: { A: ESC.deficiente.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Proportional rows', tip: 'rank 1',
            set: { A: ESC.proporcionales.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-3' }, extra: op1
          },
          {
            txt: 'A row combination of two others', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), tipo: 'sumar', i: 3, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Change two rows', tip: 'F₁ ↔ F₃',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 3, k: '1' }, extra: op1
          },
          {
            txt: 'Multiply by 1/2', tip: 'k ≠ 0: the range is maintained',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'multiplicar', i: 3, j: 1, k: '1/2' }, extra: op1
          },
          {
            txt: 'PROHIBITED: Multiply by 0', tip: 'the low range: that\'s why it\'s not worth',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cero', i: 2, j: 1, k: '0' }, extra: op1
          },
          {
            txt: 'Null matrix', tip: 'rank 0: nothing changes',
            set: { A: ESC.nula.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 2, k: '1' }, extra: op1
          },
          {
            txt: 'Matrix 4×4', tip: 'largest laboratory',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          }
        ])
      ],
      safe(function (v) {
        var A0 = leeM(v.A, 'the Matrix', 5, 6);
        var r0 = alg().rango(A0);

        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A0), alg().matTex(A0));
        h += M.resultado(K('\\operatorname{rg} = ' + r0), 'starting Rank');
        h += titulo('Operations implemented');
        h += parrafo('Each step shows the operation in mathematical notation, the remaining matrix and its rank. ' +
          'Look at the last column: as long as you use the three allowed operations, the rank <b> does not move</b>.');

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
            anota(idx, 'The Fi row you have chosen (' + (i + 1) + ') does not exist: this matrix has ' +
              actual.f + ' rows, numbered from 1 to ' + actual.f + '.');
            return;
          }
          var antes = alg().rango(actual), res, texOp, desc, prohibida = false;
          if (o.tipo === 'cero') {
            prohibida = true;
            huboProhibida = true;
            res = { M: porCero(actual, i), valida: true };
            texOp = 'F_{' + (i + 1) + '} \\to 0 \\cdot F_{' + (i + 1) + '}';
            desc = 'Operation <b> forbidden</b>: multiply the row ' + (i + 1) + ' by ' + K('0') +
              ', which makes it the null row.';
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
              : 'Attention! The range has gone from ' + K(String(antes)) + ' to ' + K(String(despues)) +
              '. This can only happen with an operation that is not elementary.') + '</p>',
            prohibida ? 'mtxc-paso-mal' : (despues === antes ? 'mtxc-paso-ind' : 'mtxc-paso-mal'));
          filasTbl.push({
            celdas: [
              String(nOk), K(texOp),
              prohibida ? M.badge('prohibida', 'no') : M.badge('permitida', 'si'),
              K(String(antes)) + ' → ' + K(String(despues)),
              despues === antes ? M.badge('the range is maintained', 'si') : M.badge('the range changes', 'no')
            ],
            clase: despues === antes ? 'mtxc-ok' : 'mtxc-ko'
          });
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('You have not yet applied any operations: choose one in the drop-down, ' +
          'adjust the rows and multiplier, and press <b> Apply operation </b>.');

        h += caja('Current Matrix', alg().matTex(actual));
        var rF = alg().rango(actual);
        h += M.kvs([
          'rank of partida = <b>' + r0 + '</b>',
          'current rank = <b>' + rF + '</b>',
          'valid operations applied = <b>' + nOk + '</b>',
          'null rows ahora = <b>' + filasNulas(actual).length + '</b>'
        ]);

        if (filasTbl.length) {
          h += titulo('Summary: What Happened to the Range');
          h += M.tabla(['Step', 'Operation', 'Type', 'Rank before → after', 'Hold on?'], filasTbl);
        }

        h += titulo('The three permitted and the forbidden');
        h += M.tabla(['Operation', 'Notation', 'Does the range change?', 'Why'], [
          {
            celdas: ['Change two site rows', K('F_i \\leftrightarrow F_j'), M.badge('no', 'si'),
              'the rows are the same, they are only in another order: there are the same independent rows'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Multiply a row by ' + K('k \\ne 0'), K('F_i \\to kF_i'), M.badge('no', 'si'),
              'the new row and the old row are proportional: one is obtained from the other, so the information is the same'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Add to a row a multiple of another', K('F_i \\to F_i + kF_j'), M.badge('no', 'si'),
              'can be undone by subtracting ' + K('kF_j') + 'The two matrices have the same linear combinations of rows'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['<b>PROHIBITED</b>: multiply a row by ' + K('0'), K('F_i \\to 0 \\cdot F_i'),
              M.badge('yeah, you can put it down', 'no'),
              'the row disappears (goes null) and there is no way to retrieve it: information is lost'],
            clase: 'mtxc-ko'
          }
        ]);

        if (huboProhibida) {
          h += aviso('You have used the operation <b>prohibited</b>. Look at what has happened: by multiplying one ' +
            'row by ' + K('0') + ' that row becomes the null row, and ' +
            (rF < r0
              ? 'the range has fallen from ' + K(String(r0)) + ' to ' + K(String(rF)) + '.'
              : 'the rank has been maintained because that row already depended on the others; but generally it goes down.') +
            ' The operation is irreversible: from a row of zeros you can not go back. In the ' +
            'definition is required ' + K('k \\ne 0') + '.');
        }
        if (rF === r0) {
          h += bien('The range is still ' + K(String(r0)) + ': all the matrices you\'ve been getting are ' +
            '<b>equivalents per row</b> to the starting line.');
        } else {
          h += aviso('The range has changed (from ' + K(String(r0)) + ' to ' + K(String(rF)) + '): that gives away that ' +
            'some of the operations applied <b> were not elementary </b>.');
        }
        h += parrafo('<b>Key idea.</b> Since the three operations allowed do not change the range, they can be ' +
          'use freely to simplify the matrix. That’s the whole secret of Gauss’s method: transform ' +
          'the matrix in another much easier, but with the <b>same Range</b>.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 1.13 · método de Gauss para el rango
     ================================================================== */
  R.gaussRango = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return M.shell(node, 'Gaussian Method for Range',
      'Stepping an matrix is getting each row to start with more zeroes than the previous one. The number of ' +
      'the remaining non-zero rows are the <b>rank</b>. ' + EJEMPLO + ' Integer values, decimals with commas ' +
      '(<code>0.5</code>) and fractions (<code>3/4</code>). In <b>auto mode</b> you will see all the steps ' +
      'with notation ' + K('F_i \\to F_i - kF_j') + ' and the marked pivots. In <b>manual mode</b> you choose ' +
      'you the operation (type, rows and multiplier ' + K('k') + '): the applet validates it, applies it and warns you ' +
      'if it doesn\'t bring you closer to the staggered shape. Rows are numbered from 1. In the applet with parameter you can ' +
      'usar <code>k</code>: <code>1 2; k 4</code>.',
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
          id: 'aplicar', label: 'Apply Operation', type: 'button',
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
        { id: 'reiniciar', label: 'Reset', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Maximum Rank', tip: 'three pivots',
            set: { A: ESC.maximo.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Poor rank · a null row', tip: 'rank 2 in one 3×3',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Proportional rows', tip: 'rank 1',
            set: { A: '1 2 3\n2 4 6\n3 6 9', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'A row combination of two others', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'We need to swap rows', tip: 'the first pivot is 0',
            set: { A: '0 2 1\n1 1 1\n2 -1 3', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Null matrix', tip: 'rank 0',
            set: { A: ESC.nula.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Matrix 4×4', tip: 'longer staggered',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Practice in manual', tip: 'you start the stairway',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'manual', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: limpia
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var h = caja('Starting matrix, of dimension ' + alg().dimTxt(A), alg().matTex(A));

        if (v.modo === 'auto') {
          var G = alg().gauss(A, { aug: 0 });
          var nulas = filasNulas(G.fin);
          h += titulo('Automatic staggering');
          h += parrafo('In each step an element below a pivot is made zero with the operation ' +
            K('F_i \\to F_i - kF_j') + ', or two rows are swapped when the pivot is null. None of these ' +
            'operations changes the range.');
          h += pasosGauss(G, 0);
          h += caja('Stepped shape, with pivots marked',
            alg().matTex(G.fin, { marca: G.pivotes }));

          h += titulo('The pivots');
          h += G.pivotes.length
            ? M.tabla(['Pivot', 'Row', 'Column', 'Value'], G.pivotes.map(function (p) {
              return [K('a_{' + (p[0] + 1) + (p[1] + 1) + '}'), 'row ' + (p[0] + 1),
                'column ' + (p[1] + 1), K(FT(G.fin.a[p[0]][p[1]]))];
            }))
            : parrafo('There is no pivot: all elements are null, so the range is ' + K('0') + '.');
          h += parrafo('A <b> pivot</b> is the first non-zero element in each row of the staggered matrix. ' +
            'The <b>number of pivots</b> is the range.');

          h += M.kvs([
            'rows = <b>' + A.f + '</b>',
            'columns = <b>' + A.c + '</b>',
            'pivotes = <b>' + G.pivotes.length + '</b>',
            'rows nulas = <b>' + nulas.length + '</b>',
            'rg(A) = <b>' + G.rango + '</b>'
          ]);
          h += M.resultado(K('\\operatorname{rg}(A) = ' + G.rango), 'rank of the matrix');
          if (nulas.length) {
            h += parrafo('They have stayed ' + nulas.length + ' null row(s) (the row ' +
              nulas.map(function (i) { return i + 1; }).join('The Row ') + ' of the staggered matrix). ' +
              'Each row of zeros yields a row that was <b>linear combination</b> of the others: it contributed nothing.');
          } else {
            h += bien('There is no null line left: the ' + A.f + ' the rows were independent and the range is ' +
              K(String(G.rango)) + '.');
          }
          h += figFilas(G.fin.a.map(function (fila, idx) {
            var nula = fila.every(cero);
            return {
              etq: 'F' + (idx + 1) + '\u2032', vals: fila,
              col: nula ? COL.rojo : COL.verde,
              fondo: nula ? '#fdf3f3' : '#f2fbf4',
              nota: nula ? 'null row: no count' : 'row with pivot: count'
            };
          }), {
            titulo: 'The step matrix, row by row',
            pie: 'rank = number of non-zero rows = ' + G.rango,
            label: 'Rows of the staggered matrix',
            cap: 'The range is the number of green rows: those with pivots.'
          });
          return h;
        }

        /* -------------------- modo manual -------------------- */
        h += titulo('Manual mode: you choose the operation');
        h += parrafo('Choose the type of operation, the rows and the multiplier, and press <b> Apply operation</b>. ' +
          'The applet checks that the operation is legal (for example, it does not allow multiplying by ' + K('0') +
          ' or add to a row a multiple of itself), applies it and tells you if you have approached the form ' +
          'staggered. With <b>Undo</b> you remove the last move and with <b>Restart</b> you go back to the beginning.');

        var actual = A.copia(), avisos = [], lista = '', nOk = 0;
        var dAnt = desorden(actual);
        /* Un solo aviso: el de la última acción. Sin acumulación. */
        function anota(idx, msg) {
          avisos.length = 0;
          if (idx === hist.length - 1) avisos.push(msg);
        }
        hist.forEach(function (o, idx) {
          if (!isFinite(o.i) || o.i < 0 || o.i >= actual.f) {
            anota(idx, 'The chosen Fi row (' + (o.i + 1) + ') does not exist: this matrix has ' + actual.f +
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
            juicio = '<span class="mtxc-bien">With this operation, the matrix is <b>stepped</b>.</span>';
          } else if (dNue < dPrev) {
            juicio = '<span class="mtxc-bien">Good move: you have approached the staggered shape.</span>';
          } else {
            juicio = '<span class="mtxc-mal">Note: this operation is legal, but <b> it does not bring you close</b> to the form ' +
              'staggered (continue to be ' + dNue + ' couple(s) of poorly ordered rows). Try to make a zero ' +
              'element that is <b>below</b> of a pivot.</span>';
          }
          lista += M.paso(String(nOk),
            '<p>' + M.texifica(res.desc) + '</p>' +
            '<div class="mtxc-op">' + KD(res.tex) + '</div>' +
            '<div class="mtxc-caja">' + KD(alg().matTex(actual)) + '</div>' +
            '<p>Rank: ' + K(String(rPrev)) + ' → ' + K(String(rNue)) + ' (Elementary operations do not ' +
            'cambian). ' + juicio + '</p>',
            dNue < dPrev || esEscalonada(actual) ? 'mtxc-paso-ind' : 'mtxc-paso-mal');
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('You have not yet applied any operation: the matrix is the starting one. ' +
          'Try with ' + K('F_2 \\to F_2 - 2F_1') + ' writing Fi = 2, Fj = 1 and k = -2.');
        h += caja('Current Matrix', alg().matTex(actual));

        var Gm = alg().gauss(actual, { aug: 0 });
        var nulasM = filasNulas(actual);
        h += M.kvs([
          'operaciones aplicadas = <b>' + nOk + '</b>',
          'rg actual = <b>' + alg().rango(actual) + '</b>',
          'rg of partida = <b>' + alg().rango(A) + '</b>',
          'null rows ahora = <b>' + nulasM.length + '</b>',
          'pairs of ill-ordered rows = <b>' + desorden(actual) + '</b>'
        ]);
        if (esEscalonada(actual)) {
          h += bien('The matrix is already <b>stepped</b>! Each non-zero row starts further to the right than the ' +
            'earlier. Count non-zero rows: ' + K('\\operatorname{rg}(A) = ' + alg().rango(actual)) + '.');
        } else {
          var s = sugerencia(actual);
          h += s ? pista(s) : pista('continues to make zeros below the pivots with ' +
            K('F_i \\to F_i - kF_j') + '.');
        }
        h += parrafo('Compare with the result of the automatic mode: wherever you pass, when staggering you ' +
          'they always remain ' + K(String(Gm.rango)) + ' non-zero rows. The Range <b>it does not depend on the path</b>.');
        h += M.resultado(K('\\operatorname{rg}(A) = ' + alg().rango(A)), 'rank of the starting matrix');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 1.13 · rango de una matriz con un parámetro
     ================================================================== */
  R.rangoParam = function (node) {
    return M.shell(node, 'Rank of an matrix with a parameter',
      'Write the matrix by rows using the letter <code>k</code> as a parameter: for example ' +
      '<code>1 2; k 4</code>, or <code>k 1 1; 1 k 1; 1 1 k</code> (one row per line or separated by ‘;’). ' +
      'Each element can be a number (<code>3</code>, <code>-2</code>, <code>0.5</code>, <code>3/4</code>) ' +
      'or an expression in ' + K('k') + ' (<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>). ' +
      'The applet calculates the exact <b>critical values</b> of the parameter, shows the <b> case table</b> with ' +
      'the rank of each and, with the slider, let you move ' + K('k') + ' to see <b> the range jump </b>.',
      [
        {
          id: 'A', label: 'Matrix with parameter k (one row per line)', type: 'textarea', rows: 3,
          value: 'k 1 1\n1 k 1\n1 1 k', ancho: '18rem'
        },
        { id: 'kv', label: 'Value of k', type: 'range', min: -4, max: 4, step: 0.5, value: 1, ancho: '15rem' },
        chips([
          { txt: 'Two critical values', tip: '1 k; k 1 → k = 1 y k = -1', set: { A: '1 k\nk 1', kv: 1 } },
          { txt: 'Maximum rank except one value', tip: 'k 1 1; 1 k 1; 1 1 k', set: { A: 'k 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'A single critical value', tip: '1 1 1; 1 k 1; 1 1 k', set: { A: '1 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'No critical values', tip: 'the range does not depend on k', set: { A: '1 0 k\n0 1 0', kv: 2 } },
          { txt: 'Proportional rows if k = 2', tip: '1 2; k 2k', set: { A: '1 2\nk 2', kv: 2 } },
          { txt: 'Rectangular 2×3', tip: 'the height is 2', set: { A: '1 2 k\n2 4 2', kv: 1 } },
          { txt: 'Matrix 4×4 with parameter', tip: 'longer study', set: { A: 'k 1 0 0\n1 k 0 0\n0 0 1 1\n0 0 1 k', kv: 1 } }
        ])
      ],
      safe(function (v) {
        var s = String(v.A === undefined ? '' : v.A).trim();
        if (s === '') {
          throw Error('Write the matrix with parameter by rows, for example 1 2; k 4, or k 1 1; 1 k 1; 1 1 k. ' +
            'Elements can be numbers or expressions in k such as k-1, 2k+3 or k^2.');
        }
        var P = alg().parseMatParam(s, 'k');
        if (P.f > 4 || P.c > 4) {
          throw Error('To make the parameter study fast and readable, this applet supports matrices of ' +
            'up to 4 rows and 4 columns, and you have written one of ' + P.f + '×' + P.c +
            '. Try k 1 1; 1 k 1; 1 1 k.');
        }
        var Q = alg().rangoParam(P, 'k');
        var kv = FR(String(v.kv));
        var Ak = alg().evalMatParam(P, kv);
        var rk = alg().rango(Ak);
        var cota = Math.min(P.f, P.c);

        var h = caja('Matrix with parameter, of dimension ' + P.f + ' × ' + P.c, alg().matParamTex(P));
        h += parrafo('The matrix depends on ' + K('k') + ', and its range may also depend on ' + K('k') +
          '. The strategy is always the same: the range in the <b>general Case</b> and then it ' +
          'studying them separately <b>critical Values</b>, those in which all minors of the ' +
          'order reached and the range low.');

        h += titulo('General case and critical values');
        h += M.kvs([
          'rank genérico = <b>' + Q.generico + '</b>',
          'dimension min(m,n) = <b>' + cota + '</b>',
          'values críticos = <b>' + Q.criticos.length + '</b>'
        ]);
        if (Q.criticos.length) {
          h += caja('Critical Parameter Values',
            Q.criticos.map(function (c) { return c.tex; }).join(', \\quad '));
        } else {
          h += bien('This matrix <b> has no critical values</b>: its rank is ' +
            K('\\operatorname{rg}(A) = ' + Q.generico) + ' for <b>any</b> value of ' + K('k') +
            '. There are not always cases to separate: you have to prove it, not assume it.');
        }

        h += titulo('Table of cases');
        h += M.tabla(['Case', 'Range', 'Explanation'], Q.tabla.map(function (t) {
          var suyo = (t.rango === rk) && (
            (t.condicion.indexOf('\\ne') >= 0 || t.condicion.indexOf('\\in') >= 0)
              ? !Q.criticos.some(function (c) { return igF(c.valor, kv); })
              : Q.criticos.some(function (c) { return igF(c.valor, kv) && c.rango === t.rango; })
          );
          return {
            celdas: [M.texifica(t.caso), K('\\operatorname{rg}(A) = ' + t.rango), M.texifica(t.explicacion)],
            clase: suyo ? 'mtxc-ok' : ''
          };
        }));
        h += caja('Summary of the discussion', Q.tex);

        h += titulo('Move k and watch the range jump');
        h += parrafo('The slider takes values from ' + K('-4') + ' to ' + K('4') + ' in the middle, so ' +
          'can fall exactly on a critical value or stay between two. Now it\'s worth ' +
          K('k = ' + FT(kv)) + '.');
        h += caja('Matrix for k = ' + FT(kv), alg().matTex(Ak));
        h += M.resultado(K('\\operatorname{rg}(A) = ' + rk), 'rank for k = ' + M.nc(numF(kv), 3));
        var esCritico = Q.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h += aviso('You\'re right on one <b>critical value</b>! To ' + K('k = ' + FT(kv)) + ' the low range of ' +
            K(String(Q.generico)) + ' to ' + K(String(rk)) + ': some row has become linear combination of ' +
            'the others. Move the slider a little and you will see the range rise again.');
        } else if (rk === Q.generico) {
          h += bien('To ' + K('k = ' + FT(kv)) + ' we are in the <b> general case</b>: the range is worth ' +
            K(String(Q.generico)) + '. Try putting the slider at a critical value to see the jump.');
        } else {
          h += aviso('To ' + K('k = ' + FT(kv)) + ' the range is ' + K(String(rk)) +
            ', other than generic ' + K(String(Q.generico)) + '.');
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
          label: 'Matrix with parameter substituted',
          cap: 'When substituting ' + K('k') + ' by a given number the matrix is a common matrix, and its ' +
            'calculated as usual, staggered.'
        });

        h += parrafo('<b>How to write this on an exam.</b> Range is first calculated in the general case ' +
          '(Seeking a non-zero minor). Then the equation is solved that annuls that minor: its solutions are ' +
          'the critical values. And finally each critical value is substituted and the range is recalculated. The ' +
          'the answer is always given by cases, such as the table above, and there are <b>justify it</b>.');
        return h;
      }));
  };

  /* ==================================================================
     7 · cierre del módulo
     ================================================================== */
  M.extraC = true;
  if (M.monta) M.monta();
})();
