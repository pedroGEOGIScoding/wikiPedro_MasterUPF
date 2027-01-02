/* =====================================================================
   det-applets-f.js · Módulo F del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-f.js

   Cubre los apartados 2.14, 2.15 y 2.16 del tema:

     2.14  Matriz de los adjuntos.
     2.15  Cálculo de la inversa usando determinantes.
     2.16  Práctica y autoevaluación del tema.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (8)
   ---------------------------------------------------------------------
     matAdjuntos      Construcción de la matriz de los adjuntos casilla a
                      casilla. Matriz cuadrada editable de orden 2, 3 o 4;
                      rejilla de n² casillas que se van rellenando de una
                      en una; al elegir una casilla se ve de dónde sale
                      (el menor complementario resaltado sobre la matriz
                      original, con la fila y la columna tachadas, y el
                      signo del tablero). Al final, Adj(A) y su
                      transpuesta lado a lado.
     identidadAdj     La identidad A·Adj(A)ᵗ = |A|·I. Producto realizado
                      de verdad, comprobación de que sale la matriz
                      escalar con el determinante en la diagonal y lectura
                      elemento a elemento: en la diagonal, desarrollo por
                      los adjuntos de la PROPIA línea (da |A|); fuera de
                      la diagonal, desarrollo con los adjuntos de una
                      línea AJENA (da 0, como en el applet «filaAjena»
                      del apartado 2.7). De ahí sale la fórmula de la
                      inversa.
     inversaDet       Inversa por determinantes paso a paso, con
                      DET.inversaDet: determinante, comprobación de que
                      no es cero, matriz de los adjuntos, transposición,
                      división por el determinante y comprobación final
                      A·A⁻¹ = I hecha de verdad. Un bloque por paso y
                      botón de avanzar.
     inversa2x2Det    La regla rápida del orden 2: se intercambian los
                      elementos de la diagonal principal, se cambia el
                      signo a los de la secundaria y se divide entre el
                      determinante. Flechas en el SVG para el intercambio
                      y los cambios de signo, y comprobación de que
                      coincide con la fórmula general.
     existeInversa    ¿Regular o singular? Veredicto razonado con el
                      determinante como criterio, cadena
                      |A| ≠ 0 ⟺ rg(A) = n ⟺ filas independientes,
                      batería de matrices clasificadas y juego de
                      decisión rápida con contador de aciertos.
     inversaParam     Inversa con parámetro. |A| como polinomio en k,
                      resolución de |A| = 0, valores de k para los que NO
                      existe inversa (recta real con los valores
                      excluidos marcados con círculo hueco) y evaluación
                      de la inversa en un valor concreto de k.
     entrenador       Entrenador de cálculo de todo el tema: determinante
                      de orden 2, de orden 3 por Sarrus, de orden 4
                      haciendo ceros, rango, adjunto de un elemento e
                      inversa por determinantes, con tres niveles de
                      dificultad. Corrección, resolución completa si se
                      falla, contador de aciertos y racha.
     autoevaluacion   Autoevaluación del tema: 15 cuestiones, una por
                      apartado, de opción múltiple y de respuesta
                      numérica, con corrección al final, puntuación y,
                      para cada fallo, la explicación y el apartado al
                      que volver.

   El applet `diagnostico` vive en el núcleo: aquí no se reprograma.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo   det-applets.js       (window.DET)
     · la capa     det-applets-alg.js   (álgebra matricial exacta)
     · la capa     det-applets-det.js   (determinantes del tema)

   De la capa de determinantes se usan, sin reimplementar ni una cuenta:
     matAdjuntos, adjunto, signoAdj, menorComp, subMat, tableroSignos,
     desarrollo, sarrus, hacerCeros, rangoMenores, inversaDet, detParam,
     matParamDe, evalParam, polDeMatriz, numTxtDet, parTxtDet, detTex.
   De la capa matricial: parseMat, matDe, Mat, matTex, matTxt, matIgual,
     matProd, matTrans, matEscalar, matIdentidad, esIdentidad, dimTxt,
     det, detPasos, rango, rangoPasos, inversa, fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
     badge, kvs, resultado, svgWrap, altoDibujado, txt, line, rect,
     circle, path, poly, rectaReal, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN (sección 6 de la especificación)
   ---------------------------------------------------------------------
   1. Título «Applet · Nombre», sin numeración (lo pone DET.shell).
   2. Instrucciones con ejemplo copiable, incluido el formato de las
      matrices con parámetro.
   3. Escenarios con nombre en botones.
   4. SVG de 900 px de ancho; celdas a 22 px o más, rótulos a 17 px o más
      en negrita; el alto se deriva de lo dibujado con DET.altoDibujado,
      dejando 22 px de margen inferior.
   5. Dentro de un <text> de SVG, nunca LaTeX: solo Unicode (a₁₂, A₂₃,
      ·, ×, −, ≠, ⁻¹). El LaTeX vive fuera, en KaTeX.
   6. Índices siempre en base 1; coma decimal; nunca «+ −3», sino
      «+ (−3)»; fracciones exactas (1/3, jamás 0,3333).
   7. Todo el cómputo va dentro de safe(): ninguna entrada mala rompe la
      página y los avisos no se acumulan porque la salida se rehace
      entera en cada recálculo.

   Clases CSS: se reutilizan las del tema con doble clase
   `detf-x detd-x`, de modo que el aspecto es el ya definido en
   det-applets.css y no hace falta tocar la hoja de estilos.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('determinants det-applets-f.js necessita det-applets.js carregat abans.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las dos capas: si falta alguna, el aviso es claro. */
  function alg() {
    if (!S.parseMat || !S.matProd || !S.det) {
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (det-applets-alg.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
    }
    if (!S.matAdjuntos || !S.inversaDet || !S.detParam) {
      throw Error('No s\'ha carregat la capa de determinants (det-applets-det.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
    }
    return S;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return alg().fracTex(f, true); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }

  /* Número exacto en TEXTO LLANO para los rótulos de los SVG:
     «8/5», «−3/5», «2», «0,5». Coma decimal y menos U+2212. */
  function numTxt(f) { return alg().numTxtDet(f); }
  /* Igual, pero entre paréntesis si es negativo: para «+ (−3)». */
  function parTxt(f) { return alg().parTxtDet(f); }

  /* Subíndices Unicode: 12 -> «₁₂». Para los rótulos de los SVG. */
  var SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    var s = String(Math.abs(Math.round(Number(n) || 0))), r = '', i;
    for (i = 0; i < s.length; i++) r += SUB[Number(s.charAt(i))] || s.charAt(i);
    return r;
  }
  /* Nombres de elemento y de adjunto en Unicode (índices BASE 1). */
  function nomA(i, j) { return 'a' + sub(i + 1) + sub(j + 1); }
  function nomAdj(i, j) { return 'A' + sub(i + 1) + sub(j + 1); }
  /* Nombres en TeX (índices BASE 1). */
  function texA(i, j) { return 'a_{' + (i + 1) + (j + 1) + '}'; }
  function texAdj(i, j) { return 'A_{' + (i + 1) + (j + 1) + '}'; }
  function texMen(i, j) { return '\\alpha_{' + (i + 1) + (j + 1) + '}'; }

  /* Botones de escenario a partir de una lista { txt, tip, set, extra }. */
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

  var EJEMPLO = 'Escriu la matriu per files: <code>2 1; 1 1</code> (o una fila per línia). ' +
    'Valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) i fraccions ' +
    '(<code>1/2</code>).';
  var EJEMPLO_K = 'Amb paràmetre s\'escriu igual, posant la lletra on calgui: ' +
    '<code>1 1 1; 1 k 1; 1 1 k</code>. També valen <code>k-1</code>, <code>2k+3</code> i ' +
    '<code>k^2</code>.';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. Al rehacerse la
     salida completa en cada recálculo, los avisos NO se acumulan. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detf-err detd-err">No hi ha res a mostrar encara: revisa les ' +
            'dades que has escrit. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad detf-err detd-err">' + S.esc(m) +
          (ayuda ? '<br>' + ayuda : '') + '</div>';
      }
    };
  }

  /* Piezas de salida estándar del módulo. */
  function caja(label, tex) {
    return '<div class="detf-caja detd-caja">' + S.expr(label, tex) + '</div>';
  }
  function parrafo(html) { return '<p class="detf-txt detd-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detf-h detd-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detf-aviso detd-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detf-pista detd-pista"><b>Pista:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="ap-ok detf-bien detd-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="ap-ko detf-mal detd-mal">' + html + '</p>'; }
  function op(tex) { return '<div class="detf-op detd-op">' + KD(tex) + '</div>'; }
  function ref(html) { return '<div class="detf-ref detd-ref">' + html + '</div>'; }

  /* ------------------------------------------------------------------
     Lectura de matrices, con límites de tamaño y avisos didácticos.
     ------------------------------------------------------------------ */
  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'la matriu';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu ' + etiqueta + ' per files, separant els elements amb espais i ' +
        'les files amb «;» o amb un salt de línia. Per exemple: 2 1; 1 1. També valen les ' +
        'fraccions (1/2) i els decimals amb coma (0,5).');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxF + ' files i has escrit ' + A.f +
        '. Suprimeix alguna fila: així la matriu es veu gran i llegible en pantalla.');
    }
    if (maxC && A.c > maxC) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxC + ' columnes i has escrit ' +
        A.c + '. Suprimeix alguna columna perquè la matriu es vegi bé.');
    }
    return A;
  }

  /* Lee una matriz y EXIGE que sea cuadrada, con explicación si no lo es. */
  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 4, maxN || 4);
    if (A.f !== A.c) {
      throw Error('Només les matrius QUADRADES tenen determinant, adjunts i inversa, i ' +
        etiqueta + ' és de ' + A.f + '×' + A.c + '. Escriu tantes files com columnes, per ' +
        'exemple 2 1; 1 1.');
    }
    if (A.f < 2) {
      throw Error('Escriu ' + etiqueta + ' d\'ordre 2, 3 o 4: amb una matriu d\'ordre 1 no hi ha ' +
        'menors complementaris per mirar. Per exemple: 2 1; 1 1.');
    }
    return A;
  }

  /* Lee una matriz de orden exactamente n. */
  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, 4);
    if (A.f !== n) {
      throw Error('Aquest applet necessita ' + etiqueta + ' d\'ordre ' + n + ' i has escrit una d\'' +
        'ordre ' + A.f + '. Escriu ' + n + ' files amb ' + n + ' elements cadascuna, per exemple ' +
        (n === 2 ? '2 1; 1 1' : '1 2 3; 0 1 4; 5 6 0') + '.');
    }
    return A;
  }

  /* Entero de un campo numérico, con recorte silencioso al rango. */
  function ent(v, min, max, porOmision) {
    var x = Math.round(Number(String(v === undefined || v === null ? '' : v).replace(',', '.')));
    if (!isFinite(x)) x = porOmision;
    if (x < min) x = min;
    if (x > max) x = max;
    return x;
  }

  /* Matriz de textos con los valores de un Mat, para dibujar en el SVG. */
  function txtsDe(M) {
    var r = [], i, j;
    for (i = 0; i < M.f; i++) {
      r.push([]);
      for (j = 0; j < M.c; j++) r[i].push(numTxt(M.a[i][j]));
    }
    return r;
  }

  /* Fracción exacta (nunca 0,3333) de un elemento de la inversa, en TeX. */
  function fracTexExacta(f) { return FT(f); }

  /* ==================================================================
     1 · piezas de dibujo (rótulos SIEMPRE en texto llano Unicode)
     ================================================================== */
  var W = 900;                                  /* ancho único de las figuras */

  /* Alto derivado de lo dibujado, con 22 px de margen inferior. */
  function fig(body, label, cap) {
    var h = S.altoDibujado(body) + 22;
    return S.svgWrap(body, W, h, label, cap);
  }

  /* Ancho aproximado de un rótulo, en unidades del viewBox. Sirve para
     centrar sin recortar y para separar el glifo «≠» del carácter que
     le sigue. Los factores son los de la pila sans-serif del tema,
     medidos sobre el cuerpo de la letra.                            */
  function anchoTxt(s, size, bold) {
    s = String(s === undefined || s === null ? '' : s);
    var k = bold ? 1.05 : 1, w = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === ' ') w += 0.28;
      else if ('.,:;\u00b7\'|!ilI\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'.indexOf(c) >= 0) w += 0.31;
      else if ('fjrt()[]{}-\u2212/\\'.indexOf(c) >= 0) w += 0.38;
      else if (c >= '0' && c <= '9') w += 0.56;
      else if (c >= 'A' && c <= 'Z') w += 0.66;
      else if ('mwMW\u2260\u2192\u21d2'.indexOf(c) >= 0) w += 0.86;
      else w += 0.55;
    }
    return Math.round(w * k * size);
  }

  /* El glifo «≠» de la pila de fuentes que usa el SVG se monta sobre el
     carácter siguiente (auditoría: existeInversa D1, «|A| ≠0»). Aquí se
     dibuja en su PROPIO <text>, con la posición medida y un hueco a
     cada lado, así que nunca toca a su vecino. Si la cadena no lleva
     «≠» se delega tal cual en S.txt. En HTML/KaTeX el mismo carácter
     se compone bien y no se toca nada.                              */
  var NEQ = '\u2260';
  function txtNe(x, y, s, o) {
    o = o || {};
    s = String(s === undefined || s === null ? '' : s);
    if (s.indexOf(NEQ) < 0) return S.txt(x, y, s, o);
    var size = o.size || 18;
    var peso = String(o.weight || '');
    var bold = (peso === '700' || peso === 'bold' || peso === '600');
    var hueco = Math.max(6, Math.round(size * 0.34));
    /* Se toma el ancho MÁS generoso de los dos modelos: el fino por
       carácter y el plano (0,56 · cuerpo · nº de caracteres), que es el
       que usa el arnés de rótulos. Así el hueco nunca sale corto.  */
    function ancho(t) {
      return Math.max(anchoTxt(t, size, bold),
        t === '' ? 0 : Math.max(12, Math.round(String(t).length * size * 0.56)));
    }
    /* El glifo «≠» de la tipografía del tema se compone mal dentro de un
       <text> de SVG: la barra inclinada se dibuja desplazada y se lee
       «=/». Así que el símbolo NO se escribe como carácter: se pone un
       «=» (que sí se compone bien) y se le cruza una barra medida.  */
    function noIgual(xa, cuerpo) {
      var wIg = ancho('='), cx = xa + wIg / 2;
      var gr = Math.max(1.6, cuerpo * 0.085);
      var x1 = cx - cuerpo * 0.19, x2 = cx + cuerpo * 0.19;
      var y1 = y + cuerpo * 0.16, y2 = y - cuerpo * 0.58;
      return S.txt(xa, y, '=', oi) +
        S.path('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
               ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1), oi.fill || COL.texto, gr, 'none');
    }
    var wNe = ancho(NEQ);
    var trozos = s.split(NEQ).map(function (t) { return t.replace(/^\s+|\s+$/g, ''); });
    var anchos = trozos.map(ancho);
    var total = (trozos.length - 1) * (wNe + 2 * hueco), i;
    for (i = 0; i < anchos.length; i++) total += anchos[i];
    var anchor = o.anchor || 'middle';
    var xi = anchor === 'start' ? x : (anchor === 'end' ? x - total : x - Math.round(total / 2));
    var oi = {}, kk;
    for (kk in o) if (Object.prototype.hasOwnProperty.call(o, kk)) oi[kk] = o[kk];
    oi.anchor = 'start';
    var b = '';
    for (i = 0; i < trozos.length; i++) {
      if (i > 0) {
        b += noIgual(xi + hueco + Math.round((wNe - anchoTxt('=', size, bold)) / 2), size);
        xi += wNe + 2 * hueco;
      }
      if (trozos[i] !== '') b += S.txt(xi, y, trozos[i], oi);
      xi += anchos[i];
    }
    return b;
  }

  /* Una malla de celdas con paréntesis a los lados.
     opts = { size, fondo(i,j), borde(i,j), color(i,j), par, tacha(i,j) } */
  function malla(x0, y0, cw, ch, T, opts) {
    var o = opts || {}, b = '', i, j;
    var f = T.length, c = T[0].length;
    var an = c * cw, al = f * ch;
    for (i = 0; i < f; i++) {
      for (j = 0; j < c; j++) {
        var x = x0 + j * cw, y = y0 + i * ch;
        var fondo = o.fondo ? o.fondo(i, j) : null;
        var borde = o.borde ? o.borde(i, j) : null;
        if (fondo || borde) {
          b += S.rect(x + 3, y + 3, cw - 6, ch - 6, fondo || 'none', borde || 'none',
            { r: 8, sw: borde ? 3 : 1.4 });
        }
        b += S.txt(x + cw / 2, y + ch / 2 + 8, T[i][j],
          { size: o.size || 22, weight: '700', fill: (o.color ? o.color(i, j) : COL.texto) || COL.texto });
      }
    }
    if (o.par !== false) {
      b += S.path('M ' + (x0 - 8) + ' ' + (y0 + 4) + ' C ' + (x0 - 24) + ' ' + (y0 + al * 0.28) +
        ', ' + (x0 - 24) + ' ' + (y0 + al * 0.72) + ', ' + (x0 - 8) + ' ' + (y0 + al - 4),
        COL.gris, 3);
      b += S.path('M ' + (x0 + an + 8) + ' ' + (y0 + 4) + ' C ' + (x0 + an + 24) + ' ' + (y0 + al * 0.28) +
        ', ' + (x0 + an + 24) + ' ' + (y0 + al * 0.72) + ', ' + (x0 + an + 8) + ' ' + (y0 + al - 4),
        COL.gris, 3);
    }
    return b;
  }

  /* Rótulos de fila y de columna, BASE 1 y con la notación del tema:
     F₁, F₂… y C₁, C₂…, no «f 1» ni «col 1» (auditoría: matAdjuntos D2). */
  function rotulos(x0, y0, cw, ch, f, c) {
    var b = '', i, j;
    for (j = 0; j < c; j++) {
      b += S.txt(x0 + j * cw + cw / 2, y0 - 12, 'C' + sub(j + 1),
        { size: 18, weight: '700', fill: COL.gris });
    }
    for (i = 0; i < f; i++) {
      b += S.txt(x0 - 30, y0 + i * ch + ch / 2 + 6, 'F' + sub(i + 1),
        { size: 18, weight: '700', fill: COL.gris, anchor: 'end' });
    }
    return b;
  }

  /* ------------------------------------------------------------------
     Figura: de dónde sale un adjunto. La matriz original con la fila i
     y la columna j tachadas, el menor complementario resaltado, el
     signo del tablero y el valor del adjunto.  i, j en base 0.
     ------------------------------------------------------------------ */
  function figMenor(A, i, j) {
    var n = A.f, cw = 78, ch = 62;
    var x0 = 120, y0 = 96, b = '';
    var men = alg().menorComp(A, i, j);
    var sg = alg().signoAdj(i, j);
    var adj = alg().adjunto(A, i, j);

    b += S.txt(W / 2, 44, 'D\'on surt l\'adjunt ' + nomAdj(i, j) + ': fila ' + (i + 1) +
      ', columna ' + (j + 1), { size: 24, weight: '700', fill: COL.azulOsc });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, txtsDe(A), {
      size: 23,
      fondo: function (p, q) {
        if (p === i && q === j) return '#fdecea';
        if (p === i || q === j) return '#f4f6f8';
        return '#eef8ef';
      },
      borde: function (p, q) { return (p === i && q === j) ? COL.rojo : null; },
      color: function (p, q) { return (p === i || q === j) ? COL.gris : COL.verde; }
    });
    /* tachado de la fila i y de la columna j */
    b += S.line(x0 - 4, y0 + i * ch + ch / 2, x0 + n * cw + 4, y0 + i * ch + ch / 2, COL.rojo, 2.6, '7 5');
    b += S.line(x0 + j * cw + cw / 2, y0 - 4, x0 + j * cw + cw / 2, y0 + n * ch + 4, COL.rojo, 2.6, '7 5');

    var yb = y0 + n * ch + 46;
    b += S.txt(x0, yb, 'es ratllen la fila ' + (i + 1) + ' i la columna ' + (j + 1) +
      ': queda el menor complementari (en verd)',
      { size: 18, weight: '700', fill: COL.texto, anchor: 'start' });
    yb += 36;
    b += S.txt(x0, yb, 'menor complementari α' + sub(i + 1) + sub(j + 1) + ' = ' + numTxt(men),
      { size: 20, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'signe del tauler (−1) elevat a ' + (i + 1) + '+' + (j + 1) + ' = ' +
      (sg > 0 ? '+' : '\u2212') + '1', { size: 20, weight: '700', fill: COL.morado, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'adjunt ' + nomAdj(i, j) + ' = ' + (sg > 0 ? '+' : '\u2212') + '1 \u00B7 ' +
      parTxt(men) + ' = ' + numTxt(adj), { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Menor complementari i adjunt de l\'element de la fila ' + (i + 1) +
      ' i la columna ' + (j + 1),
      'El signe s\'aplica al <b>menor</b>, mai a l\'element: ' +
      K(texAdj(i, j) + ' = (-1)^{' + (i + 1) + '+' + (j + 1) + '}\\cdot' + texMen(i, j)) + '.');
  }

  /* ------------------------------------------------------------------
     Figura: la rejilla de los n² adjuntos, con las casillas ya
     rellenadas y la casilla en estudio resaltada.
     ------------------------------------------------------------------ */
  function figRejilla(A, adj, llenas, sel) {
    var n = A.f, cw = 96, ch = 68;
    var x0 = 150, y0 = 108, b = '', i, j;
    var T = [], orden = 0;
    for (i = 0; i < n; i++) {
      T.push([]);
      for (j = 0; j < n; j++) {
        orden = i * n + j;
        /* La casilla por rellenar lleva un «?» legible: el «·» de antes
           parecía suciedad más que hueco (auditoría: matAdjuntos D1). */
        T[i].push(orden < llenas ? numTxt(adj.a[i][j]) : '?');
      }
    }
    b += S.txt(W / 2, 44, 'Matriu dels adjunts: ' + llenas + ' de ' + (n * n) + ' caselles',
      { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'a la casella (fila i, columna j) va l\'adjunt de l\'element que ocupa aquest lloc',
      { size: 18, weight: '600', fill: COL.gris });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, T, {
      size: 23,
      fondo: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return '#fff8e1';
        return (p * n + q) < llenas ? '#eef4fc' : '#f7f9fb';
      },
      borde: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return COL.naranja;
        return (p * n + q) < llenas ? '#b3c7e6' : '#c3ced8';
      },
      color: function (p, q) { return (p * n + q) < llenas ? COL.azulOsc : '#8b9aa8'; }
    });
    var yb = y0 + n * ch + 46;
    var etq = [];
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) etq.push(nomAdj(i, j));
    b += S.txt(x0, yb, 'ordre d\'ompliment: ' + etq.join(', '),
      { size: 17, weight: '700', fill: COL.gris, anchor: 'start' });
    if (sel) {
      yb += 34;
      b += S.txt(x0, yb, 'casella en estudi: fila ' + (sel[0] + 1) + ', columna ' + (sel[1] + 1) +
        '   \u2192   ' + nomAdj(sel[0], sel[1]) + ' = ' + numTxt(adj.a[sel[0]][sel[1]]),
        { size: 20, weight: '700', fill: COL.naranja, anchor: 'start' });
    }
    return fig(b, 'Graella dels adjunts de la matriu',
      'Cada casella és un determinant d\'ordre ' + (n - 1) + ' amb el seu signe: ' +
      K('\\operatorname{Adj}(A)_{ij} = A_{ij}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: A·Adj(A)ᵗ = |A|·I, con el producto ya calculado.
     ------------------------------------------------------------------ */
  function figIdentidad(A, P, d, sel) {
    var n = A.f, cw = 92, ch = 64;
    var x0 = 150, y0 = 110, b = '', i, j;
    b += S.txt(W / 2, 44, 'A \u00B7 Adj(A)\u1D57 = |A| \u00B7 I',
      { size: 26, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 78, 'el producte surt escalar: el determinant en la diagonal i zeros fora',
      { size: 18, weight: '600', fill: COL.gris });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, txtsDe(P), {
      size: 23,
      fondo: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return '#fff8e1';
        return p === q ? '#eef8ef' : '#f7f9fb';
      },
      borde: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return COL.naranja;
        return p === q ? COL.verde : null;
      },
      color: function (p, q) { return p === q ? COL.verde : COL.gris; }
    });
    var yb = y0 + n * ch + 46;
    b += S.txt(x0, yb, 'en la diagonal: ' + numTxt(d) + ' = |A|   (desenvolupament pels adjunts de la mateixa fila)',
      { size: 19, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'fora de la diagonal: 0   (elements d\'una fila pels adjunts d\'UNA ALTRA fila)',
      { size: 19, weight: '700', fill: COL.rojo, anchor: 'start' });
    yb += 34;
    /* Aquí la condición se dice con palabras: en un rótulo largo el
       glifo «≠» necesitaría un hueco tan ancho que rompe la frase, y
       «que |A| no valga 0» se lee igual de bien (auditoría:
       identidadAdj / existeInversa D1). En KaTeX sí va el ≠.       */
    b += S.txt(x0, yb, 'd\'aquí surt la inversa: A⁻¹ = (1/|A|) · Adj(A)ᵗ',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    yb += 30;
    b += S.txt(x0, yb, 'i per això fa falta que |A| no valgui 0',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Identitat A per la transposada de la matriu dels adjunts',
      'La igualtat ' + K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') +
      ' és la que justifica la fórmula de la inversa.');
  }

  /* ------------------------------------------------------------------
     Figura: la receta del orden 2, con flechas de intercambio y de
     cambio de signo.
     ------------------------------------------------------------------ */
  function figReceta(A, D) {
    var a = A.a[0][0], b2 = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
    var cw = 96, ch = 76, b = '';
    var x0 = 120, y0 = 164, x1 = 560;
    b += S.txt(W / 2, 44, 'La recepta de l\'ordre 2', { size: 26, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'la diagonal principal s\'intercanvia i la secundària canvia de signe',
      { size: 18, weight: '600', fill: COL.gris });

    b += S.txt(x0 + cw, y0 - 16, 'matriu A', { size: 18, weight: '700', fill: COL.gris });
    b += malla(x0, y0, cw, ch, [[numTxt(a), numTxt(b2)], [numTxt(c), numTxt(d)]], {
      size: 24,
      fondo: function (p, q) { return p === q ? '#eef8ef' : '#fdecea'; },
      color: function (p, q) { return p === q ? COL.verde : COL.rojo; }
    });

    b += S.txt(x1 + cw, y0 - 16, 'matriu de la recepta', { size: 18, weight: '700', fill: COL.gris });
    b += malla(x1, y0, cw, ch, [[numTxt(d), numTxt(b2.opuesto())], [numTxt(c.opuesto()), numTxt(a)]], {
      size: 24,
      fondo: function (p, q) { return p === q ? '#eef8ef' : '#fdecea'; },
      color: function (p, q) { return p === q ? COL.verde : COL.rojo; }
    });

    /* flechas: intercambio de la diagonal principal */
    var yA = y0 + ch / 2, yB = y0 + ch + ch / 2;
    b += S.path('M ' + (x0 + cw / 2) + ' ' + (yA - 34) + ' C ' + (x0 + 200) + ' ' + (yA - 96) +
      ', ' + (x1 + 160) + ' ' + (yB - 96) + ', ' + (x1 + cw + cw / 2) + ' ' + (yB - 34),
      COL.verde, 3);
    b += S.poly([[x1 + cw + cw / 2, yB - 30], [x1 + cw + cw / 2 - 9, yB - 48],
      [x1 + cw + cw / 2 + 9, yB - 48]], COL.verde, COL.verde);
    b += S.txt((x0 + x1) / 2 + 40, yA - 82, 'a₁₁ i a₂₂ s\'intercanvien',
      { size: 19, weight: '700', fill: COL.verde });

    b += S.path('M ' + (x0 + cw + cw / 2) + ' ' + (yB + 34) + ' C ' + (x0 + 300) + ' ' + (yB + 96) +
      ', ' + (x1 + 60) + ' ' + (yA + 96) + ', ' + (x1 + cw / 2) + ' ' + (yA + 34),
      COL.verde, 3);
    b += S.poly([[x1 + cw / 2, yA + 30], [x1 + cw / 2 - 9, yA + 48], [x1 + cw / 2 + 9, yA + 48]],
      COL.verde, COL.verde);

    /* flechas: cambio de signo en la diagonal secundaria */
    var ys = y0 + 2 * ch + 150;
    b += S.txt(x0, ys, 'a\u2081\u2082 = ' + numTxt(b2) + '   canvia de signe   →   ' + numTxt(b2.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 34, 'a\u2082\u2081 = ' + numTxt(c) + '   canvia de signe   →   ' + numTxt(c.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 74, 'i al final es divideix tot entre el determinant: |A| = ' + numTxt(D),
      { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Recepta visual de la inversa d\'ordre 2',
      'En símbols: ' + K('A^{-1} = \\dfrac{1}{ad-bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)') +
      ', vàlida <b>només</b> en l\'ordre 2.');
  }

  /* ------------------------------------------------------------------
     Figura: transponer la matriz de los adjuntos. El color une la fila i
     de la izquierda con la columna i de la derecha.
     ------------------------------------------------------------------ */
  function figTransp(M, T) {
    var n = M.f, cw = n > 3 ? 70 : 82, ch = 60;
    var tintas = ['#1565c0', '#2e7d32', '#e65100', '#6a1b9a'];
    var fondos = ['#e3f2fd', '#eef8ef', '#fff3e0', '#f3e5f5'];
    var an = n * cw, hueco = 160;
    var x0 = Math.round((W - 2 * an - hueco) / 2), x1 = x0 + an + hueco, y0 = 176;
    var b = '', i;
    b += S.txt(W / 2, 44, 'Transposar: cada fila passa a ser columna',
      { size: 25, weight: '700', fill: COL.azulOsc });
    b += S.txt(x0 + an / 2, y0 - 68, 'Adj(A)', { size: 21, weight: '700', fill: COL.texto });
    b += S.txt(x1 + an / 2, y0 - 68, 'Adj(A)ᵗ', { size: 21, weight: '700', fill: COL.texto });
    b += malla(x0, y0, cw, ch, txtsDe(M), {
      size: 23,
      fondo: function (p) { return fondos[p]; },
      color: function (p) { return tintas[p]; }
    });
    b += malla(x1, y0, cw, ch, txtsDe(T), {
      size: 23,
      fondo: function (p, q) { return fondos[q]; },
      color: function (p, q) { return tintas[q]; }
    });
    for (i = 0; i < n; i++) {
      var y = y0 + i * ch + ch / 2, x = x1 + i * cw + cw / 2;
      b += S.txt(x0 - 76, y + 6, 'F' + sub(i + 1), { size: 19, weight: '700', fill: tintas[i] });
      b += S.line(x0 - 60, y, x0 - 40, y, tintas[i], 3);
      b += S.poly([[x0 - 30, y], [x0 - 42, y - 7], [x0 - 42, y + 7]], tintas[i], tintas[i]);
      b += S.txt(x, y0 - 40, 'C' + sub(i + 1), { size: 19, weight: '700', fill: tintas[i] });
      b += S.line(x, y0 - 32, x, y0 - 16, tintas[i], 3);
      b += S.poly([[x, y0 - 6], [x - 7, y0 - 18], [x + 7, y0 - 18]], tintas[i], tintas[i]);
    }
    var ym = y0 + n * ch / 2;
    b += S.line(x0 + an + 34, ym, x1 - 46, ym, COL.gris, 4);
    b += S.poly([[x1 - 32, ym], [x1 - 48, ym - 10], [x1 - 48, ym + 10]], COL.gris, COL.gris);
    b += S.txt(x0 + an + hueco / 2, ym - 16, 'transposar', { size: 19, weight: '700', fill: COL.gris });
    b += S.txt(W / 2, y0 + n * ch + 44, 'La diagonal no es mou; els altres elements salten a l\'altre costat.',
      { size: 19, weight: '700', fill: COL.azulOsc });
    return fig(b, 'Transposició de la matriu dels adjunts',
      'Cada fila d\'' + K('\\operatorname{Adj}(A)') +
      ' es converteix en la columna del mateix color d\'' +
      K('\\operatorname{Adj}(A)^{t}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: veredicto regular / singular.
     ------------------------------------------------------------------ */
  function figVeredicto(info) {
    var b = '';
    var regular = !!info.regular;
    b += S.txt(W / 2, 44, 'Criteri d\'existència de la inversa',
      { size: 25, weight: '700', fill: COL.azulOsc });
    var cajas = [
      {
        x: 60, tit: 'MATRIU REGULAR', activa: regular, col: COL.verde,
        l1: '|A| \u2260 0', l2: 'rang = ordre', l3: 'files independents', l4: 'Sí que té inversa'
      },
      {
        x: 470, tit: 'MATRIU SINGULAR', activa: !regular, col: COL.rojo,
        l1: '|A| = 0', l2: 'rang menor que l\'ordre', l3: 'alguna fila depèn de les altres',
        l4: 'NO té cap inversa'
      }
    ];
    cajas.forEach(function (c) {
      b += S.rect(c.x, 76, 370, 226, c.activa ? (c.col === COL.verde ? '#eef8ef' : '#fdecea') : '#f7f9fb',
        c.activa ? c.col : '#cfd8dc', { r: 12, sw: c.activa ? 4 : 2 });
      b += S.txt(c.x + 185, 112, c.tit, { size: 21, weight: '700', fill: c.activa ? c.col : COL.gris });
      b += txtNe(c.x + 185, 152, c.l1, { size: 20, weight: '700', fill: COL.texto });
      b += S.txt(c.x + 185, 190, c.l2, { size: 18, weight: '600', fill: COL.texto });
      b += S.txt(c.x + 185, 226, c.l3, { size: 18, weight: '600', fill: COL.texto });
      b += S.txt(c.x + 185, 272, c.l4, { size: 21, weight: '700', fill: c.activa ? c.col : COL.gris });
    });
    b += S.txt(W / 2, 344, info.ordenTxt || ('la teva matriu és quadrada d\'ordre ' + info.orden),
      { size: 20, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 382, '|A| = ' + info.detTxt + '   i   rg(A) = ' + info.rango,
      { size: 22, weight: '700', fill: regular ? COL.verde : COL.rojo });
    b += S.txt(W / 2, 418, regular ? 'conclusió: és regular i té inversa'
      : 'conclusió: és singular i no té inversa',
      { size: 20, weight: '700', fill: regular ? COL.verde : COL.rojo });
    return fig(b, 'Veredicte: matriu regular o singular',
      'El criteri és un només: ' +
      K('|A| \\ne 0 \\iff \\operatorname{rg}(A) = n \\iff \\text{existeix } A^{-1}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: marcador de aciertos, fallos y racha.
     ------------------------------------------------------------------ */
  /* Marcador de aciertos y fallos. Cada barra se dibuja DENTRO de un
     carril (el «total») que ocupa todo el alto y todo el ancho útil de
     la figura: así, con el marcador a 0, la mitad superior no es un
     hueco en blanco sino el carril vacío, y no quedan márgenes
     laterales muertos (auditoría: entrenador D2).                   */
  function figMarcador(aciertos, fallos, racha, titulo2) {
    var b = '';
    var total = Math.max(1, aciertos + fallos);
    var wCar = 300, hueco = 60, alto = 140;
    var x0 = Math.round((W - (2 * wCar + hueco)) / 2);
    var yTop = 96, base = yTop + alto;
    b += S.txt(W / 2, 44, titulo2 || 'Marcador', { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 74, 'cada carril és el total de respostes; la part de color, el seu repartiment',
      { size: 17, weight: '600', fill: COL.gris });
    var barras = [
      { x: x0, v: aciertos, col: COL.verde, fondo: '#e8f5e9', et: 'encerts' },
      { x: x0 + wCar + hueco, v: fallos, col: COL.rojo, fondo: '#fdecea', et: 'errors' }
    ];
    barras.forEach(function (br) {
      var h = Math.max(6, Math.round(alto * br.v / total));
      /* carril: el 100 % del total, siempre visible */
      b += S.rect(br.x, yTop, wCar, alto, '#f7f9fb', '#cfd8dc', { r: 10, sw: 2 });
      b += S.rect(br.x, base - h, wCar, h, br.fondo, br.col, { r: 10, sw: 3 });
      /* el recuento va en un sitio FIJO, arriba del carril: si fuera
         pegado a la barra, con la barra al 100 % se subiría encima del
         subtítulo de la figura. */
      b += S.txt(br.x + wCar / 2, yTop + 34, String(br.v), { size: 26, weight: '700', fill: br.col });
      b += S.txt(br.x + wCar / 2, base + 34, br.et, { size: 20, weight: '700', fill: COL.texto });
      b += S.txt(br.x + wCar / 2, base + 60,
        Math.round(100 * br.v / total) + ' % del total', { size: 17, weight: '600', fill: COL.gris });
    });
    b += S.line(x0, base, x0 + 2 * wCar + hueco, base, COL.eje, 2.4);
    b += S.txt(W / 2, base + 98, 'respostes: ' + (aciertos + fallos) +
      '   \u00B7   encerts: ' + Math.round(100 * aciertos / total) + ' %' +
      (racha === undefined ? '' : '   · ratxa actual: ' + racha),
      { size: 20, weight: '700', fill: COL.gris });
    return fig(b, 'Marcador d\'encerts i fallades',
      'El marcador desa una sola resposta per qüestió: la primera que comprovis.');
  }

  /* ------------------------------------------------------------------
     Figura: puntuación de la autoevaluación (barra por apartados).
     ------------------------------------------------------------------ */
  function figPuntuacion(res) {
    var b = '', i;
    var n = res.length, cw = Math.floor((W - 160) / n);
    var x0 = 80, y0 = 110, alto = 120;
    var ac = 0;
    for (i = 0; i < n; i++) if (res[i] === true) ac++;
    b += S.txt(W / 2, 44, 'Puntuació de l\'autoavaluació: ' + ac + ' de ' + n,
      { size: 25, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 78, 'una casella per qüestió, en l\'ordre dels apartats del tema',
      { size: 18, weight: '600', fill: COL.gris });
    for (i = 0; i < n; i++) {
      var col = res[i] === true ? COL.verde : (res[i] === false ? COL.rojo : COL.gris);
      var fon = res[i] === true ? '#e8f5e9' : (res[i] === false ? '#fdecea' : '#f2f7fd');
      b += S.rect(x0 + i * cw + 4, y0, cw - 8, alto, fon, col, { r: 8, sw: 3 });
      b += S.txt(x0 + i * cw + cw / 2, y0 + 52, String(i + 1),
        { size: 22, weight: '700', fill: col });
      b += S.txt(x0 + i * cw + cw / 2, y0 + 92,
        res[i] === true ? 'bé' : (res[i] === false ? 'malament' : '\u2013'),
        { size: 17, weight: '700', fill: col });
    }
    var yb = y0 + alto + 46;
    b += S.txt(W / 2, yb, 'nota sobre 10: ' + S.etq(Math.round(1000 * ac / n) / 100, 2),
      { size: 22, weight: '700', fill: ac * 2 >= n ? COL.verde : COL.rojo });
    b += S.txt(W / 2, yb + 34, 'les caselles grises són qüestions sense contestar',
      { size: 17, weight: '600', fill: COL.gris });
    return fig(b, 'Puntuació per qüestions de l\'autoavaluació',
      'Cada qüestió correspon a un apartat del tema: les fallades et diuen què repassar.');
  }

  /* ==================================================================
     2 · Tema 2.14 · construcción de la matriz de los adjuntos
     ================================================================== */
  R.matAdjuntos = function (node) {
    return S.shell(node, 'Construcció de la matriu dels adjunts',
      'Escriu una matriu <b>quadrada</b> d\'ordre 2, 3 o 4 per files: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(o una fila per línia). Valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) i ' +
      'fraccions (<code>1/2</code>). L\'applet va omplint la graella dels ' + K('n^2') +
      ' adjunts <b>d\'una en una</b>: usa <b>Omple una casella més</b> o <b>Omple-les totes</b>. ' +
      'Tria una fila i una columna (comptant des d\'<b>1</b>) per a veure d\'on surt aquest adjunt: ' +
      'quin menor complementari queda en ratllar la seva fila i la seva columna i quin signe se li aplica. ' +
      'Quan la quadrícula està completa, apareixen ' + K('\\operatorname{Adj}(A)') + ' i la seva transposada ' +
      'costat a costat.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 -1\n0 3 2\n2 1 1', ancho: '17rem'
        },
        { id: 'llenas', label: 'Caselles omplertes', type: 'number', min: 0, max: 16, value: 0, ancho: '9rem' },
        { id: 'fi', label: 'Fila de la casella', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Columna de la casella', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        {
          id: 'unaMas', label: 'Omple una casella més', type: 'button',
          click: function (c) {
            var nn = 4;
            try { nn = alg().parseMat(String(c.A.value)).f; } catch (e) { nn = 4; }
            c.llenas.value = String(Math.min(nn * nn, ent(c.llenas.value, 0, 16, 0) + 1));
          }
        },
        {
          id: 'todas', label: 'Omple-les totes', type: 'button',
          click: function (c) {
            var nn = 4;
            try { nn = alg().parseMat(String(c.A.value)).f; } catch (e) { nn = 4; }
            c.llenas.value = String(nn * nn);
          }
        },
        {
          id: 'cero', label: 'Comença de nou', type: 'button',
          click: function (c) { c.llenas.value = '0'; }
        },
        chips([
          {
            txt: 'Exemple de l\'apartat', tip: 'la matriu de l\'exemple resolt d\'ordre 3',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', llenas: 0, fi: 1, cj: 1 }
          },
          {
            txt: 'Ordre 2 · quatre adjunts', tip: 'els adjunts són nombres solts',
            set: { A: '2 1\n1 1', llenas: 4, fi: 1, cj: 2 }
          },
          {
            txt: 'Ordre 3 complet', tip: 'les nou caselles omplertes',
            set: { A: '2 0 1\n1 3 2\n1 1 2', llenas: 9, fi: 2, cj: 3 }
          },
          {
            txt: 'Ordre 4 · graella de 16', tip: 'cada adjunt és un determinant d\'ordre 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', llenas: 16, fi: 3, cj: 2 }
          },
          {
            txt: 'Amb zeros', tip: 'els zeros fan que molts adjunts siguin fàcils',
            set: { A: '3 0 0\n0 2 0\n0 0 5', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'Singular · det = 0', tip: 'la matriu dels adjunts existeix igual',
            set: { A: '1 2 3\n2 4 6\n1 0 1', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'Fila de zeros', tip: 'det = 0, però no tots els adjunts són nuls',
            set: { A: '1 2 3\n0 0 0\n4 5 6', llenas: 9, fi: 2, cj: 1 }
          },
          {
            txt: 'Amb fraccions', tip: 'aritmètica exacta, sense decimals aproximats',
            set: { A: '1/2 1\n3 -2', llenas: 4, fi: 2, cj: 1 }
          },
          {
            txt: 'Amb negatius', tip: 'compte amb el signe del tauler',
            set: { A: '-1 2 0\n3 -4 1\n2 1 -2', llenas: 9, fi: 2, cj: 2 }
          },
          {
            txt: 'Triangular d\'ordre 3', tip: 'molts adjunts surten zero',
            set: { A: '2 5 1\n0 3 4\n0 0 1', llenas: 9, fi: 3, cj: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'la matriu A', 4);
        var n = A.f;
        var llenas = ent(v.llenas, 0, n * n, 0);
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var D = alg().det(A);

        var h = caja('Matriu A, quadrada d\'ordre ' + n, alg().matTex(A));
        h += parrafo('La <b>matriu dels adjunts</b> ' + K('\\operatorname{Adj}(A)') +
          ' té en el lloc (fila ' + K('i') + ', columna ' + K('j') + ') l\'adjunt ' +
          K('A_{ij}') + ' de l\'element que ocupa aquest mateix lloc. Com que aquesta matriu és d\'ordre ' +
          n + ', cal calcular ' + K(n + '^2 = ' + (n * n)) + ' adjunts, i cadascun és un ' +
          'determinant d\'ordre ' + (n - 1) + ' amb el seu signe.');

        h += figRejilla(A, adj, llenas, [i, j]);

        if (llenas === 0) {
          h += aviso('Encara no hi ha cap casella plena. Prem <b>Omple una casella ' +
            'més</b> per a anar veient els adjunts un a un, en l\'ordre ' +
            K(texAdj(0, 0) + ',\\; ' + texAdj(0, 1) + ',\\; \\ldots') + ', o <b>Omple-les totes</b> ' +
            'si vols veure-les de cop.');
        }

        /* Tabla de las casillas ya rellenadas, con su menor y su signo. */
        if (llenas > 0) {
          h += titulo('Les caselles omplertes, una a una');
          var filas = [], p, q, k;
          for (k = 0; k < llenas; k++) {
            p = Math.floor(k / n); q = k % n;
            var men = alg().menorComp(A, p, q);
            var sg = alg().signoAdj(p, q);
            filas.push([
              K(texAdj(p, q)),
              'fila ' + (p + 1) + ', columna ' + (q + 1),
              K(texMen(p, q) + ' = ' + FT(men)),
              K('(-1)^{' + (p + 1) + '+' + (q + 1) + '} = ' + (sg > 0 ? '+1' : '-1')),
              K(texAdj(p, q) + ' = ' + FT(alg().adjunto(A, p, q)))
            ]);
          }
          h += S.tabla(['Adjunt', 'Lloc', 'Menor complementari', 'Signe del tauler', 'Valor'], filas);
        }

        h += titulo('D\'on surt la casella triada');
        h += parrafo('Has triat la casella de la <b>fila ' + (i + 1) + '</b> i la <b>columna ' +
          (j + 1) + '</b>, és a dir l\'adjunt de l\'element ' + K(texA(i, j) + ' = ' + FT(A.a[i][j])) +
          '. Es ratllen la seva fila i la seva columna, es calcula el determinant del que queda (el menor ' +
          'complementari ' + K(texMen(i, j)) + ') i se li aplica el signe del tauler.');
        h += figMenor(A, i, j);
        h += caja('Menor complementari del lloc (' + (i + 1) + ', ' + (j + 1) + ')',
          texMen(i, j) + ' = ' + (n > 2 ? alg().detTex(alg().subMat(A, i, j)) : FT(alg().menorComp(A, i, j))) +
          (n > 2 ? ' = ' + FT(alg().menorComp(A, i, j)) : ''));
        h += caja('Adjunt',
          texAdj(i, j) + ' = (-1)^{' + (i + 1) + '+' + (j + 1) + '}\\cdot' + texMen(i, j) + ' = ' +
          (alg().signoAdj(i, j) > 0 ? '' : '-') + '\\left(' + FT(alg().menorComp(A, i, j)) + '\\right) = ' +
          FT(alg().adjunto(A, i, j)));
        h += parrafo('<b>Error típic.</b> El signe s\'aplica al <b>menor</b>, no a l\'element ' +
          K(texA(i, j)) + ': l\'adjunt no es calcula a partir del mateix element, sinó de tot ' +
          'el que queda en ratllar-lo.');

        if (llenas >= n * n) {
          h += titulo('La matriu dels adjunts i la seva transposada, costat a costat');
          h += caja('Graella completa',
            '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(adj) + ' \\\\ ' +
            '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(adjT) + ' \\end{aligned}');
          h += parrafo('La transposada s\'obté canviant files per columnes: ' +
            'l\'adjunt ' + K(texAdj(0, 1)) + ' de ' + K('\\operatorname{Adj}(A)') + ' passa al lloc ' +
            '(2, 1) de ' + K('\\operatorname{Adj}(A)^{t}') + '. Aquesta transposada és la que apareix en la ' +
            'f\u00F3rmula de la inversa, ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.');
          h += aviso('<b>Dues convencions en circulació.</b> Alguns llibres anomenen ' +
            K('\\operatorname{Adj}(A)') + ' directament a la <b>transposada</b> de la matriu dels ' +
            'adjunts, i llavors escriuen ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)') +
            ' sense la t. Aquí fem servir la convenció d\'aquests apunts: ' + K('\\operatorname{Adj}(A)') +
            ' és la matriu que en el lloc (i, j) porta ' + K('A_{ij}') + ', i en la fórmula de la ' +
            'inversa apareix transposada. Mira sempre quina convenció fa servir l\'enunciat.');
        } else {
          h += aviso('Falten <b>' + (n * n - llenas) + '</b> caselles per emplenar. Quan la quadrícula ' +
            'estigui completa apareixeran ' + K('\\operatorname{Adj}(A)') + ' i la seva transposada.');
        }

        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          'adjunts que cal calcular = <b>' + (n * n) + '</b>',
          'caselles omplertes = <b>' + llenas + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          nomAdj(i, j) + ' = <b>' + numTxt(alg().adjunto(A, i, j)) + '</b>'
        ]);
        h += parrafo('<b>Per a l\'examen.</b> Escriu sempre els adjunts en el seu lloc i amb el signe ' +
          'ja aplicat; si et deixes els signes per al final, és gairebé segur que se\'t perd algun. ' +
          'I recorda que el determinant surt gratis: ' +
          K('|A| = ' + texA(0, 0) + texAdj(0, 0) + ' + ' + texA(0, 1) + texAdj(0, 1) + ' + \\ldots') +
          ' és el desenvolupament per la primera fila, que amb aquesta graella ja està calculat.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 2.14 · la identidad A·Adj(A)ᵗ = |A|·I
     ================================================================== */
  R.identidadAdj = function (node) {
    return S.shell(node, 'La identitat A·Adj(A)ᵗ = |A|·I',
      'Escriu una matriu <b>quadrada</b> d\'ordre 2, 3 o 4 per files: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(o una fila per línia; valen fraccions com <code>1/2</code>). L\'applet fa <b>de veritat</b> ' +
      'el producte ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' i comprova que surti la matriu ' +
      'escalar que té el determinant en tota la diagonal i zeros fora. Tria una fila i una ' +
      'columna del <b>resultat</b> (comptant des d\'<b>1</b>) per a veure per què aquest element val ' +
      K('|A|') + ' o val ' + K('0') + '.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 -1\n0 3 2\n2 1 1', ancho: '17rem'
        },
        { id: 'fi', label: 'Fila del resultat', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Columna del resultat', type: 'number', min: 1, max: 4, value: 2, ancho: '11rem' },
        { id: 'ver', label: 'Visualitza el desenvolupament de l\'element escollit', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Ordre 3 · element de fora', tip: 'un zero: fila per adjunts d\'una altra fila',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', fi: 1, cj: 2, ver: true }
          },
          {
            txt: 'Ordre 3 · element de la diagonal', tip: 'surt el determinant',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', fi: 2, cj: 2, ver: true }
          },
          {
            txt: 'Ordre 2', tip: 'la identitat es veu d\'un cop de vista',
            set: { A: '4 6\n1 2', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Ordre 4', tip: 'amb 16 adjunts la identitat continua complint-se',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', fi: 3, cj: 1, ver: true }
          },
          {
            txt: 'Singular · det = 0', tip: 'el producte és la matriu nul·la',
            set: { A: '1 2 3\n2 4 6\n1 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Identitat d\'ordre 3', tip: 'és la seva pròpia matriu d\'adjunts',
            set: { A: '1 0 0\n0 1 0\n0 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Amb fraccions', tip: 'la identitat no depèn del tipus de nombres',
            set: { A: '1/2 1\n3 -2', fi: 2, cj: 1, ver: true }
          },
          {
            txt: 'Sense desenvolupament', tip: 'només el producte i la conclusió',
            set: { A: '2 0 1\n1 3 2\n1 1 2', fi: 1, cj: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'la matriu A', 4);
        var n = A.f;
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var P = alg().matProd(A, adjT);
        var D = alg().det(A);
        var escalar = alg().matEscalar(alg().matIdentidad(n), D);
        var coincide = alg().matIgual(P, escalar);

        var h = caja('Matriu A i la matriu d\'adjunts',
          '\\begin{aligned} A &= ' + alg().matTex(A) + ' \\\\ \\operatorname{Adj}(A) &= ' + alg().matTex(adj) + ' \\end{aligned}');
        h += caja('La transposada de la matriu dels adjunts',
          '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(adjT));

        h += titulo('El producte, fet de veritat');
        h += caja('Producte A·Adj(A)ᵗ',
          'A\\cdot\\operatorname{Adj}(A)^{t} = ' + alg().matTex(A) + alg().matTex(adjT) + ' = ' +
          alg().matTex(P));
        h += caja('I la matriu escalar |A|·I',
          '|A|\\cdot I = ' + FT(D) + '\\cdot' + alg().matTex(alg().matIdentidad(n)) + ' = ' +
          alg().matTex(escalar));
        if (coincide) {
          h += bien('<b>Les dues matrius coincideixen element a element:</b> ' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') + ', amb ' + K('|A| = ' + FT(D)) + '.');
        } else {
          h += mal('Alguna cosa no quadra en la comprovació. Revisa la matriu que has escrit.');
        }
        h += figIdentidad(A, P, D, [i, j]);

        h += titulo('Per què surt això: lectura element a element');
        h += parrafo('L\'element de la fila ' + K('i') + ' i la columna ' + K('j') +
          ' del producte és la fila ' + K('i') + ' de ' + K('A') + ' multiplicada per la columna ' +
          K('j') + ' de ' + K('\\operatorname{Adj}(A)^{t}') + '. Però la columna ' + K('j') + ' de ' +
          'la transposada és la <b>fila</b> ' + K('j') + ' de ' + K('\\operatorname{Adj}(A)') + ', és a dir,' +
          ' els adjunts de la fila ' + K('j') + ' de ' + K('A') + '. Així que aquest element és ' +
          '<b>la fila i de A multiplicada pels adjunts de la fila j</b>:');
        h += op('\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{ij} = ' +
          'a_{i1}A_{j1} + a_{i2}A_{j2} + \\cdots + a_{in}A_{jn}');
        h += S.tabla(['Cas', 'Què s\'està sumant', 'Quant val', 'Apartat'], [
          [K('i = j') + ' (diagonal)', 'els elements d\'una fila <b>pels seus propis</b> adjunts: ' +
            'és el desenvolupament del determinant per aquesta fila', K('|A| = ' + FT(D)),
            'desenvolupament pels adjunts (2.7)'],
          [K('i \\ne j') + ' (fora)', 'els elements d\'una fila pels adjunts d\'<b>una altra</b> fila',
            K('0'), 'la fila aliena (2.7, applet «Adjunts d\'una línia aliena»)']
        ]);
        h += parrafo('El cas de fora de la diagonal és exactament el que es veu a l\'applet ' +
          '<b>«Adjunts d\'una línia aliena»</b> de l\'apartat 2.7: multiplicar els elements d\'una línia pels ' +
          'adjunts d\'<b>una altra</b> línia sempre dona zero, perquè equival a desenvolupar el ' +
          'determinant d\'una matriu que té <b>dues files iguals</b>.');

        if (v.ver) {
          var esDiag = (i === j);
          h += titulo('L\'element escollit: fila ' + (i + 1) + ', columna ' + (j + 1) +
            (esDiag ? ' (està a la diagonal)' : ' (està fora de la diagonal)'));
          var sumTex = [], sumTxt = [], q, tot = F0();
          for (q = 0; q < n; q++) {
            var a1 = A.a[i][q], aj = adj.a[j][q];
            sumTex.push(FT(a1) + '\\cdot' + S.parNegTex(FT(aj)));
            sumTxt.push(numTxt(a1) + ' \u00B7 ' + parTxt(aj));
            tot = tot.mas(a1.por(aj));
          }
          h += caja('Desenvolupament de l\'element (' + (i + 1) + ', ' + (j + 1) + ')',
            '\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{' + (i + 1) + (j + 1) + '} = ' +
            S.sumandosTex(sumTex) + ' = ' + FT(tot));
          h += parrafo('En text pla: ' + S.sumandosTxt(sumTxt) + ' = <b>' + numTxt(tot) + '</b>. ' +
            'Fixa\'t que els sumands negatius van entre parèntesis: mai s\'escriu ' +
            '«+ \u22123», sinó «+ (\u22123)».');
          if (esDiag) {
            h += bien('En estar a la diagonal, s\'han usat els adjunts de la <b>pròpia</b> fila ' +
              (i + 1) + ': és el <b>desenvolupament del determinant per la fila ' + (i + 1) + '</b>, i per ' +
              'això surt ' + K('|A| = ' + FT(D)) + '.');
            var dev = alg().desarrollo(A, 'fila', i);
            h += caja('El mateix desenvolupament, vist com a determinant', dev.tex);
          } else {
            h += bien('En estar fora de la diagonal, s\'han usat els adjunts de la fila ' + (j + 1) +
              ' (una fila <b>aliena</b>) amb els elements de la fila ' + (i + 1) + ': el resultat és ' +
              K('0') + '. És el desenvolupament del determinant de la matriu que s\'obté posant ' +
              'la fila ' + (i + 1) + ' de ' + K('A') + ' també en el lloc de la fila ' + (j + 1) +
              ', que tindria <b>dues files iguals</b> i per tant determinant nul.');
          }
        } else {
          h += aviso('Marca la casella <b>Visualitza el desenvolupament de l\'element escollit</b> per a veure la suma ' +
            'completa que produeix aquest element del producte.');
        }

        h += titulo('I d\'aquí surt la fórmula de la inversa');
        h += S.paso(1, 'Acabem de comprovar que ' +
          KD('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I'));
        if (!cero(D)) {
          h += S.paso(2, 'Com que ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', podem dividir els dos ' +
            'membres entre aquest nombre:' +
            KD('A\\cdot\\left(\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}\\right) = I'));
          h += S.paso(3, 'I aquesta és justament la definició d\'inversa: la matriu que multiplicada ' +
            'per ' + K('A') + ' dona la identitat.' +
            KD('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' + alg().matTex(alg().matEscalar(adjT, F1().entre(D)))),
            'ap-paso-clave');
          h += caja('Comprovació del producte',
            'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, alg().matEscalar(adjT, F1().entre(D)))) +
            ' = I \\quad \\checkmark');
        } else {
          h += S.paso(2, 'Però aquí ' + K('|A| = 0') + ', així que el producte és la ' +
            '<b>matriu nul·la</b> i no es pot dividir entre ' + K('|A|') + ': la matriu és ' +
            '<b>singular</b> i no té inversa.', 'ap-paso-clave');
          h += mal('Amb ' + K('|A| = 0') + ' la identitat continua sent certa (' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = 0\\cdot I = 0') + '), però ja no serveix per a ' +
            'aïllar la inversa: dividir entre zero està prohibit.');
        }

        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'producte = <b>' + (coincide ? 'matriu escalar' : 'revisar') + '</b>',
          'element (' + (i + 1) + ', ' + (j + 1) + ') = <b>' + numTxt(P.a[i][j]) + '</b>',
          'tipus = <b>' + (cero(D) ? 'singular' : 'regular') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     4 · Tema 2.15 · la inversa por determinantes, paso a paso
     ================================================================== */
  var PASOS_INV = [
    'Pas 1 · el determinant',
    'Pas 2 · els adjunts, un a un',
    'Pas 3 · la matriu dels adjunts',
    'Pas 4 · transposar',
    'Pas 5 · dividir entre |A| i comprovar'
  ];

  R.inversaDet = function (node) {
    return S.shell(node, 'Inversa per determinants, pas a pas',
      'La fórmula és ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') +
      ' i s\'aplica en cinc passos: el determinant (si és zero, s\'ha acabat), els adjunts un a un, ' +
      'la matriu dels adjunts, la transposada i, finalment, dividir entre ' + K('|A|') +
      ' i comprovar. Escriu la matriu per files: <code>1 2 3; 0 1 4; 5 6 0</code> (o una fila per línia; valen fraccions com <code>1/2</code> i decimals amb coma com <code>0,5</code>). ' +
      'Usa <b>Següent pas</b> per avançar d\'un en un, o <b>Mostra tots els passos</b> per veure\'ls de cop.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'paso', label: 'Passos vistos', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        {
          id: 'sig', label: 'Següent pas', type: 'button',
          click: function (c) { c.paso.value = String(Math.min(5, ent(c.paso.value, 1, 5, 1) + 1)); }
        },
        {
          id: 'ant', label: 'Pas anterior', type: 'button',
          click: function (c) { c.paso.value = String(Math.max(1, ent(c.paso.value, 1, 5, 1) - 1)); }
        },
        {
          id: 'todo', label: 'Mostra tots els passos', type: 'button',
          click: function (c) { c.paso.value = '5'; }
        },
        {
          id: 'reinicia', label: 'Torna al primer pas', type: 'button',
          click: function (c) { c.paso.value = '1'; }
        },
        chips([
          {
            txt: 'Exemple 1 de l\'apartat', tip: 'det = 1: la inversa és entera',
            set: { A: '1 2 3\n0 1 4\n5 6 0', paso: 5 }
          },
          {
            txt: 'Exemple 2 de l\'apartat', tip: 'det = −3: apareixen fraccions',
            set: { A: '2 1 0\n1 1 1\n0 2 1', paso: 5 }
          },
          {
            txt: 'Triangular d\'ordre 3', tip: 'det = 1: no apareixen fraccions',
            set: { A: '1 0 0\n2 1 0\n3 4 1', paso: 5 }
          },
          {
            txt: 'Ordre 2', tip: 'el cas més curt',
            set: { A: '4 6\n1 2', paso: 5 }
          },
          {
            txt: 'Ordre 4', tip: 'setze adjunts d\'ordre 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', paso: 5 }
          },
          {
            txt: 'Pas a pas des del principi', tip: 'només el primer pas',
            set: { A: '2 0 1\n1 3 2\n1 1 2', paso: 1 }
          },
          {
            txt: 'Singular · no té inversa', tip: 'el procés s\'atura al pas 1',
            set: { A: '1 2 3\n2 4 6\n1 0 1', paso: 5 }
          },
          {
            txt: 'Amb fraccions de partida', tip: 'aritmètica exacta',
            set: { A: '1/2 1\n3 -2', paso: 5 }
          },
          {
            txt: 'Amb decimals de coma', tip: '0,5 es llegeix com a 1/2',
            set: { A: '0,5 1\n2 3', paso: 5 }
          },
          {
            txt: 'No quadrada (avís)', tip: 'sense inversa per dimensió',
            set: { A: '1 2 3\n4 5 6', paso: 5 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu A', 4, 4);
        var paso = ent(v.paso, 1, 5, 1);
        var res = alg().inversaDet(A);
        var h = caja('Matriu A, de dimensió ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>Aquesta matriu no pot tenir inversa: no és quadrada.</b>');
          h += parrafo('La inversa ha de complir ' + K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') +
            ', i perquè els dos productes existeixin i donin la mateixa identitat calen tantes files com columnes. A més, si no és quadrada no té ni determinant ni adjunts.');
          h += pista('Treu una columna o afegeix una fila, per exemple <code>1 2; 3 4</code>.');
          return h;
        }

        var n = A.f, D = res.det, nulo = cero(D), vistos = Math.min(paso, 5);
        h += parrafo('El camí és sempre el mateix: <b>' + PASOS_INV.join('</b> → <b>') + '</b>. ' +
          (nulo ? 'Aquí el determinant és 0, així que el procés s\'acaba al pas 1.'
            : vistos === 5 ? 'Ara veus els cinc passos.'
              : vistos === 1 ? 'Ara veus només el primer pas.'
                : 'Ara veus ' + vistos + ' dels 5 passos.'));

        /* Paso 1 · determinante (y decidir si se sigue) */
        h += titulo(PASOS_INV[0]);
        var DP = alg().detPasos(A);
        h += S.paso(1, 'Tot comença pel determinant, perquè és el que decideix si hi ha inversa.' +
          KD(DP.tex) + '<p class="detf-txt detd-txt">' + K('|A| = ' + FT(D)) + '</p>');
        h += S.resultado(K('|A| = ' + FT(D)), 'determinant de la matriu');

        if (nulo) {
          var r = alg().rango(A);
          h += mal('<b>' + K('|A| = 0') + ': la matriu és singular i no té inversa.</b> ' +
            'El procés s\'atura aquí: l\'últim pas demanaria dividir entre ' + K('|A|') +
            ' i no es pot dividir entre zero.');
          h += parrafo('Que la matriu sigui singular no vol dir que el càlcul estigui malament: vol dir que les seves files són linealment dependents (' +
            K('\\operatorname{rg}(A) = ' + r + ' < ' + n) +
            '), i cap matriu multiplicada per ella pot donar la identitat.');
          h += figVeredicto({ regular: false, orden: n, rango: r, detTxt: numTxt(D) });
          h += S.kvs([
            'ordre = <b>' + n + '</b>',
            '|A| = <b>' + numTxt(D) + '</b>',
            'rg(A) = <b>' + r + '</b>',
            'tipus = <b>singular</b>',
            'inversa = <b>no existeix</b>'
          ]);
          return h;
        }
        h += bien('<b>' + K('|A| = ' + FT(D) + ' \\ne 0') + '</b>: la matriu és <b>regular</b> i la inversa existeix (i és única). Podem continuar.');
        if (vistos < 2) {
          h += aviso('Prem <b>Següent pas</b> per calcular els adjunts, un a un.');
          return h;
        }

        /* Paso 2 · los adjuntos */
        h += titulo(PASOS_INV[1]);
        h += S.paso(2, 'Per a cada lloc (fila i, columna j) es ratllen aquesta fila i aquesta columna, es calcula el determinant que queda (el menor complementari) i se li posa el signe del tauler, ' + K('(-1)^{i+j}') + '.');
        var filasAdj = [], p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            filasAdj.push([
              K(texAdj(p, q)),
              'fila ' + (p + 1) + ', columna ' + (q + 1),
              K('(-1)^{' + (p + 1) + '+' + (q + 1) + '} = ' + (alg().signoAdj(p, q) > 0 ? '+1' : '-1')),
              K(texMen(p, q) + ' = ' + (n === 3 ? alg().detTex(alg().subMat(A, p, q)) + ' = ' : '') + FT(alg().menorComp(A, p, q))),
              K(FT(alg().adjunto(A, p, q)))
            ]);
          }
        }
        h += S.tabla(['Adjunt', 'Lloc', 'Signe', 'Menor complementari', 'Valor'], filasAdj);
        if (vistos < 3) {
          h += aviso('Prem <b>Següent pas</b> per escriure la matriu dels adjunts.');
          return h;
        }

        /* Paso 3 · matriz de los adjuntos */
        h += titulo(PASOS_INV[2]);
        h += S.paso(3, 'Cada adjunt s\'escriu al mateix lloc que ocupa el seu element a A.' + KD(res.pasos[1].tex));
        if (vistos < 4) {
          h += aviso('Prem <b>Següent pas</b> per transposar-la.');
          return h;
        }

        /* Paso 4 · transpuesta */
        h += titulo(PASOS_INV[3]);
        h += S.paso(4, S.esc(res.pasos[2].descripcion) + KD(res.pasos[2].tex));
        h += figTransp(res.adj, res.adjT);
        h += parrafo('<b>Error típic.</b> Oblidar la transposició. Tret que la matriu dels adjunts sigui simètrica, surt una altra matriu i la comprovació final falla, també en l\'ordre 2.');
        if (vistos < 5) {
          h += aviso('Prem <b>Següent pas</b> per dividir entre el determinant i comprovar.');
          return h;
        }

        /* Paso 5 · dividir entre el determinante y comprobar */
        h += titulo(PASOS_INV[4]);
        var desc5 = D.n === D.d
          ? 'Com que |A| = 1, dividir entre ell no canvia res: la inversa és directament la matriu transposada.'
          : D.n === -D.d
            ? 'Com que |A| = −1, dividir entre ell només canvia tots els signes.'
            : S.esc(res.pasos[3].descripcion);
        h += S.paso(5, desc5 + KD(res.pasos[3].tex), 'ap-paso-clave');
        h += S.resultado(K('A^{-1} = ' + alg().matTex(res.inv)), 'matriu inversa');
        h += parrafo('Les fraccions es deixen <b>exactes</b>: un terç escrit com a 0,33 ja no compliria ' + K('A\\cdot A^{-1} = I') + '.');
        var PI = alg().matProd(A, res.inv);
        var IP = alg().matProd(res.inv, A);
        var ok = alg().esIdentidad(PI) && alg().esIdentidad(IP);
        h += caja('Comprovació: A per la seva inversa',
          '\\begin{aligned} A\\cdot A^{-1} &= ' + alg().matTex(A) + alg().matTex(res.inv) + ' \\\\ &= ' + alg().matTex(PI) + ' \\end{aligned}');
        h += caja('Comprovació: la inversa per A',
          '\\begin{aligned} A^{-1}\\cdot A &= ' + alg().matTex(res.inv) + alg().matTex(A) + ' \\\\ &= ' + alg().matTex(IP) + ' \\end{aligned}');
        if (ok) {
          h += bien('<b>Els dos productes donen la identitat</b> ' + K('I_{' + n + '}') +
            ': la inversa està ben calculada. ' + K('\\checkmark'));
        } else {
          h += mal('La comprovació no ha sortit bé: revisa la matriu que has escrit.');
        }
        h += parrafo('Comparació amb Gauss-Jordan: el mètode dels determinants obliga a calcular ' + K(n + '^2 = ' + (n * n)) +
          ' determinants d\'ordre ' + (n - 1) +
          ' més el d\'ordre ' + n +
          '. Per a l\'ordre 2 i l\'ordre 3 és còmode; per a ordres superiors Gauss-Jordan sol ser més ràpid, tot i que tots dos mètodes donen exactament la mateixa matriu.');
        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'adjunts calculats = <b>' + (n * n) + '</b>',
          'tipus = <b>regular</b>',
          'comprovació = <b>' + (ok ? 'correcta' : 'revisar') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     5 · Tema 2.15 · la regla rápida del orden 2
     ================================================================== */
  R.inversa2x2Det = function (node) {
    return S.shell(node, 'La regla ràpida de l\'ordre 2',
      'Per a l\'ordre 2, i <b>només</b> per a l\'ordre 2, la fórmula general es converteix en una ' +
      'recepta que s\'aprèn de memòria: s\'<b>intercanvien</b> els elements de la diagonal ' +
      'principal, es <b>canvia el signe</b> als de la secundària i es divideix tot entre el ' +
      'determinant. Escriu la matriu per files: <code>4 6; 1 2</code> (o una fila per línia; valen ' +
      'fraccions com <code>1/2</code> i decimals amb coma com <code>0,5</code>). L\'applet dibuixa ' +
      'la recepta amb fletxes i comprova que dona el mateix que la fórmula general ' +
      K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.',
      [
        {
          id: 'A', label: 'Matriu A (ordre 2)', type: 'textarea', rows: 3,
          value: '4 6\n1 2', ancho: '15rem'
        },
        { id: 'ver', label: 'Compara amb la fórmula general', type: 'check', value: true, ancho: '15rem' },
        chips([
          { txt: 'det = 2 · amb fraccions', tip: 'la inversa té un −1/2', set: { A: '4 6\n1 2', ver: true } },
          { txt: 'det = 1 · inversa entera', tip: 'exemple de l\'apartat: no cal dividir', set: { A: '3 5\n1 2', ver: true } },
          { txt: 'det = −1', tip: 'ull amb els signes', set: { A: '1 2\n3 5', ver: true } },
          { txt: 'Amb un zero', tip: 'triangular d\'ordre 2', set: { A: '3 0\n2 1', ver: true } },
          { txt: 'Amb negatius', tip: 'els canvis de signe es veuen millor', set: { A: '-1 2\n3 -4', ver: true } },
          { txt: 'Amb fraccions de partida', tip: '1/2 a la matriu', set: { A: '1/2 1\n3 -2', ver: true } },
          { txt: 'Decimals amb coma', tip: '0,5 es llegeix com 1/2', set: { A: '0,5 1\n2 3', ver: true } },
          { txt: 'Singular · det = 0', tip: 'files proporcionals, no hi ha inversa', set: { A: '3 -6\n-2 4', ver: true } },
          { txt: 'Identitat', tip: 'és la seva pròpia inversa', set: { A: '1 0\n0 1', ver: true } },
          { txt: 'Ordre 3 (avís)', tip: 'la recepta no val per a l\'ordre 3', set: { A: '1 2 3\n0 1 4\n5 6 0', ver: true } }
        ])
      ],
      safe(function (v) {
        var A0 = leeCuadrada(v.A, 'la matriu A', 4);
        if (A0.f !== 2) {
          var h0 = caja('Matriu A, d\'ordre ' + A0.f, alg().matTex(A0));
          h0 += aviso('<b>Aquesta recepta val només per a l\'ordre 2.</b> La matriu és d\'ordre ' + A0.f +
            ', i aquí no hi ha cap recepta curta: cal calcular els ' + (A0.f * A0.f) +
            ' adjunts, transposar i dividir. Usa l\'applet <b>Inversa per determinants, pas a ' +
            'pas</b> per a aquest cas.');
          var rr = alg().inversaDet(A0);
          if (rr.existe) {
            h0 += caja('La inversa de la fórmula general', 'A^{-1} = ' + alg().matTex(rr.inv));
          } else {
            h0 += mal('A més, aquesta matriu és singular: ' + S.esc(rr.motivo));
          }
          h0 += pista('Escriu una matriu d\'ordre 2, per exemple <code>4 6; 1 2</code>.');
          return h0;
        }
        var A = A0;
        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var D = alg().det(A);
        var h = caja('Matriu A, d\'ordre 2', alg().matTex(A));

        h += titulo('Pas 1 · el determinant');
        h += caja('En l\'ordre 2 el determinant és la diferència dels dos productes creuats',
          '|A| = a_{11}a_{22} - a_{12}a_{21} = ' + FT(a) + '\\cdot' + S.parNegTex(FT(d)) + ' - ' +
          FT(b) + '\\cdot' + S.parNegTex(FT(c)) + ' = ' + FT(D));
        if (cero(D)) {
          h += mal('<b>' + K('|A| = 0') + '</b>: la matriu és <b>singular</b> i no té inversa. La ' +
            'recepta es queda a mig fer perquè l\'últim pas és dividir entre el determinant.');
          var rel;
          if (cero(a) && cero(b)) rel = 'La primera fila és tota de zeros';
          else if (cero(c) && cero(d)) rel = 'La segona fila és tota de zeros';
          else {
            var lam = cero(a) ? d.entre(b) : c.entre(a);
            rel = 'La segona fila és la primera multiplicada per ' +
              K(FT(lam)) + ', ' + K('F_2 = ' + FT(lam) + '\\cdot F_1');
          }
          h += parrafo('<b>Relació entre les files.</b> ' + rel +
            ': les files no són independents i ' +
            K('\\operatorname{rg}(A) = ' + alg().rango(A)) +
            '. En l\'ordre 2, |A| = 0 vol dir exactament això: una fila és múltiple de l\'altra.');
          h += figVeredicto({ regular: false, orden: 2, rango: alg().rango(A), detTxt: numTxt(D) });
          return h;
        }
        h += bien(K('|A| = ' + FT(D) + ' \\ne 0') + ': la inversa existeix.');

        h += titulo('Pas 2 · la recepta visual');
        h += figReceta(A, D);
        h += S.tabla(['Lloc', 'En A', 'En la recepta', 'Què s\'ha fet'], [
          ['fila 1, columna 1', K(FT(a)), K(FT(d)), 'llega ' + K(texA(1, 1)) + ': intercanvi de la diagonal principal'],
          ['fila 1, columna 2', K(FT(b)), K(FT(b.opuesto())), 'canvi de signe (diagonal secundària)'],
          ['fila 2, columna 1', K(FT(c)), K(FT(c.opuesto())), 'canvi de signe (diagonal secundària)'],
          ['fila 2, columna 2', K(FT(d)), K(FT(a)), 'llega ' + K(texA(0, 0)) + ': intercanvi de la diagonal principal']
        ]);
        var receta = alg().matDe([[d, b.opuesto()], [c.opuesto(), a]]);
        var inv = alg().matEscalar(receta, F1().entre(D));
        h += caja('Pas 3 · dividir entre el determinant',
          '\\begin{aligned} A^{-1} &= \\dfrac{1}{|A|}' + alg().matTex(receta) + ' = \\dfrac{1}{' + FT(D) + '}' +
          alg().matTex(receta) + ' \\\\ &= ' + alg().matTex(inv) + ' \\end{aligned}');
        h += S.resultado(K('A^{-1} = ' + alg().matTex(inv)), 'inversa per la regla ràpida');

        if (v.ver) {
          h += titulo('Coincideix amb la fórmula general?');
          var res = alg().inversaDet(A);
          h += caja('Matriu dels adjunts i la seva transposada',
            '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(res.adj) + ' \\\\ ' +
            '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(res.adjT) + ' \\end{aligned}');
          h += parrafo('En l\'ordre 2 els quatre adjunts són nombres solts: ' +
            K(texAdj(0, 0) + ' = ' + FT(res.adj.a[0][0])) + ', ' +
            K(texAdj(0, 1) + ' = ' + FT(res.adj.a[0][1])) + ', ' +
            K(texAdj(1, 0) + ' = ' + FT(res.adj.a[1][0])) + ' i ' +
            K(texAdj(1, 1) + ' = ' + FT(res.adj.a[1][1])) +
            ', perquè el menor complementari de cada element és l\'únic número que queda ' +
            'en ratllar la seva fila i la seva columna. En transposar, la matriu de la recepta apareix sola.');
          h += caja('Per la fórmula general', 'A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' +
            alg().matTex(res.inv));
          if (alg().matIgual(inv, res.inv)) {
            h += bien('<b>Les dues matrius coincideixen element a element.</b> La recepta no és una altra ' +
              'fórmula: és la fórmula general escrita per a l\'ordre 2.');
          } else {
            h += mal('No coincideixen: revisa la matriu que has escrit.');
          }
        } else {
          h += aviso('Marca la casella <b>Compara amb la fórmula general</b> per a veure que la ' +
            'recepta és exactament ' + K('\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' en l\'ordre 2.');
        }

        h += titulo('Comprovació: els dos productes');
        var P1 = alg().matProd(A, inv), P2 = alg().matProd(inv, A);
        h += caja('A per la seva inversa',
          '\\begin{aligned} A\\cdot A^{-1} &= ' + alg().matTex(A) + alg().matTex(inv) + ' \\\\ &= ' + alg().matTex(P1) + ' \\end{aligned}');
        h += caja('La inversa per A',
          '\\begin{aligned} A^{-1}\\cdot A &= ' + alg().matTex(inv) + alg().matTex(A) + ' \\\\ &= ' + alg().matTex(P2) + ' \\end{aligned}');
        if (alg().esIdentidad(P1) && alg().esIdentidad(P2)) {
          h += bien('Els dos productes donen la identitat: la inversa està ben calculada. ' + K('\\checkmark'));
        } else {
          h += mal('La comprovació no ha sortit bé: revisa la matriu que has escrit.');
        }

        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'inversa (1,1) = <b>' + numTxt(inv.a[0][0]) + '</b>',
          'inversa (1,2) = <b>' + numTxt(inv.a[0][1]) + '</b>',
          'inversa (2,1) = <b>' + numTxt(inv.a[1][0]) + '</b>',
          'inversa (2,2) = <b>' + numTxt(inv.a[1][1]) + '</b>'
        ]);
        h += parrafo('<b>Avís.</b> Aquesta recepta <b>no</b> es generalitza: en l\'ordre 3 no n\'hi ha prou amb ' +
          'intercanviar i canviar signes. Aquí cal calcular els nou adjunts, transposar i ' +
          'dividir entre el determinant.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     Azar reproducible: todo lo que se genera al azar en este módulo
     depende de una semilla visible, para que el mismo número dé
     siempre el mismo ejercicio (y los tests puedan comprobarlo).
     ================================================================== */
  function mulberry32(semilla) {
    var t = (semilla >>> 0) || 1;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dado(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function dadoNoCero(rnd, min, max) {
    var v = dado(rnd, min, max), n = 0;
    while (v === 0 && n++ < 20) v = dado(rnd, min, max);
    return v === 0 ? 1 : v;
  }
  function elige(rnd, lista) { return lista[dado(rnd, 0, lista.length - 1)]; }
  /* Matriz de enteros n×m con la semilla dada. */
  function matNums(rnd, f, c, min, max) {
    var a = [], i, j;
    for (i = 0; i < f; i++) {
      a.push([]);
      for (j = 0; j < c; j++) a[i].push(new Frac(dado(rnd, min, max)));
    }
    return alg().matDe(a);
  }
  /* Matriz cuadrada REGULAR (determinante no nulo) de orden n. */
  function matRegular(rnd, n, min, max) {
    var A = matNums(rnd, n, n, min, max), intentos = 0;
    while (cero(alg().det(A)) && intentos++ < 60) A = matNums(rnd, n, n, min, max);
    if (cero(alg().det(A))) {
      A = alg().matIdentidad(n);
      A.a[0][0] = new Frac(dadoNoCero(rnd, 2, 5));
    }
    return A;
  }
  /* Matriz cuadrada SINGULAR: una fila combinación de las otras. */
  function matSingular(rnd, n, min, max) {
    var A = matNums(rnd, n, n, min, max);
    var f0 = dado(rnd, 0, n - 1), f1 = (f0 + 1 + dado(rnd, 0, n - 2)) % n;
    var lam = new Frac(dadoNoCero(rnd, -3, 3));
    var j;
    for (j = 0; j < n; j++) A.a[f1][j] = A.a[f0][j].por(lam);
    return A;
  }

  /* ==================================================================
     6 · Tema 2.15 · ¿regular o singular?
     ================================================================== */
  R.existeInversa = function (node) {
    var api = S.shell(node, 'Regular o singular? El criteri del determinant',
      'Una matriu quadrada té inversa <b>si i només si</b> el seu determinant no és zero. Escriu una ' +
      'matriu quadrada per files: <code>2 1; 1 1</code> (o una fila per línia; valen fraccions com ' +
      '<code>1/2</code>) i l\'applet la classifica. A sota hi ha una <b>bateria</b> de matrius ja ' +
      'classificades i un <b>joc de decisió ràpida</b>: mira la matriu, decideix si té ' +
      'inversa, escriu <code>sí</code> o <code>no</code> i prem <b>Comprova</b> (o Retorn). El marcador només té en compte ' +
      'la primera resposta a cada matriu.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'semilla', label: 'Llavor del joc', type: 'number', min: 1, max: 999, value: 7, ancho: '9rem' },
        { id: 'n', label: 'Matriu del joc núm.', type: 'number', min: 1, max: 99, value: 1, ancho: '10rem' },
        {
          id: 'resp', label: 'Té inversa? (sí / no)', type: 'text',
          value: '', ancho: '11rem', place: 'sí  o  no'
        },
        {
          id: 'comprueba', label: 'Comprova', type: 'button',
          click: function (c) { c._chk = true; }
        },
        {
          id: 'otra', label: 'Una altra matriu del joc', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(99, ent(c.n.value, 1, 99, 1) + 1));
            c.resp.value = '';
          }
        },
        {
          id: 'reinicia', label: 'Reinicia el marcador', type: 'button',
          click: function (c) { c._marcadorEI = null; c._corr = null; c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Regular d\'ordre 3', tip: 'determinant diferent de zero', set: { A: '1 2 3\n0 1 4\n5 6 0' } },
          { txt: 'Singular · fila proporcional', tip: 'la segona fila és el doble de la primera', set: { A: '1 2 3\n2 4 6\n1 0 1' } },
          { txt: 'Gairebé singular', tip: 'canvia el 7 per un 6: deixa de tenir inversa', set: { A: '1 2 3\n2 4 7\n1 0 1' } },
          { txt: 'Singular · fila de zeros', tip: 'n\'hi ha prou amb una fila nul·la', set: { A: '1 2 3\n0 0 0\n5 6 0' } },
          { txt: 'Singular · fila suma de les altres', tip: 'dependència menys evident', set: { A: '1 2 3\n2 1 0\n3 3 3' } },
          { txt: 'Identitat', tip: 'el cas més regular de tots', set: { A: '1 0 0\n0 1 0\n0 0 1' } },
          { txt: 'Triangular amb zeros a la diagonal', tip: 'el determinant és el producte de la diagonal', set: { A: '2 5 1\n0 0 3\n0 0 4' } },
          { txt: 'Ordre 2 regular', tip: 'el cas més curt', set: { A: '4 6\n1 2' } },
          { txt: 'Ordre 4 regular', tip: 'el criteri és el mateix', set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2' } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta', set: { A: '1/2 1\n3 -2' } },
          { txt: 'No quadrada (avís)', tip: 'sense determinant, sense inversa', set: { A: '1 2 3\n4 5 6' } }
        ])
      ],
      safe(function (v, ctl) {
        var h = '';
        var A = leeM(v.A, 'la matriu A', 4, 4);
        h += caja('Matriu A, de dimensió ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>No és quadrada</b>, així que ni tan sols té determinant: la pregunta ' +
            '«regular o singular» només es fa a matrius quadrades, i una matriu no ' +
            'quadrada mai té inversa.');
          h += pista('Escriu tantes files com columnes, per exemple <code>2 1; 1 1</code>.');
          return h;
        }
        var n = A.f, D = alg().det(A), rg = alg().rango(A), regular = !cero(D);

        h += titulo('El veredicte');
        h += caja('Determinant, pas a pas', alg().detPasos(A).tex);
        if (regular) {
          h += bien('<b>Matriu REGULAR</b> (també es diu <b>invertible</b> o <b>no ' +
            'singular</b>): ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', així que ' + K('A^{-1}') +
            ' existeix i és única.');
        } else {
          h += mal('<b>Matriu SINGULAR</b>: ' + K('|A| = 0') + ', de manera que <b>no</b> té inversa.');
        }
        h += figVeredicto({ regular: regular, orden: n, rango: rg, detTxt: numTxt(D) });

        h += titulo('Quatre maneres de dir el mateix');
        h += S.tabla(['Es diu així...', 'Matriu regular', 'Matriu singular'], [
          ['amb el determinant', K('|A| \\ne 0'), K('|A| = 0')],
          ['amb el rang', K('\\operatorname{rg}(A) = n') + ' (rang màxim)', K('\\operatorname{rg}(A) < n')],
          ['amb les files', 'les ' + K('n') + ' files són <b>linealment independents</b>',
            'alguna fila és combinació lineal de les altres'],
          ['amb la inversa', 'existeix ' + K('A^{-1}') + ' i és única', 'no existeix cap inversa']
        ]);
        h += parrafo('Les quatre files de la taula són <b>la mateixa</b> propietat vista des de quatre ' +
          'llocs. Si una fila depèn de les altres, en fer zeros per Gauss apareix una fila nul·la, ' +
          'el determinant surt ' + K('0') + ' i el rang baixa: tot encaixa. En la teva matriu, ' +
          K('\\operatorname{rg}(A) = ' + rg) + ' i l\'ordre és ' + K(String(n)) + ', ' +
          (regular ? 'que coincideixen: rang màxim.' : 'que no coincideixen: falta rang.'));
        if (regular) {
          h += parrafo('Abans de calcular-la ja en sabem el determinant: ' +
            K('|A^{-1}| = \\dfrac{1}{|A|} = ' + FT(F1().entre(D))) + ', perquè ' + K('A\\cdot A^{-1} = I') +
            ' obliga que ' + K('|A|\\cdot|A^{-1}| = 1') + '.');
          var res = alg().inversaDet(A);
          h += caja('I aquesta és la inversa', 'A^{-1} = ' + alg().matTex(res.inv));
        } else {
          h += parrafo('En ser singular no hi ha res a calcular: no existeix cap matriu ' + K('B') +
            ' amb ' + K('A\\cdot B = I') + '. Si n\'hi hagués, prenent determinants sortiria ' +
            K('|A|\\cdot|B| = |I| = 1') + ', impossible amb ' + K('|A| = 0') + '.');
        }

        h += titulo('Bateria de matrius per a classificar');
        h += parrafo('Cinc matrius per entrenar l\'ull: en gairebé totes n\'hi ha prou de <b>mirar</b> abans de calcular ' +
          '(zeros o files proporcionals delaten les singulars); en alguna no salta res a la vista i cal fer el càlcul.');
        var bat = [
          { t: '2 1; 4 2', p: 'la segona fila és el doble de la primera' },
          { t: '3 0 0; 0 2 0; 0 0 5', p: 'diagonal amb tots els elements no nuls' },
          { t: '1 2 3; 4 5 6; 7 8 9', p: 'la tercera fila és el doble de la segona menys la primera' },
          { t: '1 1 0; 0 1 1; 1 0 1', p: 'cap fila salta a la vista: cal calcular' },
          { t: '5 7 2; 0 0 0; 1 2 3', p: 'una fila de zeros' }
        ];
        var filasBat = bat.map(function (b) {
          var M = alg().parseMat(b.t);
          var d = alg().det(M);
          return [
            K(alg().matTex(M)),
            K('|A| = ' + FT(d)),
            cero(d) ? '<b class="ap-ko">singular</b>' : '<b class="ap-ok">regular</b>',
            cero(d) ? 'no té inversa' : 'té inversa',
            b.p
          ];
        });
        h += S.tabla(['Matriu', 'Determinant', 'Tipus', 'Inversa?', 'Per on es veu'], filasBat);

        /* ---- juego de decisión rápida ---- */
        h += titulo('Joc de decisió ràpida');
        var semilla = ent(v.semilla, 1, 999, 7);
        var idx = ent(v.n, 1, 99, 1);
        var rnd = mulberry32(semilla * 7919 + idx * 104729);
        var orden = dado(rnd, 2, 3);
        var quiero = rnd() < 0.5;
        var M = quiero ? matRegular(rnd, orden, -4, 4) : matSingular(rnd, orden, -4, 4);
        var dM = alg().det(M);
        var esRegular = !cero(dM);
        h += parrafo('Matriu núm. <b>' + idx + '</b> de la sèrie amb llavor <b>' + semilla +
          '</b>. Decideix <b>de cap</b> si té inversa, escriu <code>sí</code> o <code>no</code> ' +
          'a la casella i prem <b>Comprova</b>.');
        h += caja('Matriu del joc', alg().matTex(M));

        var marc = ctl && ctl._marcadorEI;
        if (!marc) { marc = { hechas: {}, aciertos: 0, fallos: 0, racha: 0 }; if (ctl) ctl._marcadorEI = marc; }

        var resp = String(v.resp === undefined || v.resp === null ? '' : v.resp).trim().toLowerCase()
          .replace(/\u00ED/g, 'i').replace(/[.,;!?]/g, '');
        var dijoSi = (resp === 'si' || resp === 's' || resp === 'sí' || resp === 'yes' || resp === 'regular');
        var dijoNo = (resp === 'no' || resp === 'n' || resp === 'singular');

        var firma = 'm' + semilla + '-' + idx + '|' + resp;
        if (ctl._chk) { ctl._chk = false; ctl._corr = firma; }
        if (resp === '') {
          h += aviso('Escriu <code>sí</code> o <code>no</code> a la casella ' +
            '<b>Té inversa?</b> i prem <b>Comprova</b>.');
        } else if (ctl._corr !== firma) {
          h += aviso('Prem <b>Comprova</b> (o Retorn) per veure si l\'encertes.');
        } else if (!dijoSi && !dijoNo) {
          h += aviso('No entenc la resposta «' + S.esc(resp) + '». Escriu exactament ' +
            '<code>sí</code> o <code>no</code>.');
        } else {
          var acierta = (dijoSi === esRegular);
          var clave = 'm' + semilla + '-' + idx;
          if (marc.hechas[clave] === undefined) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          }
          if (acierta) {
            h += bien('<b>Correcte.</b> ' + K('|A| = ' + FT(dM)) + ', així que la matriu és ' +
              (esRegular ? '<b>regular</b> i sí que té inversa.' : '<b>singular</b> i no té inversa.'));
          } else {
            h += mal('<b>No.</b> ' + K('|A| = ' + FT(dM)) + ', així que la matriu és ' +
              (esRegular ? '<b>regular</b>: sí que té inversa.' : '<b>singular</b>: no té inversa.'));
            h += parrafo('<b>Per què:</b> ' + (esRegular
              ? 'les seves ' + orden + ' files són linealment independents, el rang és ' + orden +
                ' (el màxim) i el determinant no s\'anul·la.'
              : 'una fila és múltiple d\'una altra, així que el rang és menor que ' + orden +
                ' i el determinant s\'anul·la. Cerca sempre files proporcionals abans de calcular.'));
          }
          h += caja('El determinant, per veure\'l', '|A| = ' + alg().detTex(M) + ' = ' + FT(dM));
        }
        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Marcador del joc de decisió ràpida');
        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'rg(A) = <b>' + rg + '</b>',
          'tipus = <b>' + (regular ? 'regular' : 'singular') + '</b>',
          'encerts del joc = <b>' + marc.aciertos + '</b>',
          'ratxa = <b>' + marc.racha + '</b>'
        ]);
        h += parrafo('<b>Truc d\'examen.</b> Abans de llançar-te a calcular el determinant, mira si ' +
          'hi ha una fila (o columna) de zeros, dues línies iguals o dos proporcionals: en aquests ' +
          'tres casos el determinant és ' + K('0') + ' sense fer ni un compte, i la matriu és ' +
          'singular.');
        return h;
      }, EJEMPLO));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     7 · Tema 2.15 · inversa de una matriz con parámetro
     ================================================================== */
  R.inversaParam = function (node) {
    return S.shell(node, 'Inversa d\'una matriu amb paràmetre',
      'Escriu la matriu posant la lletra del paràmetre on cal: ' +
      '<code>1 1 1; 1 k 1; 1 1 k</code> (una fila per línia o separades per «;»). Els elements poden ' +
      'ser números (<code>3</code>, <code>-2</code>, <code>1/2</code>) o expressions en la lletra: ' +
      '<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>. L\'applet calcula ' +
      K('|A|') + ' com <b>polinomi</b> en el paràmetre, resol ' + K('|A| = 0') + ', diu ' +
      'per a quins valors <b>no</b> existeix la inversa i per a quins sí, els marca en una recta real ' +
      'i, si vols, calcula la inversa en un valor concret.',
      [
        {
          id: 'A', label: 'Matriu amb paràmetre (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Lletra del paràmetre', type: 'text', value: 'k', ancho: '7rem' },
        { id: 'k0', label: 'Avalua la inversa en el valor', type: 'text', value: '2', ancho: '11rem' },
        { id: 'evalua', label: 'Calcula la inversa en aquest valor', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Dos valors prohibits', tip: 'exemple de l\'apartat: m = 1 i m = 3',
            set: { A: '1 0 -1\n0 m 3\n4 1 -m', letra: 'm', k0: '2', evalua: true }
          },
          {
            txt: 'Un sol valor prohibit', tip: 'arrel doble',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'Ordre 2 senzill', tip: 'determinant de primer grau',
            set: { A: 'k 2\n1 3', letra: 'k', k0: '1', evalua: true }
          },
          {
            txt: 'Exemple d\'ordre 2', tip: 'de l\'apartat: k = 2 i k = −3',
            set: { A: 'k 2\n3 k+1', letra: 'k', k0: '1', evalua: true }
          },
          {
            txt: 'Sempre invertible', tip: 'el determinant no s\'anul·la mai',
            set: { A: 'k 1\n-1 k', letra: 'k', k0: '0', evalua: true }
          },
          {
            txt: 'Mai invertible', tip: 'el determinant és idènticament zero',
            set: { A: '1 k\n2 2k', letra: 'k', k0: '5', evalua: true }
          },
          {
            txt: 'Amb k-1 i 2k', tip: 'expressions més llargues',
            set: { A: 'k-1 2\n3 2k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'Una altra lletra: m', tip: 'el paràmetre no té per què dir-se k',
            set: { A: 'm 1 0\n0 m 1\n1 0 m', letra: 'm', k0: '2', evalua: true }
          },
          {
            txt: 'Amb k al quadrat', tip: 'k^2 en un element',
            set: { A: 'k^2 1\n1 1', letra: 'k', k0: '3', evalua: true }
          },
          {
            txt: 'Només l\'estudi', tip: 'sense avaluar en cap valor',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: false }
          },
          {
            txt: 'Valor prohibit (avís)', tip: 'avaluant just on no hi ha inversa',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '1', evalua: true }
          }
        ])
      ],
      safe(function (v) {
        var letra = String(v.letra || 'k').trim().toLowerCase().charAt(0) || 'k';
        if (!/^[a-z]$/.test(letra)) {
          throw Error('La lletra del paràmetre ha de ser una sola lletra, per exemple k, m o t.');
        }
        var Q = alg().parseMatParam(String(v.A || ''), letra);
        if (Q.f !== Q.c) {
          throw Error('Només les matrius QUADRADES tenen determinant i inversa, i aquesta és de ' +
            Q.f + '\u00D7' + Q.c + '. Escriu tantes files com columnes, per exemple 1 1 1; 1 ' +
            letra + ' 1; 1 1 ' + letra + '.');
        }
        if (Q.f < 2 || Q.f > 4) {
          throw Error('Aquest applet treballa amb ordres 2, 3 i 4, i has escrit ordre ' + Q.f +
            '. Escriu per exemple 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        var n = Q.f;
        var est = alg().detParam(Q, letra);
        var h = caja('Matriu amb paràmetre ' + letra, est.matTex);

        h += titulo('Pas 1 · el determinant, que ara és un polinomi en ' + letra);
        h += caja('Determinant', est.tex);
        h += S.resultado(K('|A| = ' + est.polTex), 'el determinant depèn de ' + letra);

        h += titulo('Pas 2 · resoldre |A| = 0');
        var raices = est.raices || [];
        if (est.siempreNulo) {
          h += mal('El determinant val ' + K('0') + ' <b>per a qualsevol valor</b> de ' + K(letra) +
            ': aquesta matriu és singular sempre i <b>mai</b> té inversa.');
          h += parrafo('Mira les files: alguna és una combinació lineal de les altres ' +
            'el valor del paràmetre, així que el rang mai arriba a ser ' + K(String(n)) + '.');
          h += S.kvs([
            'ordre = <b>' + n + '</b>',
            'paràmetre = <b>' + letra + '</b>',
            'determinant = <b>0 sempre</b>',
            'valors amb inversa = <b>cap</b>',
            'valors sense inversa = <b>tots</b>'
          ]);
          return h;
        }
        if (est.factorTex) {
          h += caja('Factoritzat', '|A| = ' + est.factorTex);
        }
        if (raices.length === 0) {
          h += bien('L\'equació ' + K('|A| = 0') + ' <b>no té solucions reals</b>: el ' +
            'determinant no s\'anul·la mai, així que la matriu és regular i té inversa ' +
            '<b>per a tot valor</b> de ' + K(letra) + '.');
        } else {
          h += caja('Equació a resoldre', est.polTex + ' = 0');
          var filasR = raices.map(function (r) {
            return [
              K(r.tex),
              K('|A| = 0'),
              'rg(A) = ' + r.rango + ' < ' + n,
              '<b class="ap-ko">no té inversa</b>'
            ];
          });
          h += S.tabla(['Valor de ' + letra, 'Determinant', 'Rang', 'Inversa?'], filasR);
        }

        h += titulo('Pas 3 · per a quins valors hi ha inversa');
        var excl = raices.map(function (r) { return numTxt(r.valor); });
        if (raices.length === 0) {
          h += parrafo('<b>Hi ha inversa per a tot ' + letra + '.</b> No hi ha valor ' +
            'prohibit: sigui com sigui ' + K(letra) + ', el determinant és diferent de zero.');
        } else {
          h += parrafo('<b>No hi ha cap inversa</b> exactament quan ' + K(letra) + ' pren ' +
            (raices.length === 1 ? 'el valor ' : 'un dels valors ') +
            K(raices.map(function (r) { return r.tex; }).join(',\\quad ')) +
            '. <b>Per a qualsevol altre valor sí que hi ha inversa</b>, perquè llavors ' +
            K('|A| \\ne 0') + '.');
          if (est.condicionGeneral) {
            h += caja('En una línia', est.condicionGeneral);
          }
        }

        /* recta real con los valores excluidos como puntos huecos */
        var vals = raices.map(function (r) { return Number(r.valor.val()); });
        var mn = -4, mx = 4;
        if (vals.length) {
          mn = Math.min.apply(null, vals) - 3;
          mx = Math.max.apply(null, vals) + 3;
          if (mx - mn < 6) { mn -= 1; mx += 1; }
        }
        var pasoR = Math.max(1, Math.round((mx - mn) / 10));
        h += S.rectaReal({
          min: mn, max: mx, W: W, H: 240, paso: pasoR, dec: 0,
          titulo: 'Valors de ' + letra + ' per als quals NO existeix la inversa',
          tramos: [{ a: mn, b: mx, col: 'rgba(46,125,50,.16)', alto: 18 }],
          puntos: raices.map(function (r) {
            return { x: Number(r.valor.val()), tex: r.tex, col: COL.rojo, hueco: true };
          }),
          label: 'Recta real amb els valors exclosos',
          cap: 'La banda verda són els valors amb inversa; els cercles <b>buits</b> vermells ' +
            'marquen els valors <b>exclosos</b>, on ' + K('|A| = 0') + ' i la matriu és singular.'
        });

        /* casos, tal como los da el motor */
        if (est.tabla && est.tabla.length) {
          h += titulo('Resum per casos');
          h += S.tabla(['Cas', 'Determinant', 'Rang', 'Inversa?', 'Explicació'],
            est.tabla.map(function (t) {
              var hay = (t.detTxt !== '0');
              return [
                S.texifica(String(t.caso)),
                t.detTxt === '0' ? K('|A| = 0') : K('|A| \\ne 0'),
                (t.rango === null || t.rango === undefined) ? 'menor que l\'ordre' : String(t.rango),
                hay ? '<b class="ap-ok">s\u00ED</b>' : '<b class="ap-ko">no</b>',
                S.esc(t.explicacion)
              ];
            }));
        }

        if (v.evalua) {
          h += titulo('Pas 4 · la inversa en un valor concret de ' + letra);
          var k0;
          try { k0 = FR(String(v.k0)); } catch (e) {
            throw Error('No entenc el valor «' + String(v.k0) + '» per a ' + letra +
              '. Escriu un enter (3), un decimal amb coma (0,5) o una fracció (3/4).');
          }
          var Ak = alg().evalMatParam(Q, k0);
          h += caja('Matriu per a ' + letra + ' = ' + k0.txt(),
            'A(' + FT(k0) + ') = ' + alg().matTex(Ak));
          var dk = alg().det(Ak);
          h += caja('El seu determinant', '|A(' + FT(k0) + ')| = ' + FT(dk));
          if (cero(dk)) {
            h += mal('Per a ' + K(letra + ' = ' + FT(k0)) + ' el determinant s\'anul·la: aquest valor és ' +
              'justament un dels <b>prohibits</b> i la matriu <b>no té inversa</b>. ' +
              'Prova amb un altre valor.');
            h += parrafo('Es veu també en la recta real: ' + K(letra + ' = ' + FT(k0)) +
              ' és un dels cercles buits.');
          } else {
            var resK = alg().inversaDet(Ak);
            h += bien('Per a ' + K(letra + ' = ' + FT(k0)) + ' surt ' + K('|A| = ' + FT(dk) + ' \\ne 0') +
              ': la matriu és regular i sí que té inversa.');
            h += caja('Matriu dels adjunts i la seva transposada',
              '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(resK.adj) + ' \\\\ ' +
              '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(resK.adjT) + ' \\end{aligned}');
            h += caja('Inversa', '\\begin{aligned} A^{-1} &= \\dfrac{1}{' + FT(dk) + '}' + alg().matTex(resK.adjT) +
              ' \\\\ &= ' + alg().matTex(resK.inv) + ' \\end{aligned}');
            h += caja('Comprovació',
              'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(Ak, resK.inv)) + ' = I \\quad \\checkmark');
          }
        } else {
          h += aviso('Marca la casella <b>Calcula la inversa en aquest valor</b> per a veure la inversa ' +
            'concreta que surti en substituir ' + K(letra) + ' per un número.');
        }

        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          'paràmetre = <b>' + letra + '</b>',
          'grau de |A| = <b>' + Math.max(0, est.pol.length - 1) + '</b>',
          'valors sense inversa = <b>' + (excl.length ? excl.join(', ') : 'cap') + '</b>',
          'núm. de valors exclosos = <b>' + excl.length + '</b>'
        ]);
        h += parrafo('<b>Com s\'escriu a l\'examen.</b> Primer ' + K('|A|') +
          ' en funció de ' + K(letra) + ', després «resolem ' + K('|A| = 0') +
          '» i la conclusió: <i>' + (raices.length
            ? 'si ' + K(letra) + ' no és cap dels valors trobats, la matriu és regular i existeix ' +
              K('A^{-1}') + '; si n\'és algun, és singular i no existeix'
            : 'l\'equació no té solució real, així que la matriu és regular i existeix ' +
              K('A^{-1}') + ' per a qualsevol valor de ' + K(letra)) +
          '</i>. No deixis mai la resposta només amb el polinomi.');
        return h;
      }, EJEMPLO_K + ' ' + EJEMPLO));
  };

  /* ==================================================================
     8 · Entrenador de ejercicios de todo el tema
     ==================================================================
     generaEjercicio(tipo, dif, semilla, n) devuelve SIEMPRE el mismo
     ejercicio para los mismos datos. Cada ejercicio lleva un objeto
     «chk» con lo necesario para que cualquiera (incluidos los tests)
     recalcule la respuesta con el motor y compruebe que la solución
     declarada es la correcta.
     ================================================================== */
  var TIPOS = [
    { id: 'det2', txt: 'Determinant d\'ordre 2', ap: '2.2' },
    { id: 'det3', txt: 'Determinant d\'ordre 3 per Sarrus', ap: '2.2' },
    { id: 'det4', txt: 'Determinant d\'ordre 4 fent zeros', ap: '2.9' },
    { id: 'rango', txt: 'Rang d\'una matriu', ap: '2.12' },
    { id: 'adjunto', txt: 'Adjunt d\'un element', ap: '2.6' },
    { id: 'inversa', txt: 'Inversa per determinants', ap: '2.15' }
  ];
  function tipoTxt(id) {
    var i;
    for (i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i].txt;
    return id;
  }
  function tipoAp(id) {
    var i;
    for (i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i].ap;
    return '2.1';
  }
  var RANGOS = { facil: [-3, 3], media: [-5, 5], dificil: [-7, 7] };

  function generaEjercicio(tipo, dif, semilla, n) {
    dif = (RANGOS[dif] ? dif : 'media');
    var lim = RANGOS[dif];
    var rnd = mulberry32((Number(semilla) || 1) * 7919 + (Number(n) || 1) * 104729 + 13);
    if (tipo === 'mezcla' || !tipo) tipo = elige(rnd, TIPOS).id;
    var e = { tipo: tipo, tipoTxt: tipoTxt(tipo), apartado: tipoAp(tipo), dif: dif };
    var A, i, j, res;

    if (tipo === 'det2') {
      A = matNums(rnd, 2, 2, lim[0], lim[1]);
      e.A = A;
      e.enunciado = 'Calcula el determinant d\'aquesta matriu d\'ordre 2.';
      e.tex = alg().detTex(A);
      e.pide = 'un n\u00FAmero';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det3') {
      A = matNums(rnd, 3, 3, lim[0], lim[1]);
      e.A = A;
      e.enunciado = 'Calcula el determinant d\'aquesta matriu d\'ordre 3 (pots usar la regla de Sarrus).';
      e.tex = alg().detTex(A);
      e.pide = 'un n\u00FAmero';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det4') {
      A = matNums(rnd, 4, 4, dif === 'dificil' ? -4 : -3, dif === 'dificil' ? 4 : 3);
      /* un par de ceros para que el método de hacer ceros luzca */
      A.a[0][dado(rnd, 0, 3)] = F0();
      A.a[dado(rnd, 1, 3)][0] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      e.A = A;
      e.enunciado = 'Calcula aquest determinant d\'ordre 4. El més còmode és <b>fer zeros</b> ' +
        'en una línia i desenvolupar per ella.';
      e.tex = alg().detTex(A);
      e.pide = 'un n\u00FAmero';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'rango') {
      var f = dif === 'facil' ? 2 : 3;
      var c = dif === 'dificil' ? 4 : 3;
      A = matNums(rnd, f, c, lim[0], lim[1]);
      if (rnd() < 0.45) {                       /* fuerza dependencia a veces */
        var lam = new Frac(dadoNoCero(rnd, -2, 2)), q;
        for (q = 0; q < c; q++) A.a[f - 1][q] = A.a[0][q].por(lam);
      }
      e.A = A;
      e.enunciado = 'Calcula el rang d\'aquesta matriu de ' + f + '\u00D7' + c + '.';
      e.tex = alg().matTex(A);
      e.pide = 'un nombre enter';
      e.sol = new Frac(alg().rango(A));
      e.chk = { clase: 'rango', A: A };
    } else if (tipo === 'adjunto') {
      var orden = dif === 'facil' ? 2 : (dif === 'media' ? 3 : (rnd() < 0.5 ? 3 : 4));
      A = matNums(rnd, orden, orden, lim[0], lim[1]);
      i = dado(rnd, 0, orden - 1); j = dado(rnd, 0, orden - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calcula l\'adjunt ' + K(texAdj(i, j)) + ', és a dir l\'adjunt de l\'element ' +
        'que està en la <b>fila ' + (i + 1) + '</b> i la <b>columna ' + (j + 1) + '</b>. ' +
        'No oblidis el signe.';
      e.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      e.pide = 'un n\u00FAmero';
      e.sol = alg().adjunto(A, i, j);
      e.chk = { clase: 'adjunto', A: A, i: i, j: j };
    } else {                                     /* inversa */
      var o2 = dif === 'facil' ? 2 : 3;
      A = matRegular(rnd, o2, dif === 'facil' ? -3 : lim[0], dif === 'facil' ? 3 : lim[1]);
      i = dado(rnd, 0, o2 - 1); j = dado(rnd, 0, o2 - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calcula la inversa per determinants i escriu l\'element que ocupa la ' +
        '<b>fila ' + (i + 1) + '</b> i la <b>columna ' + (j + 1) + '</b> de ' + K('A^{-1}') + '. ' +
        'Dona la resposta com a <b>fracció exacta</b> (p. ex. <code>-1/3</code>), mai ' +
        'com a decimal aproximat.';
      e.tex = 'A = ' + alg().matTex(A);
      e.pide = 'un número o una fracció';
      e.sol = alg().inversaDet(A).inv.a[i][j];
      e.chk = { clase: 'inversa', A: A, i: i, j: j };
    }
    e.solTxt = numTxt(e.sol);
    e.solTex = FT(e.sol);
    return e;
  }

  /* Respuesta correcta recalculada desde cero con el motor. */
  function respuestaModelo(chk) {
    if (chk.clase === 'det') return alg().det(chk.A);
    if (chk.clase === 'rango') return new Frac(alg().rango(chk.A));
    if (chk.clase === 'adjunto') return alg().adjunto(chk.A, chk.i, chk.j);
    if (chk.clase === 'menor') return alg().menorComp(chk.A, chk.i, chk.j);
    if (chk.clase === 'inversa') return alg().inversaDet(chk.A).inv.a[chk.i][chk.j];
    if (chk.clase === 'adjM') return alg().matAdjuntos(chk.A).a[chk.i][chk.j];
    if (chk.clase === 'cuenta') return new Frac(alg().cuentaMenores(chk.f, chk.c, chk.h));
    if (chk.clase === 'raiz') return new Frac(-chk.b, chk.a);
    if (chk.clase === 'kA') return new Frac(chk.k * chk.k * chk.k * chk.d);
    throw Error('No sé comprovar una resposta de la classe «' + chk.clase + '».');
  }

  /* Resolución completa, paso a paso, de un ejercicio del entrenador. */
  function solucionEjercicio(e) {
    var h = '', A = e.A;
    if (e.tipo === 'det2') {
      /* nada que preparar */
      h += S.paso(1, 'En l\'ordre 2 el determinant és el producte de la diagonal principal menys ' +
        'el de la secundària.' + KD('|A| = a_{11}a_{22} - a_{12}a_{21}'));
      h += S.paso(2, 'Substituïm:' + KD('|A| = ' + FT(A.a[0][0]) + '\\cdot' + S.parNegTex(FT(A.a[1][1])) +
        ' - ' + FT(A.a[0][1]) + '\\cdot' + S.parNegTex(FT(A.a[1][0])) + ' = ' + FT(e.sol)), 'ap-paso-clave');
    } else if (e.tipo === 'det3') {
      var sr = alg().sarrus(A);
      h += S.paso(1, 'Regla de Sarrus: tres productes amb signe més (diagonal principal i les seves ' +
        'paral·leles) i tres amb signe menys (diagonal secundària i les seves paral·leles).' + KD(sarrusTex(sr)));
      h += S.paso(2, S.esc(sr.descripcion), 'ap-paso-clave');
      var dv = alg().desarrollo(A, 'fila', alg().mejorLinea(A).indice);
      h += S.paso(3, 'Comprovació desenvolupant per una línia:' + KD(dv.tex));
    } else if (e.tipo === 'det4') {
      var hc = alg().hacerCeros(A, {});
      hc.pasos.forEach(function (p, idx) {
        h += S.paso(idx + 1, S.esc(p.descripcion) + (p.tex ? KD(p.tex) : ''),
          p.tipo === 'final' ? 'ap-paso-clave' : '');
      });
      if (hc.nulo) {
        h += parrafo('Ha aparegut una línia de zeros, així que el determinant val ' + K('0') + '.');
      }
    } else if (e.tipo === 'rango') {
      var rp = alg().rangoMenores(A);
      rp.pasos.forEach(function (p, idx) {
        h += S.paso(idx + 1, S.esc(p.descripcion) + (p.tex ? KD(p.tex) : ''),
          idx === rp.pasos.length - 1 ? 'ap-paso-clave' : '');
      });
    } else if (e.tipo === 'adjunto') {
      var men = alg().menorComp(A, e.i, e.j);
      var sg = alg().signoAdj(e.i, e.j);
      h += S.paso(1, 'Ratllem la fila ' + (e.i + 1) + ' i la columna ' + (e.j + 1) + ' i ens ' +
        'quedem amb el <b>menor complementari</b>:' +
        KD(texMen(e.i, e.j) + ' = ' + (A.f > 2 ? alg().detTex(alg().subMat(A, e.i, e.j)) + ' = ' : '') + FT(men)));
      h += S.paso(2, 'El signe del tauler és ' +
        K('(-1)^{' + (e.i + 1) + '+' + (e.j + 1) + '} = ' + (sg > 0 ? '+1' : '-1')) + '.');
      h += S.paso(3, 'Per tant:' + KD(texAdj(e.i, e.j) + ' = ' + (sg > 0 ? '' : '-') +
        '\\left(' + FT(men) + '\\right) = ' + FT(e.sol)), 'ap-paso-clave');
      h += figMenor(A, e.i, e.j);
    } else {
      var res = alg().inversaDet(A);
      h += S.paso(1, 'Calculem el determinant:' + KD('|A| = ' + FT(res.det) + ' \\ne 0') +
        ' Així que la inversa existeix.');
      h += S.paso(2, 'Matriu dels adjunts:' + KD('\\operatorname{Adj}(A) = ' + alg().matTex(res.adj)));
      h += S.paso(3, 'La transposem:' + KD('\\operatorname{Adj}(A)^{t} = ' + alg().matTex(res.adjT)));
      h += S.paso(4, 'I dividim entre el determinant:' +
        KD('A^{-1} = \\dfrac{1}{' + FT(res.det) + '}' + alg().matTex(res.adjT) + ' = ' + alg().matTex(res.inv)));
      h += S.paso(5, 'L\'element demanat, el de la fila ' + (e.i + 1) + ' i la columna ' + (e.j + 1) +
        ', és' + KD('\\left(A^{-1}\\right)_{' + (e.i + 1) + (e.j + 1) + '} = ' + FT(e.sol)), 'ap-paso-clave');
    }
    return h;
  }

  /* Lee la respuesta del alumno como fracción exacta; null si no se entiende. */
  function leeNumero(txtIn) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') return null;
    try { return FR(s); } catch (e) { return null; }
  }

  R.entrenador = function (node) {
    var api = S.shell(node, 'Entrenador d\'exercicis del tema',
      'Exercicis generats a l\'atzar de tot el tema. Tria el <b>tipus</b> i la <b>dificultat</b>, ' +
      'escriu la resposta a la casella i prem <b>Comprova</b> (o Retorn). Els nombres s\'escriuen com a ' +
      '<code>-3</code>, <code>0,5</code> o <code>-1/3</code>: les fraccions es donen <b>exactes</b>, ' +
      'mai com <code>0,3333</code>. Amb <b>Exercici nou</b> passa al següent; amb <b>Visualitza la ' +
      'solució</b> apareix la resolució completa pas a pas. La <b>llavor</b> fixa la ' +
      'sèrie: amb la mateixa llavor surten sempre els mateixos exercicis. El marcador només compta la primera resposta que comprovis de cada exercici.',
      [
        {
          id: 'tipo', label: 'Tipus d\'exercici', type: 'select', value: 'mezcla', ancho: '17rem',
          options: [{ value: 'mezcla', label: 'De tot una mica' }].concat(TIPOS.map(function (t) {
            return { value: t.id, label: t.txt };
          }))
        },
        {
          id: 'dif', label: 'Dificultat', type: 'select', value: 'media', ancho: '11rem',
          options: [
            { value: 'facil', label: 'Fàcil' },
            { value: 'media', label: 'Mitjana' },
            { value: 'dificil', label: 'Dif\u00EDcil' }
          ]
        },
        { id: 'semilla', label: 'Llavor', type: 'number', min: 1, max: 999, value: 5, ancho: '8rem' },
        { id: 'n', label: 'Exercici núm.', type: 'number', min: 1, max: 199, value: 1, ancho: '9rem' },
        { id: 'resp', label: 'La teva resposta', type: 'text', value: '', ancho: '11rem', place: '-3   0,5   -1/3' },
        {
          id: 'comprueba', label: 'Comprova', type: 'button',
          click: function (c) { c._chk = true; }
        },
        {
          id: 'nuevo', label: 'Exercici nou', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(199, ent(c.n.value, 1, 199, 1) + 1));
            c.resp.value = '';
          }
        },
        {
          id: 'anterior', label: 'Exercici anterior', type: 'button',
          click: function (c) {
            c.n.value = String(Math.max(1, ent(c.n.value, 1, 199, 1) - 1));
            c.resp.value = '';
          }
        },
        { id: 'ver', label: 'Visualitza la solució', type: 'button', click: function (c) { c._pideSol = true; } },
        {
          id: 'reinicia', label: 'Reinicia el marcador', type: 'button',
          click: function (c) { c._marcadorEN = null; c._corr = null; c._solDe = null; c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Ordre 2 fàcil', tip: 'per a escalfar', set: { tipo: 'det2', dif: 'facil', semilla: 5, n: 1, resp: '' } },
          { txt: 'Sarrus', tip: 'determinants d\'ordre 3', set: { tipo: 'det3', dif: 'media', semilla: 11, n: 1, resp: '' } },
          { txt: 'Ordre 4 fent zeros', tip: 'el més llarg del tema', set: { tipo: 'det4', dif: 'media', semilla: 21, n: 1, resp: '' } },
          { txt: 'Rang', tip: 'rang per menors', set: { tipo: 'rango', dif: 'media', semilla: 31, n: 1, resp: '' } },
          { txt: 'Adjunts', tip: 'un adjunt amb el seu signe', set: { tipo: 'adjunto', dif: 'media', semilla: 41, n: 1, resp: '' } },
          { txt: 'Inversa per determinants', tip: 'un element de la inversa', set: { tipo: 'inversa', dif: 'media', semilla: 51, n: 1, resp: '' } },
          { txt: 'Barreja difícil', tip: 'de tot i amb números més grans', set: { tipo: 'mezcla', dif: 'dificil', semilla: 61, n: 1, resp: '' } },
          { txt: 'Amb la solució a la vista', tip: 'per a estudiar el mètode', set: { tipo: 'det3', dif: 'media', semilla: 7, n: 3, resp: '' }, extra: function (c) { c._pideSol = true; } }
        ])
      ],
      safe(function (v, ctl) {
        var tipo = String(v.tipo || 'mezcla');
        var dif = String(v.dif || 'media');
        var semilla = ent(v.semilla, 1, 999, 5);
        var idx = ent(v.n, 1, 199, 1);
        var e = generaEjercicio(tipo, dif, semilla, idx);

        var marc = ctl && ctl._marcadorEN;
        if (!marc) { marc = { hechas: {}, aciertos: 0, fallos: 0, racha: 0 }; if (ctl) ctl._marcadorEN = marc; }

        var h = '';
        h += titulo('Exercici núm. ' + idx + ' \u00B7 ' + e.tipoTxt);
        h += parrafo('<b>Apartat ' + e.apartado + '</b> \u00B7 dificultat <b>' +
          (dif === 'facil' ? 'fàcil' : (dif === 'dificil' ? 'dif\u00EDcil' : 'mitjana')) +
          '</b> · sèrie amb llavor <b>' + semilla + '</b>.');
        h += parrafo(e.enunciado);
        h += caja('Dades de l\'exercici', e.tex);
        h += aviso('La resposta és <b>' + e.pide + '</b>. Escriu-la a la casella ' +
          '<b>La teva resposta</b> i prem <b>Comprova</b>.');

        var clave = tipo + '-' + dif + '-' + semilla + '-' + idx;
        if (ctl._pideSol) { ctl._pideSol = false; ctl._solDe = clave; }
        var verSol = ctl._solDe === clave;
        if (verSol) (marc.vistas || (marc.vistas = {}))[clave] = true;
        /* solo se corrige con «Comprobar» o Intro; cuenta la primera */
        var texto = String(v.resp || '').trim();
        if (ctl._chk) { ctl._chk = false; ctl._corr = clave + '|' + texto; }
        var r = leeNumero(v.resp);
        if (texto === '') {
          h += pista('Si t\'encalles, prem <b>Visualitza la solució</b>: apareix la resolució completa, pas a pas, i aquest exercici ja no compta al marcador.');
        } else if (ctl._corr !== clave + '|' + texto) {
          h += pista('Prem <b>Comprova</b> (o Retorn) per corregir la resposta.');
        } else if (r === null) {
          h += mal('No entenc la resposta «' + S.esc(texto) + '». Escriu un enter (<code>-3</code>), un decimal amb coma (<code>0,5</code>) o una fracció (<code>-1/3</code>).');
        } else {
          var acierta = igF(r, e.sol);
          if (marc.hechas[clave] === undefined && !(marc.vistas && marc.vistas[clave])) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          }
          if (acierta) {
            h += bien('<b>Correcte.</b> La resposta és ' + K(e.solTex) + '. Ratxa actual: <b>' + marc.racha + '</b>.');
          } else {
            h += mal('<b>No és correcte.</b> Has escrit ' + K(FT(r)) + '. Revisa el càlcul i torna-ho a provar, o prem <b>Visualitza la solució</b>.');
            h += ref('Repassa l\'<b>apartat ' + e.apartado + '</b> del tema: ' + e.tipoTxt + '.');
          }
        }

        if (verSol) {
          h += titulo('Resolució pas a pas');
          h += solucionEjercicio(e);
          h += S.resultado(K(e.solTex), 'solució de l\'exercici');
        }

        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Marcador de l\'entrenador');
        h += S.kvs([
          'tipus = <b>' + e.tipoTxt + '</b>',
          'apartat = <b>' + e.apartado + '</b>',
          'encerts = <b>' + marc.aciertos + '</b>',
          'errors = <b>' + marc.fallos + '</b>',
          'ratxa = <b>' + marc.racha + '</b>'
        ]);
        return h;
      }, EJEMPLO));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     9 · Autoevaluación del tema (15 cuestiones, una por apartado)
     ================================================================== */
  var APS = [
    { ap: '2.1', t: 'Què és un determinant' },
    { ap: '2.2', t: 'Determinants d\'ordre 2 i 3' },
    { ap: '2.3', t: 'Propietats dels determinants' },
    { ap: '2.4', t: 'Càlcul fent servir les propietats' },
    { ap: '2.5', t: 'Menor complementari' },
    { ap: '2.6', t: 'Adjunt d\'un element' },
    { ap: '2.7', t: 'Desenvolupament pels adjunts d\'una línia' },
    { ap: '2.8', t: 'Determinants d\'ordre superior' },
    { ap: '2.9', t: 'El mètode de fer zeros' },
    { ap: '2.10', t: 'Menors de matriu' },
    { ap: '2.11', t: 'Rang d\'una matriu' },
    { ap: '2.12', t: 'Rang per menors orlats' },
    { ap: '2.13', t: 'Determinants amb paràmetre' },
    { ap: '2.14', t: 'Matriu dels adjunts' },
    { ap: '2.15', t: 'Inversa per determinants' }
  ];
  var LETRAS = ['a', 'b', 'c', 'd'];

  /* Baraja una lista de opciones con la semilla dada y devuelve
     { opciones, correcta } con la posición final de la correcta. */
  function baraja(rnd, opciones, iCorrecta) {
    var idx = opciones.map(function (_, i) { return i; }), i, j, t;
    for (i = idx.length - 1; i > 0; i--) {
      j = dado(rnd, 0, i);
      t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    return {
      opciones: idx.map(function (k) { return opciones[k]; }),
      correcta: idx.indexOf(iCorrecta)
    };
  }

  /* Cuestión número q (1..15) de la serie con la semilla dada. */
  function generaCuestion(q, semilla) {
    q = Math.max(1, Math.min(15, Math.round(Number(q) || 1)));
    var rnd = mulberry32((Number(semilla) || 1) * 15485863 + q * 32452843);
    var meta = APS[q - 1];
    var c = { n: q, apartado: meta.ap, tema: meta.t };
    var A, i, j, b;

    if (q === 1) {
      c.tipo = 'opcion';
      c.enunciado = 'A quines matrius se\'ls pot calcular el determinant?';
      b = baraja(rnd, [
        'Només a les matrius <b>quadrades</b>.',
        'A qualsevol matriu, sigui quina sigui la seva dimensió.',
        'Només a les matrius d\'ordre 2 i 3.',
        'Només a les matrius que tenen inversa.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'El determinant és un nombre associat a una matriu <b>quadrada</b>: fan ' +
        'falta tantes files com columnes. Una matriu 2×3 no té determinant (encara que sí que ' +
        'té menors i rang). I les matrius singulars també tenen determinant: val 0.';
      c.chk = { clase: 'opcion' };
    } else if (q === 2) {
      /* orden 2 u orden 3 (Sarrus), según la semilla */
      if (rnd() < 0.5) {
        c.tipo = 'num';
        A = matNums(rnd, 2, 2, -5, 5);
        c.A = A;
        c.enunciado = 'Calcula aquest determinant d\'ordre 2.';
        c.tex = alg().detTex(A);
        c.sol = alg().det(A);
        c.chk = { clase: 'det', A: A };
        c.explicacion = 'En un determinant d\'ordre 2, ' + K('|A| = a_{11}a_{22} - a_{12}a_{21}') + ': producte de la ' +
          'diagonal principal menys producte de la secundària. Aquí surt ' + FT(alg().det(A)) + '.';
      } else {
        c.tipo = 'num';
        A = matNums(rnd, 3, 3, -4, 4);
        c.A = A;
        c.enunciado = 'Calcula aquest determinant d\'ordre 3 amb la regla de Sarrus.';
        c.tex = alg().detTex(A);
        c.sol = alg().det(A);
        c.chk = { clase: 'det', A: A };
        c.explicacion = 'Sarrus: els tres productes de la diagonal principal i les seves paral·leles sumen amb ' +
          '<b>+</b>, i els tres de la secundària amb <b>−</b>. Ull: Sarrus val <b>només</b> per a ' +
          'l\'ordre 3.';
      }
    } else if (q === 3) {
      c.tipo = 'num';
      var d3 = dadoNoCero(rnd, -5, 5), k3 = [2, -1, 3][dado(rnd, 0, 2)];
      var kA = (k3 === -1 ? '-' : String(k3)) + 'A';
      var par = function (x) { return x < 0 ? '(' + x + ')' : String(x); };
      c.enunciado = 'Una matriu ' + K('A') + ' d\'ordre 3 té ' + K('|A| = ' + d3) +
        '. Quant val ' + K('|' + kA + '|') + '?';
      c.sol = new Frac(k3 * k3 * k3 * d3);
      c.chk = { clase: 'kA', d: d3, k: k3 };
      c.explicacion = 'Multiplicar tota la matriu per ' + K(String(k3)) +
        ' multiplica <b>cadascuna</b> de les 3 files, i de cada fila surt un factor (propietat 5): ' +
        K('|kA| = k^{3}\\,|A|') + '. Aquí, ' + K(par(k3) + '^{3}\\cdot ' + par(d3) + ' = ' + (k3 * k3 * k3 * d3)) +
        '. L\'error típic és respondre ' + K('k\\,|A|') + '.';
    } else if (q === 4) {
      c.tipo = 'opcion';
      c.enunciado = 'Una matriu quadrada té dues files <b>proporcionals</b>. Quant val ' +
        'el seu determinant?';
      b = baraja(rnd, [
        'Val ' + K('0') + ', sense necessitat de calcular res.',
        'Val el producte de les dues files.',
        'Depèn de l\'ordre de la matriu.',
        'No es pot saber sense desenvolupar-ho.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Si una línia és múltiple d\'una altra, es pot treure el factor fora i ' +
        'queden dues línies <b>iguals</b>: el determinant és ' + K('0') + '. És una de les ' +
        'propietats que estalvien més temps en l\'examen.';
      c.chk = { clase: 'opcion' };
    } else if (q === 5) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calcula el <b>menor complementari</b> ' + K(texMen(i, j)) + ', el qual s\'obté ' +
        'en ratllar la fila ' + (i + 1) + ' i la columna ' + (j + 1) + '. (Sense signe: el menor, no ' +
        'l\'adjunt.)';
      c.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      c.sol = alg().menorComp(A, i, j);
      c.chk = { clase: 'menor', A: A, i: i, j: j };
      c.explicacion = 'El menor complementari és el determinant del que <b>queda</b> en ratllar la ' +
        'fila i la columna de l\'element; el signe del tauler s\'afegeix després, i això ja és ' +
        'l\'<b>adjunt</b>.';
    } else if (q === 6) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calcula l\'<b>adjunt</b> ' + K(texAdj(i, j)) + ' (fila ' + (i + 1) +
        ', columna ' + (j + 1) + '). Aquesta vegada sí que porta signe.';
      c.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      c.sol = alg().adjunto(A, i, j);
      c.chk = { clase: 'adjunto', A: A, i: i, j: j };
      c.explicacion = 'L\'adjunt és ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. Aqu\u00ED ' +
        K('(-1)^{' + (i + 1) + '+' + (j + 1) + '} = ' + (alg().signoAdj(i, j) > 0 ? '+1' : '-1')) +
        ', així que l\'adjunt val ' + FT(alg().adjunto(A, i, j)) + '.';
    } else if (q === 7) {
      c.tipo = 'opcion';
      c.enunciado = 'Quant val la suma dels elements de la <b>primera fila</b> ' +
        'multiplicats pels adjunts de la <b>segona fila</b>?';
      b = baraja(rnd, [
        'Val ' + K('0') + ' sempre.',
        'Val ' + K('|A|') + ' sempre.',
        'Val ' + K('|A|') + ' si la matriu és regular.',
        'Val la suma dels adjunts de la segona fila.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Multiplicar una línia pels adjunts d\'una <b>altra</b> línia dona ' +
        'sempre ' + K('0') + ': equival a desenvolupar el determinant d\'una matriu amb dues files ' +
        'iguals. Només quan s\'utilitzen els adjunts de la <b>mateixa</b> fila surt ' + K('|A|') + '. ' +
        'És just el que fa que ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' sigui una matriu escalar.';
      c.chk = { clase: 'opcion' };
    } else if (q === 8) {
      c.tipo = 'num';
      A = matNums(rnd, 4, 4, -3, 3);
      A.a[0][1] = F0(); A.a[0][2] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      c.A = A;
      c.enunciado = 'Calcula aquest determinant d\'ordre 4 desenvolupant per la línia amb més zeros.';
      c.tex = alg().detTex(A);
      c.sol = alg().det(A);
      c.chk = { clase: 'det', A: A };
      c.explicacion = 'A partir de l\'ordre 4 no hi ha Sarrus: es desenvolupa per una línia (millor la ' +
        'que tingui més zeros, perquè aquests sumands desapareixen) o es fan zeros primer.';
    } else if (q === 9) {
      c.tipo = 'opcion';
      c.enunciado = 'En el mètode de fer zeros, quina transformació <b>no canvia</b> ' +
        'el valor del determinant?';
      b = baraja(rnd, [
        'Suma a una fila un múltiple d\'una altra fila.',
        'Intercanvia dues files.',
        'Multiplica una fila per ' + K('3') + '.',
        'Divideix una fila entre ' + K('2') + '.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Sumar a una línia una combinació lineal d\'altres deixa el determinant ' +
        '<b>igual</b>: és la transformació que s\'usa per a fer zeros. Intercanvia dues files ' +
        'li canvia el <b>signe</b>, i multiplicar una fila per ' + K('t') + ' ho multiplica per ' +
        K('t') + '.';
      c.chk = { clase: 'opcion' };
    } else if (q === 10) {
      c.tipo = 'num';
      var f10 = dado(rnd, 3, 4), c10 = dado(rnd, 3, 4), h10 = 2;
      c.f = f10; c.c = c10; c.h = h10;
      c.enunciado = 'Quants menors d\'ordre ' + h10 + ' té una matriu de ' + f10 +
        '\u00D7' + c10 + '? (Escriu el número.)';
      c.tex = '\\text{matriu de } ' + f10 + '\\times' + c10;
      c.sol = new Frac(alg().cuentaMenores(f10, c10, h10));
      c.chk = { clase: 'cuenta', f: f10, c: c10, h: h10 };
      c.explicacion = 'Cal triar ' + h10 + ' files d\'entre ' + f10 + ' i ' + h10 +
        ' columnes d\'entre ' + c10 + ': ' + K('\\binom{' + f10 + '}{' + h10 + '}\\cdot\\binom{' +
        c10 + '}{' + h10 + '} = ' + alg().cuentaMenores(f10, c10, h10)) + ' menors.';
    } else if (q === 11) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -3, 3);
      if (rnd() < 0.5) {
        var lam11 = new Frac(dadoNoCero(rnd, -2, 2)), q11;
        for (q11 = 0; q11 < 3; q11++) A.a[2][q11] = A.a[0][q11].por(lam11);
      }
      c.A = A;
      c.enunciado = 'Calcula el <b>rang</b> d\'aquesta matriu.';
      c.tex = alg().matTex(A);
      c.sol = new Frac(alg().rango(A));
      c.chk = { clase: 'rango', A: A };
      c.explicacion = 'El rang és l\'ordre del major menor no nul. Si el determinant d\'ordre 3 s\'' +
        'anul·la, es baixa als menors d\'ordre 2; si algun no s\'anul·la, el rang és 2.' +
        ' Si tots s\'anul·len i la matriu no és nul·la, el rang és 1.';
    } else if (q === 12) {
      c.tipo = 'opcion';
      c.enunciado = 'Estàs calculant el rang per menors orlats i trobes un menor d\'ordre ' +
        '2 no nul, però <b>tots</b> els seus orlats d\'ordre 3 s\'anul·len. Quina conclusió ' +
        'treus?';
      b = baraja(rnd, [
        'El rang és exactament 2.',
        'El rang és 3.',
        'Cal provar amb un altre menor d\'ordre 2.',
        'No es pot concloure res.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Aquest és just el criteri dels orlats: si un menor d\'ordre ' + K('h') +
        ' no és nul i <b>tots</b> els menors d\'ordre ' + K('h+1') + ' que ho contenen s\'anul·len, ' +
        'el rang és ' + K('h') + '. No fa falta mirar els altres menors.';
      c.chk = { clase: 'opcion' };
    } else if (q === 13) {
      c.tipo = 'num';
      var a13 = dadoNoCero(rnd, 1, 3);
      /* |A| = a13·k + b13, con raíz entera porque b13 es múltiplo de a13 */
      var b13 = a13 * dado(rnd, -3, 3);
      c.enunciado = 'Per a quin valor ' + K('k') + ' <b>no</b> existeix la inversa d\'una ' +
        'matriu el determinant val de la qual ' + K((a13 === 1 ? 'k' : a13 + 'k') +
        (b13 > 0 ? '+' + b13 : (b13 || ''))) + '? (Escriu el valor de ' + K('k') + '.)';
      c.tex = '|A| = ' + (a13 === 1 ? 'k' : a13 + 'k') + (b13 > 0 ? '+' + b13 : (b13 || ''));
      c.sol = new Frac(-b13, a13);
      c.chk = { clase: 'raiz', a: a13, b: b13 };
      c.explicacion = 'No hi ha cap inversa exactament quan ' + K('|A| = 0') + '. S\'està resolent ' +
        K((a13 === 1 ? 'k' : a13 + 'k') + (b13 > 0 ? '+' + b13 : (b13 || '')) + ' = 0') + ' surt ' +
        K('k = ' + FT(new Frac(-b13, a13))) + '. Per a qualsevol altre valor la matriu sí que és regular.';
    } else if (q === 14) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -3, 3);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'De la <b>matriu dels adjunts</b> ' + K('\\operatorname{Adj}(A)') + ', ' +
        'quin número ocupa la fila ' + (i + 1) + ' i la columna ' + (j + 1) + '?';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().matAdjuntos(A).a[i][j];
      c.chk = { clase: 'adjM', A: A, i: i, j: j };
      c.explicacion = 'En el lloc (' + (i + 1) + ', ' + (j + 1) + ') de ' +
        K('\\operatorname{Adj}(A)') + ' va l\'adjunt ' + K(texAdj(i, j)) + ' de l\'element que ocupa ' +
        'aquest mateix lloc en ' + K('A') + '. Només en <b>transposar</b> canvien de lloc.';
    } else {
      c.tipo = 'num';
      A = matRegular(rnd, 2, -4, 4);
      i = dado(rnd, 0, 1); j = dado(rnd, 0, 1);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calcula ' + K('A^{-1}') + ' per determinants i escriu l\'element de la fila ' +
        (i + 1) + ' i la columna ' + (j + 1) + '. Dona la <b>fracció exacta</b>.';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().inversaDet(A).inv.a[i][j];
      c.chk = { clase: 'inversa', A: A, i: i, j: j };
      c.explicacion = 'Amb ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' surt ' +
        K('A^{-1} = ' + alg().matTex(alg().inversaDet(A).inv)) + ', l\'element del qual (' + (i + 1) + ', ' +
        (j + 1) + ') és ' + K(FT(alg().inversaDet(A).inv.a[i][j])) + '. Les fraccions es deixen ' +
        'exactes: un decimal arrodonit no compleix ' + K('A\\cdot A^{-1} = I') + '.';
    }
    if (c.tipo === 'num') { c.solTxt = numTxt(c.sol); c.solTex = FT(c.sol); }
    else { c.solTxt = LETRAS[c.correcta] + ') ' + c.opciones[c.correcta]; }
    return c;
  }

  /* Corrige una respuesta (texto libre) contra la cuestión. */
  function corrigeQ(c, texto) {
    var s = String(texto === undefined || texto === null ? '' : texto).trim().toLowerCase();
    if (s === '') return null;
    if (c.tipo === 'opcion') {
      var k = LETRAS.indexOf(s.charAt(0));
      if (k < 0 || k >= c.opciones.length) return null;
      return k === c.correcta;
    }
    var r = leeNumero(s);
    if (r === null) return null;
    return igF(r, c.sol);
  }

  /* Regla de Sarrus, reescrita.  El .tex que devuelve el núcleo une
     los VALORES de los seis productos con ' + ' a secas y saca cosas
     como «( 45 + 5 + − 40 )», además de poner paréntesis al sustraendo
     aunque sea positivo («− 89 − ( 95 )»). Es el defecto grave de seis
     estados del entrenador. Se conserva la primera línea —los
     productos, que ya vienen con sus paréntesis— y se rehacen las dos
     siguientes con S.sumandosTex y S.parNegTex, los helpers únicos del
     núcleo: todo sumando negativo va entre paréntesis, «45 + 5 + (−40)».
     Se hace aquí, en el módulo, para no tocar el núcleo compartido. */
  function sarrusTex(sr) {
    var l1 = String(sr.tex).split('\\\\')[0];
    var vp = sr.positivos.map(function (t) { return FT(t.valor); });
    var vn = sr.negativos.map(function (t) { return FT(t.valor); });
    return l1 + '\\\\' +
      '&= \\left(' + S.sumandosTex(vp) + '\\right) - \\left(' + S.sumandosTex(vn) + '\\right) \\\\' +
      '&= ' + FT(sr.sumaPositivos) + ' - ' + S.parNegTex(FT(sr.sumaNegativos)) +
      ' = ' + FT(sr.total) + '\\end{aligned}';
  }

  /* Cola del único aviso de instrucciones de la autoevaluación. */
  var AE_CORRIGE = 'Quan tinguis les quinze, prem <b>Corregeix-ho tot</b>: fins llavors ' +
    'no es mostra cap correcció, que això és un test i no un entrenador.';

  R.autoevaluacion = function (node) {
    return S.shell(node, 'Autoavaluació del tema',
      'Quinze qüestions, una per cada apartat del tema, en el mateix ordre que els apartats. Unes ' +
      'són d\'<b>opció múltiple</b> (contesta amb la lletra: <code>a</code>, <code>b</code>, ' +
      '<code>c</code> o <code>d</code>) i unes altres de <b>resposta numèrica</b> (contesta amb un ' +
      'número: <code>-3</code>, <code>0,5</code> o <code>-1/3</code>, sempre en fracció ' +
      'exacta). Prem <b>Desa la resposta</b> en cadascuna, mou-te amb <b>Desa i següent</b> i ' +
      '<b>Anterior</b>, i quan les tinguis totes prem <b>Corregeix-ho tot</b>: aquí apareix la ' +
      'puntuació i, per a cada fallada, l\'explicació i l\'apartat que cal repassar.',
      [
        { id: 'semilla', label: 'Llavor del test', type: 'number', min: 1, max: 999, value: 1, ancho: '9rem' },
        { id: 'n', label: 'Qüestió núm. (1 a 15)', type: 'number', min: 1, max: 15, value: 1, ancho: '11rem' },
        { id: 'resp', label: 'La teva resposta', type: 'text', value: '', ancho: '11rem', place: 'a   o   -1/3' },
        {
          id: 'guarda', label: 'Desa la resposta', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            if (api && api.run) api.run();
          }
        },
        {
          id: 'siguiente', label: 'Desa i següent', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            var k = ent(c.n.value, 1, 15, 1);
            c._resAE[k] = String(c.resp.value || '');
            c.n.value = String(Math.min(15, k + 1));
            c.resp.value = c._resAE[ent(c.n.value, 1, 15, 1)] || '';
            if (api && api.run) api.run();
          }
        },
        {
          id: 'anterior', label: 'Anterior', type: 'button',
          click: function (c, api) {
            var k = ent(c.n.value, 1, 15, 1);
            if (!c._resAE) c._resAE = {};
            c._resAE[k] = String(c.resp.value || '');
            c.n.value = String(Math.max(1, k - 1));
            c.resp.value = c._resAE[ent(c.n.value, 1, 15, 1)] || '';
            if (api && api.run) api.run();
          }
        },
        {
          id: 'corrige', label: 'Corregeix-ho tot', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            if (!c._verAE) c._corrAE = JSON.parse(JSON.stringify(c._resAE));
            c._verAE = true;
            if (api && api.run) api.run();
          }
        },
        {
          id: 'reinicia', label: 'Comença de nou', type: 'button',
          click: function (c, api) {
            c._resAE = {}; c._verAE = false; c._corrAE = null; c.n.value = '1'; c.resp.value = '';
            if (api && api.run) api.run();
          }
        },
        chips([
          { txt: 'Test 1 · des del principi', tip: 'la sèrie per omissió', set: { semilla: 1, n: 1, resp: '' } },
          { txt: 'Test 2', tip: 'altres quinze qüestions', set: { semilla: 2, n: 1, resp: '' } },
          { txt: 'Test 3', tip: 'una tercera sèrie', set: { semilla: 3, n: 1, resp: '' } },
          { txt: 'Ves a la qüestió 5', tip: 'menor complementari', set: { semilla: 1, n: 5, resp: '' } },
          { txt: 'Ves a la qüestió 8', tip: 'determinant d\'ordre 4', set: { semilla: 1, n: 8, resp: '' } },
          { txt: 'Ves a la qüestió 12', tip: 'menors orlats', set: { semilla: 1, n: 12, resp: '' } },
          { txt: 'Ves a la qüestió 15', tip: 'inversa per determinants', set: { semilla: 1, n: 15, resp: '' } }
        ])
      ],
      safe(function (v, ctl) {
        var semilla = ent(v.semilla, 1, 999, 1);
        var idx = ent(v.n, 1, 15, 1);
        /* al cambiar de semilla el test es otro: se borran las respuestas */
        if (ctl._semAE !== undefined && ctl._semAE !== semilla) {
          ctl._resAE = {}; ctl._verAE = false; ctl._corrAE = null;
          ctl.resp.value = ''; v.resp = '';
        }
        var res = ctl._resAE || (ctl._resAE = {});
        /* al cambiar de cuestión a mano, la casilla muestra lo guardado */
        if (ctl._semAE === semilla && ctl._idxAE !== idx) {
          ctl.resp.value = res[idx] || ''; v.resp = ctl.resp.value;
        }
        ctl._semAE = semilla; ctl._idxAE = idx;
        /* la casilla cuenta para la cuestión actual; tras corregir, la
           corrección queda fija */
        var base = ctl._verAE && ctl._corrAE ? ctl._corrAE : res, vivo = {}, kk;
        for (kk in base) if (Object.prototype.hasOwnProperty.call(base, kk)) vivo[kk] = base[kk];
        if (!ctl._verAE && String(v.resp || '').trim() !== '') vivo[idx] = String(v.resp);

        var c = generaCuestion(idx, semilla);
        var h = '';
        h += titulo('Qüestió ' + idx + ' de 15 · apartat ' + c.apartado + ' \u00B7 ' + c.tema);
        h += parrafo(c.enunciado);
        if (c.tex) h += caja('Dades', c.tex);
        if (c.tipo === 'opcion') {
          var lista = '<div class="detf-opciones detd-opciones">';
          c.opciones.forEach(function (o, k) {
            lista += '<div class="detf-opcion detd-opcion"><b>' + LETRAS[k] + ')</b> ' + o + '</div>';
          });
          h += lista + '</div>';
          /* Un solo aviso con TODA la instrucción: antes había dos cajas
             naranjas a la vez y no se sabía cuál era la acción
             (auditoría: autoevaluacion D1).                          */
          h += aviso('Contesta amb la <b>lletra</b> de l\'opció (<code>a</code>, <code>b</code>, ' +
            '<code>c</code> o <code>d</code>) i prem <b>Desa la resposta</b>. ' + AE_CORRIGE);
        } else {
          h += aviso('Contesta amb un <b>nombre</b>: <code>-3</code>, <code>0,5</code> o ' +
            '<code>-1/3</code>. Les fraccions, exactes. Prem <b>Desa la resposta</b>. ' + AE_CORRIGE);
        }
        var guardada = vivo[idx];
        if (ctl._verAE) {
          /* ya corregido: la tabla de abajo recoge todas las respuestas */
        } else if (guardada !== undefined && String(guardada).trim() !== '') {
          h += pista('Resposta desada per a aquesta qüestió: <b>' + S.esc(String(guardada)) +
            '</b>. Pots canviar-la i tornar a desar.');
        } else {
          h += pista('Encara no has guardat cap resposta per a aquesta qüestió.');
        }

        /* estado de las quince */
        var estado = [], k2, cq, ok, contestadas = 0;
        for (k2 = 1; k2 <= 15; k2++) {
          cq = generaCuestion(k2, semilla);
          ok = corrigeQ(cq, vivo[k2]);
          if (ok !== null) contestadas++;
          estado.push(ok);
        }
        h += parrafo('Portes <b>' + contestadas + '</b> de <b>15</b> qüestions contestades.');

        if (!ctl || !ctl._verAE) {
          h += S.kvs([
            'qüesti\u00F3 = <b>' + idx + ' de 15</b>',
            'apartat = <b>' + c.apartado + '</b>',
            'tipus = <b>' + (c.tipo === 'opcion' ? 'opció múltiple' : 'resposta numèrica') + '</b>',
            'respostes = <b>' + contestadas + '</b>',
            'llavor = <b>' + semilla + '</b>'
          ]);
          return h;
        }

        /* ---- corrección final ---- */
        var aciertos = 0;
        estado.forEach(function (x) { if (x === true) aciertos++; });
        h += titulo('Correcció i puntuació');
        h += pista('La correcció és de les respostes que tenies en prémer <b>Corregeix-ho tot</b>. Per repetir el test, prem <b>Comença de nou</b> o canvia la llavor.');
        h += figPuntuacion(estado);
        var nota = Math.round(1000 * aciertos / 15) / 100;
        h += S.resultado(K('\\text{' + aciertos + ' de 15}') + ' \u00B7 nota ' + S.etq(nota, 2),
          'resultat de l\'autoavaluació');
        if (aciertos === 15) {
          h += bien('<b>Quinze de quinze.</b> Tens el tema per la mà: determinants, rang, ' +
            'adjunts i inversa.');
        } else if (aciertos * 2 >= 15) {
          h += bien('<b>Aprovat</b>, però mira a baix les fallades: cadascun et diu quin apartat ' +
            'convé repassar.');
        } else {
          h += mal('<b>Toca repassar.</b> A baix tens, qüestió a qüestió, què ' +
            'vas fallar i per què.');
        }

        var filasR = [];
        for (k2 = 1; k2 <= 15; k2++) {
          cq = generaCuestion(k2, semilla);
          ok = estado[k2 - 1];
          filasR.push([
            String(k2),
            cq.apartado + ' \u00B7 ' + cq.tema,
            ok === null ? '<i>sense contestar</i>' : S.esc(String(vivo[k2])),
            cq.solTxt,
            ok === true ? '<b class="ap-ok">bé</b>' : (ok === false ? '<b class="ap-ko">malament</b>' : '<b>\u2013</b>')
          ]);
        }
        h += S.tabla(['N\u00BA', 'Apartat', 'La teva resposta', 'Resposta correcta', 'Resultat'], filasR);

        var hayFallos = false;
        for (k2 = 1; k2 <= 15; k2++) {
          ok = estado[k2 - 1];
          if (ok === true) continue;
          hayFallos = true;
          cq = generaCuestion(k2, semilla);
          h += titulo('Qüestió ' + k2 + (ok === null ? ' · sense contestar' : ' \u00B7 error'));
          h += parrafo(cq.enunciado);
          if (cq.tex) h += caja('Dades', cq.tex);
          h += parrafo('<b>Resposta correcta:</b> ' + cq.solTxt);
          h += parrafo('<b>Per què:</b> ' + cq.explicacion);
          h += ref('Repassa l\'<b>apartat ' + cq.apartado + '</b>: ' + cq.tema + '.');
          if (cq.chk && cq.chk.clase === 'inversa') {
            h += parrafo('Pots ajudar-te amb l\'applet <b>Inversa per determinants, pas a pas</b>.');
          } else if (cq.chk && (cq.chk.clase === 'adjunto' || cq.chk.clase === 'adjM' || cq.chk.clase === 'menor')) {
            h += parrafo('Pots ajudar-te amb l\'applet <b>Construcció de la matriu dels adjunts</b>.');
          }
        }
        if (!hayFallos) {
          h += bien('No hi ha cap fallada a explicar. Prova amb una altra llavor per a un test nou.');
        }
        h += S.kvs([
          'encerts = <b>' + aciertos + ' de 15</b>',
          'nota = <b>' + S.etq(nota, 2) + '</b>',
          'respostes = <b>' + contestadas + '</b>',
          'sense contestar = <b>' + (15 - contestadas) + '</b>',
          'llavor = <b>' + semilla + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     Gancho de pruebas: permite a los tests generar ejercicios y
     cuestiones y comprobar la solución declarada contra el motor.
     ================================================================== */
  S.fTest = {
    ejercicio: generaEjercicio,
    cuestion: generaCuestion,
    corrige: corrigeQ,
    modelo: respuestaModelo,
    tipos: TIPOS.map(function (t) { return t.id; }),
    dificultades: ['facil', 'media', 'dificil'],
    apartados: APS.map(function (a) { return a.ap; }),
    azar: mulberry32
  };

  window.DET.extraF = true;
  if (S.monta) S.monta();
})();
