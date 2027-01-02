/* =====================================================================
   det-applets-c.js · Módulo C del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-c.js

   Cubre los archivos 05, 06 y 07 del tema:

     05  Menor complementario de un elemento.
     06  Adjunto de un elemento (tablero de signos).
     07  Desarrollo de un determinante por los adjuntos de una línea.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (8)
   ---------------------------------------------------------------------
     menorComp            El menor complementario α_ij: se tacha la fila i
                          y la columna j enteras y queda resaltada la
                          submatriz que sobrevive, con su determinante.
     tablaMenores         Los n² menores complementarios colocados en la
                          posición del elemento al que corresponden; al
                          pulsar uno se resalta su submatriz de origen.
     signos               El tablero de signos (−1)^(i+j), de orden 2 a 5,
                          con el cálculo de i+j y un pequeño reto.
     adjunto              A_ij = (−1)^(i+j)·α_ij en cadena visual: el
                          signo multiplica al MENOR, nunca al elemento.
     comparaMenorAdjunto  Menor y adjunto lado a lado, con la tabla de las
                          n² posiciones marcando dónde α_ij = A_ij y dónde
                          A_ij = −α_ij.
     desarrollo           Desarrollo por los adjuntos de una línea (orden 3
                          a 5), término a término, con el total.
     eligeLinea           Ceros y coste de cada una de las 2n líneas, mejor
                          línea recomendada y comprobación de que las 2n
                          dan el mismo determinante.
     filaAjena            La suma de los elementos de una línea por los
                          adjuntos de OTRA vale 0; con i = k vale |A|.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo  det-applets.js       (window.DET)
     · la capa    det-applets-alg.js   (álgebra matricial exacta)
     · la capa    det-applets-det.js   (álgebra de determinantes)

   De la capa de determinantes se usan literalmente, sin reimplementar
   nada: subMat, menorComp, signoAdj, adjunto, matAdjuntos, desarrollo,
   mejorLinea, tableroSignos, detTex, numTxtDet, parTxtDet.
   De la capa matricial: parseMat, matTex, matTxt, Mat, det, matTrans,
   fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, altoDibujado, txt, line, rect, circle,
   poly, parNegTex, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Índices SIEMPRE en base 1 en todo lo que ve el alumno; a la capa se
      le pasan en base 0 (restando 1 justo al llamar).
   2. Aritmética exacta con DET.Frac (BigInt). La coma flotante solo se
      usa para colocar píxeles.
   3. Dentro de un <svg> no hay LaTeX: los <text> llevan texto llano con
      Unicode (subíndices ₁₂₃, ·, ×, −, ≠). Las fórmulas van fuera.
   4. Coma decimal y signo menos U+2212; nunca «+ −3», sino «+ (−3)».
   5. Figuras de 700 px de ancho como mínimo, celdas de 25 px, rótulos de
      16 px o más en negrita; el alto se deriva de lo dibujado con
      DET.altoDibujado, así que no queda margen inferior vacío.
   6. Toda cuenta va dentro de safe(): ninguna entrada mala rompe la
      página y los avisos no se acumulan (se reescribe la salida entera
      en cada recálculo).

   Clases CSS: las «.detc-» que ya trae det-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var M = window.DET;
  if (!M) {
    if (window.console && console.error) {
      console.error('determinants det-applets-c.js necessita det-applets.js carregat abans.');
    }
    return;
  }

  var R = M.registry;
  var K = M.K, KD = M.KD, COL = M.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las capas de álgebra: si falta alguna, aviso claro. */
  function capa() {
    if (!M.parseMat || !M.det) {
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (det-applets-alg.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
    }
    if (!M.menorComp || !M.desarrollo || !M.mejorLinea) {
      throw Error('No s\'ha carregat la capa de determinants (det-applets-det.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
    }
    return M;
  }

  function FT(f) { return capa().fracTex(f, true); }          /* fracción en TeX  */
  function NT(f) { return capa().numTxtDet(f); }              /* texto llano      */
  function PT(f) { return capa().parTxtDet(f); }              /* «(−3)» si es < 0 */
  function cero(f) { return f.n === 0n; }
  function neg(f) { return f.n < 0n; }
  function igual(a, b) { return a.cmp(b) === 0; }

  /* Subíndices Unicode: sub(12) -> «₁₂». Solo para los <text> del SVG. */
  var SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    return String(n).split('').map(function (c) {
      var d = '0123456789'.indexOf(c);
      return d >= 0 ? SUB[d] : c;
    }).join('');
  }
  /* Nombres en texto llano (SVG) y en TeX (fuera del SVG), base 1. */
  function aTxt(i1, j1) { return 'a' + sub(i1) + sub(j1); }
  function ATxt(i1, j1) { return 'A' + sub(i1) + sub(j1); }
  function alfaTxt(i1, j1) { return '\u03b1' + sub(i1) + sub(j1); }
  function aTex(i1, j1) { return 'a_{' + i1 + j1 + '}'; }
  function ATex(i1, j1) { return 'A_{' + i1 + j1 + '}'; }
  function alfaTex(i1, j1) { return '\\alpha_{' + i1 + j1 + '}'; }
  function signoTxt(s) { return s === 1 ? '+' : '\u2212'; }

  /* Piezas de salida con las clases del módulo. */
  function caja(label, tex) { return '<div class="detc-caja">' + M.expr(label, tex) + '</div>'; }
  function parrafo(html) { return '<p class="detc-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detc-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detc-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detc-pista"><b>Pista:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="detc-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="detc-mal">' + html + '</p>'; }

  /* Botones de escenario con nombre. */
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

  /* Cualquier error se convierte en un aviso amable DENTRO del applet.
     Como la salida se reescribe entera, los avisos no se acumulan. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detc-err">No hi ha res a mostrar encara: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad detc-err">' + M.esc(m) + '</div>';
      }
    };
  }

  /* ------------------------------------------------------------------
     Lectura de matrices CUADRADAS con límites de orden y avisos
     didácticos. Se apoya en M.parseMat (espacios, comas, «;», saltos de
     línea, enteros, decimales con coma y fracciones).
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Escriu la matriu per files, amb els elements separats per espais i files ' +
    'separades per «;» o per un salt de línia. Exemple copiable: <code>2 -1 3; 0 4 1; 5 2 -2</code>. ' +
    'Valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) i fraccions (<code>1/2</code>).';

  function leeCuad(txtIn, minN, maxN) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu una matriu quadrada per files, separant els elements amb espais i les ' +
        'files amb «;» o amb un salt de línia. Per exemple: 2 -1 3; 0 4 1; 5 2 -2.');
    }
    var A = capa().parseMat(s);
    if (A.f !== A.c) {
      throw Error('Només les matrius QUADRADES tenen determinant, i has escrit una de ' +
        A.f + '×' + A.c + '. Posa el mateix nombre de files que de columnes, per exemple ' +
        '2 -1 3; 0 4 1; 5 2 -2.');
    }
    if (A.f < minN) {
      throw Error('Aquest applet necessita un ordre de ' + minN + ' com a mínim i has escrit una matriu d\'' +
        'ordre ' + A.f + '. Afegeix files i columnes, per exemple 2 -1 3; 0 4 1; 5 2 -2.');
    }
    if (A.f > maxN) {
      throw Error('Aquest applet treballa fins a l\'ordre ' + maxN + ' i has escrit una matriu d\'ordre ' +
        A.f + '. Suprimeix alguna fila i alguna columna: amb ordre ' + maxN + ' o menys tot es veu gran ' +
        'i llegible en la pantalla.');
    }
    return A;
  }

  /* Índice base 1 leído de un control, con aviso si se sale de la matriz. */
  function leeIndice(valor, n, nombre) {
    var k = parseInt(String(valor), 10);
    if (!isFinite(k)) {
      throw Error('El nombre de ' + nombre + ' ha de ser un enter entre 1 i ' + n + '.');
    }
    if (k < 1 || k > n) {
      throw Error('La matriu és d\'ordre ' + n + ', així que la ' + nombre + ' ha d\'estar entre 1 i ' + n +
        ' (has demanat la ' + nombre + ' ' + k + '). Recorda que les files i les columnes es numeren ' +
        'des d\'1.');
    }
    return k;
  }

  /* Tipo de línea normalizado a partir de un desplegable. */
  function leeTipo(valor) {
    var t = String(valor === undefined ? 'fila' : valor).toLowerCase();
    if (t.indexOf('col') === 0) return 'columna';
    return 'fila';
  }

  function aleatorio(n) { return Math.floor(Math.random() * n); }

  /* ==================================================================
     1 · figuras
     Todas cierran con fig(), que deriva el alto de lo dibujado con
     DET.altoDibujado: nunca queda margen inferior vacío ni dibujo
     cortado, ni en orden 5 con los 25 menores.
     ================================================================== */

  /* Anchura aproximada de un rótulo, para que nada se salga del marco.
     Se mide carácter a carácter porque los rótulos del módulo mezclan
     cifras, subíndices Unicode, espacios y signos: con un único 0,62 em
     para todo se sobreestimaban las cadenas con muchos espacios y se
     infravaloraban las de mayúsculas anchas. Los factores están tomados
     con holgura sobre la fuente en negrita del tema. */
  var ANW_ANCHO = 'ABCDEFGHKMNOPQRSUVWXYZmw\u03b1';   /* letras anchas */
  var ANW_ESTRECHO = 'ijlt.,;:\'\u00b7|!';              /* letras finas  */
  function anW1(c) {
    if (c === ' ') return 0.30;
    if (SUB.indexOf(c) >= 0) return 0.40;              /* subíndices ₀…₉ */
    if (ANW_ESTRECHO.indexOf(c) >= 0) return 0.34;
    if (ANW_ANCHO.indexOf(c) >= 0) return 0.72;
    if (c === '\u2260') return 0.78;                    /* «≠» va holgado */
    if (c === '\u2212' || c === '-' || c === '+' || c === '=') return 0.62;
    return 0.60;
  }
  function anW(s, sz) {
    var t = String(s === null || s === undefined ? '' : s), w = 0, q;
    for (q = 0; q < t.length; q++) w += anW1(t.charAt(q));
    /* nunca por debajo de 0,62 em de media por carácter: la reserva de
       sitio ha de quedar siempre del lado holgado */
    return Math.max(w, t.length * 0.62) * sz;
  }

  /* Un rótulo llano partido en como mucho dos líneas, cortando por el
     espacio que deje las dos mitades más parejas. Sirve para que el
     carril de rótulos de fila no se coma el ancho de la figura. */
  function dosLineas(s, sz, maxW) {
    var t = String(s === null || s === undefined ? '' : s);
    if (t === '' || anW(t, sz) <= maxW) return [t];
    var pos = [], k = t.indexOf(' ');
    while (k >= 0) { pos.push(k); k = t.indexOf(' ', k + 1); }
    if (!pos.length) return [t];
    var obj = t.length / 2, mejor = pos[0], q;
    for (q = 1; q < pos.length; q++) {
      if (Math.abs(pos[q] - obj) < Math.abs(mejor - obj)) mejor = pos[q];
    }
    return [t.slice(0, mejor), t.slice(mejor + 1)];
  }

  /* Texto de SVG que puede contener «≠».

     Dos problemas comprobados en la página del tema, donde los <text>
     del SVG heredan la pila «system-ui»:
       1) esa pila no trae el glifo U+2260 y el navegador lo sintetiza
          como un «=» con una barra montada al lado, que además pisa el
          carácter siguiente («i ≠k» se leía «i ⧸=k»);
       2) el par «≠ k» quedaba sin separación medida.
     Solución: el «≠» va en su PROPIO <text>, con holgura medida a los
     dos lados y con una familia tipográfica que sí tiene el glifo
     (DejaVu / Liberation / Arial, presentes en Linux, Windows y macOS).
     Así el carácter sigue estando en el texto (lectores de pantalla y
     copiar-pegar) y se ve bien. Sin «≠» se comporta como M.txt. */
  var FAM_NEQ = 'DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif';
  function txtN(x, y, s, o) {
    var t = String(s === null || s === undefined ? '' : s);
    if (t.indexOf('\u2260') < 0) return M.txt(x, y, t, o);
    o = o || {};
    var sz = o.size || 18;
    var hol = Math.max(7, sz * 0.36);                  /* aire a cada lado */
    var wNe = anW('\u2260', sz);
    var trozos = t.split('\u2260').map(function (u) { return u.replace(/\s+/g, ' ').trim(); });
    var total = 0, q;
    for (q = 0; q < trozos.length; q++) total += anW(trozos[q], sz);
    total += (trozos.length - 1) * (wNe + 2 * hol);
    var an = o.anchor || 'middle';
    var xc = (an === 'start') ? x : (an === 'end' ? x - total : x - total / 2);
    var op = {}, kk;
    for (kk in o) { if (Object.prototype.hasOwnProperty.call(o, kk)) op[kk] = o[kk]; }
    op.anchor = 'start';
    var out = '';
    for (q = 0; q < trozos.length; q++) {
      if (trozos[q] !== '') out += M.txt(xc, y, trozos[q], op);
      xc += anW(trozos[q], sz);
      if (q < trozos.length - 1) {
        var opN = {}, k2;
        for (k2 in op) { if (Object.prototype.hasOwnProperty.call(op, k2)) opN[k2] = op[k2]; }
        opN.family = FAM_NEQ;
        out += M.txt(xc + hol, y, '\u2260', opN);
        xc += wNe + 2 * hol;
      }
    }
    return out;
  }

  /* Marco + alto derivado del contenido (margen inferior fijo de 26 px). */
  function fig(body, W, label, cap) {
    var H = Math.ceil(M.altoDibujado(body)) + 26;
    var marco = M.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return M.svgWrap(marco + body, W, H, label, cap);
  }

  /* Celda con datos de posición (base 1) para poder pulsarla. */
  function celda(x, y, w, h, fill, stroke, sw, i1, j1) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw +
      '" data-cel-i="' + i1 + '" data-cel-j="' + j1 + '" style="cursor:pointer"/>';
  }

  /* Delegación de clic: al pulsar una celda se mueven los controles i, j.
     Se instala UNA sola vez por applet (el nodo de salida no se cambia,
     solo su innerHTML). */
  function instalaClic(api, campoI, campoJ) {
    var out = api && api.out;
    if (!out || out._detcClic || !out.addEventListener) return;
    out._detcClic = true;
    out.addEventListener('click', function (ev) {
      var t = ev.target, i = null, j = null, g = 0;
      while (t && g < 4) {
        if (t.getAttribute) {
          var vi = t.getAttribute('data-cel-i'), vj = t.getAttribute('data-cel-j');
          if (vi !== null && vj !== null) { i = vi; j = vj; break; }
        }
        t = t.parentNode; g++;
      }
      if (i === null) return;
      if (campoI && api.ctl[campoI]) {
        api.ctl[campoI].value = i;
        if (typeof api.ctl[campoI]._sincroniza === 'function') api.ctl[campoI]._sincroniza();
      }
      if (campoJ && api.ctl[campoJ]) {
        api.ctl[campoJ].value = j;
        if (typeof api.ctl[campoJ]._sincroniza === 'function') api.ctl[campoJ]._sincroniza();
      }
      api.run();
    });
  }

  /* ------------------------------------------------------------------
     FIGURA 1 · la matriz con una fila y una columna tachadas.
     o = { fila, col        índices BASE 0 que se tachan (o null)
           lineaTipo, linea  línea resaltada (base 0) para el desarrollo
           marca:[[i,j],…]   celdas destacadas (base 0)
           titulo, pie, notas:[texto], label, cap, clic }
     ------------------------------------------------------------------ */
  function figMatriz(A, o) {
    o = o || {};
    var n = A.f, m = A.c, i, j;
    var cw = o.cw || 96, ch = o.ch || 66;
    var x0 = 176, y0 = 118, dx = 6, dy = 8;

    /* Se miden antes todos los rótulos que van a la derecha de la matriz
       o centrados debajo de una columna, para que el marco dé de sí. */
    var rotFila = (o.fila !== undefined && o.fila !== null)
      ? 'fila ' + (o.fila + 1) + ' ratllada' : null;
    var rotLinF = (o.lineaTipo === 'fila' && o.linea !== undefined && o.linea !== null)
      ? 'fila ' + (o.linea + 1) + ': el desenvolupament' : null;
    var rotCol = (o.col !== undefined && o.col !== null)
      ? 'columna ' + (o.col + 1) + ' ratllada' : null;
    var rotLinC = (o.lineaTipo === 'columna' && o.linea !== undefined && o.linea !== null)
      ? 'columna ' + (o.linea + 1) + ': el desenvolupament' : null;

    /* ----------------------------------------------------------------
       DOS CARRILES a la derecha de la matriz, con x propia cada uno:

         carril 1 (pegado a la matriz)  los rótulos que señalan UNA fila
                                       concreta (la tachada, la del
                                       desarrollo): van a la altura de su
                                       fila, partidos en dos líneas si son
                                       largos, y nunca se solapan entre sí.
         carril 2 (más a la derecha)    las notas, apiladas y centradas
                                       verticalmente frente a la matriz.

       Antes las notas y los rótulos de fila compartían la misma x
       (x0 + m·cw + 22) y se pisaban en cuanto coincidía la altura: era el
       defecto grave común a menorComp, tablaMenores, adjunto,
       comparaMenorAdjunto, desarrollo, eligeLinea y filaAjena.
       ---------------------------------------------------------------- */
    var SZR = 18, SZN = 18, PASO = 34, MAXROT = 176;
    var carril1 = [];
    if (rotFila) {
      carril1.push({
        lin: dosLineas(rotFila, SZR, MAXROT), col: COL.rojo,
        y: y0 + o.fila * ch + ch / 2 + 6
      });
    }
    if (rotLinF) {
      carril1.push({
        lin: dosLineas(rotLinF, SZR, MAXROT), col: COL.naranja,
        y: y0 + o.linea * ch + ch * 0.66
      });
    }
    /* si dos rótulos de fila cayeran demasiado juntos, el segundo baja */
    carril1.sort(function (p, q) { return p.y - q.y; });
    for (i = 1; i < carril1.length; i++) {
      var minY = carril1[i - 1].y + (carril1[i - 1].lin.length > 1 ? 30 : 0) + 30;
      if (carril1[i].y < minY) carril1[i].y = minY;
    }

    var notas = (o.notas || []).filter(function (t) { return t !== null && t !== undefined && t !== ''; });
    var anchoRot = 0, anchoNot = 0;
    carril1.forEach(function (r) {
      r.lin.forEach(function (t) { anchoRot = Math.max(anchoRot, anW(t, SZR)); });
    });
    notas.forEach(function (t) { anchoNot = Math.max(anchoNot, anW(t, SZN)); });

    var xRot = x0 + m * cw + 20;                       /* carril 1 */
    var xNot = xRot + (anchoRot > 0 ? anchoRot + 28 : 0);  /* carril 2 */
    var W = Math.max(700, xRot + anchoRot + 24, xNot + anchoNot + 24);
    /* rótulos centrados debajo de una columna concreta */
    [[rotCol, o.col], [rotLinC, o.linea]].forEach(function (p) {
      if (!p[0]) return;
      W = Math.max(W, x0 + p[1] * cw + cw / 2 + anW(p[0], 18) / 2 + 24);
    });
    /* Título y pie van centrados en todo el ancho. Si son muy largos se
       parten en dos líneas en vez de estirar el marco hasta 1.400 px:
       con el marco a lo ancho de la columna, un viewBox desmesurado
       reduce la escala y las cifras de la matriz se ven diminutas. */
    var titLin = dosLineas(o.titulo || 'La matriu', 24, 840);
    var pieLin = o.pie ? dosLineas(o.pie, 19, 840) : [];
    titLin.forEach(function (t) { W = Math.max(W, anW(t, 24) + 60); });
    pieLin.forEach(function (t) { W = Math.max(W, anW(t, 19) + 60); });
    W = Math.ceil(W);
    var b = '';
    titLin.forEach(function (t, q) {
      b += txtN(W / 2, (titLin.length > 1 ? 34 : 46) + q * 32, t, {
        size: 24, weight: 'bold', fill: COL.azulOsc
      });
    });
    var marcadas = {};
    (o.marca || []).forEach(function (p) { marcadas[p[0] + ',' + p[1]] = true; });

    /* rótulos de columna y de fila, en BASE 1 */
    for (j = 0; j < m; j++) {
      var fuera = (o.col === j) || (o.lineaTipo === 'columna' && o.linea === j);
      b += M.txt(x0 + j * cw + cw / 2, y0 - 22, 'C' + sub(j + 1), {
        size: 20, weight: 'bold', fill: fuera ? COL.rojo : COL.gris
      });
    }
    for (i = 0; i < n; i++) {
      var fueraF = (o.fila === i) || (o.lineaTipo === 'fila' && o.linea === i);
      b += M.txt(x0 - 26, y0 + i * ch + ch * 0.66, 'F' + sub(i + 1), {
        size: 20, weight: 'bold', fill: fueraF ? COL.rojo : COL.gris, anchor: 'end'
      });
    }

    /* celdas */
    for (i = 0; i < n; i++) {
      for (j = 0; j < m; j++) {
        var tachada = (o.fila === i) || (o.col === j);
        var enLinea = (o.lineaTipo === 'fila' && o.linea === i) ||
          (o.lineaTipo === 'columna' && o.linea === j);
        var elegida = (o.fila === i && o.col === j);
        var destacada = !!marcadas[i + ',' + j];
        var fondo = '#ffffff', borde = COL.guia, gr = 1.6, tinta = COL.texto;
        if (tachada) { fondo = '#f1f3f5'; borde = '#cfd8dc'; tinta = '#90a4ae'; }
        else if (o.fila !== undefined && o.fila !== null) { fondo = '#eaf7ee'; borde = COL.verde; gr = 2.4; }
        if (enLinea) { fondo = '#fff4e0'; borde = COL.naranja; gr = 2.8; tinta = COL.texto; }
        if (destacada) { fondo = '#eaf7ee'; borde = COL.verde; gr = 2.8; }
        if (elegida) { fondo = '#fdecea'; borde = COL.rojo; gr = 3.2; tinta = COL.rojo; }
        b += celda(x0 + j * cw + dx, y0 + i * ch + dy / 2, cw - 2 * dx, ch - dy,
          fondo, borde, gr, i + 1, j + 1);
        b += M.txt(x0 + j * cw + cw / 2, y0 + i * ch + ch * 0.66, NT(A.a[i][j]), {
          size: 25, weight: 'bold', fill: tinta
        });
      }
    }

    /* tachado de la fila y de la columna elegidas */
    var xa = x0 + dx - 14, xb = x0 + m * cw - dx + 14;
    var ya = y0 + dy / 2 - 12, yb = y0 + n * ch - dy / 2 + 12;
    if (o.fila !== undefined && o.fila !== null) {
      var yl = y0 + o.fila * ch + ch / 2;
      b += M.line(xa, yl, xb, yl, COL.rojo, 4.2);
    }
    if (o.col !== undefined && o.col !== null) {
      var xl = x0 + o.col * cw + cw / 2;
      b += M.line(xl, ya, xl, yb, COL.rojo, 4.2);
      b += M.txt(xl, yb + 30, rotCol, {
        size: 18, weight: 'bold', fill: COL.rojo
      });
    }
    if (rotLinC) {
      b += M.txt(x0 + o.linea * cw + cw / 2, yb + 30, rotLinC, {
        size: 18, weight: 'bold', fill: COL.naranja
      });
    }

    /* CARRIL 1 · rótulos de fila, en su propia x y a la altura de su fila */
    var yRotFin = y0;
    carril1.forEach(function (r) {
      var y1 = r.y - (r.lin.length - 1) * 12;
      r.lin.forEach(function (t, q) {
        var yy = y1 + q * 24;
        b += M.txt(xRot, yy, t, {
          size: SZR, weight: 'bold', fill: r.col, anchor: 'start'
        });
        if (yy > yRotFin) yRotFin = yy;
      });
    });

    /* CARRIL 2 · notas, apiladas y centradas frente a la matriz */
    var altoNot = (notas.length - 1) * PASO;
    var yNot = y0 + Math.max(26, (n * ch - altoNot) / 2 + 6);
    notas.forEach(function (t, q) {
      b += txtN(xNot, yNot + q * PASO, t, {
        size: SZN, weight: 'bold', fill: COL.azulOsc, anchor: 'start'
      });
    });
    var yNotFin = notas.length ? yNot + altoNot : y0;

    var yPie = Math.max(yb + 66, y0 + n * ch + 66, yNotFin + 46, yRotFin + 46);
    pieLin.forEach(function (t, q) {
      b += txtN(W / 2, yPie + q * 28, t, { size: 19, weight: 'bold', fill: COL.gris });
    });
    return fig(b, W, o.label || 'Matriu', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 2 · rejilla de n×n casillas con varias líneas de texto en
     cada una. cel(i, j) -> { lineas:[…], col, fondo, borde }
     Sirve para los n² menores, para el tablero de signos y para el mapa
     de coincidencias entre menor y adjunto.
     ------------------------------------------------------------------ */
  function figRejilla(n, cel, o) {
    o = o || {};
    var cw = o.cw || 132, ch = o.ch || 100, i, j;
    var x0 = 150, y0 = 118;
    var W = Math.max(700, x0 + n * cw + 110,
      anW(o.titulo || 'Graella', 24) + 60, anW(o.pie, 19) + 60);
    var b = M.txt(W / 2, 46, o.titulo || 'Graella', { size: 24, weight: 'bold', fill: COL.azulOsc });
    for (j = 0; j < n; j++) {
      b += M.txt(x0 + j * cw + cw / 2, y0 - 22, 'C' + sub(j + 1), {
        size: 20, weight: 'bold', fill: COL.gris
      });
    }
    for (i = 0; i < n; i++) {
      b += M.txt(x0 - 22, y0 + i * ch + ch / 2, 'F' + sub(i + 1), {
        size: 20, weight: 'bold', fill: COL.gris, anchor: 'end'
      });
      for (j = 0; j < n; j++) {
        var c = cel(i, j) || {};
        var lin = c.lineas || [];
        b += celda(x0 + j * cw + 6, y0 + i * ch + 6, cw - 12, ch - 12,
          c.fondo || '#ffffff', c.borde || COL.guia, c.gr || 2, i + 1, j + 1);
        var alto = lin.length;
        for (var q = 0; q < alto; q++) {
          var tam = (q === 0 && o.primeraGrande !== false) ? (o.size1 || 21) : (o.size2 || 19);
          var yy = y0 + i * ch + ch / 2 - (alto - 1) * 15 + q * 30 + 7;
          b += M.txt(x0 + j * cw + cw / 2, yy, lin[q], {
            size: tam, weight: 'bold', fill: (q === 0 ? (c.col || COL.texto) : (c.col2 || COL.gris))
          });
        }
      }
    }
    var yFin = y0 + n * ch + 46;
    if (o.pie) b += M.txt(W / 2, yFin, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Graella de posicions', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 3 · cadena elemento → menor → signo → adjunto.
     pasos = [{ rot, valor, col, nota }]
     ------------------------------------------------------------------ */
  function figCadena(pasos, o) {
    o = o || {};
    var y = 110, h = 104, w = 176;
    var W = Math.max(700, 90 + pasos.length * 210,
      anW(o.titulo || 'De la matriu a l\'adjunt', 24) + 60,
      anW(o.igual, 22) + 60, anW(o.pie, 19) + 60);
    /* las notas van centradas bajo cada caja: la del último paso puede
       asomar por la derecha, así que también se mide */
    pasos.forEach(function (p, q) {
      if (p.nota) W = Math.max(W, 60 + q * 210 + w / 2 + anW(p.nota, 17) / 2 + 24);
      W = Math.max(W, 60 + q * 210 + w / 2 + anW(p.valor, 26) / 2 + 24);
    });
    var b = M.txt(W / 2, 46, o.titulo || 'De la matriu a l\'adjunt', {
      size: 24, weight: 'bold', fill: COL.azulOsc
    });
    pasos.forEach(function (p, q) {
      var x = 60 + q * 210;
      b += M.rect(x, y, w, h, p.fondo || '#f7fbff', p.col || COL.azul, { r: 12, sw: 2.6 });
      b += M.txt(x + w / 2, y + 36, p.rot, { size: 19, weight: 'bold', fill: p.col || COL.azul });
      b += M.txt(x + w / 2, y + 76, p.valor, { size: 26, weight: 'bold', fill: COL.texto });
      if (p.nota) {
        b += M.txt(x + w / 2, y + h + 32, p.nota, { size: 17, weight: 'bold', fill: COL.gris });
      }
      if (q < pasos.length - 1) {
        b += M.txt(x + w + 17, y + 62, '\u00d7', { size: 30, weight: 'bold', fill: COL.gris });
      }
    });
    /* la flecha del resultado */
    if (o.igual) {
      b += M.txt(W / 2, y + h + 92, o.igual, { size: 22, weight: 'bold', fill: COL.verde });
    }
    if (o.pie) b += M.txt(W / 2, y + h + 132, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Cadena de l\'adjunt', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 4 · barras horizontales (coste de cada línea).
     items = [{ etq, valor, col, nota }]
     ------------------------------------------------------------------ */
  function figBarras(items, o) {
    o = o || {};
    var maxv = 1;
    items.forEach(function (it) { maxv = Math.max(maxv, it.valor); });
    /* el rótulo de cada barra va a su derecha: se mide el más largo */
    var derecha = 150;
    items.forEach(function (it) {
      derecha = Math.max(derecha, 40 + anW(String(it.valor) + (it.nota ? '  ' + it.nota : ''), 19));
    });
    var izquierda = 150;
    items.forEach(function (it) { izquierda = Math.max(izquierda, 34 + anW(it.etq, 18)); });
    var x0 = izquierda, y0 = 106, dy = 62;
    var largo = 450;
    var W = Math.max(940, x0 + largo + derecha,
      anW(o.titulo || 'Comparació', 24) + 60, anW(o.pie, 19) + 60);
    largo = W - x0 - derecha;
    var b = M.txt(W / 2, 46, o.titulo || 'Comparació', { size: 24, weight: 'bold', fill: COL.azulOsc });
    items.forEach(function (it, q) {
      var y = y0 + q * dy;
      var w = Math.max(5, largo * it.valor / maxv);
      b += M.txt(x0 - 24, y + 30, it.etq, { size: 18, weight: 'bold', fill: COL.texto, anchor: 'end' });
      b += M.rect(x0, y, largo, 42, '#f4f8fb', COL.guia, { r: 8, sw: 1.4 });
      b += M.rect(x0, y, w, 42, it.col || COL.azul, 'none', { r: 8, op: 0.85 });
      b += M.txt(x0 + w + 16, y + 30, String(it.valor) + (it.nota ? '  ' + it.nota : ''), {
        size: 19, weight: 'bold', fill: it.col || COL.azul, anchor: 'start'
      });
    });
    var yFin = y0 + items.length * dy + 34;
    if (o.pie) b += M.txt(W / 2, yFin, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Barres comparatives', o.cap || '');
  }

  /* ------------------------------------------------------------------
     Escenarios con nombre, compartidos por varios applets.
     ------------------------------------------------------------------ */
  var ESC = {
    tres: '2 -1 3; 0 4 1; 5 2 -2',
    conCeros: '3 0 0; 1 2 -1; 4 0 5',
    cuatro: '1 2 0 3; 0 1 -1 2; 4 0 2 1; 3 1 0 -2',
    cuatroCeros: '2 0 0 1; 3 1 0 0; 0 4 2 -1; 1 0 0 3',
    cinco: '1 0 2 0 1; 0 3 0 1 2; 2 0 1 0 0; 0 1 0 4 1; 1 2 0 0 3',
    singular: '1 2 3; 2 4 6; 1 0 1',
    fracciones: '1/2 1 3; 2 -1/3 0; 1 4 2',
    identidad: '1 0 0; 0 1 0; 0 0 1',
    triangular: '2 5 -1; 0 3 4; 0 0 -2'
  };
  function multilinea(s) { return s.replace(/;\s*/g, '\n'); }

  /* Cabecera común: la matriz, su orden y su determinante. */
  function cabecera(A) {
    var d = capa().det(A);
    var h = caja('Matriu de partida, d\'ordre ' + A.f, capa().matTex(A));
    h += M.kvs([
      'ordre: <b>' + A.f + '</b>',
      'elements: <b>' + (A.f * A.c) + '</b>',
      'determinant: <b>' + M.esc(NT(d)) + '</b>'
    ]);
    return h;
  }

  /* ==================================================================
     2 · Archivo 05 · menor complementario
     ================================================================== */
  R.menorComp = function (node) {
    return M.shell(node, 'Menor complementari',
      'El <b>menor complementari</b> de l\'element ' + K('a_{ij}') + ', que s\'escriu ' + K('\\alpha_{ij}') +
      ', és el determinant de la matriu que queda en <b>suprimir la fila ' + K('i') + ' sencera i la ' +
      'columna ' + K('j') + ' sencera</b>. ' + EJEMPLO + ' Després tria la posició: mou els controls lliscants ' +
      'de <b>fila</b> i de <b>columna</b> o <b>prem directament una cel·la</b> de la figura. Les files i ' +
      'les columnes es numeren <b>des d\'1</b>: la cantonada de dalt a l\'esquerra és ' + K('a_{11}') + '.',
      [
        {
          id: 'A', label: 'Matriu quadrada (una fila per línia)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Fila i que es ratlla', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Columna j que es ratlla', type: 'range', min: 1, max: 5, step: 1, value: 3, ancho: '12rem' },
        { id: 'todos', label: 'Visualitza els menors de tota la fila i', type: 'check', value: true },
        chips([
          { txt: 'Ordre 3 · posició central', tip: 'el menor de a₂₂ en una 3×3', set: { A: multilinea(ESC.tres), i: 2, j: 2, todos: true } },
          { txt: 'Ordre 3 · cantonada a₁₁', tip: 'es ratllen la primera fila i la primera columna', set: { A: multilinea(ESC.tres), i: 1, j: 1, todos: true } },
          { txt: 'Fila amb dos zeros', tip: 'els zeros no canvien el menor, però sí el desenvolupament', set: { A: multilinea(ESC.conCeros), i: 1, j: 1, todos: true } },
          { txt: 'Ordre 4', tip: 'el menor complementari és d\'ordre 3', set: { A: multilinea(ESC.cuatro), i: 3, j: 2, todos: true } },
          { txt: 'Ordre 4 amb molts zeros', tip: 'menors d\'ordre 3 fàcils', set: { A: multilinea(ESC.cuatroCeros), i: 2, j: 3, todos: true } },
          { txt: 'Amb fraccions', tip: 'l\'aritmètica és exacta', set: { A: multilinea(ESC.fracciones), i: 2, j: 2, todos: true } },
          { txt: 'Matriu singular', tip: 'el determinant és 0, però els menors no', set: { A: multilinea(ESC.singular), i: 3, j: 3, todos: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'fila');
        var j1 = leeIndice(v.j, n, 'columna');
        var i = i1 - 1, j = j1 - 1;
        var sub2 = S.subMat(A, i, j);
        var men = S.menorComp(A, i, j);
        var elem = A.a[i][j];

        var h = cabecera(A);
        h += titulo('Es ratlla la fila ' + i1 + ' i la columna ' + j1);
        h += parrafo('L\'element triat és ' + K(aTex(i1, j1) + ' = ' + FT(elem)) + '. Per calcular el seu ' +
          'menor complementari s\'esborren <b>la fila ' + i1 + ' completa</b> i <b>la columna ' + j1 +
          ' completa</b>. El que queda, en el mateix ordre en què estava, és una matriu d\'ordre ' + (n - 1) +
          ': el seu determinant és ' + K(alfaTex(i1, j1)) + '.');
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Menor complementari de ' + aTxt(i1, j1) + ': es ratlla la fila ' + i1 + ' i la columna ' + j1,
          notas: [
            'element ' + aTxt(i1, j1) + ' = ' + NT(elem),
            'queden ' + (n - 1) + ' files',
            'i ' + (n - 1) + ' columnes',
            alfaTxt(i1, j1) + ' = ' + NT(men)
          ],
          pie: 'en verd, la submatriu que sobreviu; en gris, la fila i la columna ratllades',
          label: 'Fila i columna ratllades per al menor complementari',
          cap: 'Fes clic a qualsevol cel·la de la figura per a canviar de posició. L\'element ' +
            K(aTex(i1, j1)) + ' <b>no</b> forma part del seu propi menor complementari.'
        });

        h += titulo('La submatriu que queda i el seu determinant');
        h += caja('Submatriu d\'ordre ' + (n - 1) + ' (s\'ha suprimit la fila ' + i1 + ' i la columna ' + j1 + ')',
          S.matTex(sub2));
        h += figMatriz(sub2, {
          cw: 100, ch: 68,
          titulo: 'La submatriu d\'ordre ' + (n - 1) + ', ja sola',
          notas: ['el seu determinant és', alfaTxt(i1, j1) + ' = ' + NT(men)],
          pie: 'les files i les columnes es renumeren des d\'1 en la submatriu',
          label: 'Submatriu del menor complementari',
          cap: 'Ull: dins de la submatriu els índexs tornen a començar en 1, però el nom del menor ' +
            'conserva la posició original ' + K(alfaTex(i1, j1)) + '.'
        });
        h += caja('Menor complementari', alfaTex(i1, j1) + ' = ' + S.detTex(sub2) + ' = ' + FT(men));
        h += M.resultado(K(alfaTex(i1, j1) + ' = ' + FT(men)),
          'menor complementari de ' + aTxt(i1, j1));

        if (n - 1 === 2) {
          var p = sub2.a[0][0].por(sub2.a[1][1]);
          var q = sub2.a[0][1].por(sub2.a[1][0]);
          h += parrafo('En ser d\'ordre 2 es resol de cap: producte de la diagonal principal menys ' +
            'producte de la secundària, ' +
            K(FT(sub2.a[0][0]) + ' \\cdot ' + M.parNegTex(FT(sub2.a[1][1])) + ' - ' +
              M.parNegTex(FT(sub2.a[0][1])) + ' \\cdot ' + M.parNegTex(FT(sub2.a[1][0])) + ' = ' +
              M.parNegTex(FT(p)) + ' - ' + M.parNegTex(FT(q)) + ' = ' + FT(men)) + '.');
        } else {
          h += parrafo('En ser d\'ordre ' + (n - 1) + ' cal calcular-ho amb la regla de Sarrus (ordre 3) ' +
            'o desenvolupant una altra vegada pels adjunts: el resultat exacte és ' +
            K(alfaTex(i1, j1) + ' = ' + FT(men)) + '.');
        }

        if (v.todos) {
          h += titulo('Els ' + n + ' menors complementaris de la fila ' + i1);
          h += parrafo('Fixant la fila ' + i1 + ' i movent la columna s\'obtenen els ' + n + ' menors ' +
            'que fan falta per a desenvolupar el determinant per aquesta fila. Tots són d\'ordre ' + (n - 1) + '.');
          var filasTbl = [];
          for (var q2 = 0; q2 < n; q2++) {
            var mq = S.menorComp(A, i, q2);
            filasTbl.push({
              celdas: [
                K(aTex(i1, q2 + 1)) + ' = ' + K(FT(A.a[i][q2])),
                'es ratllen la fila ' + i1 + ' i la columna ' + (q2 + 1),
                K(S.detTex(S.subMat(A, i, q2))),
                K(alfaTex(i1, q2 + 1) + ' = ' + FT(mq))
              ],
              clase: q2 === j ? 'detc-ok' : ''
            });
          }
          h += M.tabla(['Element', 'Què es ratlla', 'Submatriu', 'Menor complementari'], filasTbl);
        }

        h += aviso('<b>Error típic.</b> El menor complementari ' + K(alfaTex(i1, j1)) + ' és només un ' +
          'determinant: <b>encara no porta signe</b>. El signe ' + K('(-1)^{i+j}') + ' apareix en l\'' +
          '<b>adjunt</b> ' + K(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1)) +
          ', que s\'estudia en l\'apartat següent.');
        return h;
      }));
  };

  /* ==================================================================
     3 · Archivo 05 · tabla de todos los menores complementarios
     ================================================================== */
  R.tablaMenores = function (node) {
    return M.shell(node, 'Taula de menors complementaris',
      'Cada element de la matriu té el seu propi menor complementari, així que una matriu d\'ordre ' +
      K('n') + ' té ' + K('n^2') + ' menors complementaris. Aquí hi són tots, col·locats <b>a la ' +
      'posició de l\'element al qual corresponen</b>. ' + EJEMPLO + ' <b>Fes clic a una casella</b> de la ' +
      'reixeta (o mou els controls lliscants) i a dalt es ressalta la submatriu de la qual surt aquest menor. ' +
      'Els índexs van <b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada (una fila per línia)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Fila i destacada', type: 'range', min: 1, max: 4, step: 1, value: 1, ancho: '12rem' },
        { id: 'j', label: 'Columna j destacada', type: 'range', min: 1, max: 4, step: 1, value: 1, ancho: '12rem' },
        { id: 'adj', label: 'Afegeix també l\'adjunt A_ij', type: 'check', value: false },
        chips([
          { txt: 'Ordre 3 · els 9 menors', tip: 'taula completa d\'una 3×3', set: { A: multilinea(ESC.tres), i: 1, j: 1, adj: false } },
          { txt: 'Ordre 3 · menors i adjunts', tip: 's\'afegeix el signe del tauler', set: { A: multilinea(ESC.tres), i: 2, j: 3, adj: true } },
          { txt: 'Amb zeros', tip: 'els zeros de l\'element no anul·len el seu menor', set: { A: multilinea(ESC.conCeros), i: 1, j: 2, adj: true } },
          { txt: 'Triangular', tip: 'molts menors surten fàcils', set: { A: multilinea(ESC.triangular), i: 3, j: 1, adj: false } },
          { txt: 'Ordre 4 · els 16 menors', tip: 'els menors són d\'ordre 3', set: { A: multilinea(ESC.cuatro), i: 2, j: 2, adj: false } },
          { txt: 'Identitat d\'ordre 3', tip: 'els menors de la diagonal valen 1', set: { A: multilinea(ESC.identidad), i: 1, j: 1, adj: true } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta', set: { A: multilinea(ESC.fracciones), i: 3, j: 3, adj: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 4);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'fila');
        var j1 = leeIndice(v.j, n, 'columna');
        var i = i1 - 1, j = j1 - 1;
        var men = [], i2, j2;
        for (i2 = 0; i2 < n; i2++) {
          men.push([]);
          for (j2 = 0; j2 < n; j2++) men[i2].push(S.menorComp(A, i2, j2));
        }

        var h = cabecera(A);
        h += parrafo('Aquesta matriu d\'ordre ' + n + ' té <b>' + (n * n) + ' menors complementaris</b>, ' +
          'un per element, i tots són determinants d\'ordre ' + (n - 1) + '. Ara està destacada la ' +
          'posició fila ' + i1 + ', columna ' + j1 + '.');
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'D\'on surt ' + alfaTxt(i1, j1) + ': es ratlla la fila ' + i1 + ' i la columna ' + j1,
          notas: [
            'posició destacada:',
            'fila ' + i1 + ', columna ' + j1,
            alfaTxt(i1, j1) + ' = ' + NT(men[i][j])
          ],
          pie: 'prem una casella de la reixeta de baix per a canviar de menor',
          label: 'Submatriu d\'origen del menor destacat',
          cap: 'La submatriu verda és la que dona ' + K(alfaTex(i1, j1)) + '.'
        });

        h += titulo('Els ' + (n * n) + ' menors complementaris, en el seu lloc');
        h += figRejilla(n, function (p, q) {
          var esta = (p === i && q === j);
          var lin = [alfaTxt(p + 1, q + 1) + ' = ' + NT(men[p][q]),
            aTxt(p + 1, q + 1) + ' = ' + NT(A.a[p][q])];
          if (v.adj) {
            var sg = S.signoAdj(p, q);
            lin.push('signe ' + signoTxt(sg) + '  \u2192  ' + ATxt(p + 1, q + 1) + ' = ' +
              NT(S.adjunto(A, p, q)));
          }
          return {
            lineas: lin,
            col: esta ? COL.rojo : COL.azulOsc,
            col2: COL.gris,
            fondo: esta ? '#fdecea' : (cero(men[p][q]) ? '#f5f5f5' : '#f7fbff'),
            borde: esta ? COL.rojo : COL.guia,
            gr: esta ? 3.2 : 2
          };
        }, {
          cw: v.adj ? 176 : 150, ch: v.adj ? 118 : 100,
          titulo: 'Menor complementari de cada posició (índexs des d\'1)',
          pie: 'el menor de la posició (' + i1 + ', ' + j1 + ') està marcat en vermell',
          label: 'Graella dels menors complementaris',
          cap: 'Cada casella ocupa el lloc de l\'element: la casella de la fila ' + K('i') +
            ' i la columna ' + K('j') + ' conté ' + K('\\alpha_{ij}') + '. Fes clic una per a veure-la amunt.'
        });

        h += titulo('Les mateixes dades en forma de taula');
        var filas = [];
        for (i2 = 0; i2 < n; i2++) {
          for (j2 = 0; j2 < n; j2++) {
            var cel = [
              K(aTex(i2 + 1, j2 + 1)) + ' (fila ' + (i2 + 1) + ', columna ' + (j2 + 1) + ')',
              K(FT(A.a[i2][j2])),
              K(S.detTex(S.subMat(A, i2, j2))),
              K(alfaTex(i2 + 1, j2 + 1) + ' = ' + FT(men[i2][j2]))
            ];
            if (v.adj) {
              cel.push(K('(-1)^{' + (i2 + 1) + '+' + (j2 + 1) + '} = ' + (S.signoAdj(i2, j2) === 1 ? '+1' : '-1')));
              cel.push(K(ATex(i2 + 1, j2 + 1) + ' = ' + FT(S.adjunto(A, i2, j2))));
            }
            filas.push({ celdas: cel, clase: (i2 === i && j2 === j) ? 'detc-ok' : '' });
          }
        }
        var cab = ['Posició', 'Element', 'Submatriu', 'Menor complementari'];
        if (v.adj) { cab.push('Signe del tauler'); cab.push('Adjunt'); }
        h += M.tabla(cab, filas);

        var nulos = 0;
        for (i2 = 0; i2 < n; i2++) for (j2 = 0; j2 < n; j2++) if (cero(men[i2][j2])) nulos++;
        h += M.kvs([
          'menors calculats: <b>' + (n * n) + '</b>',
          'ordre de cada menor: <b>' + (n - 1) + '</b>',
          'menors nuls: <b>' + nulos + '</b>'
        ]);
        if (nulos) {
          h += parrafo((nulos === 1 ? 'Hi ha un menor que val ' : 'Hi ha ' + nulos + ' menors que valen ') + K('0') + ': això passa quan la submatriu ' +
            'que queda té files o columnes proporcionals. Un menor nul no diu res rar de l\'element; ' +
            'només que aquest determinant petit s\'anul·la.');
        }
        h += pista('Per a desenvolupar el determinant per una línia només fan falta ' + K('n') +
          ' d\'aquests ' + K('n^2') + ' menors: els de la línia triada.');
        return h;
      }));
  };

  /* ==================================================================
     4 · Archivo 06 · el tablero de signos
     ================================================================== */
  R.signos = function (node) {
    var st = { reto: null, veredicto: null, aciertos: 0, fallos: 0 };

    function signoDe(i1, j1) { return capa().signoAdj(i1 - 1, j1 - 1); }

    return M.shell(node, 'El tauler de signes',
      'L\'adjunt porta davant el factor ' + K('(-1)^{i+j}') + ', que només pot valer ' + K('+1') +
      ' o ' + K('-1') + ': depèn de si ' + K('i+j') + ' és parell o imparell. Col·locant aquests signes en la ' +
      'matriu surt el <b>tauler d\'escacs</b>, que comença sempre per ' + K('+') + ' a la cantonada de ' +
      'dalt a l\'esquerra (la posició ' + K('a_{11}') + ', ' + K('i+j = 2') + ', que és parell). ' +
      'Tria l\'ordre, <b>fes clic a una casella</b> (o mou els controls lliscants) i veuràs el compte ' + K('i+j') +
      '. Al final tens un <b>repte</b>: endevina el signe d\'una posició a l\'atzar. Exemple de lectura: ' +
      'en la posició fila 2, columna 3 es té ' + K('i+j = 5') + ', senar, per tant el signe és ' + K('-') +
      '. El tauler d\'ordre 3 es llegeix, fila a fila, així: <code>+ &#8722; + / &#8722; + &#8722; / + &#8722; +</code>.',
      [
        { id: 'n', label: 'Ordre del tauler', type: 'range', min: 2, max: 5, step: 1, value: 3, ancho: '12rem' },
        { id: 'i', label: 'Fila i', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Columna j', type: 'range', min: 1, max: 5, step: 1, value: 3, ancho: '12rem' },
        {
          id: 'resp', label: 'La meva resposta al repte', type: 'select', value: '+',
          options: [{ value: '+', label: '+ (signe més)' }, { value: '-', label: '− (signe menys)' }]
        },
        {
          id: 'nuevo', label: 'Nou repte', type: 'button',
          click: function () {
            /* La posición se sortea en el recálculo, que es donde ya se
               conoce el orden del tablero. */
            st.reto = null; st.veredicto = null; st.pendiente = true;
          }
        },
        {
          id: 'comprobar', label: 'Comprova la meva resposta', type: 'button',
          click: function (ctl) {
            if (!st.reto) { st.veredicto = { ok: false, sin: true }; return; }
            var correcto = signoDe(st.reto.i, st.reto.j);
            var dado = (String(ctl.resp ? ctl.resp.value : '+') === '+') ? 1 : -1;
            if (dado === correcto) { st.aciertos++; st.veredicto = { ok: true, signo: correcto }; }
            else { st.fallos++; st.veredicto = { ok: false, signo: correcto }; }
          }
        },
        chips([
          { txt: 'Ordre 2', tip: 'el tauler més petit', set: { n: 2, i: 1, j: 2 } },
          { txt: 'Ordre 3 · cantonada a₁₁', tip: 'i+j = 2, parell: signe +', set: { n: 3, i: 1, j: 1 } },
          { txt: 'Ordre 3 · posició a₂₃', tip: 'i+j = 5, senar: signe −', set: { n: 3, i: 2, j: 3 } },
          { txt: 'Ordre 4 · centre', tip: 'i+j = 5, senar', set: { n: 4, i: 2, j: 3 } },
          { txt: 'Ordre 5 · última cantonada', tip: 'i+j = 10, parell: signe +', set: { n: 5, i: 5, j: 5 } },
          { txt: 'Diagonal principal', tip: 'en la diagonal i = j el signe és sempre +', set: { n: 4, i: 3, j: 3 } }
        ])
      ],
      safe(function (v, ctl) {
        var S = capa();
        var n = parseInt(String(v.n), 10);
        if (!isFinite(n) || n < 2 || n > 5) {
          throw Error('El tauler es dibuixa per a un ordre entre 2 i 5. Mou el control lliscant de l\'ordre.');
        }
        var i1 = leeIndice(v.i, n, 'fila');
        var j1 = leeIndice(v.j, n, 'columna');
        var T = S.tableroSignos(n);
        var s = i1 + j1;
        var sg = T[i1 - 1][j1 - 1];

        /* Si se ha pedido un reto nuevo, se sortea ahora que ya sé el orden. */
        if (st.pendiente) {
          st.pendiente = false;
          st.reto = { i: aleatorio(n) + 1, j: aleatorio(n) + 1 };
          st.veredicto = null;
        }
        if (st.reto && (st.reto.i > n || st.reto.j > n)) { st.reto = null; st.veredicto = null; }

        var h = titulo('El tauler d\'ordre ' + n);
        h += parrafo('Cada casella porta el signe de ' + K('(-1)^{i+j}') + ': ' + K('+') + ' si ' +
          K('i+j') + ' és <b>parell</b> i ' + K('-') + ' si és <b>imparell</b>. Els signes van alternant-se com ' +
          'les caselles d\'un tauler d\'escacs, i en la <b>diagonal principal</b> (' + K('i = j') + ') ' +
          'sempre surt ' + K('+') + ', perquè ' + K('i+j = 2i') + ' és parell.');
        h += figRejilla(n, function (p, q) {
          var esta = (p === i1 - 1 && q === j1 - 1);
          var reto = st.reto && st.reto.i === p + 1 && st.reto.j === q + 1;
          return {
            lineas: [signoTxt(T[p][q]), 'i+j = ' + (p + q + 2)],
            col: esta ? COL.rojo : (T[p][q] === 1 ? COL.verde : COL.azulOsc),
            col2: COL.gris,
            fondo: reto ? '#fff8e1' : (esta ? '#fdecea' : (T[p][q] === 1 ? '#eaf7ee' : '#eef2fb')),
            borde: reto ? COL.naranja : (esta ? COL.rojo : COL.guia),
            gr: (reto || esta) ? 3.2 : 2
          };
        }, {
          cw: 130, ch: 96, size1: 34, size2: 18,
          titulo: 'Tauler de signes (−1)^(i+j) d\'ordre ' + n,
          pie: 'posició triada: fila ' + i1 + ', columna ' + j1 + '   \u00b7   signe ' + signoTxt(sg),
          label: 'Tauler de signes de l\'adjunt',
          cap: 'Comença per ' + K('+') + ' a dalt a l\'esquerra i alterna en cada pas, tant en baixar una ' +
            'fila com en avançar una columna. La casella taronja, si n\'hi ha, és la del repte.'
        });

        h += titulo('El compte de la posició triada');
        h += caja('Posició fila ' + i1 + ', columna ' + j1,
          '(-1)^{i+j} = (-1)^{' + i1 + '+' + j1 + '} = (-1)^{' + s + '} = ' + (sg === 1 ? '+1' : '-1'));
        h += parrafo('Sumem els índexs: ' + K('i + j = ' + i1 + ' + ' + j1 + ' = ' + s) + '. Com que ' +
          s + ' és <b>' + (s % 2 === 0 ? 'parell' : 'senar') + '</b>, la potència ' + K('(-1)^{' + s + '}') +
          ' val ' + K(sg === 1 ? '+1' : '-1') + ', i per això l\'adjunt ' + K(ATex(i1, j1)) +
          ' és ' + (sg === 1 ? 'igual a ' + K(alfaTex(i1, j1)) : 'l\'<b>oposat</b> de ' + K(alfaTex(i1, j1))) + '.');
        h += M.resultado(K('(-1)^{' + i1 + '+' + j1 + '} = ' + (sg === 1 ? '+1' : '-1')),
          'signe de la posició (' + i1 + ', ' + j1 + ')');
        h += M.kvs([
          'i + j = <b>' + s + '</b>',
          'paritat: <b>' + (s % 2 === 0 ? 'parell' : 'senar') + '</b>',
          'signe: <b>' + M.esc(signoTxt(sg)) + '</b>',
          i1 === j1 ? 'està en la <b>diagonal principal</b>' : 'no està en la diagonal principal'
        ]);
        h += pista('No cal calcular potències: només cal mirar si el nombre de passos des de la cantonada ' +
          K('a_{11}') + ' és parell (mateix signe, ' + K('+') + ') o senar (signe canviat, ' + K('-') + ').');

        h += titulo('Repte: endevina el signe');
        if (!st.reto) {
          h += parrafo('Prem <b>Nou repte</b>: l\'applet triarà una posició a l\'atzar del tauler d\'' +
            'ordre ' + n + ', tu tries el signe al desplegable i després fes clic a ' +
            '<b>Comprova la meva resposta</b>.');
        } else {
          h += parrafo('Posició del repte: <b>fila ' + st.reto.i + ', columna ' + st.reto.j + '</b>. ' +
            'Quin signe porta l\'adjunt ' + K(ATex(st.reto.i, st.reto.j)) + '? Tria en el desplegable i ' +
            'prem <b>Comprovar la meva resposta</b>.');
          if (st.veredicto && st.veredicto.sin) {
            h += aviso('Abans de comprovar cal demanar un repte amb el botó <b>Nou repte</b>.');
          } else if (st.veredicto && st.veredicto.ok) {
            h += bien('Correcte. En la posició (' + st.reto.i + ', ' + st.reto.j + ') es té ' +
              K('i+j = ' + (st.reto.i + st.reto.j)) + ', que és ' +
              ((st.reto.i + st.reto.j) % 2 === 0 ? 'parell' : 'senar') + ', per tant el signe és ' +
              K(st.veredicto.signo === 1 ? '+' : '-') + '.');
          } else if (st.veredicto) {
            h += mal('No és aquest. En la posició (' + st.reto.i + ', ' + st.reto.j + ') es té ' +
              K('i+j = ' + (st.reto.i + st.reto.j)) + ', que és ' +
              ((st.reto.i + st.reto.j) % 2 === 0 ? 'parell' : 'senar') + ', així que el signe correcte és ' +
              K(st.veredicto.signo === 1 ? '+' : '-') + '.');
          }
        }
        h += M.kvs(['encerts: <b>' + st.aciertos + '</b>', 'errors: <b>' + st.fallos + '</b>']);
        h += aviso('<b>Cura.</b> El signe del tauler multiplica al <b>menor complementari</b>, no a l\'' +
          'element: ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. L\'element ' + K('a_{ij}') +
          ' conserva el seu propi signe.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Archivo 06 · adjunto de un elemento
     ================================================================== */
  R.adjunto = function (node) {
    return M.shell(node, 'Adjunt d\'un element',
      'L\'<b>adjunt</b> de l\'element ' + K('a_{ij}') + ' és el seu menor complementari amb el signe del ' +
      'tauler: ' + K('A_{ij} = (-1)^{i+j} \\cdot \\alpha_{ij}') + '. ' + EJEMPLO + ' Tria la posició ' +
      'amb els controls lliscants o <b>prement una cel·la</b>. Fixa\'t a la cadena de sota: el signe multiplica ' +
      'al <b>menor</b> ' + K('\\alpha_{ij}') + ', <b>mai a l\'element</b> ' + K('a_{ij}') + '. Els índexs ' +
      'es compten <b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada (una fila per línia)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Fila i', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Columna j', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'error', label: 'Mostra l\'error típic del signe', type: 'check', value: true },
        chips([
          { txt: 'Signe + · posició a₁₁', tip: 'i+j = 2, parell: l\'adjunt és el menor', set: { A: multilinea(ESC.tres), i: 1, j: 1, error: true } },
          { txt: 'Signe − · posició a₂₁', tip: 'i+j = 3, imparell: l\'adjunt és l\'oposat', set: { A: multilinea(ESC.tres), i: 2, j: 1, error: true } },
          { txt: 'Element negatiu amb signe −', tip: 'l\'element negatiu no canvia el signe del tauler', set: { A: multilinea(ESC.tres), i: 1, j: 2, error: true } },
          { txt: 'Element nul', tip: 'a_ij = 0 però el seu adjunt no té per què ser 0', set: { A: multilinea(ESC.conCeros), i: 1, j: 2, error: true } },
          { txt: 'Ordre 4', tip: 'el menor és d\'ordre 3', set: { A: multilinea(ESC.cuatro), i: 3, j: 2, error: true } },
          { txt: 'Ordre 5', tip: 'el menor és d\'ordre 4', set: { A: multilinea(ESC.cinco), i: 4, j: 2, error: false } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta', set: { A: multilinea(ESC.fracciones), i: 2, j: 3, error: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'fila');
        var j1 = leeIndice(v.j, n, 'columna');
        var i = i1 - 1, j = j1 - 1;
        var elem = A.a[i][j];
        var men = S.menorComp(A, i, j);
        var sg = S.signoAdj(i, j);
        var adj = S.adjunto(A, i, j);
        var sub2 = S.subMat(A, i, j);

        var h = cabecera(A);
        h += titulo('Pas 1 · el menor complementari ' + K(alfaTex(i1, j1)));
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Adjunt de ' + aTxt(i1, j1) + ': primer es ratlla la fila ' + i1 + ' i la columna ' + j1,
          notas: [
            aTxt(i1, j1) + ' = ' + NT(elem),
            alfaTxt(i1, j1) + ' = ' + NT(men),
            'signe (\u22121)^(' + i1 + '+' + j1 + ') = ' + (sg === 1 ? '+1' : '\u22121'),
            ATxt(i1, j1) + ' = ' + NT(adj)
          ],
          pie: 'l\'adjunt es calcula en dos passos: primer el menor, després el signe',
          label: 'Fila i columna ratllades per a l\'adjunt',
          cap: 'Fes clic a una altra cel·la per a canviar de posició.'
        });
        h += caja('Menor complementari', alfaTex(i1, j1) + ' = ' + S.detTex(sub2) + ' = ' + FT(men));

        h += titulo('Pas 2 · el signe del tauler');
        h += caja('Factor de signe',
          '(-1)^{i+j} = (-1)^{' + i1 + '+' + j1 + '} = (-1)^{' + (i1 + j1) + '} = ' + (sg === 1 ? '+1' : '-1'));
        h += parrafo(K('i + j = ' + i1 + ' + ' + j1 + ' = ' + (i1 + j1)) + ', que és <b>' +
          ((i1 + j1) % 2 === 0 ? 'parell' : 'senar') + '</b>, per tant el factor val ' +
          K(sg === 1 ? '+1' : '-1') + '.');

        h += titulo('Pas 3 · l\'adjunt');
        h += caja('Adjunt de ' + aTxt(i1, j1),
          ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' +
          (sg === 1 ? '' : '-') + M.parNegTex(FT(men)) + ' = ' + FT(adj));
        h += figCadena([
          {
            rot: 'element ' + aTxt(i1, j1), valor: NT(elem), col: COL.azul, fondo: '#eef4fc',
            nota: 'no intervé en el menor'
          },
          {
            rot: 'signe (\u22121)^(' + i1 + '+' + j1 + ')', valor: (sg === 1 ? '+1' : '\u22121'),
            col: sg === 1 ? COL.verde : COL.rojo, fondo: sg === 1 ? '#eaf7ee' : '#fdecea',
            nota: 'i+j = ' + (i1 + j1) + ', ' + ((i1 + j1) % 2 === 0 ? 'parell' : 'senar')
          },
          {
            rot: 'menor ' + alfaTxt(i1, j1), valor: NT(men), col: COL.morado, fondo: '#f6f2fb',
            nota: 'determinant d\'ordre ' + (n - 1)
          }
        ], {
          titulo: 'El signe multiplica al menor, no a l\'element',
          igual: 'signe \u00b7 menor = ' + (sg === 1 ? '+1' : '(\u22121)') + ' \u00b7 ' + PT(men) +
            ' = ' + ATxt(i1, j1) + ' = ' + NT(adj),
          pie: 'l\'element ' + aTxt(i1, j1) + ' = ' + NT(elem) +
            ' s\'usarà després, en multiplicar-ho pel seu adjunt en el desenvolupament',
          label: 'Cadena element, signe i menor fins a l\'adjunt',
          cap: 'La caixa blava està a part a propòsit: ' + K('a_{ij}') + ' no es multiplica pel signe. ' +
            'L\'adjunt és ' + K('(-1)^{i+j}\\alpha_{ij}') + '.'
        });
        h += M.resultado(K(ATex(i1, j1) + ' = ' + FT(adj)), 'adjunt de ' + aTxt(i1, j1));
        h += M.kvs([
          K(aTex(i1, j1)) + ' = <b>' + M.esc(NT(elem)) + '</b>',
          K(alfaTex(i1, j1)) + ' = <b>' + M.esc(NT(men)) + '</b>',
          'signe = <b>' + M.esc(signoTxt(sg)) + '</b>',
          K(ATex(i1, j1)) + ' = <b>' + M.esc(NT(adj)) + '</b>'
        ]);

        if (sg === 1) {
          h += bien('Aquí ' + K('i+j = ' + (i1 + j1)) + ' és parell, així que ' +
            K(ATex(i1, j1) + ' = ' + alfaTex(i1, j1)) + ': l\'adjunt i el menor <b>coincideixen</b>. ' +
            'És el cas en què l\'error del signe passa desapercebut.');
        } else {
          h += aviso('Aquí ' + K('i+j = ' + (i1 + j1)) + ' és imparell, així que ' +
            K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1)) + ': l\'adjunt és l\'<b>oposat</b> del menor. ' +
            'Si t\'oblides del signe, el determinant sortirà malament.');
        }

        if (v.error) {
          var falso = sg === 1 ? elem : elem.opuesto();
          h += titulo('L\'error típic, per a no tornar a cometre\'l');
          h += mal('<b>Malament:</b> aplicar el signe a l\'element i escriure ' +
            K('(-1)^{' + i1 + '+' + j1 + '} \\cdot ' + aTex(i1, j1) + ' = ' + FT(falso)) +
            '. ' + (sg === 1 ? 'Això no és l\'adjunt: és el mateix element.' : 'Això no és l\'adjunt: és l\'element amb el signe canviat.') +
            (FT(falso) === FT(adj) ? ' Aquí el valor coincideix per casualitat, però el procediment està malament.' : ''));
          h += bien('<b>Bé:</b> el signe va amb el menor, ' +
            K(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' + FT(adj)) +
            '. L\'element s\'usa a part, en el producte ' + K(aTex(i1, j1) + ATex(i1, j1)) +
            ' del desenvolupament.');
          h += M.tabla(['Expressió', 'Què és?', 'Valor'], [
            [K(aTex(i1, j1)), 'l\'element, tal com està en la matriu', K(FT(elem))],
            [K(alfaTex(i1, j1)), 'menor complementari: determinant sense signe', K(FT(men))],
            [K('(-1)^{' + i1 + '+' + j1 + '}'), 'signe del tauler', K(sg === 1 ? '+1' : '-1')],
            [K(ATex(i1, j1)), 'adjunt: signe per MENOR', K(FT(adj))],
            [K('(-1)^{' + i1 + '+' + j1 + '}' + aTex(i1, j1)), 'això NO és l\'adjunt', K(FT(falso))],
            [K(aTex(i1, j1) + ' \\cdot ' + ATex(i1, j1)), 'sumand del desenvolupament per aquesta línia',
              K(FT(elem.por(adj)))]
          ]);
        }
        if (cero(elem) && !cero(adj)) {
          h += parrafo('Fixa\'t en un detall: ' + K(aTex(i1, j1) + ' = 0') + ' però ' +
            K(ATex(i1, j1) + ' = ' + FT(adj) + ' \\ne 0') + '. L\'adjunt no depèn del valor de l\'' +
            'element, sinó dels <b>altres</b> elements de la matriu. El que s\'anul·la és el producte ' +
            K(aTex(i1, j1) + ATex(i1, j1) + ' = 0') + ', i per això convé desenvolupar per línies amb zeros.');
        }
        return h;
      }));
  };

  /* ==================================================================
     6 · Archivo 06 · menor complementario frente a adjunto
     ================================================================== */
  R.comparaMenorAdjunto = function (node) {
    return M.shell(node, 'Menor complementari i adjunt, costat a costat',
      'Aquest applet ataca de front l\'error central del tema: <b>confondre el menor complementari amb l\'' +
      'adjunt</b>. Els dos surten de la mateixa submatriu, però l\'adjunt porta a més el signe del tauler: ' +
      K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. Coincideixen quan ' + K('i+j') + ' és <b>parell</b> i són ' +
      'oposats quan és <b>imparell</b>. ' + EJEMPLO + ' Tria una posició amb els controls lliscants o ' +
      '<b>prement una cel·la</b>, i mira a baix la taula de les ' + K('n^2') + ' posicions. Índexs ' +
      '<b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada (una fila per línia)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Fila i', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'j', label: 'Columna j', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'mapa', label: 'Mostra el mapa de coincidències', type: 'check', value: true },
        chips([
          { txt: 'Posició amb signe − (a₁₂)', tip: 'aquí A_ij = −α_ij', set: { A: multilinea(ESC.tres), i: 1, j: 2, mapa: true } },
          { txt: 'Posició amb signe + (a₂₂)', tip: 'aquí A_ij = α_ij', set: { A: multilinea(ESC.tres), i: 2, j: 2, mapa: true } },
          { txt: 'Ordre 3 amb zeros', tip: 'compara les nou posicions', set: { A: multilinea(ESC.conCeros), i: 2, j: 1, mapa: true } },
          { txt: 'Ordre 4', tip: 'vuit posicions coincideixen i vuit s\'oposen', set: { A: multilinea(ESC.cuatro), i: 2, j: 3, mapa: true } },
          { txt: 'Matriu singular', tip: 'el determinant és 0, els adjunts no', set: { A: multilinea(ESC.singular), i: 3, j: 2, mapa: true } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta', set: { A: multilinea(ESC.fracciones), i: 1, j: 3, mapa: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'fila');
        var j1 = leeIndice(v.j, n, 'columna');
        var i = i1 - 1, j = j1 - 1;
        var men = S.menorComp(A, i, j);
        var sg = S.signoAdj(i, j);
        var adj = S.adjunto(A, i, j);

        var h = cabecera(A);
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Mateixa submatriu per al menor i per a l\'adjunt de ' + aTxt(i1, j1),
          notas: [
            alfaTxt(i1, j1) + ' = ' + NT(men),
            'signe = ' + signoTxt(sg),
            ATxt(i1, j1) + ' = ' + NT(adj)
          ],
          pie: 'la submatriu verda és la mateixa en els dos casos: l\'única cosa que canvia és el signe',
          label: 'Submatriu comú al menor i a l\'adjunt',
          cap: 'Fes clic a una altra cel·la per a comparar en una altra posició.'
        });

        h += titulo('Els dos, un al costat de l\'altre');
        h += '<div class="ap-grid2">' +
          '<div class="detc-caja"><h5 class="detc-h">Menor complementari ' + K(alfaTex(i1, j1)) + '</h5>' +
          KD(alfaTex(i1, j1) + ' = ' + S.detTex(S.subMat(A, i, j)) + ' = ' + FT(men)) +
          '<p class="detc-txt">És <b>només un determinant</b>: el de la submatriu que queda en ratllar la ' +
          'fila ' + i1 + ' i la columna ' + j1 + '. No porta cap signe afegit.</p></div>' +
          '<div class="detc-caja"><h5 class="detc-h">Adjunt ' + K(ATex(i1, j1)) + '</h5>' +
          KD(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' +
            (sg === 1 ? '' : '-') + M.parNegTex(FT(men)) + ' = ' + FT(adj)) +
          '<p class="detc-txt">És el menor <b>amb el signe del tauler</b>. Aquí ' +
          K('i+j = ' + (i1 + j1)) + ' és ' + ((i1 + j1) % 2 === 0 ? 'parell' : 'senar') + ', així que el signe ' +
          'és ' + K(sg === 1 ? '+1' : '-1') + '.</p></div></div>';

        if (sg === 1) {
          h += bien('En aquesta posició <b>coincideixen</b>: ' +
            K(ATex(i1, j1) + ' = ' + alfaTex(i1, j1) + ' = ' + FT(men)) + '. Cura, perquè això passa en ' +
            'més o menys la meitat de les posicions i fa creure que el signe «no importa».');
        } else {
          h += aviso('En aquesta posició <b>es diferencien en el signe</b>: ' +
            K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1) + ' = ' + FT(adj)) + ', mentre que ' +
            K(alfaTex(i1, j1) + ' = ' + FT(men)) + '. Usa el menor en lloc de l\'adjunt canvia el ' +
            'resultat del determinant.');
        }
        h += M.tabla(['', 'Menor complementari', 'Adjunt'], [
          ['Notació', K(alfaTex(i1, j1)), K(ATex(i1, j1))],
          ['Definició', 'determinant de la submatriu', K('(-1)^{i+j} \\cdot \\alpha_{ij}')],
          ['Porta signe?', 'no', 'sí, el del tauler'],
          ['Valor aquí', K(FT(men)), K(FT(adj))],
          ['Coincideixen?', sg === 1 ? 'sí, perquè ' + K('i+j') + ' és parell'
            : 'no: ' + K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1)), sg === 1 ? 'sí' : 'no']
        ]);

        /* tabla completa de las n² posiciones */
        h += titulo('Les ' + (n * n) + ' posicions: on coincideixen i on no?');
        var filas = [], coinciden = 0, opuestos = 0, p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            var mq = S.menorComp(A, p, q), sq = S.signoAdj(p, q), aq = S.adjunto(A, p, q);
            if (sq === 1) coinciden++; else opuestos++;
            filas.push({
              celdas: [
                'fila ' + (p + 1) + ', columna ' + (q + 1),
                K('i+j = ' + (p + 1) + '+' + (q + 1) + ' = ' + (p + q + 2)),
                K(sq === 1 ? '+1' : '-1'),
                K(alfaTex(p + 1, q + 1) + ' = ' + FT(mq)),
                K(ATex(p + 1, q + 1) + ' = ' + FT(aq)),
                sq === 1
                  ? M.badge('coincideixen: ' + '\u03b1 = A', 'si')
                  : M.badge('oposats: A = −α', 'no')
              ],
              clase: (p === i && q === j) ? 'detc-ok' : (sq === 1 ? '' : 'detc-ko')
            });
          }
        }
        h += M.tabla(['Posició', 'Suma d\'índexs', 'Signe', 'Menor', 'Adjunt', 'Relació'], filas);
        h += M.kvs([
          'posicions en total: <b>' + (n * n) + '</b>',
          'amb ' + K('\\alpha_{ij} = A_{ij}') + ': <b>' + coinciden + '</b>',
          'amb ' + K('A_{ij} = -\\alpha_{ij}') + ': <b>' + opuestos + '</b>'
        ]);

        if (v.mapa) {
          h += figRejilla(n, function (p2, q2) {
            var s2 = S.signoAdj(p2, q2);
            var esta = (p2 === i && q2 === j);
            return {
              lineas: [
                s2 === 1 ? '\u03b1 = A' : 'A = \u2212\u03b1',
                alfaTxt(p2 + 1, q2 + 1) + ' = ' + NT(S.menorComp(A, p2, q2)),
                ATxt(p2 + 1, q2 + 1) + ' = ' + NT(S.adjunto(A, p2, q2))
              ],
              col: esta ? COL.rojo : (s2 === 1 ? COL.verde : COL.rosa),
              col2: COL.gris,
              fondo: esta ? '#fff8e1' : (s2 === 1 ? '#eaf7ee' : '#fdecea'),
              borde: esta ? COL.naranja : (s2 === 1 ? COL.verde : COL.rojo),
              gr: esta ? 3.4 : 2.2
            };
          }, {
            cw: 176, ch: 116, size1: 21, size2: 18,
            titulo: 'Mapa de coincidències entre menor i adjunt',
            pie: 'en verd, ' + coinciden + ' posicions on coincideixen; en vermell, ' + opuestos +
              ' on es diferencien en el signe',
            label: 'Mapa de coincidències entre menor complementari i adjunt',
            cap: 'El patró és el del tauler d\'escacs: coincideixen exactament a les caselles de signe ' +
              K('+') + '.'
          });
        }
        h += aviso('<b>Regla per a no fallar.</b> Escriu sempre el signe abans de calcular: ' +
          K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. I recorda que el signe <b>no</b> s\'aplica a l\'' +
          'element ' + K('a_{ij}') + ', que entra en el desenvolupament amb el valor que té.');
        return h;
      }));
  };

  /* ==================================================================
     7 · Archivo 07 · desarrollo por los adjuntos de una línea
     ================================================================== */
  R.desarrollo = function (node) {
    var st = { mostrar: null };     /* null = todos los términos */

    return M.shell(node, 'Desenvolupament pels adjunts d\'una línia',
      'Un determinant és igual a la <b>suma dels productes dels elements d\'una línia pels seus ' +
      'adjunts</b>: ' + K('|A| = a_{i1}A_{i1} + a_{i2}A_{i2} + \\dots + a_{in}A_{in}') + ' (per la fila ' +
      K('i') + ') o ' + K('|A| = a_{1j}A_{1j} + \\dots + a_{nj}A_{nj}') + ' (per la columna ' + K('j') +
      '). ' + EJEMPLO + ' Tria si desenvolupes per fila o per columna i per quina, i fes servir el botó <b>Terme ' +
      'següent:</b> per a anar sumant d\'un en un. Les línies es numeren <b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada d\'ordre 3 a 5 (una fila per línia)', type: 'textarea', rows: 5,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Desenvolupar per', type: 'select', value: 'fila',
          options: [{ value: 'fila', label: 'una fila' }, { value: 'columna', label: 'una columna' }]
        },
        { id: 'k', label: 'Número de la línia', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        {
          id: 'paso', label: 'Comença el terme a terme', type: 'button',
          click: function () { st.mostrar = 0; }
        },
        {
          id: 'sig', label: 'Terme següent', type: 'button',
          click: function () { st.mostrar = (st.mostrar === null ? 0 : st.mostrar) + 1; }
        },
        {
          id: 'todos', label: 'Mostra tots els termes', type: 'button',
          click: function () { st.mostrar = null; }
        },
        chips([
          { txt: 'Ordre 3 · per la fila 1', tip: 'el desenvolupament clàssic', set: { A: multilinea(ESC.tres), tipo: 'fila', k: 1 } },
          { txt: 'Ordre 3 · per la columna 2', tip: 'surt el mateix valor', set: { A: multilinea(ESC.tres), tipo: 'columna', k: 2 } },
          { txt: 'Línia amb dos zeros', tip: 'dos sumands desapareixen', set: { A: multilinea(ESC.conCeros), tipo: 'fila', k: 1 } },
          { txt: 'Columna amb dos zeros', tip: 'només queda un menor', set: { A: multilinea(ESC.conCeros), tipo: 'columna', k: 2 } },
          { txt: 'Ordre 4', tip: 'quatre menors d\'ordre 3', set: { A: multilinea(ESC.cuatro), tipo: 'fila', k: 2 } },
          { txt: 'Ordre 5 amb zeros', tip: 'convé triar bé la línia', set: { A: multilinea(ESC.cinco), tipo: 'columna', k: 1 } },
          { txt: 'Matriu singular', tip: 'la suma dona 0', set: { A: multilinea(ESC.singular), tipo: 'fila', k: 1 } },
          { txt: 'Triangular', tip: 'per la primera columna surt el producte de la diagonal', set: { A: multilinea(ESC.triangular), tipo: 'columna', k: 1 } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 3, 5);
        var n = A.f;
        var tipo = leeTipo(v.tipo);
        var k1 = leeIndice(v.k, n, tipo === 'fila' ? 'fila' : 'columna');
        var D = S.desarrollo(A, tipo, k1 - 1);
        var det = S.det(A);
        var vistos = (st.mostrar === null) ? n : Math.max(0, Math.min(n, st.mostrar));

        var h = cabecera(A);
        h += titulo('Desenvolupament per la ' + tipo + ' ' + k1);
        h += parrafo(M.esc(D.descripcion));
        h += figMatriz(A, {
          lineaTipo: tipo, linea: k1 - 1,
          titulo: 'Es desenvolupa per la ' + tipo + ' ' + k1 + ' (taronja)',
          notas: [
            'ordre ' + n + ': ' + n + ' sumands',
            'zeros en la línia: ' + D.ceros,
            'menors a calcular: ' + (n - D.ceros)
          ],
          pie: 'cada element de la línia taronja es multiplica pel seu adjunt',
          label: 'Línia triada per al desenvolupament',
          cap: 'Els sumands l\'element dels quals val ' + K('0') + ' desapareixen sense calcular el seu menor.'
        });
        h += caja('La fórmula, escrita amb aquesta línia',
          '|A| = ' + D.terminos.map(function (t, q) {
            return (q === 0 ? '' : ' + ') + aTex(t.i1, t.j1) + ATex(t.i1, t.j1);
          }).join(''));

        h += titulo('Els ' + n + ' termes, un a un');
        if (st.mostrar !== null) {
          h += pista('Vas pel terme <b>' + vistos + ' de ' + n + '</b>. Prem <b>Terme següent</b> ' +
            'per a afegir el que ve, o <b>Veure tots els termes</b> per a acabar d\'una vegada.');
        }
        var suma = new M.Frac(0);
        D.terminos.forEach(function (t, q) {
          if (q >= vistos) return;
          suma = suma.mas(t.producto);
          var cuerpo = '<p class="detc-txt">Element ' + K(aTex(t.i1, t.j1) + ' = ' + FT(t.elem)) +
            ', a la fila ' + t.i1 + ' i la columna ' + t.j1 + '. Signe ' +
            K('(-1)^{' + t.i1 + '+' + t.j1 + '} = ' + (t.signo === 1 ? '+1' : '-1')) + '.</p>';
          if (cero(t.elem)) {
            cuerpo += '<p class="detc-txt">L\'element és ' + K('0') + ', així que el producte és ' + K('0') +
              ' i <b>no fa falta calcular el seu menor</b>. Aquest és tot l\'estalvi de triar una línia amb zeros.</p>';
          } else {
            cuerpo += '<div class="detc-caja">' +
              KD(alfaTex(t.i1, t.j1) + ' = ' + S.detTex(t.menorMat) + ' = ' + FT(t.menor)) + '</div>';
          }
          cuerpo += '<div class="detc-caja">' + KD(
            ATex(t.i1, t.j1) + ' = ' + (t.signo === 1 ? '' : '-') + M.parNegTex(FT(t.menor)) + ' = ' +
            FT(t.adjunto) + ' \\qquad ' + aTex(t.i1, t.j1) + ATex(t.i1, t.j1) + ' = ' +
            M.parNegTex(FT(t.elem)) + ' \\cdot ' + M.parNegTex(FT(t.adjunto)) + ' = ' + FT(t.producto)
          ) + '</div>';
          cuerpo += '<p class="detc-txt">Suma acumulada després d\'aquest terme: ' +
            K(FT(suma)) + '.</p>';
          h += M.paso('terme ' + (q + 1), cuerpo, cero(t.elem) ? 'detc-paso-ind' : '');
        });

        if (vistos < n) {
          h += aviso((n - vistos === 1 ? 'Falta 1 terme' : 'Falten ' + (n - vistos) + ' termes') + ' per sumar: la suma parcial ' + K(FT(suma)) +
            ' <b>encara no és el determinant</b>.');
        } else {
          var cadena = D.terminos.map(function (t) {
            return M.parNegTex(FT(t.elem)) + ' \\cdot ' + M.parNegTex(FT(t.adjunto));
          });
          var sumandos = D.terminos.map(function (t) { return FT(t.producto); });
          h += caja('La suma completa',
            '|A| = ' + M.sumandosTex(cadena) + ' = ' + M.sumandosTex(sumandos) + ' = ' + FT(D.total));
          h += M.resultado(K('|A| = ' + FT(D.total)), 'determinant per la ' + tipo + ' ' + k1);
          h += figBarras(D.terminos.map(function (t) {
            return {
              etq: aTxt(t.i1, t.j1) + ' \u00b7 ' + ATxt(t.i1, t.j1),
              valor: Math.abs(t.producto.val()),
              col: cero(t.producto) ? COL.gris : (neg(t.producto) ? COL.rojo : COL.verde),
              nota: '(' + NT(t.producto) + ')'
            };
          }), {
            titulo: 'Mida de cada sumand (en verd els positius, en vermell els negatius)',
            pie: 'suma dels ' + n + ' sumands = ' + NT(D.total),
            label: 'Sumands del desenvolupament',
            cap: 'La barra mesura el valor absolut del producte ' + K('a_{ij}A_{ij}') +
              '; el color diu el signe i el nombre entre parèntesis, el valor amb el seu signe.'
          });
          if (igual(D.total, det)) {
            h += bien('Comprovació: el desenvolupament per la ' + tipo + ' ' + k1 + ' da ' + K(FT(D.total)) +
              ', exactament el determinant de la matriu. I sortiria el mateix per qualsevol de les ' +
              (2 * n) + ' línies.');
          } else {
            h += mal('Alguna cosa no quadra: el desenvolupament dona ' + K(FT(D.total)) + ' i el determinant calculat ' +
              'a part, ' + K(FT(det)) + '. Torna a carregar la pàgina.');
          }
        }

        h += titulo('Taula resum dels termes');
        h += M.tabla(['Terme', 'Element', 'Signe', 'Menor', 'Adjunt', 'Producte'],
          D.terminos.map(function (t, q) {
            return {
              celdas: [
                'núm. ' + (q + 1) + ' (fila ' + t.i1 + ', columna ' + t.j1 + ')',
                K(aTex(t.i1, t.j1) + ' = ' + FT(t.elem)),
                K(t.signo === 1 ? '+1' : '-1'),
                K(alfaTex(t.i1, t.j1) + ' = ' + FT(t.menor)),
                K(ATex(t.i1, t.j1) + ' = ' + FT(t.adjunto)),
                K(FT(t.producto))
              ],
              clase: q < vistos ? '' : 'detc-ko'
            };
          }));
        h += M.kvs([
          'línia triada: <b>' + tipo + ' ' + k1 + '</b>',
          'sumands: <b>' + n + '</b>',
          'zeros: <b>' + D.ceros + '</b>',
          'menors realment necessaris: <b>' + (n - D.ceros) + '</b>',
          'determinant: <b>' + M.esc(NT(D.total)) + '</b>'
        ]);
        return h;
      }));
  };

  /* ==================================================================
     8 · Archivo 07 · qué línea conviene elegir
     ================================================================== */
  R.eligeLinea = function (node) {
    return M.shell(node, 'Quina línia convé per a desenvolupar',
      'El desenvolupament es pot fer per qualsevol de les ' + K('2n') + ' línies (' + K('n') + ' files i ' +
      K('n') + ' columnes) i <b>sempre surt el mateix número</b>. Però el treball no és el mateix: cada ' +
      'element nul s\'emporta per davant un menor d\'ordre ' + K('n-1') + ' que no cal calcular. ' +
      EJEMPLO + ' L\'applet compta els zeros de cada línia, mesura el cost, recomana la millor i comprova ' +
      'que les ' + K('2n') + ' donen el mateix determinant. Línies numerades <b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada (una fila per línia)', type: 'textarea', rows: 5,
          value: multilinea(ESC.cuatroCeros), ancho: '17rem'
        },
        { id: 'comprueba', label: 'Comprova les 2n línies', type: 'check', value: true },
        chips([
          { txt: 'Ordre 3 sense zeros', tip: 'és igual la línia: tres menors sempre', set: { A: multilinea('2 -1 3; 1 4 1; 5 2 -2'), comprueba: true } },
          { txt: 'Ordre 3 amb zeros', tip: 'una columna amb dos zeros', set: { A: multilinea(ESC.conCeros), comprueba: true } },
          { txt: 'Ordre 4 amb molts zeros', tip: 'la millor línia estalvia tres menors', set: { A: multilinea(ESC.cuatroCeros), comprueba: true } },
          { txt: 'Ordre 4 sense zeros', tip: 'quatre menors d\'ordre 3 obligatòriament', set: { A: multilinea('1 2 1 3; 2 1 -1 2; 4 1 2 1; 3 1 1 -2'), comprueba: true } },
          { txt: 'Ordre 5', tip: 'aquí triar bé es nota molt', set: { A: multilinea(ESC.cinco), comprueba: true } },
          { txt: 'Triangular', tip: 'la primera columna té tot zeros menys un', set: { A: multilinea(ESC.triangular), comprueba: true } },
          { txt: 'Identitat', tip: 'cost mínim', set: { A: multilinea(ESC.identidad), comprueba: true } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var mejor = S.mejorLinea(A);
        var det = S.det(A);

        var h = cabecera(A);
        h += titulo('Zeros i cost de cadascuna de les ' + (2 * n) + ' línies');
        h += parrafo('Desenvolupar per una línia costa <b>un menor d\'ordre ' + (n - 1) + ' per cada ' +
          'element no nul</b>. Si la línia té ' + K('c') + ' zeros, cal calcular ' + K('n - c') +
          ' menors en lloc de ' + K('n') + '.');
        var filas = mejor.lineas.map(function (L) {
          var esMejor = (L.tipo === mejor.tipo && L.indice === mejor.indice);
          return {
            celdas: [
              (L.tipo === 'fila' ? 'fila ' : 'columna ') + L.indice1,
              String(L.ceros),
              String(n - L.ceros),
              (n - L.ceros) + (n - L.ceros === 1 ? ' menor' : ' menors') + ' d\'ordre ' + (n - 1),
              esMejor ? M.badge('la més còmoda', 'si')
                : (L.ceros === mejor.ceros ? M.badge('empata en zeros', 'info') : '')
            ],
            clase: esMejor ? 'detc-ok' : (L.ceros === 0 ? 'detc-ko' : '')
          };
        });
        h += M.tabla(['Línia', 'Zeros', 'Productes a calcular', 'Treball', ''], filas);

        h += figBarras(mejor.lineas.map(function (L) {
          var esMejor = (L.tipo === mejor.tipo && L.indice === mejor.indice);
          return {
            etq: (L.tipo === 'fila' ? 'F' + sub(L.indice1) : 'C' + sub(L.indice1)) +
              '  (' + L.ceros + ' zero' + (L.ceros === 1 ? '' : 's') + ')',
            valor: n - L.ceros,
            col: esMejor ? COL.verde : (L.ceros ? COL.azul : COL.gris),
            nota: (n - L.ceros === 1 ? 'menor' : 'menors') + ' d\'ordre ' + (n - 1)
          };
        }), {
          titulo: 'Cost del desenvolupament per cada línia (menors que cal calcular)',
          pie: 'la barra més curta és la línia més còmoda: ' + (mejor.tipo === 'fila' ? 'fila ' : 'columna ') +
            mejor.indice1 + ' amb ' + mejor.ceros + (mejor.ceros === 1 ? ' zero' : ' zeros'),
          label: 'Cost per línia',
          cap: 'Totes les línies donen el mateix determinant; el que canvia és quants menors cal calcular.'
        });

        h += titulo('La línia recomanada');
        h += parrafo(M.esc(mejor.descripcion));
        h += M.resultado(K(mejor.tipo === 'fila' ? 'F_{' + mejor.indice1 + '}' : 'C_{' + mejor.indice1 + '}'),
          'línia recomanada (' + mejor.ceros + (mejor.ceros === 1 ? ' zero, ' : ' zeros, ') + (n - mejor.ceros) + (n - mejor.ceros === 1 ? ' menor)' : ' menors)'));
        var Dm = S.desarrollo(A, mejor.tipo, mejor.indice);
        h += figMatriz(A, {
          lineaTipo: mejor.tipo, linea: mejor.indice,
          titulo: 'La línia recomanada: ' + (mejor.tipo === 'fila' ? 'fila ' : 'columna ') + mejor.indice1,
          notas: [
            'zeros: ' + mejor.ceros,
            'menors a calcular: ' + (n - mejor.ceros),
            'estalvi: ' + mejor.ceros + (mejor.ceros === 1 ? ' menor' : ' menors')
          ],
          pie: 'desenvolupant per ella el determinant surt ' + NT(Dm.total),
          label: 'Línia recomanada per al desenvolupament',
          cap: 'Amb ' + K(String(mejor.ceros)) + (mejor.ceros === 1 ? ' zero en la línia s\'estalvia ' : ' zeros en la línia s\'estalvien ') +
            K(String(mejor.ceros)) + (mejor.ceros === 1 ? ' determinant' : ' determinants') + ' d\'ordre ' + K(String(n - 1)) + '.'
        });
        if (mejor.ceros === 0) {
          h += aviso('Aquesta matriu <b>no té cap zero</b> en cap línia, de manera que és igual per on ' +
            'desenvolupis: sempre cal calcular ' + K(String(n)) + ' menors d\'ordre ' + K(String(n - 1)) +
            '. En aquest cas el que convé és <b>fer zeros primer</b> amb la propietat ' +
            K('F_i \\to F_i + kF_j') + ', que no canvia el determinant.');
        } else {
          h += bien('Desenvolupant per la ' + (mejor.tipo === 'fila' ? 'fila ' : 'columna ') + mejor.indice1 +
            ' només cal calcular ' + K(String(n - mejor.ceros)) + (n - mejor.ceros === 1 ? ' menor' : ' menors') + ' en lloc de ' +
            K(String(n)) + '.');
        }
        if (mejor.empates.length > 1) {
          h += parrafo('Hi ha empat a ' + mejor.ceros + (mejor.ceros === 1 ? ' zero' : ' zeros') + ' entre ' +
            mejor.empates.map(function (L) {
              return '<b>' + (L.tipo === 'fila' ? 'fila ' : 'columna ') + L.indice1 + '</b>';
            }).join(', ') + '. Qualsevol d\'elles serveix; l\'applet es queda amb la primera fila que empata.');
        }

        if (v.comprueba) {
          h += titulo('Comprovació: les ' + (2 * n) + ' línies donen el mateix número');
          var todas = [], bienTodas = true;
          mejor.lineas.forEach(function (L) {
            var D = S.desarrollo(A, L.tipo, L.indice);
            var ok = igual(D.total, det);
            if (!ok) bienTodas = false;
            todas.push({
              celdas: [
                (L.tipo === 'fila' ? 'fila ' : 'columna ') + L.indice1,
                String(n - L.ceros),
                K(D.terminos.map(function (t, q) {
                  return (q === 0 ? '' : ' + ') + aTex(t.i1, t.j1) + ATex(t.i1, t.j1);
                }).join('')),
                K(FT(D.total)),
                ok ? M.badge('coincideix', 'si') : M.badge('no coincideix', 'no')
              ],
              clase: ok ? '' : 'detc-ko'
            });
          });
          h += M.tabla(['Línia', 'Menors', 'Fórmula del desenvolupament', 'Resultat', ''], todas);
          if (bienTodas) {
            h += bien('Les ' + (2 * n) + ' línies donen ' + K('|A| = ' + FT(det)) + '. Per això es pot triar ' +
              'la que més convingui: el resultat no depèn de la línia, només el treball.');
          } else {
            h += mal('Alguna línia no coincideix amb el determinant. Torna a carregar la pàgina.');
          }
        }
        h += pista('En un examen: mira primer la matriu. Si hi ha una línia amb zeros, desenvolupa per ella; ' +
          'si no hi ha cap, fes zeros amb la propietat ' + K('F_i \\to F_i + kF_j') + ' i després desenvolupa.');
        return h;
      }));
  };

  /* ==================================================================
     9 · Archivo 07 · la suma por los adjuntos de una línea ajena
     ================================================================== */
  R.filaAjena = function (node) {
    return M.shell(node, 'Elements d\'una línia pels adjunts d\'una altra',
      'Si multipliques els elements d\'una línia pels <b>seus propis</b> adjunts i els sumes, surt el ' +
      'determinant. Però si els multipliques pels adjunts d\'una <b>altra</b> línia, la suma val ' +
      'sempre ' + K('0') + ': ' + K('a_{i1}A_{k1} + a_{i2}A_{k2} + \\dots + a_{in}A_{kn} = 0') +
      ' quan ' + K('i \\ne k') + '. ' + EJEMPLO + ' Tria les dues línies amb els controls lliscants i ' +
      'compara els dos casos. Línies numerades <b>des d\'1</b>.',
      [
        {
          id: 'A', label: 'Matriu quadrada d\'ordre 3 a 5 (una fila per línia)', type: 'textarea', rows: 5,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Treballa amb', type: 'select', value: 'fila',
          options: [{ value: 'fila', label: 'files' }, { value: 'columna', label: 'columnes' }]
        },
        { id: 'i', label: 'Línia i (els elements)', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'k', label: 'Línia k (els adjunts)', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        chips([
          { txt: 'Files 1 i 2 · suma 0', tip: 'el cas i ≠ k', set: { A: multilinea(ESC.tres), tipo: 'fila', i: 1, k: 2 } },
          { txt: 'Mateixa fila · surt |A|', tip: 'el cas i = k és el desenvolupament', set: { A: multilinea(ESC.tres), tipo: 'fila', i: 2, k: 2 } },
          { txt: 'Columnes 1 i 3 · suma 0', tip: 'val igual per a columnes', set: { A: multilinea(ESC.tres), tipo: 'columna', i: 1, k: 3 } },
          { txt: 'Amb zeros', tip: 'alguns sumands desapareixen', set: { A: multilinea(ESC.conCeros), tipo: 'fila', i: 3, k: 1 } },
          { txt: 'Ordre 4', tip: 'quatre sumands que es cancel·len', set: { A: multilinea(ESC.cuatro), tipo: 'fila', i: 4, k: 2 } },
          { txt: 'Ordre 5', tip: 'cinc sumands que es cancel·len', set: { A: multilinea(ESC.cinco), tipo: 'columna', i: 2, k: 5 } },
          { txt: 'Matriu singular', tip: 'aquí també surt 0 amb i = k', set: { A: multilinea(ESC.singular), tipo: 'fila', i: 1, k: 3 } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 3, 5);
        var n = A.f;
        var tipo = leeTipo(v.tipo);
        var nombre = (tipo === 'fila') ? 'fila' : 'columna';
        var i1 = leeIndice(v.i, n, nombre);
        var k1 = leeIndice(v.k, n, nombre);
        var i = i1 - 1, k = k1 - 1;
        var det = S.det(A);
        var q, terminos = [], suma = new M.Frac(0);

        for (q = 0; q < n; q++) {
          var pe = (tipo === 'fila') ? i : q, qe = (tipo === 'fila') ? q : i;
          var pa = (tipo === 'fila') ? k : q, qa = (tipo === 'fila') ? q : k;
          var elem = A.a[pe][qe];
          var adj = S.adjunto(A, pa, qa);
          var prod = elem.por(adj);
          suma = suma.mas(prod);
          terminos.push({
            elem: elem, adj: adj, prod: prod,
            ei: pe + 1, ej: qe + 1, ai: pa + 1, aj: qa + 1,
            menor: S.menorComp(A, pa, qa), signo: S.signoAdj(pa, qa)
          });
        }

        var h = cabecera(A);
        h += titulo('El compte: elements de la ' + nombre + ' ' + i1 + ' pels adjunts de la ' +
          nombre + ' ' + k1);
        h += figMatriz(A, {
          lineaTipo: tipo, linea: i,
          marca: (function () {
            var lista = [];
            for (var t = 0; t < n; t++) {
              lista.push(tipo === 'fila' ? [k, t] : [t, k]);
            }
            return lista;
          })(),
          titulo: 'En taronja la ' + nombre + ' ' + i1 + ' (els elements); en verd la ' + nombre + ' ' +
            k1 + ' (d\'on surten els adjunts)',
          notas: [
            'elements: ' + nombre + ' ' + i1,
            'adjunts: ' + nombre + ' ' + k1,
            i1 === k1 ? 'és la mateixa línia' : 'són línies diferents'
          ],
          pie: i1 === k1 ? 'amb i = k la suma és el determinant'
            : 'amb i ≠ k la suma val 0',
          label: 'Les dues línies de l\'experiment',
          cap: 'Cada element de la línia taronja es multiplica per l\'adjunt que ocupa la mateixa ' +
            'posició dins de la línia verda.'
        });

        h += M.tabla(['Sumand', 'Element', 'Adjunt', 'Signe', 'Menor', 'Producte'],
          terminos.map(function (t, q2) {
            return [
              'núm. ' + (q2 + 1),
              K(aTex(t.ei, t.ej) + ' = ' + FT(t.elem)),
              K(ATex(t.ai, t.aj) + ' = ' + FT(t.adj)),
              K(t.signo === 1 ? '+1' : '-1'),
              K(alfaTex(t.ai, t.aj) + ' = ' + FT(t.menor)),
              K(FT(t.prod))
            ];
          }));
        h += caja('La suma, terme a terme',
          terminos.map(function (t, q2) {
            return (q2 === 0 ? '' : ' + ') + aTex(t.ei, t.ej) + ATex(t.ai, t.aj);
          }).join('') + ' = ' +
          M.sumandosTex(terminos.map(function (t) { return FT(t.prod); })) + ' = ' + FT(suma));
        h += figBarras(terminos.map(function (t, q2) {
          return {
            etq: aTxt(t.ei, t.ej) + ' \u00b7 ' + ATxt(t.ai, t.aj),
            valor: Math.abs(t.prod.val()),
            col: cero(t.prod) ? COL.gris : (neg(t.prod) ? COL.rojo : COL.verde),
            nota: '(' + NT(t.prod) + ')'
          };
        }), {
          titulo: 'Els ' + n + ' sumands i el seu signe',
          pie: 'suma total = ' + NT(suma),
          label: 'Sumands del producte per una línia aliena',
          cap: i1 === k1 ? 'Amb ' + K('i = k') + ' els sumands sumen el determinant.'
            : 'Amb ' + K('i \\ne k') + ' els positius i els negatius es cancel·len exactament.'
        });

        h += titulo('Què ha sortit');
        if (i1 === k1) {
          h += M.resultado(K(FT(suma)), 'suma amb i = k (és el determinant)');
          h += bien('Has triat la <b>mateixa</b> línia dues vegades (' + K('i = k = ' + i1) + '), així que això ' +
            'és el desenvolupament pels adjunts d\'aquesta línia: la suma val ' + K('|A| = ' + FT(det)) + '. ' +
            'Mou un dels controls lliscants per a veure què passa amb dues línies diferents.');
        } else {
          /* el «≠» va por KaTeX, que lo compone con su propio espaciado */
          h += M.resultado(K(FT(suma)), 'suma amb ' + K('i \\neq k'));
          if (cero(suma)) {
            h += bien('Surt <b>' + K('0') + '</b>, com havia de ser: la suma dels elements d\'una línia ' +
              'pels adjunts d\'<b>una altra</b> línia sempre s\'anul·la, encara que els sumands per separat no ' +
              'siguin gens petits.');
          } else {
            h += mal('La suma hauria de ser 0. Torna a carregar la pàgina.');
          }
        }

        if (i1 === k1) { // sin cero
          h += titulo('Amb la mateixa línia no hi ha zero');
          h += parrafo('Amb ' + K('i = k') + ' no s\'anul·la res: la suma és el desenvolupament per aquesta línia i val ' +
            K('|A| = ' + FT(det)) + '. El zero només apareix quan els adjunts són d\'una <b>altra</b> línia.');
        } else {
        h += titulo('Per què surt zero');
        var B = A.copia();
        for (q = 0; q < n; q++) {
          if (tipo === 'fila') B.a[k][q] = A.a[i][q];
          else B.a[q][k] = A.a[q][i];
        }
        var detB = S.det(B);
        h += parrafo('Fixa\'t a la matriu ' + K('B') + ' que surt en <b>copiar la ' + nombre + ' ' + i1 +
          ' damunt de la ' + nombre + ' ' + k1 + '</b>, deixant tota la resta igual. En canviar només la ' +
          nombre + ' ' + k1 + ', els adjunts d\'aquesta línia <b>no canvien</b>: Es calculen ratllant-la, així ' +
          'que no depenen del que hagi escrit en ella.');
        h += caja('Matriu B: la ' + nombre + ' ' + k1 + ' s\'ha substituït per la ' + nombre + ' ' + i1,
          S.matTex(B));
        h += parrafo('Desenvolupant ' + K('|B|') + ' pel seu ' + nombre + ' ' + k1 + ' s\'obté ' +
          'exactament la suma de dalt, ' + K(FT(suma)) + '. Però ' + K('B') + ' té <b>dos ' +
          (tipo === 'fila' ? 'files' : 'columnes') + ' iguals</b>' +
          (i1 === k1 ? '' : ' (la ' + i1 + ' i la ' + k1 + ')') + ', i un determinant amb dues línies ' +
          'repetides val ' + K('0') + ' (propietat 4). Per tant la suma val ' + K('0') + '.');
        h += caja('Determinant de B', '|B| = ' + FT(detB));
        if (i1 !== k1) {
          var DB = S.desarrollo(B, tipo, k);
          h += M.kvs([
            'suma demanada: <b>' + M.esc(NT(suma)) + '</b>',
            'desenvolupament de |B| per la ' + nombre + ' ' + k1 + ': <b>' + M.esc(NT(DB.total)) + '</b>',
            '|B| = <b>' + M.esc(NT(detB)) + '</b>',
            '|A| = <b>' + M.esc(NT(det)) + '</b>'
          ]);
          if (igual(DB.total, suma) && cero(detB)) {
            h += bien('Les tres xifres quadren: la suma demanada, el desenvolupament de ' + K('|B|') + ' i el ' +
              'propi ' + K('|B| = 0') + '. Això demostra la propietat.');
          }
        }
        } // fin i ≠ k
        h += M.tabla(['Cas', 'Què se suma', 'Quant val'], [
          [K('i = k'), K('a_{i1}A_{i1} + \\dots + a_{in}A_{in}'), K('|A| = ' + FT(det))],
          [K('i \\ne k'), K('a_{i1}A_{k1} + \\dots + a_{in}A_{kn}'), K('0')]
        ]);
        h += aviso('<b>Per a què serveix això.</b> Aquestes dues igualtats juntes són les que donen ' +
          K('A \\cdot \\operatorname{Adj}(A)^t = |A| \\cdot I') + ', i d\'aquí surt la fórmula de la matriu ' +
          'inversa amb determinants que veuràs més endavant.');
        return h;
      }));
  };

  /* ==================================================================
     10 · cierre del módulo
     ================================================================== */
  M.extraC = true;
  if (M.monta) M.monta();
})();
