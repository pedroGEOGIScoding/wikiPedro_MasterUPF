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
                  filas nulas, y la fita rg(A) <= min(m, n) comparada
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
      console.error('matrius mtx-applets-c.js necessita mtx-applets.js carregat abans.');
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
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (mtx-applets-alg.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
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
     «8/5», «−3/5», «2». Signo menos tipográfico U+2212. */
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
          ? '<div class="mx-bad mtxc-err">No hi ha res a mostrar encara: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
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
  function pista(html) { return '<p class="mtxc-pista"><b>Pista:</b> ' + html + '</p>'; }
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
  var EJEMPLO = 'Escriu la matriu per files: <code>1 2 3; 4 5 6</code> ' +
    '(o una fila per línia).';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'la matriu';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu ' + etiqueta + ' per files, separant els elements amb espais i les ' +
        'files amb «;» o amb un salt de línia. Per exemple: 1 2 3; 4 5 6.');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxF + ' files i has escrit ' + A.f +
        '. Suprimeix alguna fila: amb ' + maxF + ' es veu tot molt millor en la pantalla.');
    }
    if (maxC && A.c > maxC) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxC + ' columnes i has escrit ' + A.c +
        '. Suprimeix alguna columna perquè la matriu es vegi gran i llegible.');
    }
    return A;
  }

  /* Lee UNA sola fila (una matriz 1×n). */
  function leeFila(txtIn, etiqueta, maxC) {
    var A = leeM(txtIn, etiqueta, 1, maxC || 6);
    if (A.f !== 1) {
      throw Error(etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1) + ' és UNA sola fila: ' +
        'escriu els seus elements separats per espais, per exemple 1 2 3.');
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
    b += M.txt(W / 2, 62, opts.titulo || 'Les files de la matriu', {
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
    return M.svgWrap(b, W, H, opts.label || 'Files d\'una matriu', opts.cap || '');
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
    b += M.txt(W / 2, 62, opts.titulo || 'Comparació', { size: 25, weight: 'bold', fill: COL.azulOsc });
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
    return M.svgWrap(b, W, H, opts.label || 'Barres comparatives', opts.cap || '');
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
    b += M.txt(W / 2, 62, 'Casos del paràmetre ' + letra + ' i rang en cadascun', {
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
      b += M.txt(W / 2, y - 62, 'no hi ha cap valor crític', {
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
    return M.svgWrap(b, W, H, 'Recta de casos del paràmetre ' + letra,
      'Els punts vermells són els valors crítics: en ells el rang baixa. Entre ells, el rang és el genèric.');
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
          return 'la fila ' + (j + 1) + ' comença abans que la fila ' + (i + 1) + ': canvia-les de lloc amb ' +
            K('F_{' + (i + 1) + '} \\leftrightarrow F_{' + (j + 1) + '}') + '.';
        }
        if (pj === pi) {
          var k = A.a[j][pj].entre(A.a[i][pi]);
          return 'fes zero l\'element de la fila ' + (j + 1) + ', columna ' + (pj + 1) + ' amb ' +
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
      h += M.paso(i === 0 ? 'inici' : String(i), '<p>' + p.desc + '</p>' + cuerpo,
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
    return M.shell(node, 'Combinacions lineals de files',
      'Una <b>combinació lineal</b> de les files ' + K('F_1') + ' i ' + K('F_2') + ' és una fila del tipus ' +
      K('aF_1 + bF_2') + '. ' + EJEMPLO + ' Aquí cada fila s\'escriu a part, amb els seus elements separats per ' +
      'espais (<code>1 2 3</code>); valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) i ' +
      'fraccions (<code>3/4</code>). Mou els controls lliscants de ' + K('a') + ' i de ' + K('b') +
      ' per a veure néixer la fila resultant element a element. En el <b>sentit contrari</b>, escriu una ' +
      'tercera fila ' + K('F_3') + ' i l\'applet esbrina si és combinació lineal de les dues primeres i amb ' +
      'quins coeficients exactes.',
      [
        { id: 'f1', label: 'Fila F₁', type: 'text', value: '1 2 3', ancho: '12rem' },
        { id: 'f2', label: 'Fila F₂', type: 'text', value: '2 -1 0', ancho: '12rem' },
        { id: 'a', label: 'Coeficient a de F₁', type: 'range', min: -5, max: 5, step: 0.5, value: 2, ancho: '13rem' },
        { id: 'b', label: 'Coeficient b de F₂', type: 'range', min: -5, max: 5, step: 0.5, value: 1, ancho: '13rem' },
        { id: 'f3', label: 'Fila F₃ (és combinació de F₁ i F₂?)', type: 'text', value: '4 3 6', ancho: '14rem' },
        chips([
          {
            txt: 'Rang màxim · F₃ independent', tip: 'les tres files aporten informació nova',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '0 0 1', a: 2, b: 1 }
          },
          {
            txt: 'F₃ = 2F₁ + F₂', tip: 'una fila combinació de les altres dues',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '4 3 6', a: 2, b: 1 }
          },
          {
            txt: 'Files proporcionals', tip: 'F₂ = 3F₁: només hi ha una direcció',
            set: { f1: '1 2 3', f2: '3 6 9', f3: '2 4 6', a: 1, b: 1 }
          },
          {
            txt: 'Combinació nul·la · a = b = 0', tip: 'la fila nul·la és la combinació trivial',
            set: { f1: '1 2 3', f2: '2 -1 0', f3: '0 0 0', a: 0, b: 0 }
          },
          {
            txt: 'Coeficients fraccionaris', tip: 'a = 0,5 i b = -1,5',
            set: { f1: '2 4 6', f2: '1 -1 3', f3: '1/2 7/2 -3/2', a: 0.5, b: -1.5 }
          },
          {
            txt: 'Files de quatre elements', tip: 'la idea no depèn del nombre de columnes',
            set: { f1: '1 0 2 -1', f2: '0 1 1 3', f3: '2 3 7 7', a: 2, b: 3 }
          }
        ])
      ],
      safe(function (v) {
        var f1 = leeFila(v.f1, 'la fila F₁', 6);
        var f2 = leeFila(v.f2, 'la fila F₂', 6);
        if (f1.length !== f2.length) {
          throw Error('Les dues files han de tenir el mateix nombre d\'elements per a poder combinar-les: ' +
            'F₁ té ' + f1.length + ' i F₂ té ' + f2.length + '. Afegeix o suprimeix elements, per exemple ' +
            'F₁ = 1 2 3 i F₂ = 2 -1 0.');
        }
        var a = FR(String(v.a)), b = FR(String(v.b));
        var n = f1.length, j;

        /* --- sentido directo: aF1 + bF2 --- */
        var res = [];
        for (j = 0; j < n; j++) res.push(a.por(f1[j]).mas(b.por(f2[j])));

        var h = titulo('Sentit directe: construir la combinació ' + K('aF_1 + bF_2'));
        h += parrafo('Les dues files de partida i els coeficients escollits són ' +
          K('a = ' + FT(a)) + ' i ' + K('b = ' + FT(b)) + '. Una combinació lineal es fa ' +
          '<b>columna a columna</b>: cada element de la fila nova surt dels elements que ocupen ' +
          'aquest mateix lloc en ' + K('F_1') + ' i en ' + K('F_2') + '.');
        h += caja('Fila F₁', alg().matTex(deFilas([f1])));
        h += caja('Fila F₂', alg().matTex(deFilas([f2])));
        /* El rótulo de la caja es TEXTO LLANO (expr lo escapa): hay que
           usar combTxt, que ya resuelve el signo («− 3/2» y no «+ -3/2»)
           en lugar de concatenar TeX de FT(). */
        h += caja('Combinació ' + subIndices(combTxt([a, b], [0, 1])),
          combTex([a, b], [0, 1]) + ' = ' + alg().matTex(deFilas([res])));

        var filasTbl = [];
        for (j = 0; j < n; j++) {
          filasTbl.push([
            'columna ' + (j + 1),
            K(FT(f1[j])), K(FT(f2[j])),
            /* Factores y sumandos negativos entre paréntesis:
               «2 \cdot 2 + 1 \cdot (−1) = 3», nunca «2⋅2+1⋅−1=3». */
            K(M.parNegTex(FT(a)) + ' \\cdot ' + M.parNegTex(FT(f1[j])) + ' + ' +
              M.parNegTex(FT(b)) + ' \\cdot ' + M.parNegTex(FT(f2[j])) +
              ' = ' + FT(res[j]))
          ]);
        }
        h += M.tabla(['Posició', 'Element de F₁', 'Element de F₂', 'Càlcul i resultat'], filasTbl);

        h += figFilas([
          { etq: 'F1', vals: f1, col: COL.azul, nota: 'primera fila' },
          { etq: 'F2', vals: f2, col: COL.teal, nota: 'segona fila' },
          {
            etq: 'R', vals: res, col: COL.morado, fondo: '#f6f2fb',
            nota: 'R = ' + combTxt([a, b], [0, 1])
          }
        ], {
          titulo: 'La fila R és la combinació lineal de F1 i F2',
          pie: 'a = ' + fracTxt(a) + '   ·   b = ' + fracTxt(b),
          label: 'Combinació lineal de dues files',
          cap: 'Cada casella ' + K('R') + ' s\'obté amb els elements que estan en la mateixa columna de ' +
            K('F_1') + ' i ' + K('F_2') + '.'
        });

        if (cero(a) && cero(b)) {
          h += aviso('Amb ' + K('a = b = 0') + ' surt la <b>fila nul·la</b>. És la combinació lineal ' +
            '<b>trivial</b>: la fila nul·la és sempre combinació lineal de qualssevol altres files, i per això ' +
            'una fila de zeros mai aporta res al rang.');
        } else if (cero(b)) {
          h += parrafo('En ser ' + K('b = 0') + ', la combinació només és un <b>múltiple</b> de ' + K('F_1') +
            ': totes les files que s\'obtenen així són proporcionals entre si.');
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
          h += aviso('Compte: aquestes dues files són <b>proporcionals</b>, ' + K('F_2 = ' + FT(prop) + 'F_1') +
            '. Totes les seves combinacions lineals són múltiples de ' + K('F_1') + ': per molts coeficients que ' +
            'provis, no sortirà cap fila «nova». Dues files proporcionals només aporten rang 1.');
        }

        /* --- sentido inverso: ¿es F3 combinación de F1 y F2? --- */
        var s3 = String(v.f3 === undefined ? '' : v.f3).trim();
        h += titulo('Sentit contrari: donada ' + K('F_3') + ', és combinació lineal de ' + K('F_1') +
          ' i ' + K('F_2') + '?');
        if (s3 === '') {
          h += parrafo('Escriu una tercera fila al camp <b>Fila F₃</b> (p. ex. <code>4 3 6</code>) ' +
            'i l\'applet planteja el sistema ' + K('xF_1 + yF_2 = F_3') + ' i ho resol.');
          return h;
        }
        var f3 = leeFila(s3, 'la fila F₃', 6);
        if (f3.length !== n) {
          throw Error('La fila F₃ ha de tenir el mateix nombre d\'elements que F₁ i F₂ (' + n +
            '), i has escrit ' + f3.length + '. Per exemple, amb F₁ = 1 2 3 escriu F₃ = 4 3 6.');
        }
        var A3 = deFilas([f1, f2, f3]);
        var C = alg().combFilas(A3, 2);
        var r12 = alg().rango(deFilas([f1, f2]));
        var r123 = alg().rango(A3);

        h += caja('Les tres files juntes formen la matriu', alg().matTex(A3));
        h += parrafo('Preguntar si ' + K('F_3') + ' és combinació lineal de ' + K('F_1') + ' i ' + K('F_2') +
          ' és preguntar-se si el sistema ' + K('xF_1 + yF_2 = F_3') + ' (una equació per columna) ' +
          '<b>té solució</b>.');
        if (C.dependiente) {
          h += '<div class="mtxc-tipo">' + M.badge('sí que és combinació lineal', 'si') + '</div>';
          h += caja('S\'ha trobat la relació', C.tex);
          h += parrafo(M.texifica(C.explicacion));
        } else {
          h += '<div class="mtxc-tipo">' + M.badge('no és combinació lineal', 'no') + '</div>';
          h += parrafo(M.texifica(C.explicacion));
        }
        h += M.kvs([
          'rg de les dues primeres files = <b>' + r12 + '</b>',
          'rg de les tres files = <b>' + r123 + '</b>',
          C.dependiente ? 'el rang <b>no puja</b> en afegir F₃' : 'el rang <b>puja</b> en afegir F₃'
        ]);
        h += figFilas([
          { etq: 'F1', vals: f1, col: COL.azul, nota: 'aporta informació' },
          { etq: 'F2', vals: f2, col: r12 === 2 ? COL.teal : COL.rojo, nota: r12 === 2 ? 'aporta informació' : 'depèn de F1' },
          {
            etq: 'F3', vals: f3, col: C.dependiente ? COL.rojo : COL.verde,
            fondo: C.dependiente ? '#fdf3f3' : '#f2fbf4',
            nota: C.dependiente ? combTxt(C.coef.slice(0, 2), [0, 1]) === '0'
              ? 'F3 = fila nul·la' : 'F3 = ' + combTxt(C.coef.slice(0, 2), [0, 1])
              : 'independent'
          }
        ], {
          titulo: 'Les tres files i la seva relació',
          pie: 'rang de la matriu = ' + r123,
          label: 'Files dependents o independents',
          cap: C.dependiente
            ? 'La fila vermella es pot escriure amb les altres dues: es pot ratllar sense que canviï el rang.'
            : 'Les tres files són independents: cap s\'obté de les altres.'
        });
        h += parrafo('<b>Idea clau.</b> Afegir a una matriu una fila que és combinació lineal de les que ja hi ha ' +
          '<b>no canvia el rang</b>: aquesta fila no aporta informació nova. És exactament el que fa el ' +
          'mètode de Gauss en convertir-la en una fila de zeros.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 1.11 · filas dependientes e independientes
     ================================================================== */
  R.dependencia = function (node) {
    return M.shell(node, 'Files dependents i independents',
      EJEMPLO + ' Els elements poden ser enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) o ' +
      'fraccions (<code>3/4</code>). L\'applet diu <b>que files són independents</b> (aporten informació ' +
      'nova), <b>quines files depenen d\'altres</b> i escriu la relació en forma d\'igualtat, del tipus ' +
      K('F_3 = 2F_1 - F_2') + '. Recorda: un conjunt de files és <b>dependent</b> quan alguna d\'elles es ' +
      'pot escriure com a combinació lineal de les altres.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 0\n0 1 1\n2 5 1', ancho: '17rem'
        },
        { id: 'detalle', label: 'Visualitza l\'estudi fila a fila', type: 'check', value: true },
        chips([
          { txt: 'Rang màxim · totes independents', tip: 'rang 3 amb 3 files', set: { A: ESC.maximo.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Rang deficient', tip: 'una fila sobra', set: { A: ESC.deficiente.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Files proporcionals', tip: 'F₂ = 3F₁', set: { A: ESC.proporcionales.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Una fila combinació de les altres dues', tip: 'F₃ = 2F₁ + F₂', set: { A: ESC.combinacion.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Matriu nul·la', tip: 'rang 0: cap fila aporta res', set: { A: ESC.nula.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Matriu 4×4', tip: 'dues files dependents', set: { A: ESC.cuatro.replace(/; /g, '\n'), detalle: true } },
          { txt: 'Amb fraccions', tip: 'F₁ = ½F₂', set: { A: ESC.fracciones.replace(/; /g, '\n'), detalle: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var FI = alg().filasIndependientes(A);
        var indep = {}, i;
        FI.indices.forEach(function (k) { indep[k] = true; });
        var depDe = {};
        FI.dependencias.forEach(function (d) { depDe[d.fila] = d; });

        var h = caja('Matriu de partida, de dimensió ' + alg().dimTxt(A), alg().matTex(A));
        h += M.kvs([
          'files: <b>' + A.f + '</b>',
          'columnes: <b>' + A.c + '</b>',
          'files independents: <b>' + FI.rango + '</b>',
          'rang: <b>' + FI.rango + '</b>'
        ]);

        h += titulo('Quines files aporten informació nova');
        var filasTbl = A.a.map(function (fila, idx) {
          var esInd = !!indep[idx];
          return {
            celdas: [
              K(fTex(idx)),
              K(alg().matTex(deFilas([fila]))),
              esInd ? M.badge('independent', 'si') : M.badge('dependent', 'no'),
              esInd
                ? 'no es pot obtenir de les files anteriors'
                : (depDe[idx] ? K(depDe[idx].tex) : 'és combinació lineal de les altres files')
            ],
            clase: esInd ? 'mtxc-ok' : 'mtxc-ko'
          };
        });
        h += M.tabla(['Fila', 'Elements', 'Aporta informació?', 'Relació'], filasTbl);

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
          titulo: 'Files independents (blau) i dependents (vermell)',
          pie: 'rang = ' + FI.rango + ' d\'un màxim possible de ' + Math.min(A.f, A.c),
          label: 'Files dependents i independents',
          cap: 'Les files vermelles es poden ratllar sense que el rang canviï: no diuen res que no diguin les blaves.'
        });

        if (v.detalle) {
          h += titulo('Estudi de fila a fila');
          h += parrafo('Per a cada fila es planteja el sistema «existeixen coeficients que permetin escriure-la amb les ' +
            'altres?». Si el sistema té solució, la fila és dependent; si és incompatible, és independent.');
          A.a.forEach(function (fila, idx) {
            var C = alg().combFilas(A, idx);
            var cuerpo = '<p>' + M.texifica(C.explicacion) + '</p>';
            if (C.dependiente && C.tex) cuerpo += '<div class="mtxc-caja">' + KD(C.tex) + '</div>';
            h += M.paso(fTxt(idx), cuerpo, C.dependiente ? 'mtxc-paso-dep' : 'mtxc-paso-ind');
          });
        }

        h += titulo('Conclusió');
        if (FI.rango === 0) {
          h += aviso('Totes les files són nul·les: la matriu és la <b>matriu nul·la</b> i el seu rang és ' + K('0') +
            '. És l\'únic cas de rang zero.');
        } else if (A.f === 1) {
          h += bien('Només hi ha una fila i no és nul·la, així que ' + K('\\operatorname{rg}(A) = 1') + '.');
        } else if (FI.rango === A.f) {
          h += bien('Les ' + A.f + ' files són <b>linealment independents</b>: cap es pot escriure amb ' +
            'les altres, així que ' + K('\\operatorname{rg}(A) = ' + FI.rango) + ' és el major possible amb ' +
            A.f + ' files.');
        } else {
          h += parrafo((A.f - FI.rango === 1 ? 'Hi ha una fila que <b>sobra</b>: és combinació lineal de les ' :
            'Hi ha ' + (A.f - FI.rango) + ' files que <b>sobren</b>: són combinació lineal de les ') +
            'altres. ' + (FI.rango === 1 ? 'Queda 1 fila independent' : 'Queden ' + FI.rango + ' files independents') + ', per tant ' +
            K('\\operatorname{rg}(A) = ' + FI.rango) + '.');
          h += parrafo('Les files que formen la «base» triada per l\'applet són ' +
            FI.indices.map(function (k) { return K(fTex(k)); }).join(', ') + '. Podrien triar-se unes altres: el que ' +
            'no canvia mai és <b>quantes</b> files independents hi ha, i aquest nombre és el rang.');
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 1.12 · rango de una matriz
     ================================================================== */
  R.rango = function (node) {
    return M.shell(node, 'Rang d\'una matriu',
      'El <b>rang</b> d\'una matriu és el nombre de files linealment independents que té, i coincideix amb ' +
      'el nombre de files no nul·les que queden en esglaonar-la. ' + EJEMPLO + ' Valen enters, decimals amb coma ' +
      '(<code>0,5</code>) i fraccions (<code>3/4</code>). L\'applet esglaona, assenyala les files que aporten ' +
      'informació nova i les que no, i comprova la fita ' + K('\\operatorname{rg}(A) \\le \\min(m, n)') +
      '. Si la matriu té un paràmetre, usa l\'applet «Rang d\'una matriu amb un paràmetre» de l\'apartat 1.13.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3\n2 4 6\n1 1 1', ancho: '17rem'
        },
        { id: 'pasos', label: 'Visualitza l\'esglaonat pas a pas', type: 'check', value: true },
        chips([
          { txt: 'Rang màxim', tip: 'rang 3 en una 3×3', set: { A: ESC.maximo.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rang deficient', tip: 'rang 2 en una 3×3', set: { A: ESC.deficiente.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Files proporcionals', tip: 'rang 1', set: { A: ESC.proporcionales.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Una fila combinació de dues altres', tip: 'rang 2', set: { A: ESC.combinacion.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Matriu nul·la', tip: 'rang 0', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Matriu 4×4', tip: 'la fita és 4', set: { A: ESC.cuatro.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rectangular 2×4', tip: 'el rang no pot passar de 2', set: { A: '1 2 3 4\n0 1 2 3', pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var P = alg().rangoPasos(A);
        var FI = alg().filasIndependientes(A);
        var cota = Math.min(A.f, A.c);

        var h = caja('Matriu de partida, de dimensió ' + alg().dimTxt(A), alg().matTex(A));
        h += M.resultado(K('\\operatorname{rg}(A) = ' + P.rango), 'rang de la matriu');

        if (v.pasos) {
          h += titulo('Esglaonat pel mètode de Gauss');
          h += parrafo('Només s\'utilitzen <b>operacions elementals de files</b>, que no canvien el rang: canviar ' +
            'dues files de lloc, multiplicar una fila per un nombre diferent de zero i sumar a una fila un ' +
            'múltiple d\'una altra (' + K('F_i \\to F_i - kF_j') + ').');
          h += pasosGauss(P.pasos ? { pasos: P.pasos } : { pasos: [] }, 0);
        }
        h += caja('Forma esglaonada, amb els pivots marcats',
          alg().matTex(P.fin, { marca: P.pivotes }));
        h += parrafo(M.texifica(P.resumen));

        h += titulo('Quines files aporten informació nova');
        var indep = {};
        FI.indices.forEach(function (k) { indep[k] = true; });
        var depDe = {};
        FI.dependencias.forEach(function (d) { depDe[d.fila] = d; });
        h += M.tabla(['Fila', 'Aporta informació nova?', 'Per què'],
          A.a.map(function (fila, idx) {
            var esInd = !!indep[idx];
            return {
              celdas: [
                K(fTex(idx)),
                esInd ? M.badge('sí', 'si') : M.badge('no', 'no'),
                esInd ? 'és independent de les altres'
                  : (depDe[idx] ? K(depDe[idx].tex) : 'és combinació lineal de les altres files')
              ],
              clase: esInd ? 'mtxc-ok' : 'mtxc-ko'
            };
          }));

        h += titulo('El rang davant del nombre de files i columnes');
        h += figBarras([
          { etq: 'files: m = ' + A.f, valor: A.f, col: COL.azul },
          { etq: 'columnes: n = ' + A.c, valor: A.c, col: COL.teal },
          { etq: 'fita mín(m, n)', valor: cota, col: COL.naranja },
          { etq: 'rang de A', valor: P.rango, col: COL.verde }
        ], {
          titulo: 'El rang mai passa de mín(m, n)',
          pie: 'rg(A) = ' + P.rango + '   \u2264   mín(' + A.f + ', ' + A.c + ') = ' + cota,
          label: 'Rang, files, columnes i fita',
          cap: 'El rang compta files independents, i no pot haver-hi més de ' + K('m') + ' ni més de ' +
            K('n') + ': d\'aquí la fita ' + K('\\operatorname{rg}(A) \\le \\min(m,n)') + '.'
        });
        h += M.kvs([
          'files m = <b>' + A.f + '</b>',
          'columnes n = <b>' + A.c + '</b>',
          'mín(m, n) = <b>' + cota + '</b>',
          'rg(A) = <b>' + P.rango + '</b>',
          'files nul·les en esglaonar = <b>' + P.filasNulas.length + '</b>'
        ]);
        if (P.rango === cota) {
          h += bien('El rang és el <b>màxim possible</b> per a aquesta dimensió: ' +
            K('\\operatorname{rg}(A) = \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. Es diu que la matriu té <b>rang màxim</b> o rang complet.');
        } else {
          h += aviso('El rang és <b>menor</b> que la fita: ' +
            K('\\operatorname{rg}(A) = ' + P.rango + ' < \\min(' + A.f + ', ' + A.c + ') = ' + cota) +
            '. Això significa que ' + (A.f - P.rango === 1 ? '1 fila depèn' : (A.f - P.rango) + ' files depenen') + ' de les altres.');
        }
        if (A.f === A.c) {
          var d = alg().det(A);
          h += parrafo('En ser quadrada d\'ordre ' + A.f + ' es pot mirar també el determinant: ' +
            K('|A| = ' + FT(d)) + '. ' + (cero(d)
              ? 'Com que ' + K('|A| = 0') + ', la matriu és <b>singular</b> i el seu rang és menor que l\'ordre.'
              : 'Com que ' + K('|A| \\ne 0') + ', la matriu és <b>regular</b> i el seu rang és l\'ordre complet, ' +
              K(String(A.f)) + '.'));
        }
        h += parrafo('<b>Idea clau.</b> El rang mesura la <b>informació realment diferent</b> que hi ha a la ' +
          'matriu. És igual per quin camí s\'esglaoni: el nombre de files no nul·les que queden és sempre el ' +
          'mateix. En el tema següent veuràs que també coincideix amb l\'ordre del major menor no nul.');
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 1.12 · el rango y las operaciones elementales
     ================================================================== */
  R.rangoLab = function (node) {
    var hist = [];

    function op1(hist) { hist.length = 0; }

    return M.shell(node, 'El rang no canvia amb les operacions elementals',
      'Les <b>tres operacions elementals de files</b> són: canviar dues files de lloc, multiplicar una fila ' +
      'per un nombre ' + K('k \\ne 0') + ' i sumar a una fila un múltiple d\'una altra. Cap de les tres canvia el ' +
      'rang. Hi ha una quarta operació, <b>prohibida</b>: multiplicar una fila per ' + K('0') +
      '. Aquesta sí que pot fer baixar el rang, i per això no val. ' + EJEMPLO + ' Les files es numeren des d\'1; el multiplicador ' +
      K('k') + ' admet enters (<code>3</code>), decimals amb coma (<code>0,5</code>), fraccions ' +
      '(<code>3/4</code>) i negatius (<code>-2</code>). Tria l\'operació i prem <b>Aplica l\'operació</b>; ' +
      'pots prémer <b>Desfés</b> o <b>Torna a començar</b>. Si la matriu té un paràmetre, usa l\'applet «Rang d\'una matriu amb un paràmetre» de l\'apartat 1.13.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 3,
          value: '1 2 3\n2 1 0\n1 1 1', ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Operació', type: 'select', value: 'sumar', ancho: '20rem',
          options: [
            { value: 'sumar', label: 'permesa: Fi → Fi + k·Fj' },
            { value: 'cambiar', label: 'permesa: Fi ↔ Fj' },
            { value: 'multiplicar', label: 'permesa: Fi → k·Fi  (k ≠ 0)' },
            { value: 'cero', label: 'PROHIBIDA: Fi → 0·Fi' }
          ]
        },
        { id: 'i', label: 'Fila Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Fila Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplicador k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Aplica l\'operació', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Rang màxim · suma de files', tip: 'F₂ → F₂ − 2F₁ no canvia el rang',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Rang deficient', tip: 'rang 2: segueixi el que faci, es manté',
            set: { A: ESC.deficiente.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Files proporcionals', tip: 'rang 1',
            set: { A: ESC.proporcionales.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-3' }, extra: op1
          },
          {
            txt: 'Una fila combinació de dues altres', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), tipo: 'sumar', i: 3, j: 1, k: '-2' }, extra: op1
          },
          {
            txt: 'Canvia dues files', tip: 'F₁ ↔ F₃',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 3, k: '1' }, extra: op1
          },
          {
            txt: 'Multiplica per 1/2', tip: 'k ≠ 0: el rang es manté',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'multiplicar', i: 3, j: 1, k: '1/2' }, extra: op1
          },
          {
            txt: 'PROHIBIDA: multiplicar per 0', tip: 'el rang baixa: per això no val',
            set: { A: ESC.maximo.replace(/; /g, '\n'), tipo: 'cero', i: 2, j: 1, k: '0' }, extra: op1
          },
          {
            txt: 'Matriu nul·la', tip: 'rang 0: res ho canvia',
            set: { A: ESC.nula.replace(/; /g, '\n'), tipo: 'cambiar', i: 1, j: 2, k: '1' }, extra: op1
          },
          {
            txt: 'Matriu 4×4', tip: 'laboratori més gran',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: op1
          }
        ])
      ],
      safe(function (v) {
        var A0 = leeM(v.A, 'la matriu', 5, 6);
        var r0 = alg().rango(A0);

        var h = caja('Matriu de partida, de dimensió ' + alg().dimTxt(A0), alg().matTex(A0));
        h += M.resultado(K('\\operatorname{rg} = ' + r0), 'rang de partida');
        h += titulo('Operacions aplicades');
        h += parrafo('Cada pas mostra l\'operació en notació matemàtica, la matriu que queda i el seu rang. ' +
          'Fixa\'t a l\'última columna: mentre facis servir les tres operacions permeses, el rang <b>no es mourà</b>.');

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
            anota(idx, 'La fila Fi que has triat (' + (i + 1) + ') no existeix: aquesta matriu té ' +
              actual.f + ' files, numerades d\'1 a ' + actual.f + '.');
            return;
          }
          var antes = alg().rango(actual), res, texOp, desc, prohibida = false;
          if (o.tipo === 'cero') {
            prohibida = true;
            huboProhibida = true;
            res = { M: porCero(actual, i), valida: true };
            texOp = 'F_{' + (i + 1) + '} \\to 0 \\cdot F_{' + (i + 1) + '}';
            desc = 'Operació <b>prohibida</b>: Multipliquem la fila ' + (i + 1) + ' per ' + K('0') +
              ', que la converteix en la fila nul·la.';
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
              ? 'Rang abans i després: ' + K(String(antes)) + ' i ' + K(String(despues)) + '. <b>No ha canviat.</b>'
              : 'Atenció: el rang ha passat de ' + K(String(antes)) + ' a ' + K(String(despues)) +
              '. Això només pot ocórrer amb una operació que no és elemental.') + '</p>',
            prohibida ? 'mtxc-paso-mal' : (despues === antes ? 'mtxc-paso-ind' : 'mtxc-paso-mal'));
          filasTbl.push({
            celdas: [
              String(nOk), K(texOp),
              prohibida ? M.badge('prohibida', 'no') : M.badge('permitida', 'si'),
              K(String(antes)) + ' → ' + K(String(despues)),
              despues === antes ? M.badge('el rang es manté', 'si') : M.badge('el rang canvia', 'no')
            ],
            clase: despues === antes ? 'mtxc-ok' : 'mtxc-ko'
          });
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('Encara no has aplicat cap operació: tria una al desplegable, ' +
          'ajusta les files i el multiplicador, i prem <b>Aplica l\'operació</b>.');

        h += caja('Matriu actual', alg().matTex(actual));
        var rF = alg().rango(actual);
        h += M.kvs([
          'rang de partida = <b>' + r0 + '</b>',
          'rang actual = <b>' + rF + '</b>',
          'operacions vàlides aplicades = <b>' + nOk + '</b>',
          'files nul·les ara = <b>' + filasNulas(actual).length + '</b>'
        ]);

        if (filasTbl.length) {
          h += titulo('Resum: què ha passat al rang');
          h += M.tabla(['Pas', 'Operació', 'Tipus', 'Rang abans → després', 'Es manté?'], filasTbl);
        }

        h += titulo('Les tres permeses i la prohibida');
        h += M.tabla(['Operació', 'Notació', 'Canvia el rang?', 'Per què'], [
          {
            celdas: ['Canvia dues files de lloc', K('F_i \\leftrightarrow F_j'), M.badge('no', 'si'),
              'les files són les mateixes, només estan en un altre ordre: hi ha les mateixes files independents'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Multiplica una fila per ' + K('k \\ne 0'), K('F_i \\to kF_i'), M.badge('no', 'si'),
              'la fila nova i la vella són proporcionals: una s\'obté de l\'altra, així que la informació és la mateixa'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['Suma a una fila un múltiple d\'una altra', K('F_i \\to F_i + kF_j'), M.badge('no', 'si'),
              'es pot desfer restant ' + K('kF_j') + ': les dues matrius tenen les mateixes combinacions lineals de files'],
            clase: 'mtxc-ok'
          },
          {
            celdas: ['<b>PROHIBIDA</b>: multiplicar una fila per ' + K('0'), K('F_i \\to 0 \\cdot F_i'),
              M.badge('sí, el pot fer baixar', 'no'),
              'la fila desapareix (es torna nul·la) i no hi ha manera de recuperar-la: es perd informació'],
            clase: 'mtxc-ko'
          }
        ]);

        if (huboProhibida) {
          h += aviso('Has usat l\'operació <b>prohibida</b>. Fixa\'t en el que ha passat: en multiplicar una ' +
            'fila per ' + K('0') + ' aquesta fila es converteix en la fila nul·la, i ' +
            (rF < r0
              ? 'el rang ha baixat de ' + K(String(r0)) + ' a ' + K(String(rF)) + '.'
              : 'el rang s\'ha mantingut perquè aquesta fila ja depenia de les altres; però en general baixa.') +
            ' L\'operació és irreversible: d\'una fila de zeros no es pot tornar enrere. Per això en la ' +
            'definició s\'exigeix ' + K('k \\ne 0') + '.');
        }
        if (rF === r0) {
          h += bien('El rang segueix sent ' + K(String(r0)) + ': totes les matrius que has anat obtenint són ' +
            '<b>equivalents per files</b> a la de partida.');
        } else {
          h += aviso('El rang ha canviat (de ' + K(String(r0)) + ' a ' + K(String(rF)) + '): això delata que ' +
            'alguna de les operacions aplicades <b>no era elemental</b>.');
        }
        h += parrafo('<b>Idea clau.</b> Com que les tres operacions permeses no canvien el rang, es poden ' +
          'usar lliurement per a simplificar la matriu. Aquest és tot el secret del mètode de Gauss: transformar ' +
          'la matriu en una altra molt més fàcil, però amb el <b>mateix rang</b>.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 1.13 · método de Gauss para el rango
     ================================================================== */
  R.gaussRango = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return M.shell(node, 'Mètode de Gauss per al rang',
      'Esglaonar una matriu és aconseguir que cada fila comenci amb més zeros que l\'anterior. El nombre de ' +
      'files no nul·les que queden és el <b>rang</b>. ' + EJEMPLO + ' Valen enters, decimals amb coma ' +
      '(<code>0,5</code>) i fraccions (<code>3/4</code>). Al <b>mode automàtic</b> veuràs tots els passos ' +
      'amb la notació ' + K('F_i \\to F_i - kF_j') + ' i els pivots marcats. En el <b>mode manual</b> tries ' +
      'tu l\'operació (tipus, files i multiplicador ' + K('k') + '): l\'applet la valida, l\'aplica i t\'avisa ' +
      'si no t\'acosta a la forma esglaonada. Les files es numeren des d\'1. Si la matriu té un paràmetre, usa l\'applet següent.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3\n2 5 8\n3 7 11', ancho: '17rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '11rem',
          options: [{ value: 'auto', label: 'automàtic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operació (mode manual)', type: 'select', value: 'sumar', ancho: '18rem',
          options: [
            { value: 'sumar', label: 'Fi → Fi + k·Fj' },
            { value: 'cambiar', label: 'Fi ↔ Fj' },
            { value: 'multiplicar', label: 'Fi → k·Fi (k ≠ 0)' }
          ]
        },
        { id: 'i', label: 'Fila Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Fila Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplicador k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Aplica l\'operació', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: function () { hist.length = 0; } },
        chips([
          {
            txt: 'Rang màxim', tip: 'tres pivots',
            set: { A: ESC.maximo.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Rang deficient · una fila nul·la', tip: 'rang 2 en una 3×3',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Files proporcionals', tip: 'rang 1',
            set: { A: '1 2 3\n2 4 6\n3 6 9', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Una fila combinació de dues altres', tip: 'F₃ = 2F₁ + F₂',
            set: { A: ESC.combinacion.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Cal intercanviar files', tip: 'el primer pivot és 0',
            set: { A: '0 2 1\n1 1 1\n2 -1 3', modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Matriu nul·la', tip: 'rang 0',
            set: { A: ESC.nula.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Matriu 4×4', tip: 'esglaonat més llarg',
            set: { A: ESC.cuatro.replace(/; /g, '\n'), modo: 'auto' }, extra: limpia
          },
          {
            txt: 'Practica en manual', tip: 'comença tu l\'esglaonat',
            set: { A: '1 2 3\n2 5 8\n3 7 11', modo: 'manual', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: limpia
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var h = caja('Matriu de partida, de dimensió ' + alg().dimTxt(A), alg().matTex(A));

        if (v.modo === 'auto') {
          var G = alg().gauss(A, { aug: 0 });
          var nulas = filasNulas(G.fin);
          h += titulo('Esglaonat automàtic');
          h += parrafo('En cada pas es fa zero un element per sota d\'un pivot amb l\'operació ' +
            K('F_i \\to F_i - kF_j') + ', o s\'intercanvien dues files quan el pivot surt nul (o per a fer servir un pivot enter). Cap d\'aquestes ' +
            'operacions canvia el rang.');
          h += pasosGauss(G, 0);
          h += caja('Forma esglaonada, amb els pivots marcats',
            alg().matTex(G.fin, { marca: G.pivotes }));

          h += titulo('Els pivots');
          h += G.pivotes.length
            ? M.tabla(['Pivot', 'Fila', 'Columna', 'Valor'], G.pivotes.map(function (p) {
              return [K('a_{' + (p[0] + 1) + (p[1] + 1) + '}'), 'fila ' + (p[0] + 1),
                'columna ' + (p[1] + 1), K(FT(G.fin.a[p[0]][p[1]]))];
            }))
            : parrafo('No hi ha cap pivot: tots els elements són nuls, així que el rang és ' + K('0') + '.');
          h += parrafo('Un <b>pivot</b> és el primer element no nul de cada fila de la matriu esglaonada. ' +
            'El <b>nombre de pivots</b> és el rang.');

          h += M.kvs([
            'files = <b>' + A.f + '</b>',
            'columnes = <b>' + A.c + '</b>',
            'pivotes = <b>' + G.pivotes.length + '</b>',
            'files nul·les = <b>' + nulas.length + '</b>',
            'rg(A) = <b>' + G.rango + '</b>'
          ]);
          h += M.resultado(K('\\operatorname{rg}(A) = ' + G.rango), 'rang de la matriu');
          if (nulas.length) {
            h += parrafo((nulas.length === 1 ? 'Ha quedat 1 fila nul·la' : 'Han quedat ' + nulas.length + ' files nul·les') + ' (la fila ' +
              nulas.map(function (i) { return i + 1; }).join(', la fila ') + ' de la matriu esglaonada). ' +
              'Cada fila de zeros delata una fila que era <b>combinació lineal</b> de les altres: no aportava res.');
          } else {
            h += bien('No ha quedat cap fila nul·la: les files ' + A.f + ' files eren independents i el rang és ' +
              K(String(G.rango)) + '.');
          }
          h += figFilas(G.fin.a.map(function (fila, idx) {
            var nula = fila.every(cero);
            return {
              etq: 'F' + (idx + 1) + '\u2032', vals: fila,
              col: nula ? COL.rojo : COL.verde,
              fondo: nula ? '#fdf3f3' : '#f2fbf4',
              nota: nula ? 'fila nul·la: no compta' : 'fila amb pivot: compta'
            };
          }), {
            titulo: 'La matriu esglaonada, fila a fila',
            pie: 'rang = nombre de files no nul·les = ' + G.rango,
            label: 'Files de la matriu esglaonada',
            cap: 'El rang és el nombre de files verdes: les que tenen pivot.'
          });
          return h;
        }

        /* -------------------- modo manual -------------------- */
        h += titulo('Mode manual: tu tries l\'operació');
        h += parrafo('Tria el tipus d\'operació, files i multiplicador, i prem <b>Aplica l\'operació</b>. ' +
          'L\'applet comprova que l\'operació és legal (per exemple, no deixa multiplicar per ' + K('0') +
          ' ni sumar a una fila un múltiple d\'ella mateixa), l\'aplica i et diu si t\'has acostat a la forma ' +
          'esglaonada. Amb <b>Desfés</b> suprimeixes l\'últim moviment i amb <b>Torna a començar</b> recuperes la matriu inicial.');

        var actual = A.copia(), avisos = [], lista = '', nOk = 0;
        var dAnt = desorden(actual);
        /* Un solo aviso: el de la última acción. Sin acumulación. */
        function anota(idx, msg) {
          avisos.length = 0;
          if (idx === hist.length - 1) avisos.push(msg);
        }
        hist.forEach(function (o, idx) {
          if (!isFinite(o.i) || o.i < 0 || o.i >= actual.f) {
            anota(idx, 'La fila Fi triada (' + (o.i + 1) + ') no existeix: aquesta matriu té ' + actual.f +
              ' files, numerades d\'1 a ' + actual.f + '.');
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
            juicio = '<span class="mtxc-bien">Amb aquesta operació la matriu ja queda <b>esglaonada</b>.</span>';
          } else if (dNue < dPrev) {
            juicio = '<span class="mtxc-bien">Bon moviment: t\'has acostat a la forma esglaonada.</span>';
          } else {
            juicio = '<span class="mtxc-mal">Ull: aquesta operació és legal, però <b>no t\'acosta</b> a la forma ' +
              'esglaonada (continua havent-hi ' + (dNue === 1 ? '1 parella' : dNue + ' parelles') + ' de files mal ordenades). Intenta fer zero un ' +
              'element que estigui <b>sota</b> d\'un pivot.</span>';
          }
          lista += M.paso(String(nOk),
            '<p>' + M.texifica(res.desc) + '</p>' +
            '<div class="mtxc-op">' + KD(res.tex) + '</div>' +
            '<div class="mtxc-caja">' + KD(alg().matTex(actual)) + '</div>' +
            '<p>Rang: ' + K(String(rPrev)) + ' → ' + K(String(rNue)) + ' (les operacions elementals no ho ' +
            'canvien). ' + juicio + '</p>',
            dNue < dPrev || esEscalonada(actual) ? 'mtxc-paso-ind' : 'mtxc-paso-mal');
        });

        if (avisos.length) {
          h += '<ul class="mtxc-avisos"><li>' + avisos.map(function (a) { return M.esc(a); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('Encara no s\'ha aplicat cap operació: la matriu és la de partida. ' +
          'Prova amb ' + K('F_2 \\to F_2 - 2F_1') + ' escrivint Fi = 2, Fj = 1 i k = -2.');
        h += caja('Matriu actual', alg().matTex(actual));

        var Gm = alg().gauss(actual, { aug: 0 });
        var nulasM = filasNulas(actual);
        h += M.kvs([
          'operacions aplicades = <b>' + nOk + '</b>',
          'rg actual = <b>' + alg().rango(actual) + '</b>',
          'rg de partida = <b>' + alg().rango(A) + '</b>',
          'files nul·les ara = <b>' + nulasM.length + '</b>',
          'parelles de files mal ordenades = <b>' + desorden(actual) + '</b>'
        ]);
        if (esEscalonada(actual)) {
          h += bien('La matriu ja està <b>esglaonada</b>. Cada fila no nul·la comença més a la dreta que l\'' +
            'anterior. Compta les files no nul·les: ' + K('\\operatorname{rg}(A) = ' + alg().rango(actual)) + '.');
        } else {
          var s = sugerencia(actual);
          h += s ? pista(s) : pista('continua fent zeros per sota dels pivots amb ' +
            K('F_i \\to F_i - kF_j') + '.');
        }
        h += parrafo('Compara amb el resultat del mode automàtic: passis per on passis, en esglaonar et ' +
          'queden sempre ' + K(String(Gm.rango)) + ' files no nul·les. El rang <b>no depèn del camí</b>.');
        h += M.resultado(K('\\operatorname{rg}(A) = ' + alg().rango(A)), 'rang de la matriu de partida');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 1.13 · rango de una matriz con un parámetro
     ================================================================== */
  R.rangoParam = function (node) {
    return M.shell(node, 'Rang d\'una matriu amb un paràmetre',
      'Escriu la matriu per files usant la lletra <code>k</code> com a paràmetre: per exemple ' +
      '<code>1 2; k 4</code>, o <code>k 1 1; 1 k 1; 1 1 k</code> (una fila per línia o separades per «;»). ' +
      'Cada element pot ser un nombre (<code>3</code>, <code>-2</code>, <code>0,5</code>, <code>3/4</code>) ' +
      'o una expressió en ' + K('k') + ' (<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>). ' +
      'L\'applet calcula els <b>valors crítics exactes</b> del paràmetre, mostra la <b>taula de casos</b> amb ' +
      'el rang de cadascun i, amb el control lliscant, et deixa moure ' + K('k') + ' per a veure <b>el salt del rang</b>.',
      [
        {
          id: 'A', label: 'Matriu amb paràmetre k (una fila per línia)', type: 'textarea', rows: 3,
          value: 'k 1 1\n1 k 1\n1 1 k', ancho: '18rem'
        },
        { id: 'kv', label: 'Valor de k', type: 'range', min: -4, max: 4, step: 0.5, value: 1, ancho: '15rem' },
        chips([
          { txt: 'Dos valors crítics', tip: '1 k; k 1 → k = 1 i k = -1', set: { A: '1 k\nk 1', kv: 1 } },
          { txt: 'Rang màxim excepte un valor', tip: 'k 1 1; 1 k 1; 1 1 k', set: { A: 'k 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'Un únic valor crític', tip: '1 1 1; 1 k 1; 1 1 k', set: { A: '1 1 1\n1 k 1\n1 1 k', kv: 1 } },
          { txt: 'Sense valors crítics', tip: 'el rang no depèn de k', set: { A: '1 0 k\n0 1 0', kv: 2 } },
          { txt: 'Files proporcionals si k = 2', tip: '1 2; k 2k', set: { A: '1 2\nk 2', kv: 2 } },
          { txt: 'Rectangular 2×3', tip: 'la fita és 2', set: { A: '1 2 k\n2 4 2', kv: 1 } },
          { txt: 'Matriu 4×4 amb paràmetre', tip: 'estudi més llarg', set: { A: 'k 1 0 0\n1 k 0 0\n0 0 1 1\n0 0 1 k', kv: 1 } }
        ])
      ],
      safe(function (v) {
        var s = String(v.A === undefined ? '' : v.A).trim();
        if (s === '') {
          throw Error('Escriu la matriu amb paràmetre per files, per exemple 1 2; k 4, o k 1 1; 1 k 1; 1 1 k. ' +
            'Els elements poden ser nombres o expressions en k com k-1, 2k+3 o k^2.');
        }
        var P = alg().parseMatParam(s, 'k');
        if (P.f > 4 || P.c > 4) {
          throw Error('Perquè l\'estudi del paràmetre sigui ràpid i llegible, aquest applet admet matrius de ' +
            'fins a 4 files i 4 columnes, i has escrit una de ' + P.f + '×' + P.c +
            '. Prova amb k 1 1; 1 k 1; 1 1 k.');
        }
        var Q = alg().rangoParam(P, 'k');
        var kv = FR(String(v.kv));
        var Ak = alg().evalMatParam(P, kv);
        var rk = alg().rango(Ak);
        var cota = Math.min(P.f, P.c);

        var h = caja('Matriu amb paràmetre, de dimensió ' + P.f + ' × ' + P.c, alg().matParamTex(P));
        h += parrafo('La matriu depèn de ' + K('k') + ' i el seu rang també pot dependre de ' + K('k') +
          '. L\'estratègia sempre és la mateixa: es calcula el rang en el <b>cas general</b> i després s\'' +
          'estudien a part els <b>valors crítics</b>, aquells en els quals s\'anul·len tots els menors de l\'' +
          'ordre assolit i el rang baixa.');

        h += titulo('Cas general i valors crítics');
        h += M.kvs([
          'rang genèric = <b>' + Q.generico + '</b>',
          'fita mín(m, n) = <b>' + cota + '</b>',
          'valors crítics = <b>' + Q.criticos.length + '</b>'
        ]);
        if (Q.criticos.length) {
          h += caja('Valors crítics del paràmetre',
            Q.criticos.map(function (c) { return c.tex; }).join(', \\quad '));
        } else {
          h += bien('Aquesta matriu <b>no té valors crítics</b>: el seu rang és ' +
            K('\\operatorname{rg}(A) = ' + Q.generico) + ' per a <b>qualsevol</b> valor de ' + K('k') +
            '. No sempre hi ha casos per separar: cal comprovar-ho, no suposar-ho.');
        }

        h += titulo('Taula de casos');
        h += M.tabla(['Cas', 'Rang', 'Explicació'], Q.tabla.map(function (t) {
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
        h += caja('Resum de la discussió', Q.tex);

        h += titulo('Mou la k i mira el salt del rang');
        h += parrafo('El control lliscant pren valors de ' + K('-4') + ' a ' + K('4') + ' de mig en mig, així que ' +
          'pot caure exactament sobre un valor crític o quedar-se entre dos. Ara val ' +
          K('k = ' + FT(kv)) + '.' + (Q.criticos.some(function (c) { return c.valor.irracional; }) ? ' Els valors crítics irracionals no es poden assolir exactament amb el control lliscant: el seu rang és a la taula de més amunt.' : ''));
        h += caja('Matriu per a k = ' + kv.txt(), alg().matTex(Ak));
        h += M.resultado(K('\\operatorname{rg}(A) = ' + rk), 'rang per a k = ' + M.nc(numF(kv), 3));
        var esCritico = Q.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h += aviso('Estàs just en un <b>valor crític</b>. Per a ' + K('k = ' + FT(kv)) + ' el rang baixa de ' +
            K(String(Q.generico)) + ' a ' + K(String(rk)) + ': alguna fila s\'ha tornat una combinació lineal de ' +
            'les altres. Mou una mica el control lliscant i veuràs que el rang torna a pujar.');
        } else if (rk === Q.generico) {
          h += bien('Per a ' + K('k = ' + FT(kv)) + ' estem en el <b>cas general</b>: el rang val ' +
            K(String(Q.generico)) + '.' + (Q.criticos.some(function (c) { var x = c.valor.val(); return !c.valor.irracional && Math.abs(x) <= 4 && Math.abs(2 * x - Math.round(2 * x)) < 1e-9; }) ? ' Prova de posar el control lliscant en un valor crític per veure el salt.' : ''));
        } else {
          h += aviso('Per a ' + K('k = ' + FT(kv)) + ' el rang és ' + K(String(rk)) +
            ', diferent del genèric ' + K(String(Q.generico)) + '.');
        }

        var FIk = alg().filasIndependientes(Ak);
        if (FIk.dependencias.length) {
          h += parrafo('Amb aquest valor ' + K('k') + ' hi ha files que depenen d\'unes altres: ' +
            FIk.dependencias.map(function (d) { return K(d.tex); }).join(', ') + '.');
        }

        h += figRectaK(Q.criticos, Q.generico, kv, 'k');
        h += figFilas(Ak.a.map(function (fila, idx) {
          var esInd = FIk.indices.indexOf(idx) >= 0;
          return {
            etq: fTxt(idx), vals: fila,
            col: esInd ? COL.azul : COL.rojo,
            fondo: esInd ? '#f7fbff' : '#fdf3f3',
            nota: esInd ? 'independent' : 'depèn de les altres'
          };
        }), {
          titulo: 'La matriu per a k = ' + fracTxt(kv),
          pie: 'rang = ' + rk,
          label: 'Matriu amb el paràmetre substituït',
          cap: 'En substituir ' + K('k') + ' per un nombre concret la matriu és una matriu corrent, i el seu rang ' +
            'es calcula com sempre, esglaonant.'
        });

        h += parrafo('<b>Com s\'escriu això en un examen.</b> Primer es calcula el rang en el cas general ' +
          '(buscant un menor no nul). Després es resol l\'equació que anul·la aquest menor: les seves solucions són ' +
          'els valors crítics. I finalment se substitueix cada valor crític i es recalcula el rang. La ' +
          'resposta es dona sempre per casos, com la taula de dalt, i cal <b>justificar-la</b>.');
        return h;
      }));
  };

  /* ==================================================================
     7 · cierre del módulo
     ================================================================== */
  M.extraC = true;
  if (M.monta) M.monta();
})();
