/* =====================================================================
   sys-applets-b.js · Módulo B del Tema 4 «Sistemas de ecuaciones e
   inecuaciones» · 1.º de Bachillerato · Matemáticas Aplicadas a las CCSS
   Ruta: 1-BatxMatesCCSS/sistemas-ecuaciones-inecuaciones/assets/sys-applets-b.js

   Cubre los apartados 4.7 a 4.11 del tema:

     4.7  Discusión de un sistema de ecuaciones (razones, determinante)
     4.8  Sistemas lineales con tres incógnitas (ternas, tres planos)
     4.9  Resolución por el método de Gauss (automático y manual)
     4.10 Discusión mediante Gauss, expresión matricial y rangos
     4.11 Problemas de ecuaciones lineales (del enunciado al sistema)

   Claves registradas (10):

     discusion2      Discusión de un sistema 2×2 comparando las razones
                     a/a', b/b', c/c' y el determinante; clasifica en
                     SCD / SCI / SI y dibuja las dos rectas.
     parametro       Sistema 2×2 cuyos coeficientes dependen de un
                     parámetro k: deslizador de k, cálculo EXACTO de los
                     valores críticos (raíces del determinante) y tabla
                     de discusión caso por caso.
     ternaSolucion   Comprueba si una terna (x0, y0, z0) es solución de
                     un sistema 3×3, ecuación por ecuación, y la compara
                     con la solución verdadera.
     planos3         Esquema SVG de las seis posiciones relativas de tres
                     planos, ligado al tipo de sistema y a los rangos.
     gauss           Matriz ampliada 3×4 editable, con modo automático
                     (todos los pasos en notación F_i -> F_i - k F_j) y
                     modo manual, en el que el alumno elige la operación
                     elemental y ve su efecto inmediato.
     escalonada      Forma escalonada, pivotes marcados, rango, filas
                     nulas y filas incompatibles.
     matricial       Paso del sistema a A·X = B y a la matriz ampliada,
                     y vuelta desde las matrices al sistema.
     rangoDiscusion  Compara rg(A) con rg(A|B) y con el número de
                     incógnitas: teorema de Rouché-Frobenius aplicado.
     discuteGauss    Gauss con un parámetro k en la matriz ampliada 3×4:
                     valores que anulan un pivote y estudio de cada caso.
     problemas       Banco de diez enunciados contextualizados: el alumno
                     declara las incógnitas, escribe las ecuaciones y el
                     applet corrige, resuelve y comenta.

   ---------------------------------------------------------------------
   Dependencias
   ---------------------------------------------------------------------
   Necesita el núcleo `sys-applets.js` (window.SYS) y la capa de álgebra
   lineal `sys-applets-lin.js`, que se cargan antes. De la capa lineal se
   usan literalmente: parseSistema, parseEcu, sisTex, ecuTex, Mat, matDe,
   matTex, matAmpliada, matPorVector, gauss, rango, det, detPasos,
   discute, resuelve, compruebaSol, plano, corte, puntoTex, fracDe y
   fracTex. Del núcleo: shell, registry, K, KD, esc, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, txt, line, poly, COL, Frac y parsePol.

   ---------------------------------------------------------------------
   Criterios didácticos
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con S.Frac (BigInt) en todo el módulo. La coma
      flotante solo aparece al convertir coordenadas en píxeles.
   2. Cada applet explica en su cabecera CÓMO se escriben las entradas,
      con ejemplos concretos: enteros (3, -2), decimales con coma (0,5),
      fracciones (3/4) y ecuaciones completas (2x-3y+z=5).
   3. Todo applet ofrece botones de escenario con, al menos, un caso SCD,
      uno SCI y uno SI, para que la clasificación se vea de golpe.
   4. Los errores del alumno nunca rompen el applet: se capturan y se
      muestran como un aviso amable que dice qué corregir.
   5. Las figuras son grandes (720×520 o más) y con tipografía grande,
      pensadas para proyectarse en clase.

   Clases CSS propias: todas con el prefijo `sysb-` (añadidas al final de
   sys-applets.css) para no chocar con los módulos A y C.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.SYS;
  if (!S) {
    if (window.console && console.error) {
      console.error('[sistemes] sys-applets-b.js necessita sys-applets.js carregat abans.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a la capa lineal: si falta, el mensaje es claro. */
  function lin() {
    if (!S.parseSistema || !S.gauss || !S.discute) {
      throw Error('No s\'ha carregat la capa d\'àlgebra lineal (sys-applets-lin.js). ' +
        'Torna a carregar la pàgina; si l\'avís persisteix, avisa el professor.');
    }
    return S;
  }

  function FR(v) { return lin().fracDe(v); }
  function FT(f, inline) { return lin().fracTex(f, inline === undefined ? true : inline); }
  function cero(f) { return f.n === 0n; }
  function negF(f) { return f.n < 0n; }
  function absF(f) { return negF(f) ? f.opuesto() : new Frac(f.n, f.d); }
  function igF(a, b) { return a.cmp(b) === 0; }
  function numF(f) { return Number(f.n) / Number(f.d); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }

  /* Botones de escenario a partir de una lista { txt, tip, set } */
  function chips(list) {
    return {
      type: 'presets',
      list: list.map(function (p) {
        return {
          label: p.txt, title: p.tip || '',
          apply: function (ctl) {
            Object.keys(p.set).forEach(function (k) {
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

  /* Envoltorio: cualquier error se convierte en un aviso amable. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad">Encara no hi ha res a mostrar: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad sysb-err">' + S.esc(m) + '</div>';
      }
    };
  }

  /* Insignia del tipo de sistema, siempre con el mismo color. */
  function insignia(tipo) {
    if (tipo === 'SCD') return S.badge('SCD · compatible determinat', 'si');
    if (tipo === 'SCI') return S.badge('SCI · compatible indeterminat', 'info');
    return S.badge('SI · incompatible', 'no');
  }
  function nombreTipo(tipo) {
    if (tipo === 'SCD') return 'sistema compatible determinat (solució única)';
    if (tipo === 'SCI') return 'sistema compatible indeterminat (infinites solucions)';
    return 'sistema incompatible (cap solució)';
  }

  /* Caja con rótulo y matriz/expresión en display. */
  function caja(label, tex) { return S.expr(label, tex); }

  /* Texto de una solución, con unidades opcionales. */
  function solTexto(vars, sol) {
    return vars.map(function (v, i) { return v + ' = ' + FT(sol[i]); }).join(', \\quad ');
  }

  /* ------------------------------------------------------------------
     Lectura de una matriz escrita por filas: una fila por línea,
     números separados por espacios. Admite enteros, decimales con coma
     y fracciones.  Ejemplo:  "1 1 1 6 / 2 -1 1 3 / 1 2 -1 4"
     ------------------------------------------------------------------ */
  function leeMatriz(txt, filas, cols, etiqueta) {
    etiqueta = etiqueta || 'la matriu';
    var lineas = String(txt === undefined || txt === null ? '' : txt)
      .split(/[\n;]+/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ''; });
    if (!lineas.length) {
      throw Error('Escriu ' + etiqueta + ': una fila per línia i els nombres separats per espais. ' +
        'Exemple de matriu ampliada 3×4:\n1 1 1 6\n2 -1 1 3\n1 2 -1 4');
    }
    if (filas && lineas.length !== filas) {
      throw Error(etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1) + ' ha de tenir ' + filas +
        ' files, una per línia, i has escrit ' + lineas.length + '. ' +
        'Si una equació no porta alguna incògnita, escriu un 0 en el seu lloc.');
    }
    var a = lineas.map(function (l, i) {
      var trozos = l.split(/\s+/).filter(function (t) { return t !== ''; });
      if (cols && trozos.length !== cols) {
        throw Error('La fila ' + (i + 1) + ' té ' + trozos.length + ' nombres i hauria de tenir ' + cols +
          '. Separa els nombres amb espais i escriu un 0 on falti un coeficient. ' +
          'Els nombres poden ser enters (3, -2), decimals amb coma (0,5) o fraccions (3/4).');
      }
      return trozos.map(function (t) { return FR(t); });
    });
    return lin().Mat(a);
  }

  /* Separa una matriz ampliada M en A (primeras c-1 columnas) y b. */
  function parte(M) {
    var A = [], b = [], i, j;
    for (i = 0; i < M.f; i++) {
      var fila = [];
      for (j = 0; j < M.c - 1; j++) fila.push(M.a[i][j]);
      A.push(fila);
      b.push(M.a[i][M.c - 1]);
    }
    return { A: lin().Mat(A), b: b };
  }

  /* Lee un sistema escrito con ecuaciones, con comprobaciones amables. */
  function leeSistema(txt, vars, minEc, maxEc) {
    var s = lin().parseSistema(txt, vars);
    if (minEc && s.m < minEc) {
      throw Error('Aquest applet necessita almenys ' + minEc + ' equacions i només has escrit ' + s.m +
        '. Escriu una equació per línia, per exemple:\n2x-3y+z=5\nx+y-z=0\n3x+2y=7');
    }
    if (maxEc && s.m > maxEc) {
      throw Error('Aquest applet admet com a molt ' + maxEc + ' equacions i has escrit ' + s.m + '.');
    }
    return s;
  }

  /* Lista de pasos de Gauss ya formateada. */
  function pasosGauss(G, aug, desde) {
    var h = '';
    G.pasos.forEach(function (p, i) {
      if (desde && i < desde) return;
      var cuerpo = (p.op ? KD(p.op) : '') + KD(lin().matTex(p.M, { aug: aug }));
      h += S.paso(i === 0 ? 'inici' : String(i), '<p>' + p.desc + '</p>' + cuerpo,
        i === 0 ? 'sysb-paso0' : '');
    });
    return h;
  }

  /* Diagnóstico de filas de una matriz ampliada ya escalonada. */
  function diagnosticoFilas(M) {
    var nulas = [], incomp = [], i, j;
    for (i = 0; i < M.f; i++) {
      var coefNulos = true, tiNulo = cero(M.a[i][M.c - 1]);
      for (j = 0; j < M.c - 1; j++) if (!cero(M.a[i][j])) coefNulos = false;
      if (coefNulos && tiNulo) nulas.push(i + 1);
      if (coefNulos && !tiNulo) incomp.push({ fila: i + 1, valor: M.a[i][M.c - 1] });
    }
    return { nulas: nulas, incompatibles: incomp };
  }

  /* Fracción exacta en TEXTO LLANO, para rótulos dentro de un <svg>:
     «8/5», «−3/5», «2». Dentro del SVG no hay KaTeX, así que nunca se
     puede escribir TeX ahí; la fórmula bonita va fuera, con S.K. */
  function fracTxt(f) {
    var n = String(f.n), d = String(f.d), neg = n.charAt(0) === '-';
    if (neg) n = n.slice(1);
    if (d.charAt(0) === '-') { d = d.slice(1); neg = !neg; }
    return (neg ? '\u2212' : '') + n + (d === '1' ? '' : '/' + d);
  }
  /* «P(8/5, 3/5)» en texto llano, listo para una etiqueta de figura. */
  function puntoTxt(x, y, nombre) {
    return (nombre === undefined ? 'P' : nombre) + '(' + fracTxt(x) + ', ' + fracTxt(y) + ')';
  }

  /* Rectas de un sistema 2×2 dibujadas con S.plano.
     Todas las etiquetas van en texto llano (r1, r2, P(8/5, 3/5)); la
     versión con TeX se añade DEBAJO de la figura, fuera del SVG. */
  function figura2x2(A, b, opts) {
    opts = opts || {};
    var rectas = [], i;
    var colores = [COL.azul, COL.rojo, COL.verde];
    var posiciones = [0.72, 0.34, 0.52];
    for (i = 0; i < A.f; i++) {
      if (cero(A.a[i][0]) && cero(A.a[i][1])) continue;
      rectas.push({
        a: A.a[i][0], b: A.a[i][1], c: b[i],
        color: colores[i % 3],
        pos: posiciones[rectas.length % 3],
        etiqueta: 'r' + (i + 1)
      });
    }
    if (!rectas.length) return '';
    var puntos = [];
    if (opts.punto) {
      puntos.push({
        x: numF(opts.punto[0]), y: numF(opts.punto[1]),
        etiqueta: puntoTxt(opts.punto[0], opts.punto[1]),
        color: COL.morado
      });
    }
    var cap = opts.cap || 'Cada equació és una recta. La posició relativa de les rectes és exactament la classificació del sistema.';
    if (opts.punto) {
      cap += ' Punt de tall: ' + K(lin().puntoTex(opts.punto[0], opts.punto[1])) + '.';
    }
    return lin().plano({
      W: 760, H: 560, rejilla: true, ejes: true,
      rectas: rectas, puntos: puntos,
      titulo: opts.titulo || 'Les equacions com a rectes del pla',
      cap: cap,
      label: opts.titulo || 'Rectes del sistema'
    });
  }

  /* ------------------------------------------------------------------
     Polinomios en el parámetro k (para `parametro` y `discuteGauss`).
     Se usan los polinomios del núcleo: array de Frac, índice = grado.
     ------------------------------------------------------------------ */
  function polK(txt, etiqueta) {
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') {
      throw Error('Falta ' + (etiqueta || 'un coeficient') + '. Escriu un nombre (3, -2, 0,5, 3/4) ' +
        'o una expressió amb el paràmetre (k, k-1, 2k+3).');
    }
    return S.parsePol(s, 'k', etiqueta || 'el coeficient');
  }
  function evalK(p, k) { return S.pEval(p, k).valor; }
  function polTex(p) { return S.pTex(p, 'k'); }
  function esConstante(p) { return S.pGrado(p) <= 0; }

  /* Valores críticos racionales de un polinomio en k. */
  function criticos(p) {
    if (S.pEsCero(p)) return { siempre: true, lista: [], otros: [] };
    var r = lin().solUni(p);
    var lista = [], otros = [];
    (r.raices || []).forEach(function (n) {
      if (n.frac) {
        /* Una raíz doble como (k-1)^2 aparece repetida: como valor crítico
           interesa una sola vez. */
        var repe = lista.some(function (f) { return igF(f, n.frac); });
        if (!repe) lista.push(n.frac);
      } else {
        otros.push(n);
      }
    });
    lista.sort(function (a, b) { return a.cmp(b); });
    return { siempre: false, lista: lista, otros: otros, grado: S.pGrado(p) };
  }
  function listaKTex(lista) {
    return lista.map(function (f) { return 'k = ' + FT(f); }).join(', \\quad ');
  }

  /* Matriz de polinomios evaluada en un valor de k. */
  function evalMat(P, k) {
    return lin().Mat(P.map(function (fila) {
      return fila.map(function (p) { return evalK(p, k); });
    }));
  }
  function matPolTex(P, aug) {
    var colspec = '', j;
    for (j = 0; j < P[0].length; j++) {
      if (aug && j === P[0].length - aug) colspec += '|';
      colspec += 'c';
    }
    var filas = P.map(function (fila) {
      return fila.map(function (p) { return polTex(p); }).join(' & ');
    });
    return '\\left(\\begin{array}{' + colspec + '}' + filas.join(' \\\\ ') + '\\end{array}\\right)';
  }

  /* Determinante 2×2 y 3×3 de una matriz de polinomios en k. */
  function detPol(P) {
    var n = P.length;
    if (n === 2) return S.pResta(S.pMult(P[0][0], P[1][1]), S.pMult(P[0][1], P[1][0]));
    var t1 = S.pMult(S.pMult(P[0][0], P[1][1]), P[2][2]);
    var t2 = S.pMult(S.pMult(P[0][1], P[1][2]), P[2][0]);
    var t3 = S.pMult(S.pMult(P[0][2], P[1][0]), P[2][1]);
    var t4 = S.pMult(S.pMult(P[0][2], P[1][1]), P[2][0]);
    var t5 = S.pMult(S.pMult(P[0][0], P[1][2]), P[2][1]);
    var t6 = S.pMult(S.pMult(P[0][1], P[1][0]), P[2][2]);
    return S.pResta(S.pSuma(S.pSuma(t1, t2), t3), S.pSuma(S.pSuma(t4, t5), t6));
  }

  /* Coeficiente·variable con su signo, como se escribe a mano. */
  function termK(p, v) {
    var nz = p.filter(function (c) { return c.n !== 0n; }).length;
    if (!nz) return { s: '', t: '' };
    if (nz > 1) return { s: '+', t: '\\left(' + polTex(p) + '\\right)' + v };
    var neg = p.some(function (c) { return c.n < 0n; });
    var t = polTex(neg ? p.map(function (c) { return c.opuesto(); }) : p);
    return { s: neg ? '-' : '+', t: (t === '1' ? '' : t) + v };
  }
  function filaSistema(a, b, c) {
    var x = termK(a, 'x'), y = termK(b, 'y');
    var izq = x.t ? (x.s === '-' ? '-' : '') + x.t : '';
    var op = y.t ? (x.t ? y.s : (y.s === '-' ? '-' : '')) : '';
    return izq + ' & ' + op + ' & ' + (y.t || (x.t ? '' : '0')) + ' & = & ' + polTex(c);
  }
  /* Factor de un producto: entre paréntesis si es negativo o tiene varios términos. */
  function factorK(p) {
    var t = polTex(p);
    var nz = p.filter(function (c) { return c.n !== 0n; }).length;
    return (nz > 1 || t.charAt(0) === '-') ? '\\left(' + t + '\\right)' : t;
  }
  function textoRaices(lista) {
    return lista.map(function (n) { return 'k = ' + (n.frac ? FT(n.frac) : n.tex); }).join(', \\quad ');
  }
  /* Raíces reales (racionales e irracionales) de una lista de polinomios. */
  function raicesDe(polis) {
    var out = [];
    polis.forEach(function (p) {
      if (S.pEsCero(p)) return;
      (lin().solUni(p).raices || []).forEach(function (n) {
        if (!out.some(function (m) { return Math.abs(m.val - n.val) < 1e-9; })) out.push(n);
      });
    });
    return out.sort(function (a, b) { return a.val - b.val; });
  }
  /* ------------------------------------------------------------------
     Escalonamiento con parámetro. Solo intercambios de filas y
     F_i -> a·F_i - q(k)·F_j con a constante distinta de 0: son válidos
     para cualquier valor de k (nunca se divide ni se multiplica por
     una expresión que pueda valer 0).
     ------------------------------------------------------------------ */
  function mcmDen(q) {
    var m = 1n;
    q.forEach(function (c) {
      var a = m, b = c.d;
      while (b) { var t = a % b; a = b; b = t; }
      m = m / a * c.d;
    });
    return m;
  }
  function multQ(q) {                       /* «- (k+1)», «+ 2», «- k» */
    var nz = q.filter(function (c) { return c.n !== 0n; });
    if (nz.length === 1) {
      var neg = nz[0].n < 0n;
      var t = polTex(neg ? S.pEscala(q, -1) : q);
      return (neg ? '+ ' : '- ') + (t === '1' ? '' : t);
    }
    return '- \\left(' + polTex(q) + '\\right)';
  }
  function gaussK(P) {
    var M = P.map(function (f) { return f.slice(); });
    var n = M[0].length - 1, pasos = [], r = 0, col, i, guarda;
    var F = function (i) { return 'F_{' + (i + 1) + '}'; };
    var copia = function () { return M.map(function (f) { return f.slice(); }); };
    var unidad = function (p) { return Math.abs(p[p.length - 1].val()) === 1 ? 0 : 1; };
    for (col = 0; col < n && r < M.length; col++) {
      for (guarda = 0; guarda < 20; guarda++) {
        var nz = [];
        for (i = r; i < M.length; i++) if (!S.pEsCero(M[i][col])) nz.push(i);
        if (!nz.length) break;
        /* pivote: la expresión de menor grado; entre números, mejor 1 o -1 */
        nz.sort(function (a, b) {
          return (S.pGrado(M[a][col]) - S.pGrado(M[b][col])) ||
            (unidad(M[a][col]) - unidad(M[b][col])) || (a - b);
        });
        var piv = nz[0];
        if (piv !== r) {
          var tmp = M[r]; M[r] = M[piv]; M[piv] = tmp;
          pasos.push({ op: F(r) + ' \\leftrightarrow ' + F(piv), M: copia() });
        }
        var ops = [], quedan = false;
        for (i = r + 1; i < M.length; i++) {
          if (S.pEsCero(M[i][col])) continue;
          var q = S.pDiv(M[i][col], M[r][col]).q;
          var a = new Frac(mcmDen(q), 1n);
          var qa = S.pEscala(q, a);
          M[i] = M[i].map(function (x, j) { return S.pResta(S.pEscala(x, a), S.pMult(qa, M[r][j])); });
          var at = a.n === 1n && a.d === 1n ? '' : FT(a);
          ops.push(F(i) + ' \\to ' + at + F(i) + ' ' + multQ(qa) + F(r));
          if (!S.pEsCero(M[i][col])) quedan = true;
        }
        if (ops.length) pasos.push({ op: ops.join(', \\quad '), M: copia() });
        if (!quedan) break;
      }
      if (!S.pEsCero(M[r][col])) r++;
    }
    return { M: M, pasos: pasos };
  }
  /* Matriz de polinomios con los pivotes recuadrados. */
  function matEscTex(M) {
    var colspec = 'c'.repeat(M[0].length - 1) + '|c';
    var filas = M.map(function (fila) {
      var piv = -1, j;
      for (j = 0; j < fila.length - 1; j++) if (!S.pEsCero(fila[j])) { piv = j; break; }
      return fila.map(function (p, j) { return j === piv ? '\\boxed{' + polTex(p) + '}' : polTex(p); }).join(' & ');
    });
    return '\\left(\\begin{array}{' + colspec + '}' + filas.join(' \\\\ ') + '\\end{array}\\right)';
  }
  function factorizadoK(p) {
    if (S.pGrado(p) < 2) return polTex(p);
    var Fz = S.factorizaPol(p);
    if (!Fz.lineales.length) return polTex(p);
    var t = S.factorizaTexPol(Fz, 'k');
    return t && t !== polTex(p) ? polTex(p) + ' = ' + t : polTex(p);
  }

  function compruebaGrado(Dk) {
    if (S.pGrado(Dk) >= 3 && S.pGrado(S.raicesRacionales(Dk).resto) >= 3) throw Error('El determinant queda de grau 3 o més i no es pot factoritzar amb els mètodes d’aquest curs. Fes servir coeficients de primer grau en k.');
  }
  /* Rango con tolerancia: solo para los valores irracionales de k. */
  function rangoNum(M) {
    var A = M.map(function (f) { return f.slice(); }), r = 0, col, i, j, m = 1;
    A.forEach(function (f) { f.forEach(function (x) { m = Math.max(m, Math.abs(x)); }); });
    for (col = 0; col < A[0].length && r < A.length; col++) {
      var p = -1, best = 1e-8 * m;
      for (i = r; i < A.length; i++) if (Math.abs(A[i][col]) > best) { best = Math.abs(A[i][col]); p = i; }
      if (p < 0) continue;
      var tmp = A[r]; A[r] = A[p]; A[p] = tmp;
      for (i = r + 1; i < A.length; i++) {
        var q = A[i][col] / A[r][col];
        for (j = col; j < A[0].length; j++) A[i][j] -= q * A[r][j];
      }
      r++;
    }
    return r;
  }
  /* Rangos y tipo para un valor crítico (exacto si es racional). P = matriz ampliada en k. */
  function casoK(P, raiz, vars) {
    var n = vars.length;
    if (raiz.frac) {
      var M = P.map(function (f) { return f.map(function (p) { return evalK(p, raiz.frac); }); });
      var D = lin().discute(M.map(function (f) { return f.slice(0, n); }), M.map(function (f) { return f[n]; }), vars);
      return { rA: D.rA, rAb: D.rAb, tipo: D.tipo, M: M };
    }
    var N = P.map(function (f) {
      return f.map(function (p) {
        var v = 0, i;
        for (i = p.length - 1; i >= 0; i--) v = v * raiz.val + numF(p[i]);
        return v;
      });
    });
    var rA = rangoNum(N.map(function (f) { return f.slice(0, n); })), rAb = rangoNum(N);
    return { rA: rA, rAb: rAb, tipo: rA < rAb ? 'SI' : (rA === n ? 'SCD' : 'SCI'), M: null };
  }
  /* Si |A| es siempre 0: valores de k que cambian la discusión y caso general. */
  function casosDetNulo(P, vars) {
    var n = vars.length, menores = [], i, j, c;
    var menor = function (filas, cols) {
      return detPol(filas.map(function (i) { return cols.map(function (j) { return P[i][j]; }); }));
    };
    var pares = [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3]].filter(function (q) { return q[1] <= n; });
    var filas2 = n === 2 ? [[0, 1]] : [[0, 1], [0, 2], [1, 2]];
    filas2.forEach(function (fi) { pares.forEach(function (co) { menores.push(menor(fi, co)); }); });
    if (n === 3) [[0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach(function (co) { menores.push(menor([0, 1, 2], co)); });
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) menores.push(P[i][j]);
    var cand = raicesDe(menores);
    var libre = [[13, 7], [17, 5], [-23, 9], [31, 11]].map(function (q) { return new Frac(q[0], q[1]); })
      .filter(function (f) { return !cand.some(function (r) { return Math.abs(r.val - numF(f)) < 1e-6; }); })[0];
    var general = casoK(P, { frac: libre }, vars);
    var especiales = cand.map(function (r) { return { raiz: r, caso: casoK(P, r, vars) }; })
      .filter(function (x) { return x.caso.rA !== general.rA || x.caso.rAb !== general.rAb; });
    return { general: general, especiales: especiales };
  }

  /* Texto explicativo de la discusión, común a varios applets. */
  function bloqueDiscusion(D) {
    var h = S.kvs([
      'rg(A) = <b>' + D.rA + '</b>',
      'rg(A|B) = <b>' + D.rAb + '</b>',
      'incògnites: <b>' + D.n + '</b>',
      'tipus: <b>' + D.tipo + '</b>'
    ]);
    h += '<p class="sysb-txt">' + S.texifica(D.texto) + '</p>';
    return h;
  }

  /* Solución (única o paramétrica) presentada con cariño. */
  function bloqueSolucion(D) {
    if (D.tipo === 'SI') {
      return '<p class="ap-warn">En escalonar apareix una fila del tipus ' + K('0 = c') + ' amb ' +
        K('c \\neq 0') + ', que és un absurd: <b>el sistema no té solució</b>.</p>';
    }
    if (D.tipo === 'SCD') {
      return S.resultado(K(solTexto(D.vars, D.sol)), 'solució única del sistema');
    }
    return caja('Solució general (infinites solucions)', D.param.texParam) +
      '<p class="sysb-txt">' + D.param.descripcion + '</p>';
  }

  /* ==================================================================
     1 · Tema 4.7 · discusión de un sistema 2×2
     ================================================================== */
  R.discusion2 = function (node) {
    S.shell(node, 'Discussió d\'un sistema de dues equacions amb dues incògnites',
      'Escriu <b>una equació a cada línia</b>, amb les incògnites ' + K('x') + ' e ' + K('y') + '. ' +
      'S\'admeten: enters (<code>2x-3y=5</code>), decimals amb coma (<code>0,5x+y=1,5</code>), ' +
      'fraccions (<code>3/4x-y=2</code>), incògnites en els dos membres (<code>3x=2y-1</code>) ' +
      'i parèntesi (<code>2(x-1)+y=4</code>). L\'ordre dels termes és lliure. ' +
      'L\'applet compara les raons ' + K('\\frac{a}{a\'}, \\frac{b}{b\'}, \\frac{c}{c\'}') +
      ', calcula el determinant i decideix si el sistema és SCD, SCI o SI.',
      [
        {
          id: 'sis', label: 'Sistema (una equació per línia)', type: 'textarea', rows: 3,
          value: '2x+3y=5\nx-y=1', ancho: '22rem',
          place: '2x+3y=5\nx-y=1'
        },
        chips([
          { txt: 'SCD · rectes secants', tip: 'solució única', set: { sis: '2x+3y=5\nx-y=1' } },
          { txt: 'SCI · mateixa recta', tip: 'infinites solucions', set: { sis: 'x+2y=4\n3x+6y=12' } },
          { txt: 'SI · rectes paral·leles', tip: 'sense solució', set: { sis: 'x+2y=4\n2x+4y=1' } },
          { txt: 'Amb fraccions', tip: 'coeficients 3/4 i 1/2', set: { sis: '3/4x-y=2\nx+1/2y=3' } },
          { txt: 'Amb decimals', tip: 'coma decimal', set: { sis: '0,5x+y=1,5\nx-0,25y=2' } },
          { txt: 'Incògnites als dos costats', tip: 'ordre lliure', set: { sis: '3x=2y-1\n4y+2x=6' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, ['x', 'y'], 2, 2);
        if (sis.m !== 2) throw Error('Escriu exactament dues equacions, una a cada línia.');
        var A = sis.A, b = sis.b;
        var D = lin().discute(A, b, ['x', 'y']);

        var h = caja('Sistema tal com l\'ha llegit l\'applet', lin().sisTex(A, b, ['x', 'y']));
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';

        /* --- razones de los coeficientes --- */
        var a1 = A.a[0][0], b1 = A.a[0][1], c1 = b[0];
        var a2 = A.a[1][0], b2 = A.a[1][1], c2 = b[1];
        function razon(p, q) {
          if (cero(q)) return { tex: '\\text{no es pot formar}', frac: null };
          return { tex: FT(p.entre(q)), frac: p.entre(q) };
        }
        var ra = razon(a1, a2), rb = razon(b1, b2), rc = razon(c1, c2);
        h += '<h5>Pas 1 · comparació de les raons dels coeficients</h5>';
        h += S.tabla(['Raó', 'Valor exacte', 'Què mesura'], [
          [K('\\dfrac{a}{a\'} = \\dfrac{' + FT(a1) + '}{' + FT(a2) + '}'), K(ra.tex), 'coeficients de ' + K('x')],
          [K('\\dfrac{b}{b\'} = \\dfrac{' + FT(b1) + '}{' + FT(b2) + '}'), K(rb.tex), 'coeficients de ' + K('y')],
          [K('\\dfrac{c}{c\'} = \\dfrac{' + FT(c1) + '}{' + FT(c2) + '}'), K(rc.tex), 'termes independents']
        ]);
        var mismasAB = (ra.frac && rb.frac) ? igF(ra.frac, rb.frac)
          : (cero(a1.por(b2).menos(a2.por(b1))));
        var mismasABC = mismasAB && ((ra.frac && rc.frac) ? igF(ra.frac, rc.frac)
          : cero(a1.por(c2).menos(a2.por(c1))) && cero(b1.por(c2).menos(b2.por(c1))));
        var reglaTxt;
        if (!mismasAB) {
          reglaTxt = 'Les raons dels coeficients de ' + K('x') + ' i de ' + K('y') +
            ' són <b>diferents</b>: les rectes tenen pendents diferents, es tallen en un punt i el sistema és <b>compatible determinat</b>.';
        } else if (mismasABC) {
          reglaTxt = 'Les tres raons <b>coincideixen</b>: la segona equació és la primera multiplicada per un nombre, ' +
            'les dues rectes són la mateixa i el sistema és <b>compatible indeterminat</b>.';
        } else {
          reglaTxt = 'Les raons dels coeficients coincideixen però la dels termes independents <b>no</b>: ' +
            'les rectes són paral·leles i diferents, així que el sistema és <b>incompatible</b>.';
        }
        h += '<p class="sysb-txt">' + reglaTxt + '</p>';

        /* --- determinante --- */
        h += '<h5>Pas 2 · el determinant de la matriu de coeficients</h5>';
        var dp = lin().detPasos(A);
        h += caja('Regla del producte en creu', dp.tex);
        h += '<p class="sysb-txt">' + (cero(dp.valor)
          ? 'El determinant val ' + K('0') + ': les dues equacions són proporcionals en els seus coeficients, ' +
          'així que el sistema no pot ser compatible determinat. Cal mirar els termes independents per separar SCI de SI.'
          : 'El determinant és diferent de zero (' + K('|A| = ' + FT(dp.valor)) + '), i això basta per a assegurar que el sistema és ' +
          '<b>compatible determinat</b>: té una única solució.') + '</p>';

        /* --- rangos y conclusión --- */
        h += '<h5>Pas 3 · rangs i conclusió</h5>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);

        /* --- posición relativa y figura --- */
        var cr = lin().corte(
          { a: a1, b: b1, c: c1 },
          { a: a2, b: b2, c: c2 }
        );
        h += '<p class="sysb-txt"><b>Geometria:</b> ' + cr.texto + '</p>';
        h += figura2x2(A, b, {
          punto: D.tipo === 'SCD' ? D.sol : null,
          titulo: 'Les dues equacions, vistes com a rectes',
          cap: 'Rectes secants → SCD · rectes coincidents → SCI · rectes paral·leles diferents → SI.'
        });
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 4.7 · sistemas con un parámetro
     ================================================================== */
  R.parametro = function (node) {
    S.shell(node, 'Sistemes amb un paràmetre',
      'Els sis coeficients del sistema ' +
      K('\\left\\{\\begin{array}{l} a x + b y = c \\\\ a\'x + b\'y = c\' \\end{array}\\right.') +
      ' poden ser nombres o expressions amb el paràmetre ' + K('k') + '. ' +
      'Escriu enters (<code>3</code>, <code>-2</code>), decimals amb coma (<code>0,5</code>), ' +
      'fraccions (<code>3/4</code>) o expressions en <code>k</code> (<code>k</code>, <code>k-1</code>, ' +
      '<code>2k+3</code>, <code>k^2</code>). Mou el lliscador per a veure què passa a les rectes; ' +
      'la taula de discussió calcula els <b>valors crítics exactes</b> de ' + K('k') + '.',
      [
        { id: 'a1', label: 'a', type: 'text', value: 'k', ancho: '7rem' },
        { id: 'b1', label: 'b', type: 'text', value: '1', ancho: '7rem' },
        { id: 'c1', label: 'c', type: 'text', value: '3', ancho: '7rem' },
        { id: 'a2', label: "a'", type: 'text', value: '4', ancho: '7rem' },
        { id: 'b2', label: "b'", type: 'text', value: 'k', ancho: '7rem' },
        { id: 'c2', label: "c'", type: 'text', value: '6', ancho: '7rem' },
        { id: 'k', label: 'Valor de k', type: 'range', min: -6, max: 6, step: 0.5, value: 2 },
        chips([
          { txt: 'kx+y=3 · 4x+ky=6', tip: 'valors crítics k = 2 i k = −2', set: { a1: 'k', b1: '1', c1: '3', a2: '4', b2: 'k', c2: '6', k: 2 } },
          { txt: 'SCD per a gairebé tot k', tip: 'un únic valor crític', set: { a1: '1', b1: '2', c1: '3', a2: 'k', b2: '4', c2: '6', k: 1 } },
          { txt: 'SCI en el valor crític', tip: 'les dues rectes es fonen', set: { a1: '1', b1: '2', c1: '3', a2: '2', b2: '4', c2: 'k', k: 6 } },
          { txt: 'SI en el valor crític', tip: 'a k = 2 les rectes són paral·leles', set: { a1: '1', b1: '1', c1: '3', a2: 'k', b2: '2', c2: '4', k: 2 } },
          { txt: 'Sense valors crítics', tip: 'sempre SCD', set: { a1: '1', b1: '0', c1: 'k', a2: '0', b2: '1', c2: '2', k: 3 } },
          { txt: 'Paràmetre quadràtic', tip: 'k² − 1 = 0', set: { a1: 'k', b1: '1', c1: '1', a2: '1', b2: 'k', c2: '1', k: 1 } }
        ])
      ],
      safe(function (v) {
        var P = [
          [polK(v.a1, 'el coeficient a'), polK(v.b1, 'el coeficient b')],
          [polK(v.a2, "el coeficient a'"), polK(v.b2, "el coeficient b'")]
        ];
        var Q = [polK(v.c1, 'el terme independent c'), polK(v.c2, "el terme independent c'")];
        var kVal = FR(String(v.k));

        var h = caja('Sistema amb paràmetre',
          '\\left\\{\\begin{array}{rcrcl}' +
          filaSistema(P[0][0], P[0][1], Q[0]) + ' \\\\ ' + filaSistema(P[1][0], P[1][1], Q[1]) +
          '\\end{array}\\right.');

        /* --- determinante como polinomio en k --- */
        var Dk = detPol(P);
        h += '<h5>Pas 1 · el determinant en funció de ' + K('k') + '</h5>';
        h += caja('Determinant', '|A(k)| = ' + factorK(P[0][0]) + ' \\cdot ' + factorK(P[1][1]) +
          ' - ' + factorK(P[0][1]) + ' \\cdot ' + factorK(P[1][0]) + ' = ' + polTex(Dk));

        compruebaGrado(Dk);
        var cr = criticos(Dk);
        var todas = raicesDe(cr.siempre ? [] : [Dk]);
        var Ab = [[P[0][0], P[0][1], Q[0]], [P[1][0], P[1][1], Q[1]]];
        var texCrit;
        if (cr.siempre) {
          texCrit = 'El determinant és idènticament ' + K('0') + ': <b>per a qualsevol valor de </b>' + K('k') +
            ' les dues equacions tenen coeficients proporcionals, així que el sistema mai no és compatible determinat.';
        } else if (!cr.lista.length && !cr.otros.length) {
          texCrit = 'El determinant no s\'anul·la per a cap valor de ' + K('k') +
            ': el sistema és <b>compatible determinat per a tot</b> ' + K('k') + ', sense casos especials.';
        } else {
          texCrit = 'Els <b>valors crítics</b> són els que anul·len el determinant: ' + K(textoRaices(todas)) +
            '. Per a qualsevol altre valor de ' + K('k') + ' el determinant no és zero i el sistema és SCD.';
        }
        h += '<p class="sysb-txt">' + texCrit + '</p>';

        /* --- tabla de discusión por casos --- */
        h += '<h5>Pas 2 · taula de discussió</h5>';
        var filas = [];
        var fila = function (etq, raiz, caso) {
          var Ak = raiz && raiz.frac ? caso.M.map(function (f) { return f.slice(0, 2); }) : null;
          return [K(etq), K(Ak ? lin().sisTex(lin().Mat(Ak), caso.M.map(function (f) { return f[2]; }), ['x', 'y']) : '|A| = 0'),
            'rg(A) = ' + caso.rA + ' · rg(A|B) = ' + caso.rAb, insignia(caso.tipo)];
        };
        if (!cr.siempre) {
          var excep = todas.length
            ? todas.map(function (n) { return 'k \\neq ' + (n.frac ? FT(n.frac) : n.tex); }).join(', \\; ')
            : '\\text{qualsevol } k';
          filas.push([K(excep), K('|A| \\neq 0'), 'rg(A) = rg(A|B) = 2 = n', insignia('SCD')]);
          todas.forEach(function (r) {
            filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), r, casoK(Ab, r, ['x', 'y'])));
          });
        } else {
          var nulo = casosDetNulo(Ab, ['x', 'y']);
          filas.push([K(nulo.especiales.length ? '\\text{un altre valor de } k' : '\\text{qualsevol } k'), K('|A| = 0'),
            'rg(A) = ' + nulo.general.rA + ' · rg(A|B) = ' + nulo.general.rAb, insignia(nulo.general.tipo)]);
          nulo.especiales.forEach(function (x) {
            var r = x.raiz;
            filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), r, x.caso));
          });
        }
        h += S.tabla(['Cas', 'Situació', 'Rangs', 'Tipus'], filas);

        /* --- el valor del deslizador --- */
        h += '<h5>Pas 3 · què passa amb ' + K('k = ' + FT(kVal)) + '</h5>';
        var A2 = evalMat(P, kVal);
        var b2 = Q.map(function (p) { return evalK(p, kVal); });
        var D2 = lin().discute(A2, b2, ['x', 'y']);
        h += caja('Sistema per a aquest valor de k', lin().sisTex(A2, b2, ['x', 'y']));
        h += '<div class="sysb-tipo">' + insignia(D2.tipo) + '</div>';
        h += S.kvs([
          '|A| = <b>' + K(FT(evalK(Dk, kVal))) + '</b>',
          'rg(A) = <b>' + D2.rA + '</b>',
          'rg(A|B) = <b>' + D2.rAb + '</b>'
        ]);
        h += bloqueSolucion(D2);
        h += figura2x2(A2, b2, {
          punto: D2.tipo === 'SCD' ? D2.sol : null,
          titulo: 'Les dues rectes per a k = ' + numF(kVal).toString().replace('.', ','),
          cap: 'Mou el lliscador: en passar per un valor crític les rectes es tornen paral·leles o es fonen en una sola.'
        });
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 4.8 · ¿es esta terna solución del sistema?
     ================================================================== */
  R.ternaSolucion = function (node) {
    S.shell(node, 'Solucions d\'un sistema de tres incògnites',
      'Una terna ' + K('(x_0, y_0, z_0)') + ' és solució del sistema sol si compleix <b>totes</b> les equacions ' +
      'alhora. Escriu el sistema amb una equació per línia (<code>2x-3y+z=5</code>, <code>x+y-z=0</code>) ' +
      'i després els tres valors de la terna: enters (<code>2</code>, <code>-1</code>), ' +
      'decimals amb coma (<code>1,5</code>) o fraccions (<code>3/4</code>).',
      [
        {
          id: 'sis', label: 'Sistema (una equació per línia)', type: 'textarea', rows: 3,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        { id: 'x0', label: 'x₀', type: 'text', value: '1', ancho: '7rem' },
        { id: 'y0', label: 'y₀', type: 'text', value: '2', ancho: '7rem' },
        { id: 'z0', label: 'z₀', type: 'text', value: '3', ancho: '7rem' },
        chips([
          { txt: 'SCD · terna correcta', tip: '(1, 2, 3) compleix les tres', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', x0: '1', y0: '2', z0: '3' } },
          { txt: 'SCD · terna incorrecta', tip: 'falla en dues equacions', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', x0: '2', y0: '2', z0: '2' } },
          { txt: 'SCI · infinites ternes', tip: 'una equació repetida', set: { sis: 'x+y+z=6\n2x+2y+2z=12\nx-y=0', x0: '3', y0: '3', z0: '0' } },
          { txt: 'SI · cap terna serveix', tip: 'sistema incompatible', set: { sis: 'x+y+z=1\nx+y+z=2\nx-y=0', x0: '0', y0: '0', z0: '1' } },
          { txt: 'Terna amb fraccions', tip: 'valors 1/2 i 3/2', set: { sis: '2x+2y=4\nx-y=-1\nz=3', x0: '1/2', y0: '3/2', z0: '3' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, ['x', 'y', 'z'], 2, 4);
        var A = sis.A, b = sis.b, vars = ['x', 'y', 'z'];
        var x0 = FR(String(v.x0).trim()), y0 = FR(String(v.y0).trim()), z0 = FR(String(v.z0).trim());
        var terna = [x0, y0, z0];

        var h = caja('Sistema', lin().sisTex(A, b, vars));
        h += caja('Terna que comprovarem', '(x_0, y_0, z_0) = ' +
          '\\left(' + FT(x0) + ',\\; ' + FT(y0) + ',\\; ' + FT(z0) + '\\right)');

        /* --- comprobación ecuación por ecuación --- */
        var filas = [], todas = true, i, j;
        for (i = 0; i < A.f; i++) {
          var partes = [], suma = F0();
          for (j = 0; j < A.c; j++) {
            var c = A.a[i][j];
            if (cero(c)) continue;
            partes.push((partes.length ? (negF(c) ? ' - ' : ' + ') : (negF(c) ? '-' : '')) +
              (igF(absF(c), F1()) ? '' : FT(absF(c)) + ' \\cdot ') +
              '\\left(' + FT(terna[j]) + '\\right)');
            suma = suma.mas(c.por(terna[j]));
          }
          if (!partes.length) partes.push('0');
          var ok = igF(suma, b[i]);
          if (!ok) todas = false;
          filas.push({
            celdas: [
              K('E_' + (i + 1) + ':\\; ' + lin().ecuTex(A.a[i], b[i], vars)),
              K(partes.join('') + ' = ' + FT(suma)),
              K(FT(b[i])),
              ok ? S.badge('es compleix', 'si') : S.badge('no es compleix', 'no')
            ],
            clase: ok ? 'sysb-ok' : 'sysb-ko'
          });
        }
        h += '<h5>Substitució equació per equació</h5>';
        h += S.tabla(['Equació', 'Valor del primer membre', 'Hauria de valer', 'Es compleix?'], filas);

        h += todas
          ? '<p class="ap-ok">La terna compleix <b>totes</b> les equacions: és una solució del sistema.</p>'
          : '<p class="ap-warn">N\'hi ha prou que falli <b>una sola</b> equació perquè la terna no sigui solució del sistema. ' +
          'Complir algunes equacions no és suficient.</p>';

        /* --- la solución verdadera --- */
        var D = lin().resuelve(A, b, vars);
        h += '<h5>I quines són les solucions veritables?</h5>';
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);
        if (D.tipo === 'SCD') {
          h += '<p class="sysb-txt">Com que el sistema és ' + nombreTipo('SCD') + ', només hi ha una terna que el compleix: ' +
            K('\\left(' + D.sol.map(function (f) { return FT(f); }).join(',\\; ') + '\\right)') + '.</p>';
        }
        h += caja('Matriu ampliada del sistema', lin().matTex(D.Ab, { aug: 1 }));
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 4.8 · posiciones relativas de tres planos
     ================================================================== */

  /* Paralelogramo estilizado que representa un plano. */
  function planoSVG(x, y, w, h, sk, col, alfa, ancho) {
    var pts = [[x, y], [x + w, y], [x + w - sk, y + h], [x - sk, y + h]];
    return '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') +
      '" fill="' + col + '" fill-opacity="' + (alfa === undefined ? 0.22 : alfa) +
      '" stroke="' + col + '" stroke-width="' + (ancho || 3) + '" stroke-linejoin="round"/>';
  }
  function rot(cx, cy, w, h, ang, col, alfa) {
    return '<g transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')">' +
      planoSVG(cx - w / 2, cy - h / 2, w, h, 42, col, alfa) + '</g>';
  }

  var ESCENAS = {
    punto: function () {
      var b = '';
      b += rot(380, 300, 460, 210, -16, COL.azul, 0.18);
      b += rot(380, 300, 460, 210, 18, COL.rojo, 0.16);
      b += rot(380, 300, 440, 220, 78, COL.verde, 0.14);
      b += S.circle(380, 300, 11, COL.morado, '#fff', 3);
      b += S.txt(398, 282, 'solució única', { anchor: 'start', size: 20, weight: 'bold', fill: COL.morado });
      b += S.txt(96, 176, 'π₁', { size: 24, weight: 'bold', fill: COL.azul });
      b += S.txt(668, 196, 'π₂', { size: 24, weight: 'bold', fill: COL.rojo });
      b += S.txt(378, 112, 'π₃', { size: 24, weight: 'bold', fill: COL.verde });
      return b;
    },
    recta: function () {
      var b = '';
      b += rot(380, 300, 460, 200, -22, COL.azul, 0.18);
      b += rot(380, 300, 460, 200, 22, COL.rojo, 0.16);
      b += rot(380, 300, 460, 200, 66, COL.verde, 0.14);
      b += S.line(140, 386, 620, 214, COL.morado, 7);
      b += S.txt(626, 200, 'recta comuna', { anchor: 'start', size: 20, weight: 'bold', fill: COL.morado });
      b += S.txt(96, 200, 'π₁', { size: 24, weight: 'bold', fill: COL.azul });
      b += S.txt(96, 430, 'π₂', { size: 24, weight: 'bold', fill: COL.rojo });
      b += S.txt(660, 430, 'π₃', { size: 24, weight: 'bold', fill: COL.verde });
      return b;
    },
    plano: function () {
      var b = '';
      b += planoSVG(120, 200, 470, 190, 60, COL.azul, 0.18);
      b += planoSVG(132, 212, 470, 190, 60, COL.rojo, 0.14);
      b += planoSVG(144, 224, 470, 190, 60, COL.verde, 0.12);
      b += S.txt(380, 452, 'els tres plans són el mateix', { size: 22, weight: 'bold', fill: COL.morado });
      b += S.txt(614, 214, 'π₁ = π₂ = π₃', { anchor: 'start', size: 22, weight: 'bold', fill: COL.azulOsc });
      return b;
    },
    paralelos: function () {
      var b = '';
      b += planoSVG(150, 150, 440, 130, 55, COL.azul, 0.18);
      b += planoSVG(150, 290, 440, 130, 55, COL.rojo, 0.16);
      b += planoSVG(150, 430, 440, 130, 55, COL.verde, 0.14);
      b += S.txt(612, 176, 'π₁', { anchor: 'start', size: 24, weight: 'bold', fill: COL.azul });
      b += S.txt(612, 316, 'π₂', { anchor: 'start', size: 24, weight: 'bold', fill: COL.rojo });
      b += S.txt(612, 456, 'π₃', { anchor: 'start', size: 24, weight: 'bold', fill: COL.verde });
      b += S.txt(360, 122, 'plans paral·lels: cap punt comú', { size: 21, weight: 'bold', fill: COL.texto });
      return b;
    },
    dosParalelos: function () {
      var b = '';
      b += planoSVG(140, 170, 430, 130, 55, COL.azul, 0.18);
      b += planoSVG(140, 330, 430, 130, 55, COL.rojo, 0.16);
      b += rot(360, 320, 420, 250, 74, COL.verde, 0.14);
      b += S.line(196, 300, 596, 232, COL.morado, 6);
      b += S.line(196, 460, 596, 392, COL.morado, 6);
      b += S.txt(600, 196, 'π₁', { anchor: 'start', size: 24, weight: 'bold', fill: COL.azul });
      b += S.txt(600, 356, 'π₂', { anchor: 'start', size: 24, weight: 'bold', fill: COL.rojo });
      b += S.txt(330, 108, 'π₃', { size: 24, weight: 'bold', fill: COL.verde });
      b += S.txt(360, 526, 'dues rectes de tall paral·leles: no hi ha punt comú als tres', { size: 19, weight: 'bold', fill: COL.texto });
      return b;
    },
    prisma: function () {
      var b = '';
      b += rot(380, 300, 430, 220, -30, COL.azul, 0.16);
      b += rot(380, 300, 430, 220, 30, COL.rojo, 0.16);
      b += planoSVG(150, 380, 460, 140, 50, COL.verde, 0.14);
      b += S.line(250, 200, 250, 470, COL.morado, 6);
      b += S.line(510, 200, 510, 470, COL.morado, 6);
      b += S.line(380, 150, 380, 430, COL.morado, 6);
      b += S.txt(120, 250, 'π₁', { size: 24, weight: 'bold', fill: COL.azul });
      b += S.txt(650, 250, 'π₂', { size: 24, weight: 'bold', fill: COL.rojo });
      b += S.txt(120, 470, 'π₃', { size: 24, weight: 'bold', fill: COL.verde });
      b += S.txt(380, 534, 'tres rectes de tall paral·leles: formen un prisma, sense punt comú', { size: 19, weight: 'bold', fill: COL.texto });
      return b;
    }
  };

  var DESC_ESCENA = {
    punto: {
      titulo: 'Els tres plans es tallen en un punt',
      rangos: 'rg(A) = rg(A|B) = 3 = n',
      tipo: 'SCD',
      texto: 'Cada equació és un pla de l\'espai. Quan els tres es tallen en un únic punt, aquest punt és ' +
        'única terna que compleix les tres equacions: el sistema és compatible determinat.'
    },
    recta: {
      titulo: 'Els tres plans comparteixen una recta',
      rangos: 'rg(A) = rg(A|B) = 2 < 3 = n',
      tipo: 'SCI',
      texto: 'Els plans es tallen dos a dos en la mateixa recta (formen un feix). Tots els punts d\'aquesta recta són ' +
        'solucions: n\'hi ha infinites, descrites amb un paràmetre (un grau de llibertat).'
    },
    plano: {
      titulo: 'Els tres plans són el mateix',
      rangos: 'rg(A) = rg(A|B) = 1 < 3 = n',
      tipo: 'SCI',
      texto: 'Les tres equacions són proporcionals: diuen el mateix. Qualsevol punt del pla és solució, així que ' +
        'les solucions depenen de dos paràmetres (dos graus de llibertat).'
    },
    paralelos: {
      titulo: 'Plans paral·lels diferents',
      rangos: 'rg(A) = 1 < rg(A|B) = 2',
      tipo: 'SI',
      texto: 'Els coeficients de les incògnites són proporcionals, però els termes independents no segueixen aquesta ' +
        'proporció: els plans són paral·lels i no tenen cap punt en comú. El sistema és incompatible.'
    },
    dosParalelos: {
      titulo: 'Dos plans paral·lels tallats per un tercer',
      rangos: 'rg(A) = 2 < rg(A|B) = 3',
      tipo: 'SI',
      texto: 'El tercer pla talla els altres dos en dues rectes paral·leles. No existeix cap punt que estigui en els ' +
        'tres plans alhora: el sistema és incompatible.'
    },
    prisma: {
      titulo: 'Els plans es tallen dos a dos (prisma)',
      rangos: 'rg(A) = 2 < rg(A|B) = 3',
      tipo: 'SI',
      texto: 'Cada parella de plans es talla en una recta, però les tres rectes són paral·leles i formen la superfície ' +
        'd\'un prisma triangular. No hi ha cap punt comú als tres: el sistema és incompatible.'
    }
  };

  /* ¿Son proporcionales dos filas de coeficientes? */
  function proporcionales(u, w) {
    var i, j;
    for (i = 0; i < u.length; i++) {
      for (j = 0; j < u.length; j++) {
        if (!cero(u[i].por(w[j]).menos(u[j].por(w[i])))) return false;
      }
    }
    var todoCeroU = u.every(cero), todoCeroW = w.every(cero);
    return !todoCeroU && !todoCeroW;
  }

  /* Escena que corresponde a un sistema 3×3 concreto. */
  function escenaDe(A, b) {
    var D = lin().discute(A, b, ['x', 'y', 'z']);
    var clave;
    if (D.tipo === 'SCD') clave = 'punto';
    else if (D.tipo === 'SCI') clave = (D.rA === 1 ? 'plano' : 'recta');
    else if (D.rA === 1) clave = 'paralelos';
    else {
      /* rg(A) = 2: ¿hay dos planos paralelos o es un prisma? */
      var hayPar = false, i, j;
      for (i = 0; i < A.f; i++) {
        for (j = i + 1; j < A.f; j++) {
          if (proporcionales(A.a[i], A.a[j])) hayPar = true;
        }
      }
      clave = hayPar ? 'dosParalelos' : 'prisma';
    }
    return { clave: clave, disc: D };
  }

  R.planos3 = function (node) {
    S.shell(node, 'Posicions relatives de tres plans',
      'Cada equació amb tres incògnites és un <b>pla</b> de l\'espai, i resoldre el sistema és cercar els punts ' +
      'comuns als tres. Escriu el sistema amb una equació per línia (<code>x+y+z=6</code>, ' +
      '<code>2x-3y+z=5</code>); admet decimals amb coma (<code>0,5</code>) i fraccions (<code>3/4</code>). ' +
      'També pots escollir directament una posició al desplegable per veure\'n l\'esquema.',
      [
        {
          id: 'sis', label: 'Sistema (una equació per línia)', type: 'textarea', rows: 3,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        {
          id: 'modo', label: 'Què dibuixo', type: 'select', value: 'sistema', ancho: '13rem',
          options: [
            { value: 'sistema', label: 'la posició del meu sistema' },
            { value: 'punto', label: 'esquema: tall en un punt' },
            { value: 'recta', label: 'esquema: recta comuna' },
            { value: 'plano', label: 'esquema: plans coincidents' },
            { value: 'paralelos', label: 'esquema: plans paral·lels' },
            { value: 'dosParalelos', label: 'esquema: dos paral·lels i un de secant' },
            { value: 'prisma', label: 'esquema: prisma (talls dos a dos)' }
          ]
        },
        chips([
          { txt: 'SCD · punt', tip: 'els tres plans es tallen en un punt', set: { modo: 'sistema', sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2' } },
          { txt: 'SCI · recta', tip: 'un feix de plans', set: { modo: 'sistema', sis: 'x+y+z=3\n2x+y-z=2\n3x+2y=5' } },
          { txt: 'SCI · pla', tip: 'les tres equacions són la mateixa', set: { modo: 'sistema', sis: 'x+y+z=3\n2x+2y+2z=6\n3x+3y+3z=9' } },
          { txt: 'SI · paral·lels', tip: 'mateixos coeficients, diferent terme', set: { modo: 'sistema', sis: 'x+y+z=1\nx+y+z=2\nx+y+z=3' } },
          { txt: 'SI · prisma', tip: 'talls dos a dos', set: { modo: 'sistema', sis: 'x+y+z=1\nx-y+2z=2\n2x+4z=5' } },
          { txt: 'SI · dos paral·lels', tip: 'dos plans paral·lels i un que els talla', set: { modo: 'sistema', sis: 'x+y+z=1\n2x+2y+2z=5\nx-y=0' } }
        ])
      ],
      safe(function (v) {
        var h = '';
        var clave, D = null, A = null, b = null;
        if (v.modo === 'sistema') {
          var sis = leeSistema(v.sis, ['x', 'y', 'z'], 3, 3);
          A = sis.A; b = sis.b;
          var e = escenaDe(A, b);
          clave = e.clave; D = e.disc;
          h += caja('Sistema llegit', lin().sisTex(A, b, ['x', 'y', 'z']));
        } else {
          clave = v.modo;
        }
        if (!DESC_ESCENA[clave]) {
          throw Error('Tria una de les opcions del desplegable «Què dibuixo»: la posició del teu sistema ' +
            'o un dels sis esquemes.');
        }
        var info = DESC_ESCENA[clave];
        h += '<div class="sysb-tipo">' + insignia(info.tipo) + '</div>';
        h += S.svgWrap(ESCENAS[clave](), 760, 560,
          'Esquema de tres plans: ' + info.titulo,
          info.titulo + '. És un esquema, no una figura a escala: serveix per reconèixer la posició relativa.');
        h += S.kvs(['posició: <b>' + info.titulo + '</b>', 'rangs típics: <b>' + info.rangos + '</b>',
          'tipus: <b>' + info.tipo + '</b>']);
        h += '<p class="sysb-txt">' + info.texto + '</p>';

        if (D) {
          h += '<h5>Els rangs del teu sistema</h5>';
          h += bloqueDiscusion(D);
          h += bloqueSolucion(D);
          h += caja('Matriu ampliada', lin().matTex(lin().matAmpliada(A, b), { aug: 1 }));
        } else {
          h += '<p class="sysb-txt">Tria «la posició del meu sistema» en el desplegable perquè l\'applet calculi els ' +
            'rangs de les equacions que has escrit i decideixi en quin dels sis casos estàs.</p>';
        }

        h += '<h5>Les sis posicions d\'un cop d\'ull</h5>';
        var filas = ['punto', 'recta', 'plano', 'paralelos', 'dosParalelos', 'prisma'].map(function (c) {
          var d = DESC_ESCENA[c];
          return {
            celdas: [d.titulo, K('\\operatorname{rg}(A)') + ' i ' + K('\\operatorname{rg}(A|B)') + ': ' + d.rangos,
              insignia(d.tipo)],
            clase: c === clave ? 'sysb-ok' : ''
          };
        });
        h += S.tabla(['Posició relativa', 'Rangs', 'Tipus de sistema'], filas);
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 4.9 · método de Gauss, automático y manual
     ================================================================== */

  /* Aplica una operación elemental a una matriz (devuelve copia). */
  function aplicaOp(M, op) {
    var N = M.copia(), c;
    if (op.tipo === 'inter') {
      var t = N.a[op.i]; N.a[op.i] = N.a[op.j]; N.a[op.j] = t;
      return N;
    }
    if (op.tipo === 'escala') {
      for (c = 0; c < N.c; c++) N.a[op.i][c] = N.a[op.i][c].por(op.k);
      return N;
    }
    for (c = 0; c < N.c; c++) N.a[op.i][c] = N.a[op.i][c].menos(op.k.por(N.a[op.j][c]));
    return N;
  }
  function opTexto(op) {
    if (op.tipo === 'inter') return 'F_{' + (op.i + 1) + '} \\leftrightarrow F_{' + (op.j + 1) + '}';
    if (op.tipo === 'escala') return 'F_{' + (op.i + 1) + '} \\to ' + FT(op.k) + ' F_{' + (op.i + 1) + '}';
    var sg = negF(op.k) ? ' + ' : ' - ';
    var cuerpo = igF(absF(op.k), F1()) ? '' : FT(absF(op.k));
    return 'F_{' + (op.i + 1) + '} \\to F_{' + (op.i + 1) + '}' + sg + cuerpo + 'F_{' + (op.j + 1) + '}';
  }

  /* Sugerencia del siguiente movimiento en el modo manual. */
  function sugerencia(M) {
    var r = 0, j, i;
    for (j = 0; j < M.c - 1 && r < M.f; j++) {
      var piv = -1;
      for (i = r; i < M.f; i++) if (!cero(M.a[i][j])) { piv = i; break; }
      if (piv < 0) continue;
      if (piv !== r) {
        return 'Intercanvia les files ' + (r + 1) + ' i ' + (piv + 1) +
          ' per a col·locar un pivot no nul en la columna ' + (j + 1) + '.';
      }
      for (i = r + 1; i < M.f; i++) {
        if (cero(M.a[i][j])) continue;
        var k = M.a[i][j].entre(M.a[r][j]);
        return 'Fes zero l\'element de la fila ' + (i + 1) + ', columna ' + (j + 1) +
          ' amb l\'operació ' + K('F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '} - ' + FT(k) +
            'F_{' + (r + 1) + '}') + ', és a dir: fila destinació ' + (i + 1) + ', fila origen ' + (r + 1) +
          ' i multiplicador ' + K(FT(k)) + '.';
      }
      r++;
    }
    return null;
  }

  R.gauss = function (node) {
    var hist = [];
    S.shell(node, 'Mètode de Gauss pas a pas',
      'Escriu la <b>matriu ampliada</b> ' + K('(A|B)') + ' del sistema: <b>una fila per línia</b> i ' +
      '<b>quatre nombres separats per espais</b> en cada fila (els tres coeficients i el terme ' +
      'independent). Admet enters (<code>1 -2 3 5</code>), decimals amb coma (<code>0,5</code>) i ' +
      'fraccions (<code>3/4</code>); escriu <code>0</code> on falti una incògnita. ' +
      'En el <b>mode automàtic</b> veuràs tots els passos en la notació ' +
      K('F_i \\to F_i - k\\,F_j') + '; en el <b>mode manual</b> tries tu l\'operació (fila origen, ' +
      'fila destinació i multiplicador) i l\'applet aplica l\'efecte i et diu si vas bé.',
      [
        {
          id: 'M', label: 'Matriu ampliada 3×4', type: 'textarea', rows: 3,
          value: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', ancho: '18rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '12rem',
          options: [{ value: 'auto', label: 'automàtic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operació', type: 'select', value: 'resta', ancho: '17rem',
          options: [
            { value: 'resta', label: 'Fd → Fd − k·Fo' },
            { value: 'inter', label: 'intercanviar Fd ↔ Fo' },
            { value: 'escala', label: 'Fd → k·Fd' }
          ]
        },
        { id: 'dest', label: 'Fila destinació Fd', type: 'select', value: '2', ancho: '8rem', options: [{ value: '1', label: 'F₁' }, { value: '2', label: 'F₂' }, { value: '3', label: 'F₃' }] },
        { id: 'orig', label: 'Fila origen Fo', type: 'select', value: '1', ancho: '8rem', options: [{ value: '1', label: 'F₁' }, { value: '2', label: 'F₂' }, { value: '3', label: 'F₃' }] },
        { id: 'k', label: 'Multiplicador k', type: 'text', value: '2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Aplica l\'operació', type: 'button',
          click: function (ctl) {
            try {
              var i = Number(ctl.dest.value) - 1, j = Number(ctl.orig.value) - 1;
              var t = ctl.tipo.value;
              var k = (t === 'inter') ? F1() : FR(String(ctl.k.value));
              if (t !== 'escala' && i === j) throw Error('La fila destinació i la fila origen han de ser diferents.');
              if (t === 'escala' && cero(k)) throw Error('No es pot multiplicar una fila per 0.');
              hist.push({ tipo: t, i: i, j: j, k: k });
            } catch (e) {
              hist.push({ error: (e && e.message) || 'Operació no vàlida.' });
            }
          }
        },
        {
          id: 'deshacer', label: 'Desfés', type: 'button',
          click: function () { hist.pop(); }
        },
        {
          id: 'reiniciar', label: 'Reinicia', type: 'button',
          click: function () { hist.length = 0; }
        },
        chips([
          { txt: 'SCD · solució única', tip: '(1, 2, 3)', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'SCI · fila nul·la', tip: 'apareix 0 0 0 | 0', set: { M: '1 1 1 3\n2 1 -1 2\n3 2 0 5', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'SI · fila impossible', tip: 'apareix 0 0 0 | c amb c ≠ 0', set: { M: '1 1 1 1\n2 2 2 5\n1 -1 0 0', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'Amb fraccions', tip: 'coeficients 1/2 i 3/4', set: { M: '1/2 1 -1 2\n3/4 -1 2 1\n1 1 1 4', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'Cal intercanviar', tip: 'el primer pivot és 0', set: { M: '0 2 1 5\n1 1 1 6\n2 -1 1 3', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'Practica en manual', tip: 'comença tu l\'escalonament', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', modo: 'manual', tipo: 'resta', dest: '2', orig: '1', k: '2' }, extra: function () { hist.length = 0; } }
        ])
      ],
      safe(function (v) {
        var M = leeMatriz(v.M, 3, 4, 'la matriu ampliada');
        var pa = parte(M);
        var vars = ['x', 'y', 'z'];
        var D = lin().discute(pa.A, pa.b, vars);

        var h = caja('Sistema que representa aquesta matriu', lin().sisTex(pa.A, pa.b, vars));
        h += caja('Matriu ampliada de partida', lin().matTex(M, { aug: 1 }));

        if (v.modo === 'auto') {
          var G = lin().gauss(M, { aug: 1 });
          h += '<h5>Escalonament automàtic</h5>';
          h += '<p class="sysb-txt">Cada pas usa una operació elemental: sumar a una fila un múltiple d\'una altra ' +
            '(' + K('F_i \\to F_i - k F_j') + ') o intercanviar dues files. Aquestes operacions no canvien les ' +
            'solucions del sistema: el sistema que surt és <b>equivalent</b> al de partida.</p>';
          h += pasosGauss(G, 1, 0);
          h += caja('Matriu escalonada, amb els pivots marcats',
            lin().matTex(G.fin, { aug: 1, marca: G.pivotes }));
          var dg = diagnosticoFilas(G.fin);
          if (dg.incompatibles.length) {
            h += '<p class="ap-warn">La fila ' + dg.incompatibles[0].fila + ' ha quedat ' +
              K('0x + 0y + 0z = ' + FT(dg.incompatibles[0].valor)) + ', que és impossible. ' +
              'Tan bon punt apareix una fila així es pot parar: el sistema és <b>incompatible</b>.</p>';
          }
          if (dg.nulas.length) {
            h += '<p class="sysb-txt">Han quedat ' + dg.nulas.length + ' fila(s) completament nul·les (' +
              K('0 = 0') + '): aquestes equacions no aportaven informació nova, eren combinació de les altres.</p>';
          }
          h += '<h5>Conclusió</h5>';
          h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
          h += bloqueDiscusion(D);
          h += bloqueSolucion(D);
          if (D.tipo === 'SCD') {
            h += '<p class="sysb-txt">Des de l\'última fila cap amunt s\'aïlla cada incògnita (substitució ' +
              'cap endarrere) i s\'obté la solució.</p>';
            var comp = lin().compruebaSol(pa.A, pa.b, D.sol);
            h += S.tabla(['Equació', 'Primer membre', 'Terme independent', 'Quadra?'],
              comp.filas.map(function (f) {
                return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                  f.ok ? S.badge('sí', 'si') : S.badge('no', 'no')];
              }));
          }
          return h;
        }

        /* ---------------- modo manual ---------------- */
        h += '<h5>Mode manual: tu tries l\'operació</h5>';
        h += '<p class="sysb-txt">Tria el tipus d\'operació, la fila destinació, la fila origen i el multiplicador; ' +
          'després prem <b>Aplica l\'operació</b>. Pots prémer <b>Desfés</b> per anul·lar l\'últim moviment o <b>Reinicia</b> ' +
          'i començar de nou. Recorda: el multiplicador pot ser enter (<code>2</code>), decimal amb coma ' +
          '(<code>0,5</code>) o fracció (<code>3/4</code>), i també negatiu (<code>-3</code>).</p>';

        var actual = M.copia(), errores = [];
        var lista = '';
        hist.forEach(function (op, idx) {
          if (op.error) { errores.push(op.error); return; }
          actual = aplicaOp(actual, op);
          lista += S.paso(String(idx + 1),
            '<p>Operació triada: ' + K(opTexto(op)) + '</p>' +
            KD(lin().matTex(actual, { aug: 1 })));
        });
        if (errores.length) {
          h += '<div class="mx-bad sysb-err">' + S.esc(errores[errores.length - 1]) + '</div>';
        }
        h += lista || '<p class="sysb-txt">Encara no s\'ha aplicat cap operació: la matriu és la de partida.</p>';
        h += caja('Matriu actual', lin().matTex(actual, { aug: 1 }));

        var dgm = diagnosticoFilas(actual);
        var avisos = [];
        if (dgm.nulas.length) {
          avisos.push('Fila(s) nul·la(s): ' + dgm.nulas.join(', ') + '. Una fila ' + K('0 = 0') +
            ' significa que aquesta equació era combinació de les altres.');
        }
        if (dgm.incompatibles.length) {
          avisos.push('Atenció: la fila ' + dgm.incompatibles[0].fila + ' diu ' +
            K('0 = ' + FT(dgm.incompatibles[0].valor)) + ', que és impossible: el sistema és incompatible.');
        }
        if (avisos.length) h += '<ul class="sysb-avisos"><li>' + avisos.join('</li><li>') + '</li></ul>';

        var sug = sugerencia(actual);
        h += sug
          ? '<p class="sysb-pista"><b>Pista:</b> ' + sug + '</p>'
          : '<p class="ap-ok">La matriu ja està <b>escalonada</b>: a sota de cada pivot només hi ha zeros. ' +
          'Ara s\'aïlla de baix a dalt.</p>';

        var pam = parte(actual);
        h += S.kvs([
          'rg(A) actual = <b>' + lin().rango(pam.A) + '</b>',
          'rg(A|B) actual = <b>' + lin().rango(actual) + '</b>',
          'operacions aplicades: <b>' + hist.filter(function (o) { return !o.error; }).length + '</b>'
        ]);
        h += '<p class="sysb-txt">Les operacions elementals no canvien els rangs ni les solucions: el sistema de ' +
          'la matriu actual és equivalent al de partida. Per això la classificació no varia per moltes operacions ' +
          'que facis.</p>';
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueSolucion(D);
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 4.9 · forma escalonada y pivotes
     ================================================================== */
  R.escalonada = function (node) {
    S.shell(node, 'Forma escalonada, pivots i rang',
      'Escriu la matriu ampliada del sistema: <b>una fila per línia</b> i els nombres separats per espais ' +
      '(per exemple <code>1 1 1 6</code>). Valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) ' +
      'i fraccions (<code>3/4</code>). L\'applet escalona, <b>marca els pivots</b>, compta el rang i localitza ' +
      'les files nul·les (' + K('0 = 0') + ') i les files impossibles (' + K('0 = c') + ' amb ' + K('c \\neq 0') + ').',
      [
        {
          id: 'M', label: 'Matriu ampliada', type: 'textarea', rows: 3,
          value: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', ancho: '18rem'
        },
        {
          id: 'jordan', label: 'Continua fins a Gauss-Jordan (zeros també a dalt)', type: 'check', value: false
        },
        chips([
          { txt: 'SCD · tres pivots', tip: 'rang 3', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', jordan: false } },
          { txt: 'SCI · una fila nul·la', tip: 'rang 2 amb 3 incògnites', set: { M: '1 1 1 3\n2 1 -1 2\n3 2 0 5', jordan: false } },
          { txt: 'SI · fila impossible', tip: '0 0 0 | 3', set: { M: '1 1 1 1\n2 2 2 5\n1 -1 0 0', jordan: false } },
          { txt: 'Dues files nul·les', tip: 'rang 1', set: { M: '1 2 3 4\n2 4 6 8\n3 6 9 12', jordan: false } },
          { txt: 'Sistema 2×3', tip: 'menys equacions que incògnites', set: { M: '1 1 1 6\n1 -1 2 3', jordan: false } },
          { txt: 'Gauss-Jordan', tip: 'matriu identitat a l\'esquerra', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', jordan: true } }
        ])
      ],
      safe(function (v) {
        var M = leeMatriz(v.M, 0, 0, 'la matriu ampliada');
        if (M.c < 2) throw Error('Cada fila necessita almenys dos nombres: els coeficients i el terme independent.');
        var pa = parte(M);
        var vars = ['x', 'y', 'z', 't'].slice(0, M.c - 1);
        var G = lin().gauss(M, { aug: 1, jordan: !!v.jordan });

        var h = caja('Sistema associat', lin().sisTex(pa.A, pa.b, vars));
        h += caja('Matriu ampliada de partida', lin().matTex(M, { aug: 1 }));
        h += '<h5>Escalonament</h5>';
        h += pasosGauss(G, 1, 1) || '<p class="sysb-txt">La matriu ja estava escalonada: no ha calgut cap operació.</p>';
        h += caja(v.jordan ? 'Forma reduïda de Gauss-Jordan (pivots marcats)' : 'Forma escalonada (pivots marcats)',
          lin().matTex(G.fin, { aug: 1, marca: G.pivotes }));

        var filas = G.pivotes.map(function (p) {
          return [K('a_{' + (p[0] + 1) + (p[1] + 1) + '} = ' + FT(G.fin.a[p[0]][p[1]])),
            'fila ' + (p[0] + 1), 'columna ' + (p[1] + 1) + ' (incògnita ' + vars[p[1]] + ')'];
        });
        h += '<h5>Els pivots</h5>';
        h += filas.length
          ? S.tabla(['Pivot', 'Fila', 'Columna'], filas)
          : '<p class="sysb-txt">No hi ha cap pivot: tots els coeficients són nuls.</p>';
        h += '<p class="sysb-txt">Un <b>pivot</b> és el primer element no nul d\'una fila escalonada. ' +
          'El nombre de pivots de la part de coeficients és el <b>rang</b> de ' + K('A') + '.</p>';

        var dg = diagnosticoFilas(G.fin);
        var rA = lin().rango(pa.A), rAb = lin().rango(M);
        h += S.kvs([
          'rg(A) = <b>' + rA + '</b>',
          'rg(A|B) = <b>' + rAb + '</b>',
          'incògnites = <b>' + (M.c - 1) + '</b>',
          'files nul·les = <b>' + dg.nulas.length + '</b>',
          'files impossibles = <b>' + dg.incompatibles.length + '</b>'
        ]);
        if (dg.nulas.length) {
          h += '<p class="sysb-txt">Files nul·les (' + K('0 = 0') + '): ' + dg.nulas.join(', ') +
            '. Corresponen a equacions que eren combinació de les altres; es poden ratllar sense perdre res.</p>';
        }
        if (dg.incompatibles.length) {
          h += '<p class="ap-warn">Fila impossible: la número ' + dg.incompatibles[0].fila + ' ha quedat ' +
            K('0 = ' + FT(dg.incompatibles[0].valor)) + '. Cap terna de nombres pot complir-la, ' +
            'així que el sistema no té solució.</p>';
        }

        var D = lin().discute(pa.A, pa.b, vars);
        h += '<h5>Conclusió</h5>';
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);
        return h;
      }));
  };

  /* ==================================================================
     7 · Tema 4.10 · expresión matricial de un sistema
     ================================================================== */
  R.matricial = function (node) {
    S.shell(node, 'Expressió matricial d\'un sistema',
      'Tot sistema lineal es pot escriure com a ' + K('A \\cdot X = B') + ', on ' + K('A') +
      ' és la matriu de coeficients, ' + K('X') + ' la columna d\'incògnites i ' + K('B') +
      ' la de termes independents. En el mode <b>sistema → matrius</b> escriu una equació per línia ' +
      '(<code>2x-3y+z=5</code>, <code>x+y=2</code>, amb decimals <code>0,5</code> o fraccions <code>3/4</code>). ' +
      'En el mode <b>matrius → sistema</b> escriu la matriu ampliada amb els nombres separats per espais ' +
      '(<code>2 -3 1 5</code>) i l\'applet reconstrueix les equacions.',
      [
        {
          id: 'modo', label: 'Direcció', type: 'select', value: 'sm', ancho: '16rem',
          options: [
            { value: 'sm', label: 'sistema → matrius' },
            { value: 'ms', label: 'matrius → sistema' }
          ]
        },
        {
          id: 'sis', label: 'Sistema (una equació per línia)', type: 'textarea', rows: 3,
          value: '2x-3y+z=5\nx+y-z=0\n3x+2y=7', ancho: '20rem'
        },
        {
          id: 'M', label: 'Matriu ampliada (una fila per línia)', type: 'textarea', rows: 3,
          value: '2 -3 1 5\n1 1 -1 0\n3 2 0 7', ancho: '16rem'
        },
        chips([
          { txt: 'SCD · 3×3', tip: 'solució única', set: { modo: 'sm', sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2' } },
          { txt: 'SCI · equació repetida', tip: 'infinites solucions', set: { modo: 'sm', sis: 'x+y+z=3\n2x+2y+2z=6\nx-y=0', M: '1 1 1 3\n2 2 2 6\n1 -1 0 0' } },
          { txt: 'SI · contradicció', tip: 'sense solució', set: { modo: 'sm', sis: 'x+y=1\nx+y=2\nx-y=0', M: '1 1 1\n1 1 2\n1 -1 0' } },
          { txt: 'Sistema 2×2', tip: 'matrius petites', set: { modo: 'sm', sis: '2x+3y=5\nx-y=1', M: '2 3 5\n1 -1 1' } },
          { txt: 'De matrius a sistema', tip: 'camí de tornada', set: { modo: 'ms', M: '1 0 -2 4\n0 1 3 -1\n2 1 0 5', sis: 'x-2z=4\ny+3z=-1\n2x+y=5' } },
          { txt: 'Amb fraccions', tip: 'coeficients 1/2', set: { modo: 'sm', sis: '1/2x+y=3\nx-1/3y=1', M: '1/2 1 3\n1 -1/3 1' } }
        ])
      ],
      safe(function (v) {
        var A, b, vars, h = '';
        if (v.modo === 'sm') {
          var sis = leeSistema(v.sis, null, 1, 4);
          A = sis.A; b = sis.b; vars = sis.vars;
          h += caja('Sistema de partida', lin().sisTex(A, b, vars));
        } else {
          var M = leeMatriz(v.M, 0, 0, 'la matriu ampliada');
          if (M.c < 2) throw Error('Cada fila necessita almenys dos nombres: coeficients i terme independent.');
          var pa = parte(M);
          A = pa.A; b = pa.b;
          vars = ['x', 'y', 'z', 't'].slice(0, A.c);
          h += caja('Matriu ampliada de partida', lin().matTex(M, { aug: 1 }));
          h += caja('Sistema que representa', lin().sisTex(A, b, vars));
          h += '<p class="sysb-txt">Cada fila és una equació: la primera columna multiplica a ' + K(vars[0]) +
            ', la segona ' + K(vars[1] || 'y') + ', i la columna de la dreta (després de la ratlla) recull ' +
            'els termes independents.</p>';
        }

        var Xtex = '\\left(\\begin{array}{c}' + vars.join(' \\\\ ') + '\\end{array}\\right)';
        var Btex = '\\left(\\begin{array}{c}' +
          b.map(function (f) { return FT(f); }).join(' \\\\ ') + '\\end{array}\\right)';
        h += '<h5>Les tres matrius</h5>';
        h += caja('Matriu de coeficients A (' + A.f + '×' + A.c + ')', lin().matTex(A));
        h += caja('Matriu d\'incògnites X (' + A.c + '×1)', Xtex);
        h += caja('Matriu de termes independents B (' + A.f + '×1)', Btex);
        h += caja('Expressió matricial del sistema',
          lin().matTex(A) + ' \\cdot ' + Xtex + ' = ' + Btex);
        h += '<p class="sysb-txt">El producte ' + K('A \\cdot X') + ' es fa fila per columna: la fila ' +
          K('i') + ' de ' + K('A') + ' multiplicada per la columna ' + K('X') +
          ' reprodueix exactament el primer membre de l\'equació ' + K('i') + '.</p>';
        var prodFilas = [];
        var i, j;
        for (i = 0; i < A.f; i++) {
          var trozos = [];
          for (j = 0; j < A.c; j++) {
            var cij = A.a[i][j];
            trozos.push((j === 0 ? (negF(cij) ? '-' : '') : (negF(cij) ? ' - ' : ' + ')) + FT(absF(cij)) + ' \\cdot ' + vars[j]);
          }
          prodFilas.push([K('\\text{fila } ' + (i + 1)), K(trozos.join('')), K(FT(b[i]))]);
        }
        h += S.tabla(['Fila de A', 'Producte fila × X', 'Terme independent'], prodFilas);

        h += '<h5>Matriu ampliada</h5>';
        var Ab = lin().matAmpliada(A, b);
        h += caja('Matriu ampliada (A|B)', lin().matTex(Ab, { aug: 1 }));
        h += '<p class="sysb-txt">La matriu ampliada guarda tota la informació del sistema en una sola taula: ' +
          'a l\'esquerra de la ratlla, els coeficients; a la dreta, els termes independents. És la matriu ' +
          'amb la qual es treballa en el mètode de Gauss.</p>';

        var D = lin().discute(A, b, vars);
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);
        if (D.tipo === 'SCD') {
          var comprobado = lin().matPorVector(A, D.sol);
          h += caja('Comprovació del producte A · X',
            lin().matTex(A) + ' \\cdot \\left(\\begin{array}{c}' +
            D.sol.map(function (f) { return FT(f); }).join(' \\\\ ') +
            '\\end{array}\\right) = \\left(\\begin{array}{c}' +
            comprobado.map(function (f) { return FT(f); }).join(' \\\\ ') +
            '\\end{array}\\right)');
          h += '<p class="ap-ok">El resultat coincideix amb ' + K('B') + ': la solució trobada és correcta.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     8 · Tema 4.10 · rango y discusión (Rouché-Frobenius)
     ================================================================== */
  R.rangoDiscusion = function (node) {
    S.shell(node, 'Rang i discussió d\'un sistema',
      'El teorema de Rouché-Frobenius compara ' + K('\\operatorname{rg}(A)') + ' amb ' +
      K('\\operatorname{rg}(A|B)') + ' i amb el nombre d\'incògnites ' + K('n') + '. ' +
      'Escriu el sistema amb una equació per línia: <code>2x-3y+z=5</code>, <code>x+y-z=0</code>. ' +
      'Pots utilitzar enters, decimals amb coma (<code>0,5x+y=1</code>) i fraccions (<code>3/4x-y=2</code>), ' +
      'i posar incògnites en els dos membres (<code>3x=2y-1</code>). Pots escriure de 2 a 4 equacions.',
      [
        {
          id: 'sis', label: 'Sistema (una equació per línia)', type: 'textarea', rows: 4,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        chips([
          { txt: 'SCD · rg = rg = n', tip: 'solució única', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2' } },
          { txt: 'SCI · rg = rg < n', tip: 'un paràmetre', set: { sis: 'x+y+z=3\n2x+y-z=2\n3x+2y=5' } },
          { txt: 'SCI · dos paràmetres', tip: 'rang 1', set: { sis: 'x+y+z=3\n2x+2y+2z=6' } },
          { txt: 'SI · rg(A) < rg(A|B)', tip: 'sense solució', set: { sis: 'x+y+z=1\n2x+2y+2z=5\nx-y=0' } },
          { txt: 'Més equacions que incògnites', tip: '4 equacions, 3 incògnites', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2\n4x+2y+z=11' } },
          { txt: 'Sistema 2×2 senzill', tip: 'per a començar', set: { sis: '2x+3y=5\nx-y=1' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, null, 1, 5);
        var A = sis.A, b = sis.b, vars = sis.vars;
        var D = lin().resuelve(A, b, vars);
        var Ab = D.Ab;

        var h = caja('Sistema', lin().sisTex(A, b, vars));
        h += caja('Matriu de coeficients i matriu ampliada',
          'A = ' + lin().matTex(A) + ' \\qquad (A|B) = ' + lin().matTex(Ab, { aug: 1 }));

        h += '<h5>Pas 1 · calcular els dos rangs</h5>';
        var GA = lin().gauss(A, { aug: 0 });
        var GAb = lin().gauss(Ab, { aug: 1 });
        h += caja('En escalonar A, hi ha ' + D.rA + ' pivote(s)',
          lin().matTex(GA.fin, { marca: GA.pivotes }));
        h += caja('En escalonar (A|B), hi ha ' + D.rAb + ' pivote(s)',
          lin().matTex(GAb.fin, { aug: 1, marca: GAb.pivotes }));

        h += '<h5>Pas 2 · aplicar el teorema</h5>';
        var comparacion;
        if (D.rA < D.rAb) comparacion = '\\operatorname{rg}(A) = ' + D.rA + ' < \\operatorname{rg}(A|B) = ' + D.rAb;
        else if (D.rA === D.n) comparacion = '\\operatorname{rg}(A) = \\operatorname{rg}(A|B) = ' + D.rA + ' = n';
        else comparacion = '\\operatorname{rg}(A) = \\operatorname{rg}(A|B) = ' + D.rA + ' < n = ' + D.n;
        h += caja('Comparació', comparacion);
        h += S.tabla(['Situació', 'Tipus de sistema', 'És la nostra?'], [
          {
            celdas: [K('\\operatorname{rg}(A) < \\operatorname{rg}(A|B)'), 'incompatible: no hi ha solució',
              D.tipo === 'SI' ? S.badge('sí', 'si') : ''],
            clase: D.tipo === 'SI' ? 'sysb-ok' : ''
          },
          {
            celdas: [K('\\operatorname{rg}(A) = \\operatorname{rg}(A|B) = n'), 'compatible determinat: una solució',
              D.tipo === 'SCD' ? S.badge('sí', 'si') : ''],
            clase: D.tipo === 'SCD' ? 'sysb-ok' : ''
          },
          {
            celdas: [K('\\operatorname{rg}(A) = \\operatorname{rg}(A|B) < n'), 'compatible indeterminat: infinites solucions',
              D.tipo === 'SCI' ? S.badge('sí', 'si') : ''],
            clase: D.tipo === 'SCI' ? 'sysb-ok' : ''
          }
        ]);
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        if (D.tipo === 'SCI') {
          h += '<p class="sysb-txt">Els <b>graus de llibertat</b> són ' + K('n - \\operatorname{rg}(A) = ' +
            D.n + ' - ' + D.rA + ' = ' + (D.n - D.rA)) + ': aquest és el nombre de paràmetres que calen ' +
            'per a descriure totes les solucions.</p>';
        }
        h += bloqueSolucion(D);

        h += '<h5>Pas 3 · comprovació</h5>';
        if (D.tipo === 'SCD') {
          var comp = lin().compruebaSol(A, b, D.sol);
          h += S.tabla(['Equació', 'Primer membre', 'Ha de valer', 'Quadra?'],
            comp.filas.map(function (f) {
              return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                f.ok ? S.badge('sí', 'si') : S.badge('no', 'no')];
            }));
        } else if (D.tipo === 'SCI') {
          var ej = D.param.expr.map(function (e) { return e.cte; });
          var compi = lin().compruebaSol(A, b, ej);
          h += '<p class="sysb-txt">Donant el valor ' + K('0') + ' a tots els paràmetres s\'obté una solució ' +
            'concreta, ' + K('\\left(' + ej.map(function (f) { return FT(f); }).join(',\\; ') + '\\right)') +
            ', que serveix per a comprovar que la fórmula general és correcta:</p>';
          h += S.tabla(['Equació', 'Primer membre', 'Ha de valer', 'Quadra?'],
            compi.filas.map(function (f) {
              return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                f.ok ? S.badge('sí', 'si') : S.badge('no', 'no')];
            }));
        } else {
          h += '<p class="sysb-txt">No hi ha res a comprovar: en escalonar apareix una igualtat impossible, ' +
            'així que cap llista de valors pot complir totes les equacions alhora.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · Tema 4.10 · discusión con parámetro por Gauss
     ================================================================== */
  R.discuteGauss = function (node) {
    S.shell(node, 'Discussió amb paràmetre pel mètode de Gauss',
      'Escriu la matriu ampliada 3×4 amb <b>una fila per línia</b> i quatre elements separats per espais. ' +
      'Cada element pot ser un nombre enter (<code>2</code>, <code>-1</code>), un decimal amb coma ' +
      '(<code>0,5</code>), una fracció (<code>3/4</code>) o una expressió amb el paràmetre ' + K('k') +
      ' (<code>k</code>, <code>k-1</code>, <code>2k+3</code>). Per exemple: <code>k 1 1 3</code> / ' +
      '<code>1 k 1 3</code> / <code>1 1 k 3</code>. L\'applet calcula els <b>valors crítics exactes</b> ' +
      'de ' + K('k') + ' (els que canvien els rangs) i discuteix cada cas. Esglaona sense dividir mai per ' + K('k') + '.',
      [
        {
          id: 'M', label: 'Matriu ampliada amb paràmetre k', type: 'textarea', rows: 3,
          value: 'k 1 1 3\n1 k 1 3\n1 1 k 3', ancho: '18rem'
        },
        { id: 'k', label: 'Valor de k', type: 'range', min: -5, max: 5, step: 0.5, value: 2 },
        chips([
          { txt: 'Crítics k = 1 i k = −2', tip: 'apareixen els tres tipus: SCD, SCI i SI', set: { M: 'k 1 1 3\n1 k 1 3\n1 1 k 3', k: 2 } },
          { txt: 'SCD llevat d\'un valor', tip: 'un únic valor crític', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 k 2', k: 0 } },
          { txt: 'SCI en el valor crític', tip: 'a k = 4 apareix una fila nul·la', set: { M: '1 1 1 3\n1 2 3 6\n2 3 k 9', k: 4 } },
          { txt: 'SI en el valor crític', tip: 'a k = 4 apareix 0 = 1', set: { M: '1 1 1 1\n1 2 3 2\n2 3 k 4', k: 4 } },
          { txt: 'Paràmetre en el terme independent', tip: 'només canvia B', set: { M: '1 1 1 k\n2 -1 1 3\n1 2 -1 2', k: 6 } },
          { txt: 'Sense valors crítics', tip: 'SCD per a tot k', set: { M: '1 0 0 k\n0 1 0 2\n0 0 1 3', k: 1 } }
        ])
      ],
      safe(function (v) {
        var lineas = String(v.M || '').split(/[\n;]+/)
          .map(function (l) { return l.trim(); })
          .filter(function (l) { return l !== ''; });
        if (lineas.length !== 3) {
          throw Error('Escriu exactament 3 files, una per línia. Exemple:\nk 1 1 3\n1 k 1 3\n1 1 k 3');
        }
        var P = lineas.map(function (l, i) {
          var t = l.split(/\s+/).filter(function (x) { return x !== ''; });
          if (t.length !== 4) {
            throw Error('La fila ' + (i + 1) + ' té ' + t.length + ' elements i hauria de tenir 4 ' +
              '(tres coeficients i el terme independent). Separa\'ls amb espais.');
          }
          return t.map(function (x, j) {
            return polK(x, 'l\'element de la fila ' + (i + 1) + ', columna ' + (j + 1));
          });
        });
        var kVal = FR(String(v.k));
        var vars = ['x', 'y', 'z'];

        var h = caja('Matriu ampliada amb paràmetre', matPolTex(P, 1));

        /* --- escalonamiento con el parámetro --- */
        var n = 3;
        var G = gaussK(P), U = G.M;
        h += '<h5>Pas 1 · esglaonar sense dividir per ' + K('k') + '</h5>';
        h += G.pasos.map(function (p, i) {
          return S.paso(String(i + 1), KD(p.op) + KD(matPolTex(p.M, 1)));
        }).join('') || '<p class="sysb-txt">La matriu ja està esglaonada.</p>';
        h += caja('Forma esglaonada (pivots emmarcats)', matEscTex(U));
        h += '<p class="sysb-txt">Només s’han fet servir intercanvis de files i combinacions ' +
          K('F_i \\to a\\,F_i - q(k)\\,F_j') + ' amb ' + K('a') + ' un nombre diferent de 0: són vàlids per a ' +
          '<b>qualsevol</b> ' + K('k') + ', perquè no es divideix mai per una expressió que pugui valer 0.</p>';

        /* valores que anulan un pivote o, en una fila sin pivote, el término independiente */
        var pivotes = [], libres = [], rAgen = 0, rAbgen = 0;
        U.forEach(function (fila) {
          var j, piv = null;
          for (j = 0; j < n; j++) if (!S.pEsCero(fila[j])) { piv = fila[j]; break; }
          if (piv) { rAgen++; rAbgen++; pivotes.push(piv); return; }
          if (!S.pEsCero(fila[n])) { rAbgen++; libres.push(fila[n]); }
        });
        pivotes.concat(libres).forEach(function (p) {
          if (S.pGrado(p) >= 3 && S.pGrado(S.raicesRacionales(p).resto) >= 3) {
            throw Error('Apareix una equació de grau 3 o més en k que no es pot factoritzar amb els mètodes ' +
              'd’aquest curs. Fes servir coeficients de primer grau en k.');
          }
        });
        var general = { rA: rAgen, rAb: rAbgen, tipo: rAgen < rAbgen ? 'SI' : (rAgen === n ? 'SCD' : 'SCI') };
        var especiales = raicesDe(pivotes.concat(libres))
          .map(function (r) { return { raiz: r, caso: casoK(P, r, vars) }; })
          .filter(function (x) { return x.caso.rA !== general.rA || x.caso.rAb !== general.rAb; });
        var todas = especiales.map(function (x) { return x.raiz; });
        h += '<p class="sysb-txt">Pivots: ' + pivotes.map(function (p) { return K(factorizadoK(p)); }).join(', ') +
          (libres.length ? '. A la fila sense pivot queda ' + K('0 = ' + factorizadoK(libres[0])) : '') + '.</p>';
        if (rAgen < n) {
          h += '<p class="sysb-txt">Hi ha una fila sense coeficients: ' + K('\\operatorname{rg}(A) \\le ' + rAgen) +
            ' per a <b>qualsevol</b> ' + K('k') + ', així que el sistema mai no és compatible determinat.</p>';
        }
        if (todas.length) {
          var causa = libres.length
            ? (todas.length > 1 ? 'anul·len' : 'anul·la') + ' un pivot o el terme independent de la fila sense pivot'
            : (todas.length > 1 ? 'anul·len' : 'anul·la') + ' un pivot';
          h += '<p class="sysb-txt">' + (todas.length > 1 ? 'Els <b>valors crítics</b> són ' : 'El <b>valor crític</b> és ') +
            K(textoRaices(todas)) + ': ' + causa + ' i ' + (todas.length > 1 ? 'canvien' : 'canvia') + ' els rangs.</p>';
        } else {
          h += '<p class="sysb-txt">Cap valor real de ' + K('k') + ' canvia els rangs: la discussió és la ' +
            'mateixa per a qualsevol ' + K('k') + '.</p>';
        }

        /* --- tabla de casos --- */
        h += '<h5>Pas 2 · discussió per casos</h5>';
        var filas = [];
        var fila = function (etq, caso) {
          return [K(etq), K(caso.M ? lin().matTex(lin().Mat(caso.M), { aug: 1 }) : '\\text{s’anul}{\\cdot}\\text{la un pivot}'),
            'rg(A) = ' + caso.rA + ' · rg(A|B) = ' + caso.rAb, insignia(caso.tipo)];
        };
        var etq = todas.length
          ? todas.map(function (r) { return 'k \\neq ' + (r.frac ? FT(r.frac) : r.tex); }).join(', \\; ')
          : '\\text{qualsevol } k';
        filas.push([K(etq), K('\\text{vegeu la forma esglaonada}'),
          'rg(A) = ' + general.rA + ' · rg(A|B) = ' + general.rAb + (general.tipo === 'SCD' ? ' = n' : ''),
          insignia(general.tipo)]);
        especiales.forEach(function (x) {
          var r = x.raiz;
          filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), x.caso));
        });
        h += S.tabla(['Cas', 'Matriu ampliada', 'Rangs', 'Tipus'], filas);
        h += '<p class="sysb-txt">Un valor de ' + K('k') + ' és crític quan en substituir-lo <b>desapareix un ' +
          'pivot</b>: llavors cal mirar l\'última columna per a saber si la fila queda ' + K('0 = 0') +
          ' (si no hi ha cap altra contradicció, compatible indeterminat) o ' + K('0 = c') + ' amb ' + K('c \\neq 0') +
          ' (incompatible).</p>';

        /* --- Gauss para el valor del deslizador --- */
        h += '<h5>Pas 3 · Gauss per a ' + K('k = ' + FT(kVal)) + '</h5>';
        var M2 = evalMat(P, kVal), p2 = parte(M2);
        var D2 = lin().discute(p2.A, p2.b, vars);
        h += caja('Matriu ampliada amb aquest valor', lin().matTex(M2, { aug: 1 }));
        var G2 = lin().gauss(M2, { aug: 1 });
        h += pasosGauss(G2, 1, 1) || '<p class="sysb-txt">Amb aquest valor la matriu ja està escalonada.</p>';
        h += caja('Forma escalonada', lin().matTex(G2.fin, { aug: 1, marca: G2.pivotes }));
        var dg2 = diagnosticoFilas(G2.fin);
        if (dg2.incompatibles.length) {
          h += '<p class="ap-warn">La fila ' + dg2.incompatibles[0].fila + ' queda ' +
            K('0 = ' + FT(dg2.incompatibles[0].valor)) + ': impossible. Aquest valor de ' + K('k') +
            ' fa el sistema incompatible.</p>';
        }
        if (dg2.nulas.length) {
          h += '<p class="sysb-txt">Amb aquest valor de ' + K('k') + ' s\'anul·la(n) ' + dg2.nulas.length +
            ' fila(s): sobra informació i apareixen infinites solucions.</p>';
        }
        h += '<div class="sysb-tipo">' + insignia(D2.tipo) + '</div>';
        h += bloqueDiscusion(D2);
        h += bloqueSolucion(D2);
        return h;
      }));
  };

  /* ==================================================================
     10 · Tema 4.11 · del enunciado al sistema
     ================================================================== */
  var BANCO = [
    {
      id: 'cine',
      titulo: 'Entrades de cinema',
      texto: 'En una sessió de cinema s\'han venut 90 entrades i s\'han recaptat 615 €. L\'entrada d\'adult ' +
        'costa 8 € i la de nen 5 €. Quantes entrades de cada classe s\'han venut?',
      pista: 'Anomena x el nombre d\'entrades d\'adult i y el d\'entrades de nen.',
      vars: ['x', 'y'],
      incognitas: 'x = entrades d\'adult, y = entrades de nen',
      ecus: ['x+y=90', '8x+5y=615'],
      unidades: ['entrades d\'adult', 'entrades de nen'],
      comentario: 'La primera equació compta entrades i la segona compta euros. Barrejar unitats en una mateixa ' +
        'equació és l\'error més freqüent en aquesta mena de problemes.'
    },
    {
      id: 'numeros',
      titulo: 'Dos nombres',
      texto: 'La suma de dos nombres és 45 i la seva diferència és 11. Quins són aquests nombres?',
      pista: 'Anomena x el nombre més gran i y el més petit.',
      vars: ['x', 'y'],
      incognitas: 'x = nombre més gran, y = nombre més petit',
      ecus: ['x+y=45', 'x-y=11'],
      unidades: ['(nombre més gran)', '(nombre més petit)'],
      comentario: 'Sumant les dues equacions desapareix la y: és el cas ideal per al mètode de reducció.'
    },
    {
      id: 'granja',
      titulo: 'Gallines i conills',
      texto: 'En un corral hi ha gallines i conills. Es compten 30 caps i 84 potes. Quants animals hi ha ' +
        'de cada classe?',
      pista: 'Cada animal té un cap; les gallines tenen 2 potes i els conills 4.',
      vars: ['x', 'y'],
      incognitas: 'x = gallines, y = conills',
      ecus: ['x+y=30', '2x+4y=84'],
      unidades: ['gallines', 'conills'],
      comentario: 'L\'equació de les potes se simplifica dividint entre 2: x + 2y = 42. Simplificar abans de ' +
        'resoldre estalvia càlculs.'
    },
    {
      id: 'edades',
      titulo: 'Edats de mare i fill',
      texto: 'Una mare té 30 anys més que el seu fill. Dins de 10 anys l\'edat de la mare serà el triple ' +
        'de la del fill. Quina edat té cadascun ara?',
      pista: 'Anomena x l\'edat de la mare i y la del fill, avui.',
      vars: ['x', 'y'],
      incognitas: 'x = edat de la mare avui, y = edat del fill avui',
      ecus: ['x-y=30', 'x+10=3(y+10)'],
      unidades: ['anys (mare)', 'anys (fill)'],
      comentario: 'En els problemes d\'edats convé escriure sempre a quin moment es refereix cada equació: ' +
        'avui, dins de 10 anys, fa 5 anys…'
    },
    {
      id: 'cafe',
      titulo: 'Barreja de cafè',
      texto: 'Es volen preparar 20 kg de barreja de cafè que costi 6,50 €/kg barrejant un cafè de 5 €/kg amb ' +
        'un altre de 8 €/kg. Quants quilos cal posar de cadascun?',
      pista: 'Anomena x els quilos del cafè de 5 €/kg i y els del cafè de 8 €/kg.',
      vars: ['x', 'y'],
      incognitas: 'x = kg de cafè de 5 €/kg, y = kg de cafè de 8 €/kg',
      ecus: ['x+y=20', '5x+8y=130'],
      unidades: ['kg del cafè barat', 'kg del cafè car'],
      comentario: 'El cost total de la barreja és 20 · 6,50 = 130 €. Els problemes de barreja sempre porten una ' +
        'equació de quantitats i una altra de valor.'
    },
    {
      id: 'cursos',
      titulo: 'Tres cursos',
      texto: 'En un centre hi ha 100 alumnes repartits en tres cursos A, B i C. El curs A té 10 alumnes més ' +
        'que el B, i el C té la meitat d\'alumnes que l\'A. Quants alumnes hi ha en cada curs?',
      pista: 'Anomena x, y, z el nombre d\'alumnes d\'A, B i C.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = alumnes de A, y = alumnes de B, z = alumnes de C',
      ecus: ['x+y+z=100', 'x-y=10', 'x-2z=0'],
      unidades: ['alumnes en A', 'alumnes en B', 'alumnes en C'],
      comentario: '«La meitat de A» es tradueix com z = x/2, és a dir, x − 2z = 0. Convé treure els ' +
        'denominadors quan apareixen.'
    },
    {
      id: 'fondos',
      titulo: 'Tres fons d\'inversió',
      texto: 'Una persona inverteix 12 000 € en tres fons que donen el 3%, el 5% i el 4% anual. Al cap d\'un ' +
        'any rep 500 € d\'interessos i sap que l\'invertit en el tercer fons és igual a la suma del ' +
        'invertit en els altres dos. Quant va posar en cada fons?',
      pista: 'Anomena x, y, z les quantitats invertides a cada fons, en euros.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = € al 3%, y = € al 5%, z = € al 4%',
      ecus: ['x+y+z=12000', '3x+5y+4z=50000', 'x+y-z=0'],
      unidades: ['€ al 3%', '€ al 5%', '€ al 4%'],
      comentario: 'L\'equació dels interessos, 0,03x + 0,05y + 0,04z = 500, s\'ha multiplicat per 100 per ' +
        'treballar amb nombres enters: 3x + 5y + 4z = 50 000.'
    },
    {
      id: 'monedas',
      titulo: 'Monedes d\'1, 2 i 5 euros',
      texto: 'En una guardiola hi ha 30 monedes d\'1 €, 2 € i 5 €, que sumen 87 €. A més, el nombre de monedes de ' +
        '1 € és igual a la suma de les de 2 € i les de 5 €. Quantes monedes hi ha de cada valor?',
      pista: 'Anomena x, y, z el nombre de monedes d\'1 €, 2 € i 5 €.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = monedes d\'1 €, y = monedes de 2 €, z = monedes de 5 €',
      ecus: ['x+y+z=30', 'x+2y+5z=87', 'x-y-z=0'],
      unidades: ['monedes de 1 €', 'monedes de 2 €', 'monedes de 5 €'],
      comentario: 'Una equació compta monedes i una altra compta euros: són magnituds diferents i no es poden ' +
        'sumar entre si.'
    },
    {
      id: 'perimetro',
      titulo: 'Un rectangle mal descrit (cas SCI)',
      texto: 'El perímetre d\'un rectangle és 20 m i la suma de la base i l\'alçada és 10 m. Quant mesuren la ' +
        'base i l\'altura?',
      pista: 'Anomena x la base i y l\'altura.',
      vars: ['x', 'y'],
      incognitas: 'x = base, y = altura',
      ecus: ['2x+2y=20', 'x+y=10'],
      unidades: ['m de base', 'm d\'altura'],
      esperadoTipo: 'SCI',
      comentario: 'Les dues equacions diuen el mateix: la segona és la primera dividida entre 2. El sistema és ' +
        'compatible indeterminat i el problema, tal com està enunciat, no té solució única. Calen ' +
        'més dades.'
    },
    {
      id: 'fruta',
      titulo: 'Una factura impossible (cas SI)',
      texto: 'Una fruiteria ven 3 kg de peres i 2 kg de pomes per 11 € i, amb els mateixos preus, 6 kg de ' +
        'peres i 4 kg de pomes per 20 €. Quant costa el quilo de cada fruita?',
      pista: 'Anomena x el preu del quilo de peres i y el del quilo de pomes.',
      vars: ['x', 'y'],
      incognitas: 'x = €/kg de peres, y = €/kg de pomes',
      ecus: ['3x+2y=11', '6x+4y=20'],
      unidades: ['€/kg de peres', '€/kg de pomes'],
      esperadoTipo: 'SI',
      comentario: 'La segona compra és exactament el doble de la primera, així que hauria de costar 22 € i no 20 €. ' +
        'Les dades es contradiuen: el sistema és incompatible i l\'enunciat està malament.'
    }
  ];

  function problemaPorId(id) {
    for (var i = 0; i < BANCO.length; i++) if (BANCO[i].id === id) return BANCO[i];
    return BANCO[0];
  }
  function sistemaEsperado(P) {
    return lin().parseSistema(P.ecus.join('\n'), P.vars);
  }

  R.problemas = function (node) {
    S.shell(node, 'De l\'enunciat al sistema',
      'Tria un problema, <b>declara què representa cada incògnita</b> i escriu les equacions, una a cada ' +
      'casella. Escriu les equacions completes amb el signe igual: <code>x+y=90</code>, ' +
      '<code>8x+5y=615</code>, <code>2x-3y+z=5</code>. S\'admeten decimals amb coma (<code>0,5x+y=3</code>), ' +
      'fraccions (<code>3/4x-y=2</code>), parèntesis (<code>x+10=3(y+10)</code>) i incògnites en els dos ' +
      'membres. Si el problema només té dues incògnites, deixa buida la tercera casella. L\'applet resol ' +
      '<b>el teu</b> sistema, el compara amb el correcte i després el resol per Gauss.',
      [
        {
          id: 'prob', label: 'Problema', type: 'select', value: 'cine', ancho: '18rem',
          options: BANCO.map(function (p) { return { value: p.id, label: p.titulo }; })
        },
        { id: 'inc', label: 'Les meves incògnites', type: 'text', value: '', place: 'x = entrades d\'adult, y = entrades de nen', ancho: '20rem' },
        { id: 'e1', label: 'Equació 1', type: 'text', value: '', place: 'x+y=90', ancho: '13rem' },
        { id: 'e2', label: 'Equació 2', type: 'text', value: '', place: '8x+5y=615', ancho: '13rem' },
        { id: 'e3', label: 'Equació 3 (si fa falta)', type: 'text', value: '', place: 'x-2z=0', ancho: '13rem' },
        {
          id: 'ver', label: 'Veure la solució oficial', type: 'check', value: false
        },
        chips([
          {
            txt: 'SCD · entrades de cinema', tip: 'solució única',
            set: { prob: 'cine', inc: 'x = entrades d\'adult, y = entrades de nen', e1: 'x+y=90', e2: '8x+5y=615', e3: '' }
          },
          {
            txt: 'SCD · tres incògnites', tip: 'sistema 3×3',
            set: { prob: 'cursos', inc: 'x = alumnes de A, y = alumnes de B, z = alumnes de C', e1: 'x+y+z=100', e2: 'x-y=10', e3: 'x-2z=0' }
          },
          {
            txt: 'SCI · rectangle', tip: 'falten dades',
            set: { prob: 'perimetro', inc: 'x = base, y = altura', e1: '2x+2y=20', e2: 'x+y=10', e3: '' }
          },
          {
            txt: 'SI · factura impossible', tip: 'dades contradictòries',
            set: { prob: 'fruta', inc: 'x = €/kg de peres, y = €/kg de pomes', e1: '3x+2y=11', e2: '6x+4y=20', e3: '' }
          },
          {
            txt: 'Plantejament erroni', tip: 'per a veure la correcció',
            set: { prob: 'granja', inc: 'x = gallines, y = conills', e1: 'x+y=30', e2: '2x+2y=84', e3: '' }
          },
          {
            txt: 'Comença de zero', tip: 'esborra les caselles',
            set: { prob: 'cine', inc: '', e1: '', e2: '', e3: '' }
          }
        ])
      ],
      safe(function (v) {
        var P = problemaPorId(v.prob);
        var esp = sistemaEsperado(P);
        var Desp = lin().discute(esp.A, esp.b, P.vars);

        var h = '<div class="sysb-enunciado"><b>' + S.esc(P.titulo) + '.</b> ' + S.esc(P.texto) +
          '<br><span class="sysb-pista">' + S.esc(P.pista) + '</span></div>';

        /* --- lo que ha escrito el alumno --- */
        var mias = [v.e1, v.e2, v.e3].map(function (t) { return String(t || '').trim(); })
          .filter(function (t) { return t !== ''; });
        var decl = String(v.inc || '').trim();

        if (decl) {
          h += '<p class="sysb-txt"><b>Les teves incògnites:</b> ' + S.esc(decl) + '</p>';
        } else {
          h += '<p class="ap-warn">Abans d\'escriure cap equació, escriu a la casella ' +
            '«Les meves incògnites» què representa cada lletra, amb les seves unitats. Per exemple: ' +
            '<code>' + S.esc(P.incognitas) + '</code>. Sense aquesta frase, un sistema no significa res.</p>';
        }

        if (!mias.length) {
          h += '<p class="sysb-txt">Escriu ara les equacions a les caselles de dalt, una a cada casella. ' +
            'Recorda: cada equació tradueix una frase de l\'enunciat, i tots dos membres han de mesurar el mateix ' +
            '(euros amb euros, quilos amb quilos, persones amb persones).</p>';
          if (v.ver) h += solucionOficial(P, esp, Desp);
          return h;
        }

        /* --- se lee el sistema del alumno --- */
        var mio;
        try {
          mio = lin().parseSistema(mias.join('\n'), P.vars);
        } catch (e) {
          h += '<div class="mx-bad sysb-err">' + S.esc(e.message) + '</div>';
          h += '<p class="sysb-txt">Escriu cada equació completa, amb el signe igual i les incògnites ' +
            P.vars.map(function (q) { return '<code>' + q + '</code>'; }).join(', ') +
            '. Exemples vàlids: <code>x+y=90</code>, <code>0,5x-y=3</code>, <code>3/4x+2y=1</code>, ' +
            '<code>x+10=3(y+10)</code>.</p>';
          if (v.ver) h += solucionOficial(P, esp, Desp);
          return h;
        }

        h += caja('El sistema que has plantejat', lin().sisTex(mio.A, mio.b, P.vars));
        var Dmio = lin().discute(mio.A, mio.b, P.vars);
        h += S.kvs([
          'equacions escrites: <b>' + mio.m + '</b>',
          'incògnites: <b>' + P.vars.join(', ') + '</b>',
          'el teu sistema és: ' + insignia(Dmio.tipo)
        ]);

        /* --- corrección: ¿mismo conjunto de soluciones? --- */
        var equivale = mismasSoluciones(mio, esp, P.vars);
        var mismoTipo = (Dmio.tipo === Desp.tipo);

        if (equivale) {
          h += '<p class="ap-ok"><b>Correcte.</b> El teu sistema i el sistema oficial tenen exactament ' +
            'les mateixes solucions: són <b>sistemes equivalents</b>. Pot ser que les teves equacions estiguin ' +
            'escrites d\'una altra forma (multiplicades per un nombre, amb els termes en un altre ordre o ' +
            'sumades entre si), però diuen el mateix.</p>';
        } else if (mismoTipo && Dmio.tipo === 'SCD') {
          h += '<p class="ap-warn"><b>Encara no.</b> El teu sistema té solució única, però no és la que ' +
            'demana el problema: surt ' + K(solTexto(P.vars, Dmio.sol)) + ' i hauria de sortir ' +
            K(solTexto(P.vars, Desp.sol)) + '. Revisa quina frase de l\'enunciat has traduït malament.</p>';
        } else {
          h += '<p class="ap-warn"><b>Encara no.</b> El teu sistema és un ' + nombreTipo(Dmio.tipo) +
            ', mentre que el plantejament correcte dona un ' + nombreTipo(Desp.tipo) + '. ' +
            (Dmio.tipo === 'SCI'
              ? 'Que surti indeterminat sol significar que has escrit dues vegades la mateixa informació, o que falta una equació.'
              : (Dmio.tipo === 'SI'
                ? 'Que surti incompatible sol significar que dues de les teves equacions es contradiuen: revisa els nombres de l\'enunciat.'
                : 'Compara les teves equacions amb les oficials, una a una.')) + '</p>';
        }

        /* --- comprobación ecuación por ecuación con la solución oficial --- */
        if (Desp.tipo === 'SCD') {
          var filasC = [];
          mio.ecus.forEach(function (ec, i) {
            var val = F0(), j;
            for (j = 0; j < P.vars.length; j++) val = val.mas(ec.coef[j].por(Desp.sol[j]));
            var bien = igF(val, ec.b);
            filasC.push({
              celdas: [
                'La teva equació ' + (i + 1),
                K(ec.tex),
                K(FT(val) + (bien ? ' = ' : ' \\neq ') + FT(ec.b)),
                bien ? S.badge('la compleix la solució del problema', 'si')
                  : S.badge('no la compleix: està mal traduïda', 'no')
              ],
              clase: bien ? 'ap-ok-row' : ''
            });
          });
          h += '<h5>La solució del problema compleix cadascuna de les teves equacions?</h5>';
          h += S.tabla(['Equació', 'Escrita en net', 'Substituint', 'Veredicte'], filasC);
        }

        /* --- resolución oficial --- */
        if (v.ver || equivale) {
          h += solucionOficial(P, esp, Desp);
        } else {
          h += '<p class="sysb-txt">Quan vulguis veure el plantejament oficial i la seva resolució completa, ' +
            'marca la casella <b>«Veure la solució oficial»</b>.</p>';
        }
        return h;
      }));
  };

  /* ¿Los dos sistemas tienen exactamente el mismo conjunto de soluciones? */
  function mismasSoluciones(s1, s2, vars) {
    var D1 = lin().discute(s1.A, s1.b, vars);
    var D2 = lin().discute(s2.A, s2.b, vars);
    if (D1.tipo !== D2.tipo) return false;
    if (D1.tipo === 'SI') return true;           /* los dos, sin solución */
    /* Sistemas compatibles: el conjunto de soluciones coincide si las
       filas de una matriz ampliada son combinación de las de la otra,
       es decir, si apilarlas no aumenta el rango. */
    var filas = [], i;
    var Ab1 = lin().matAmpliada(s1.A, s1.b), Ab2 = lin().matAmpliada(s2.A, s2.b);
    for (i = 0; i < Ab1.f; i++) filas.push(Ab1.a[i]);
    for (i = 0; i < Ab2.f; i++) filas.push(Ab2.a[i]);
    var pila = lin().Mat(filas);
    var pA = [], pB = [];
    for (i = 0; i < pila.f; i++) {
      pA.push(pila.a[i].slice(0, pila.c - 1));
      pB.push(pila.a[i][pila.c - 1]);
    }
    var rPilaAb = lin().rango(pila);
    var rPilaA = lin().rango(lin().Mat(pA));
    return rPilaAb === D1.rAb && rPilaAb === D2.rAb &&
      rPilaA === D1.rA && rPilaA === D2.rA;
  }

  /* Planteamiento oficial + resolución por Gauss + comentario. */
  function solucionOficial(P, esp, D) {
    var h = '<h5>Plantejament oficial</h5>';
    h += '<p class="sysb-txt"><b>Incògnites:</b> ' + S.esc(P.incognitas) + '.</p>';
    h += caja('Sistema del problema', lin().sisTex(esp.A, esp.b, P.vars));
    h += S.tabla(['Nº', 'Equació oficial escrita en net'],
      P.ecus.map(function (t, i) {
        return ['Equació ' + (i + 1), K(esp.ecus[i].tex)];
      }));

    var Rr = lin().resuelve(esp.A, esp.b, P.vars);
    h += '<h5>Resolució pel mètode de Gauss</h5>';
    h += caja('Matriu ampliada', lin().matTex(Rr.Ab, { aug: 1 }));
    h += pasosGauss(Rr.gaussEscalonado, 1, 1);
    h += caja('Forma escalonada', lin().matTex(Rr.escalonada, { aug: 1, marca: Rr.gaussEscalonado.pivotes }));
    h += bloqueDiscusion(D);
    h += bloqueSolucion(D);

    if (D.tipo === 'SCD') {
      h += '<h5>Resposta amb les seves unitats</h5>';
      h += S.tabla(['Incògnita', 'Valor', 'Significat'],
        P.vars.map(function (q, i) {
          return [K(q), K(FT(D.sol[i])), S.esc(P.unidades[i])];
        }));
      var C = lin().compruebaSol(esp.A, esp.b, D.sol);
      h += '<p class="' + (C.ok ? 'ap-ok' : 'ap-warn') + '">' +
        (C.ok ? 'Comprovat: la solució compleix totes les equacions de l\'enunciat.'
          : 'Atenció: la solució no compleix alguna equació; revisa les dades.') + '</p>';
    }

    if (P.vars.length === 2) {
      h += figura2x2(esp.A, esp.b, {
        punto: D.tipo === 'SCD' ? [D.sol[0], D.sol[1]] : null,
        titulo: 'El problema vist com dues rectes',
        cap: 'Cada condició de l\'enunciat és una recta. La solució del problema és el punt on es tallen.'
      });
    }
    h += '<p class="sysb-coment"><b>Comentari.</b> ' + S.esc(P.comentario) + '</p>';
    return h;
  }

  /* ==================================================================
     11 · cierre del módulo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
