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
      console.error('[systems] sys-applets-b.js needs sys-applets.js loaded before.');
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
      throw Error('The linear algebra layer (sys-applets-lin.js) has not been loaded. ' +
        'Reload the page; if the warning persists, let the teacher know.');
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
          ? '<div class="mx-bad">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not compute anything with these values.';
        return '<div class="mx-bad sysb-err">' + S.esc(m) + '</div>';
      }
    };
  }

  /* Insignia del tipo de sistema, siempre con el mismo color. */
  function insignia(tipo) {
    if (tipo === 'SCD') return S.badge('SCD · consistent determinate', 'si');
    if (tipo === 'SCI') return S.badge('SCI · consistent indeterminate', 'info');
    return S.badge('SI · inconsistent', 'no');
  }
  function nombreTipo(tipo) {
    if (tipo === 'SCD') return 'consistent determinate system (single solution)';
    if (tipo === 'SCI') return 'consistent indeterminate system (infinitely many solutions)';
    return 'inconsistent system (no solution)';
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
    etiqueta = etiqueta || 'the matrix';
    var lineas = String(txt === undefined || txt === null ? '' : txt)
      .split(/[\n;]+/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ''; });
    if (!lineas.length) {
      throw Error('Enter ' + etiqueta + ': one row per line and the numbers separated by spaces. ' +
        'Example of a 3×4 augmented matrix:\n1 1 1 6\n2 -1 1 3\n1 2 -1 4');
    }
    if (filas && lineas.length !== filas) {
      throw Error(etiqueta.charAt(0).toUpperCase() + etiqueta.slice(1) + ' must have ' + filas +
        ' rows, one per line, and you have typed ' + lineas.length + '. ' +
        'If an equation does not contain one of the unknowns, write a 0 in its place.');
    }
    var a = lineas.map(function (l, i) {
      var trozos = l.split(/\s+/).filter(function (t) { return t !== ''; });
      if (cols && trozos.length !== cols) {
        throw Error('Row ' + (i + 1) + ' has ' + trozos.length + ' numbers and should have ' + cols +
          '. Separate the numbers with spaces and write a 0 where a coefficient is missing. ' +
          'Numbers can be integers (3, -2), decimals (0.5) or fractions (3/4).');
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
      throw Error('This applet needs at least ' + minEc + ' equations and you\'ve only written ' + s.m +
        '. Write one equation per line, for example:\n2x-3y+z=5\nx+y-z=0\n3x+2y=7');
    }
    if (maxEc && s.m > maxEc) {
      throw Error('This applet supports at most ' + maxEc + ' equations and you have written ' + s.m + '.');
    }
    return s;
  }

  /* Lista de pasos de Gauss ya formateada. */
  function pasosGauss(G, aug, desde) {
    var h = '';
    G.pasos.forEach(function (p, i) {
      if (desde && i < desde) return;
      var cuerpo = (p.op ? KD(p.op) : '') + KD(lin().matTex(p.M, { aug: aug }));
      h += S.paso(i === 0 ? 'start' : String(i), '<p>' + p.desc + '</p>' + cuerpo,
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
    var cap = opts.cap || 'Each equation is a line. The relative position of the lines is exactly the classification of the system.';
    if (opts.punto) {
      cap += ' Intersection point: ' + K(lin().puntoTex(opts.punto[0], opts.punto[1])) + '.';
    }
    return lin().plano({
      W: 760, H: 560, rejilla: true, ejes: true,
      rectas: rectas, puntos: puntos,
      titulo: opts.titulo || 'The equations as lines in the plane',
      cap: cap,
      label: opts.titulo || 'Lines of the system'
    });
  }

  /* ------------------------------------------------------------------
     Polinomios en el parámetro k (para `parametro` y `discuteGauss`).
     Se usan los polinomios del núcleo: array de Frac, índice = grado.
     ------------------------------------------------------------------ */
  function polK(txt, etiqueta) {
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') {
      throw Error('Missing ' + (etiqueta || 'a coefficient') + '. Write a number (3, -2, 0.5, 3/4) ' +
        'or an expression with the parameter (k, k-1, 2k+3).');
    }
    return S.parsePol(s, 'k', etiqueta || 'the coefficient');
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
    if (S.pGrado(Dk) >= 3 && S.pGrado(S.raicesRacionales(Dk).resto) >= 3) throw Error('The determinant has degree 3 or more and cannot be factorized with the methods of this course. Use coefficients of degree 1 in k.');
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
      'rank(A) = <b>' + D.rA + '</b>',
      'rank(A|B) = <b>' + D.rAb + '</b>',
      'unknowns: <b>' + D.n + '</b>',
      'type: <b>' + D.tipo + '</b>'
    ]);
    h += '<p class="sysb-txt">' + S.texifica(D.texto) + '</p>';
    return h;
  }

  /* Solución (única o paramétrica) presentada con cariño. */
  function bloqueSolucion(D) {
    if (D.tipo === 'SI') {
      return '<p class="ap-warn">Row reduction produces a row of the form ' + K('0 = c') + ' with ' +
        K('c \\neq 0') + ', which is impossible: <b>the system has no solution</b>.</p>';
    }
    if (D.tipo === 'SCD') {
      return S.resultado(K(solTexto(D.vars, D.sol)), 'unique solution of the system');
    }
    return caja('General solution (infinitely many solutions)', D.param.texParam) +
      '<p class="sysb-txt">' + D.param.descripcion + '</p>';
  }

  /* ==================================================================
     1 · Tema 4.7 · discusión de un sistema 2×2
     ================================================================== */
  R.discusion2 = function (node) {
    S.shell(node, 'Discussion of a system of two equations in two unknowns',
      'Write <b>one equation on each line</b>, with the unknowns ' + K('x') + ' and ' + K('y') + '. ' +
      'Accepted: integers (<code>2x-3y=5</code>), decimals (<code>0.5x+y=1.5</code>), ' +
      'fractions (<code>3/4x-y=2</code>), unknowns on both sides (<code>3x=2y-1</code>) ' +
      'and parentheses (<code>2(x-1)+y=4</code>). The order of the terms is free. ' +
      'The applet compares the ratios ' + K('\\frac{a}{a\'}, \\frac{b}{b\'}, \\frac{c}{c\'}') +
      ', calculates the determinant and decides whether the system is SCD, SCI or SI.',
      [
        {
          id: 'sis', label: 'System (one equation per line)', type: 'textarea', rows: 3,
          value: '2x+3y=5\nx-y=1', ancho: '22rem',
          place: '2x+3y=5\nx-y=1'
        },
        chips([
          { txt: 'SCD · intersecting lines', tip: 'unique solution', set: { sis: '2x+3y=5\nx-y=1' } },
          { txt: 'SCI · same line', tip: 'infinitely many solutions', set: { sis: 'x+2y=4\n3x+6y=12' } },
          { txt: 'SI · parallel lines', tip: 'no solution', set: { sis: 'x+2y=4\n2x+4y=1' } },
          { txt: 'With fractions', tip: 'coefficients 3/4 and 1/2', set: { sis: '3/4x-y=2\nx+1/2y=3' } },
          { txt: 'With decimals', tip: 'decimal point', set: { sis: '0.5x+y=1.5\nx-0.25y=2' } },
          { txt: 'Unknowns on both sides', tip: 'free order', set: { sis: '3x=2y-1\n4y+2x=6' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, ['x', 'y'], 2, 2);
        if (sis.m !== 2) throw Error('Write exactly two equations, one on each line.');
        var A = sis.A, b = sis.b;
        var D = lin().discute(A, b, ['x', 'y']);

        var h = caja('System as read by the applet', lin().sisTex(A, b, ['x', 'y']));
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';

        /* --- razones de los coeficientes --- */
        var a1 = A.a[0][0], b1 = A.a[0][1], c1 = b[0];
        var a2 = A.a[1][0], b2 = A.a[1][1], c2 = b[1];
        function razon(p, q) {
          if (cero(q)) return { tex: '\\text{it cannot be formed}', frac: null };
          return { tex: FT(p.entre(q)), frac: p.entre(q) };
        }
        var ra = razon(a1, a2), rb = razon(b1, b2), rc = razon(c1, c2);
        h += '<h5>Step 1 · Comparison of coefficient ratios</h5>';
        h += S.tabla(['Ratio', 'Exact value', 'What it measures'], [
          [K('\\dfrac{a}{a\'} = \\dfrac{' + FT(a1) + '}{' + FT(a2) + '}'), K(ra.tex), 'coefficients of ' + K('x')],
          [K('\\dfrac{b}{b\'} = \\dfrac{' + FT(b1) + '}{' + FT(b2) + '}'), K(rb.tex), 'coefficients of ' + K('y')],
          [K('\\dfrac{c}{c\'} = \\dfrac{' + FT(c1) + '}{' + FT(c2) + '}'), K(rc.tex), 'constant terms']
        ]);
        var mismasAB = (ra.frac && rb.frac) ? igF(ra.frac, rb.frac)
          : (cero(a1.por(b2).menos(a2.por(b1))));
        var mismasABC = mismasAB && ((ra.frac && rc.frac) ? igF(ra.frac, rc.frac)
          : cero(a1.por(c2).menos(a2.por(c1))) && cero(b1.por(c2).menos(b2.por(c1))));
        var reglaTxt;
        if (!mismasAB) {
          reglaTxt = 'The ratios of the coefficients of ' + K('x') + ' and of ' + K('y') +
            ' are <b>different</b>: the lines have different slopes, they meet at one point and the system is <b>consistent determinate</b>.';
        } else if (mismasABC) {
          reglaTxt = 'The three ratios <b>coincide</b>: the second equation is the first one multiplied by a number, ' +
            'the two lines are the same and the system is <b>consistent indeterminate</b>.';
        } else {
          reglaTxt = 'The coefficient ratios are equal but the ratio of the constant terms is <b>not</b>: ' +
            'the lines are parallel and distinct, so the system is <b>inconsistent</b>.';
        }
        h += '<p class="sysb-txt">' + reglaTxt + '</p>';

        /* --- determinante --- */
        h += '<h5>Step 2 · the determinant of the coefficient matrix</h5>';
        var dp = lin().detPasos(A);
        h += caja('Cross-product rule', dp.tex);
        h += '<p class="sysb-txt">' + (cero(dp.valor)
          ? 'The determinant equals ' + K('0') + ': the two equations have proportional coefficients, ' +
          'so the system cannot be consistent determinate. We need to look at the constant terms to tell SCI from SI.'
          : 'The determinant is non-zero (' + K('|A| = ' + FT(dp.valor)) + '), and that is enough to ensure that the system is ' +
          '<b>consistent determinate</b>: it has exactly one solution.') + '</p>';

        /* --- rangos y conclusión --- */
        h += '<h5>Step 3 · ranks and conclusion</h5>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);

        /* --- posición relativa y figura --- */
        var cr = lin().corte(
          { a: a1, b: b1, c: c1 },
          { a: a2, b: b2, c: c2 }
        );
        h += '<p class="sysb-txt"><b>Geometry:</b> ' + cr.texto + '</p>';
        h += figura2x2(A, b, {
          punto: D.tipo === 'SCD' ? D.sol : null,
          titulo: 'The two equations, viewed as lines',
          cap: 'Intersecting lines → SCD · coincident lines → SCI · distinct parallel lines → SI.'
        });
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 4.7 · sistemas con un parámetro
     ================================================================== */
  R.parametro = function (node) {
    S.shell(node, 'Systems with a parameter',
      'The six coefficients of the system ' +
      K('\\left\\{\\begin{array}{l} a x + b y = c \\\\ a\'x + b\'y = c\' \\end{array}\\right.') +
      ' can be numbers or expressions with the parameter ' + K('k') + '. ' +
      'Enter integers (<code>3</code>, <code>-2</code>), decimals (<code>0.5</code>), ' +
      'fractions (<code>3/4</code>) or expressions in <code>k</code> (<code>k</code>, <code>k-1</code>, ' +
      '<code>2k+3</code>, <code>k^2</code>). Move the slider to see what happens to the lines; ' +
      'the discussion table calculates the exact <b>critical values</b> of ' + K('k') + '.',
      [
        { id: 'a1', label: 'a', type: 'text', value: 'k', ancho: '7rem' },
        { id: 'b1', label: 'b', type: 'text', value: '1', ancho: '7rem' },
        { id: 'c1', label: 'c', type: 'text', value: '3', ancho: '7rem' },
        { id: 'a2', label: "a'", type: 'text', value: '4', ancho: '7rem' },
        { id: 'b2', label: "b'", type: 'text', value: 'k', ancho: '7rem' },
        { id: 'c2', label: "c'", type: 'text', value: '6', ancho: '7rem' },
        { id: 'k', label: 'Value of k', type: 'range', min: -6, max: 6, step: 0.5, value: 2 },
        chips([
          { txt: 'kx+y=3 · 4x+ky=6', tip: 'critical values k = 2 and k = −2', set: { a1: 'k', b1: '1', c1: '3', a2: '4', b2: 'k', c2: '6', k: 2 } },
          { txt: 'SCD for almost all k', tip: 'a single critical value', set: { a1: '1', b1: '2', c1: '3', a2: 'k', b2: '4', c2: '6', k: 1 } },
          { txt: 'SCI at the critical value', tip: 'the two lines merge', set: { a1: '1', b1: '2', c1: '3', a2: '2', b2: '4', c2: 'k', k: 6 } },
          { txt: 'SI at the critical value', tip: 'at k = 2 the lines are parallel', set: { a1: '1', b1: '1', c1: '3', a2: 'k', b2: '2', c2: '4', k: 2 } },
          { txt: 'No critical values', tip: 'always SCD', set: { a1: '1', b1: '0', c1: 'k', a2: '0', b2: '1', c2: '2', k: 3 } },
          { txt: 'Quadratic parameter', tip: 'k² − 1 = 0', set: { a1: 'k', b1: '1', c1: '1', a2: '1', b2: 'k', c2: '1', k: 1 } }
        ])
      ],
      safe(function (v) {
        var P = [
          [polK(v.a1, 'the coefficient a'), polK(v.b1, 'the coefficient b')],
          [polK(v.a2, "the coefficient a'"), polK(v.b2, "the coefficient b'")]
        ];
        var Q = [polK(v.c1, 'the constant term c'), polK(v.c2, "the constant term c'")];
        var kVal = FR(String(v.k));

        var h = caja('System with a parameter',
          '\\left\\{\\begin{array}{rcrcl}' +
          filaSistema(P[0][0], P[0][1], Q[0]) + ' \\\\ ' + filaSistema(P[1][0], P[1][1], Q[1]) +
          '\\end{array}\\right.');

        /* --- determinante como polinomio en k --- */
        var Dk = detPol(P);
        h += '<h5>Step 1 · the determinant as a function of ' + K('k') + '</h5>';
        h += caja('Determinant', '|A(k)| = ' + factorK(P[0][0]) + ' \\cdot ' + factorK(P[1][1]) +
          ' - ' + factorK(P[0][1]) + ' \\cdot ' + factorK(P[1][0]) + ' = ' + polTex(Dk));

        compruebaGrado(Dk);
        var cr = criticos(Dk);
        var todas = raicesDe(cr.siempre ? [] : [Dk]);
        var Ab = [[P[0][0], P[0][1], Q[0]], [P[1][0], P[1][1], Q[1]]];
        var texCrit;
        if (cr.siempre) {
          texCrit = 'The determinant is identically ' + K('0') + ': <b>for any value of </b>' + K('k') +
            ' the two equations have proportional coefficients, so the system is never consistent determinate.';
        } else if (!cr.lista.length && !cr.otros.length) {
          texCrit = 'The determinant does not vanish for any value of ' + K('k') +
            ': the system is <b>consistent determinate for every</b> ' + K('k') + ', with no special cases.';
        } else {
          texCrit = 'The <b>critical values</b> are those that make the determinant zero: ' + K(textoRaices(todas)) +
            '. For any other value of ' + K('k') + ' the determinant is not zero and the system is SCD.';
        }
        h += '<p class="sysb-txt">' + texCrit + '</p>';

        /* --- tabla de discusión por casos --- */
        h += '<h5>Step 2 · discussion table</h5>';
        var filas = [];
        var fila = function (etq, raiz, caso) {
          var Ak = raiz && raiz.frac ? caso.M.map(function (f) { return f.slice(0, 2); }) : null;
          return [K(etq), K(Ak ? lin().sisTex(lin().Mat(Ak), caso.M.map(function (f) { return f[2]; }), ['x', 'y']) : '|A| = 0'),
            'rank(A) = ' + caso.rA + ' · rank(A|B) = ' + caso.rAb, insignia(caso.tipo)];
        };
        if (!cr.siempre) {
          var excep = todas.length
            ? todas.map(function (n) { return 'k \\neq ' + (n.frac ? FT(n.frac) : n.tex); }).join(', \\; ')
            : '\\text{any } k';
          filas.push([K(excep), K('|A| \\neq 0'), 'rank(A) = rank(A|B) = 2 = n', insignia('SCD')]);
          todas.forEach(function (r) {
            filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), r, casoK(Ab, r, ['x', 'y'])));
          });
        } else {
          var nulo = casosDetNulo(Ab, ['x', 'y']);
          filas.push([K(nulo.especiales.length ? '\\text{another value of } k' : '\\text{any } k'), K('|A| = 0'),
            'rank(A) = ' + nulo.general.rA + ' · rank(A|B) = ' + nulo.general.rAb, insignia(nulo.general.tipo)]);
          nulo.especiales.forEach(function (x) {
            var r = x.raiz;
            filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), r, x.caso));
          });
        }
        h += S.tabla(['Case', 'Situation', 'Ranks', 'Type'], filas);

        /* --- el valor del deslizador --- */
        h += '<h5>Step 3 · what happens at ' + K('k = ' + FT(kVal)) + '</h5>';
        var A2 = evalMat(P, kVal);
        var b2 = Q.map(function (p) { return evalK(p, kVal); });
        var D2 = lin().discute(A2, b2, ['x', 'y']);
        h += caja('System for that value of k', lin().sisTex(A2, b2, ['x', 'y']));
        h += '<div class="sysb-tipo">' + insignia(D2.tipo) + '</div>';
        h += S.kvs([
          '|A| = <b>' + K(FT(evalK(Dk, kVal))) + '</b>',
          'rank(A) = <b>' + D2.rA + '</b>',
          'rank(A|B) = <b>' + D2.rAb + '</b>'
        ]);
        h += bloqueSolucion(D2);
        h += figura2x2(A2, b2, {
          punto: D2.tipo === 'SCD' ? D2.sol : null,
          titulo: 'The two lines for k = ' + numF(kVal).toString().replace('.', '.'),
          cap: 'Move the slider: when passing through a critical value, the lines become parallel or merge into one.'
        });
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 4.8 · ¿es esta terna solución del sistema?
     ================================================================== */
  R.ternaSolucion = function (node) {
    S.shell(node, 'Solutions of a system of three unknowns',
      'A triple ' + K('(x_0, y_0, z_0)') + ' is a solution of the system only if it satisfies <b>all</b> the equations ' +
      'at the same time. Write the system with one equation per line (<code>2x-3y+z=5</code>, <code>x+y-z=0</code>) ' +
      'and then the three values of the triple: integers (<code>2</code>, <code>-1</code>), ' +
      'decimals (<code>1.5</code>) or fractions (<code>3/4</code>).',
      [
        {
          id: 'sis', label: 'System (one equation per line)', type: 'textarea', rows: 3,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        { id: 'x0', label: 'x₀', type: 'text', value: '1', ancho: '7rem' },
        { id: 'y0', label: 'y₀', type: 'text', value: '2', ancho: '7rem' },
        { id: 'z0', label: 'z₀', type: 'text', value: '3', ancho: '7rem' },
        chips([
          { txt: 'SCD · correct triple', tip: '(1, 2, 3) satisfies all three', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', x0: '1', y0: '2', z0: '3' } },
          { txt: 'SCD · incorrect triple', tip: 'fails in two equations', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', x0: '2', y0: '2', z0: '2' } },
          { txt: 'SCI · infinitely many triples', tip: 'a repeated equation', set: { sis: 'x+y+z=6\n2x+2y+2z=12\nx-y=0', x0: '3', y0: '3', z0: '0' } },
          { txt: 'SI · no triple works', tip: 'inconsistent system', set: { sis: 'x+y+z=1\nx+y+z=2\nx-y=0', x0: '0', y0: '0', z0: '1' } },
          { txt: 'Triple with fractions', tip: 'values 1/2 and 3/2', set: { sis: '2x+2y=4\nx-y=-1\nz=3', x0: '1/2', y0: '3/2', z0: '3' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, ['x', 'y', 'z'], 2, 4);
        var A = sis.A, b = sis.b, vars = ['x', 'y', 'z'];
        var x0 = FR(String(v.x0).trim()), y0 = FR(String(v.y0).trim()), z0 = FR(String(v.z0).trim());
        var terna = [x0, y0, z0];

        var h = caja('System', lin().sisTex(A, b, vars));
        h += caja('Triple that we are going to check', '(x_0, y_0, z_0) = ' +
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
              ok ? S.badge('holds', 'si') : S.badge('does not hold', 'no')
            ],
            clase: ok ? 'sysb-ok' : 'sysb-ko'
          });
        }
        h += '<h5>Substitution equation by equation</h5>';
        h += S.tabla(['Equation', 'Value of the left-hand side', 'It should equal', 'Does it hold?'], filas);

        h += todas
          ? '<p class="ap-ok">The triple satisfies <b>all</b> the equations: it is a solution of the system.</p>'
          : '<p class="ap-warn">It is enough for <b>one single</b> equation to fail for the triple not to be a solution of the system. ' +
          'Satisfying some equations is not enough.</p>';

        /* --- la solución verdadera --- */
        var D = lin().resuelve(A, b, vars);
        h += '<h5>And what are the actual solutions?</h5>';
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);
        if (D.tipo === 'SCD') {
          h += '<p class="sysb-txt">Since the system is ' + nombreTipo('SCD') + ', there is only one triple that satisfies it: ' +
            K('\\left(' + D.sol.map(function (f) { return FT(f); }).join(',\\; ') + '\\right)') + '.</p>';
        }
        h += caja('Augmented matrix of the system', lin().matTex(D.Ab, { aug: 1 }));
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
      b += S.txt(398, 282, 'unique solution', { anchor: 'start', size: 20, weight: 'bold', fill: COL.morado });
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
      b += S.txt(626, 200, 'common line', { anchor: 'start', size: 20, weight: 'bold', fill: COL.morado });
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
      b += S.txt(380, 452, 'the three planes are the same', { size: 22, weight: 'bold', fill: COL.morado });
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
      b += S.txt(360, 122, 'parallel planes: no common point', { size: 21, weight: 'bold', fill: COL.texto });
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
      b += S.txt(360, 526, 'two parallel lines of intersection: there is no point common to all three', { size: 19, weight: 'bold', fill: COL.texto });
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
      b += S.txt(380, 534, 'three parallel lines of intersection: they form a prism, with no common point', { size: 19, weight: 'bold', fill: COL.texto });
      return b;
    }
  };

  var DESC_ESCENA = {
    punto: {
      titulo: 'The three planes meet at one point',
      rangos: 'rank(A) = rank(A|B) = 3 = n',
      tipo: 'SCD',
      texto: 'Each equation is a plane in space. When all three meet at a single point, that point is the ' +
        'only triple that satisfies the three equations: the system is consistent determinate.'
    },
    recta: {
      titulo: 'The three planes share a line',
      rangos: 'rank(A) = rank(A|B) = 2 < 3 = n',
      tipo: 'SCI',
      texto: 'The planes meet in pairs along the same line (they form a pencil). All the points on that line are ' +
        'solutions: there are infinitely many, described with one parameter (one degree of freedom).'
    },
    plano: {
      titulo: 'The three planes are the same',
      rangos: 'rank(A) = rank(A|B) = 1 < 3 = n',
      tipo: 'SCI',
      texto: 'The three equations are proportional: they say the same thing. Any point on the plane is a solution, so ' +
        'solutions depend on two parameters (two degrees of freedom).'
    },
    paralelos: {
      titulo: 'Distinct parallel planes',
      rangos: 'rank(A) = 1 < rank(A|B) = 2',
      tipo: 'SI',
      texto: 'The coefficients of the unknowns are proportional, but the constant terms do not follow that ' +
        'proportion: the planes are parallel and have no point in common. The system is inconsistent.'
    },
    dosParalelos: {
      titulo: 'Two parallel planes cut by a third one',
      rangos: 'rank(A) = 2 < rank(A|B) = 3',
      tipo: 'SI',
      texto: 'The third plane cuts the other two along two parallel lines. There is no point that lies on all ' +
        'three planes at once: the system is inconsistent.'
    },
    prisma: {
      titulo: 'The planes meet in pairs (prism)',
      rangos: 'rank(A) = 2 < rank(A|B) = 3',
      tipo: 'SI',
      texto: 'Each pair of planes meets in a line, but the three lines are parallel and form the surface ' +
        'of a triangular prism. There is no point common to all three: the system is inconsistent.'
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
    else if (D.tipo === 'SCI') clave = (D.rA === 1 ? 'plano' : 'line');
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
    S.shell(node, 'Relative positions of three planes',
      'Each equation with three unknowns is a <b>plane</b> in space, and solving the system means looking for the points ' +
      'common to all three. Write the system with one equation per line (<code>x+y+z=6</code>, ' +
      '<code>2x-3y+z=5</code>); decimals (<code>0.5</code>) and fractions (<code>3/4</code>) are accepted. ' +
      'You can also pick a position directly in the drop-down menu to see its diagram.',
      [
        {
          id: 'sis', label: 'System (one equation per line)', type: 'textarea', rows: 3,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        {
          id: 'modo', label: 'What to draw', type: 'select', value: 'sistema', ancho: '13rem',
          options: [
            { value: 'sistema', label: 'the position of my system' },
            { value: 'punto', label: 'diagram: intersection at a point' },
            { value: 'recta', label: 'diagram: common line' },
            { value: 'plano', label: 'diagram: coincident planes' },
            { value: 'paralelos', label: 'diagram: parallel planes' },
            { value: 'dosParalelos', label: 'diagram: two parallel and one secant' },
            { value: 'prisma', label: 'diagram: prism (planes meet in pairs)' }
          ]
        },
        chips([
          { txt: 'SCD · point', tip: 'the three planes meet at a point', set: { modo: 'sistema', sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2' } },
          { txt: 'SCI · line', tip: 'a pencil of planes', set: { modo: 'sistema', sis: 'x+y+z=3\n2x+y-z=2\n3x+2y=5' } },
          { txt: 'SCI · plane', tip: 'the three equations are the same', set: { modo: 'sistema', sis: 'x+y+z=3\n2x+2y+2z=6\n3x+3y+3z=9' } },
          { txt: 'SI · parallel', tip: 'same coefficients, different constant term', set: { modo: 'sistema', sis: 'x+y+z=1\nx+y+z=2\nx+y+z=3' } },
          { txt: 'SI · prism', tip: 'they meet in pairs', set: { modo: 'sistema', sis: 'x+y+z=1\nx-y+2z=2\n2x+4z=5' } },
          { txt: 'SI · two parallel', tip: 'two parallel planes and one that cuts them', set: { modo: 'sistema', sis: 'x+y+z=1\n2x+2y+2z=5\nx-y=0' } }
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
          h += caja('System as read', lin().sisTex(A, b, ['x', 'y', 'z']));
        } else {
          clave = v.modo;
        }
        if (!DESC_ESCENA[clave]) {
          throw Error('Choose one of the options in the “What to draw” drop-down: the position of your system ' +
            'or one of the six diagrams.');
        }
        var info = DESC_ESCENA[clave];
        h += '<div class="sysb-tipo">' + insignia(info.tipo) + '</div>';
        h += S.svgWrap(ESCENAS[clave](), 760, 560,
          'Diagram of three planes: ' + info.titulo,
          info.titulo + '. It is a diagram, not a scale drawing: it helps to recognize the relative position.');
        h += S.kvs(['position: <b>' + info.titulo + '</b>', 'typical ranks: <b>' + info.rangos + '</b>',
          'type: <b>' + info.tipo + '</b>']);
        h += '<p class="sysb-txt">' + info.texto + '</p>';

        if (D) {
          h += '<h5>The ranks of your system</h5>';
          h += bloqueDiscusion(D);
          h += bloqueSolucion(D);
          h += caja('Augmented matrix', lin().matTex(lin().matAmpliada(A, b), { aug: 1 }));
        } else {
          h += '<p class="sysb-txt">Choose “the position of my system” in the drop-down so that the applet computes the ' +
            'ranks of the equations you have written and decides which of the six cases you are in.</p>';
        }

        h += '<h5>The six positions at a glance</h5>';
        var filas = ['punto', 'recta', 'plano', 'paralelos', 'dosParalelos', 'prisma'].map(function (c) {
          var d = DESC_ESCENA[c];
          return {
            celdas: [d.titulo, K('\\operatorname{rank}(A)') + ' and ' + K('\\operatorname{rank}(A|B)') + ': ' + d.rangos,
              insignia(d.tipo)],
            clase: c === clave ? 'sysb-ok' : ''
          };
        });
        h += S.tabla(['Relative position', 'Ranks', 'Type of system'], filas);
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
        return 'Swap rows ' + (r + 1) + ' and ' + (piv + 1) +
          ' to place a non-zero pivot in the column ' + (j + 1) + '.';
      }
      for (i = r + 1; i < M.f; i++) {
        if (cero(M.a[i][j])) continue;
        var k = M.a[i][j].entre(M.a[r][j]);
        return 'Make zero the entry in row ' + (i + 1) + ', column ' + (j + 1) +
          ' with the operation ' + K('F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '} - ' + FT(k) +
            'F_{' + (r + 1) + '}') + ', i.e.: destination row ' + (i + 1) + ', source row ' + (r + 1) +
          ' and multiplier ' + K(FT(k)) + '.';
      }
      r++;
    }
    return null;
  }

  R.gauss = function (node) {
    var hist = [];
    S.shell(node, 'Gaussian elimination step by step',
      'Write the <b>augmented matrix</b> ' + K('(A|B)') + ' of the system: <b>one row per line</b> and ' +
      '<b>four numbers separated by spaces</b> in each row (the three coefficients and the ' +
      'constant term). You may use integers (<code>1 -2 3 5</code>), decimals (<code>0.5</code>) and ' +
      'fractions (<code>3/4</code>); write <code>0</code> where an unknown is missing. ' +
      'In <b>automatic mode</b> you will see all the steps in the notation ' +
      K('F_i \\to F_i - k\\,F_j') + '; in <b>manual mode</b> you choose the operation (source row, ' +
      'destination row and multiplier) and the applet applies it and tells you whether you are on the right track.',
      [
        {
          id: 'M', label: 'Augmented matrix 3×4', type: 'textarea', rows: 3,
          value: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', ancho: '18rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '12rem',
          options: [{ value: 'auto', label: 'automatic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operation', type: 'select', value: 'resta', ancho: '17rem',
          options: [
            { value: 'resta', label: 'Fd → Fd − k ·Fo' },
            { value: 'inter', label: 'swap Fd ↔ Fo' },
            { value: 'escala', label: 'Fd → k·Fd' }
          ]
        },
        { id: 'dest', label: 'Destination row Fd', type: 'select', value: '2', ancho: '8rem', options: [{ value: '1', label: 'F₁' }, { value: '2', label: 'F₂' }, { value: '3', label: 'F₃' }] },
        { id: 'orig', label: 'Source row Fo', type: 'select', value: '1', ancho: '8rem', options: [{ value: '1', label: 'F₁' }, { value: '2', label: 'F₂' }, { value: '3', label: 'F₃' }] },
        { id: 'k', label: 'Multiplier k', type: 'text', value: '2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Apply operation', type: 'button',
          click: function (ctl) {
            try {
              var i = Number(ctl.dest.value) - 1, j = Number(ctl.orig.value) - 1;
              var t = ctl.tipo.value;
              var k = (t === 'inter') ? F1() : FR(String(ctl.k.value));
              if (t !== 'escala' && i === j) throw Error('The destination row and the source row must be different.');
              if (t === 'escala' && cero(k)) throw Error('You cannot multiply a row by 0.');
              hist.push({ tipo: t, i: i, j: j, k: k });
            } catch (e) {
              hist.push({ error: (e && e.message) || 'Invalid operation.' });
            }
          }
        },
        {
          id: 'deshacer', label: 'Undo', type: 'button',
          click: function () { hist.pop(); }
        },
        {
          id: 'reiniciar', label: 'Reset', type: 'button',
          click: function () { hist.length = 0; }
        },
        chips([
          { txt: 'SCD · unique solution', tip: '(1, 2, 3)', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'SCI · zero row', tip: '0 0 0 | 0 appears', set: { M: '1 1 1 3\n2 1 -1 2\n3 2 0 5', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'SI · impossible row', tip: '0 0 0 | c with c ≠ 0 appears', set: { M: '1 1 1 1\n2 2 2 5\n1 -1 0 0', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'With fractions', tip: 'coefficients 1/2 and 3/4', set: { M: '1/2 1 -1 2\n3/4 -1 2 1\n1 1 1 4', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'A swap is needed', tip: 'the first pivot is 0', set: { M: '0 2 1 5\n1 1 1 6\n2 -1 1 3', modo: 'auto' }, extra: function () { hist.length = 0; } },
          { txt: 'Practice in manual mode', tip: 'you start the row reduction', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', modo: 'manual', tipo: 'resta', dest: '2', orig: '1', k: '2' }, extra: function () { hist.length = 0; } }
        ])
      ],
      safe(function (v) {
        var M = leeMatriz(v.M, 3, 4, 'the augmented matrix');
        var pa = parte(M);
        var vars = ['x', 'y', 'z'];
        var D = lin().discute(pa.A, pa.b, vars);

        var h = caja('System represented by that matrix', lin().sisTex(pa.A, pa.b, vars));
        h += caja('Starting augmented matrix', lin().matTex(M, { aug: 1 }));

        if (v.modo === 'auto') {
          var G = lin().gauss(M, { aug: 1 });
          h += '<h5>Automatic row reduction</h5>';
          h += '<p class="sysb-txt">Each step uses an elementary operation: adding to a row a multiple of another ' +
            '(' + K('F_i \\to F_i - k F_j') + ') or swapping two rows. These operations do not change the ' +
            'solutions of the system: the resulting system is <b>equivalent</b> to the starting one.</p>';
          h += pasosGauss(G, 1, 0);
          h += caja('Row echelon matrix, with the pivots marked',
            lin().matTex(G.fin, { aug: 1, marca: G.pivotes }));
          var dg = diagnosticoFilas(G.fin);
          if (dg.incompatibles.length) {
            h += '<p class="ap-warn">Row ' + dg.incompatibles[0].fila + ' has become ' +
              K('0x + 0y + 0z = ' + FT(dg.incompatibles[0].valor)) + ', which is impossible. ' +
              'As soon as a row like this appears we can stop: the system is <b>inconsistent</b>.</p>';
          }
          if (dg.nulas.length) {
            h += '<p class="sysb-txt">We are left with ' + dg.nulas.length + ' zero row(s) (' +
              K('0 = 0') + '): those equations gave no new information, they were combinations of the others.</p>';
          }
          h += '<h5>Conclusion</h5>';
          h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
          h += bloqueDiscusion(D);
          h += bloqueSolucion(D);
          if (D.tipo === 'SCD') {
            h += '<p class="sysb-txt">Working from the last row upwards, we solve for each unknown (back ' +
              'substitution) and we get the solution.</p>';
            var comp = lin().compruebaSol(pa.A, pa.b, D.sol);
            h += S.tabla(['Equation', 'Left-hand side', 'Constant term', 'Does it match?'],
              comp.filas.map(function (f) {
                return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                  f.ok ? S.badge('yes', 'si') : S.badge('no', 'no')];
              }));
          }
          return h;
        }

        /* ---------------- modo manual ---------------- */
        h += '<h5>Manual mode: you choose the operation</h5>';
        h += '<p class="sysb-txt">Choose the operation type, destination row, source row and multiplier; ' +
          'then press <b>Apply operation</b>. You can <b>Undo</b> the last move or <b>Reset</b> ' +
          'and start again. Remember: the multiplier can be an integer (<code>2</code>), a decimal ' +
          '(<code>0.5</code>) or a fraction (<code>3/4</code>), and also negative (<code>-3</code>).</p>';

        var actual = M.copia(), errores = [];
        var lista = '';
        hist.forEach(function (op, idx) {
          if (op.error) { errores.push(op.error); return; }
          actual = aplicaOp(actual, op);
          lista += S.paso(String(idx + 1),
            '<p>Selected operation: ' + K(opTexto(op)) + '</p>' +
            KD(lin().matTex(actual, { aug: 1 })));
        });
        if (errores.length) {
          h += '<div class="mx-bad sysb-err">' + S.esc(errores[errores.length - 1]) + '</div>';
        }
        h += lista || '<p class="sysb-txt">You have not applied any operation yet: the matrix is the starting one.</p>';
        h += caja('Current matrix', lin().matTex(actual, { aug: 1 }));

        var dgm = diagnosticoFilas(actual);
        var avisos = [];
        if (dgm.nulas.length) {
          avisos.push('Zero row(s): ' + dgm.nulas.join(', ') + '. A row ' + K('0 = 0') +
            ' it means that this equation was a combination of the others.');
        }
        if (dgm.incompatibles.length) {
          avisos.push('Attention: row ' + dgm.incompatibles[0].fila + ' says ' +
            K('0 = ' + FT(dgm.incompatibles[0].valor)) + ', which is impossible: the system is inconsistent.');
        }
        if (avisos.length) h += '<ul class="sysb-avisos"><li>' + avisos.join('</li><li>') + '</li></ul>';

        var sug = sugerencia(actual);
        h += sug
          ? '<p class="sysb-pista"><b>Hint:</b> ' + sug + '</p>'
          : '<p class="ap-ok">The matrix is already in <b>row echelon form</b>: below each pivot there are only zeros. ' +
          'Now solve from the bottom up.</p>';

        var pam = parte(actual);
        h += S.kvs([
          'current rank(A) = <b>' + lin().rango(pam.A) + '</b>',
          'current rank(A|B) = <b>' + lin().rango(actual) + '</b>',
          'operations applied: <b>' + hist.filter(function (o) { return !o.error; }).length + '</b>'
        ]);
        h += '<p class="sysb-txt">Elementary operations do not change the ranks or the solutions: the system of ' +
          'the current matrix is equivalent to the starting one. That is why the classification does not change, however many operations ' +
          'you perform.</p>';
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueSolucion(D);
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 4.9 · forma escalonada y pivotes
     ================================================================== */
  R.escalonada = function (node) {
    S.shell(node, 'Row echelon form, pivots and rank',
      'Write the augmented matrix of the system: <b>one row per line</b> and the numbers separated by spaces ' +
      '(for example <code>1 1 1 6</code>). You may use integers (<code>-2</code>), decimals (<code>0.5</code>) ' +
      'and fractions (<code>3/4</code>). The applet row reduces, <b>marks the pivots</b>, counts the rank and finds ' +
      'the zero rows (' + K('0 = 0') + ') and the impossible rows (' + K('0 = c') + ' with ' + K('c \\neq 0') + ').',
      [
        {
          id: 'M', label: 'Augmented matrix', type: 'textarea', rows: 3,
          value: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', ancho: '18rem'
        },
        {
          id: 'jordan', label: 'Continue to Gauss-Jordan (zeros above too)', type: 'check', value: false
        },
        chips([
          { txt: 'SCD · three pivots', tip: 'rank 3', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', jordan: false } },
          { txt: 'SCI · one zero row', tip: 'rank 2 with 3 unknowns', set: { M: '1 1 1 3\n2 1 -1 2\n3 2 0 5', jordan: false } },
          { txt: 'SI · impossible row', tip: '0 0 0 | 3', set: { M: '1 1 1 1\n2 2 2 5\n1 -1 0 0', jordan: false } },
          { txt: 'Two zero rows', tip: 'rank 1', set: { M: '1 2 3 4\n2 4 6 8\n3 6 9 12', jordan: false } },
          { txt: 'System 2×3', tip: 'fewer equations than unknowns', set: { M: '1 1 1 6\n1 -1 2 3', jordan: false } },
          { txt: 'Gauss-Jordan', tip: 'identity matrix on the left', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2', jordan: true } }
        ])
      ],
      safe(function (v) {
        var M = leeMatriz(v.M, 0, 0, 'the augmented matrix');
        if (M.c < 2) throw Error('Each row needs at least two numbers: the coefficients and the constant term.');
        var pa = parte(M);
        var vars = ['x', 'y', 'z', 't'].slice(0, M.c - 1);
        var G = lin().gauss(M, { aug: 1, jordan: !!v.jordan });

        var h = caja('Associated system', lin().sisTex(pa.A, pa.b, vars));
        h += caja('Starting augmented matrix', lin().matTex(M, { aug: 1 }));
        h += '<h5>Row reduction</h5>';
        h += pasosGauss(G, 1, 1) || '<p class="sysb-txt">The matrix was already in echelon form: no operation was needed.</p>';
        h += caja(v.jordan ? 'Gauss-Jordan reduced form (pivots marked)' : 'Row echelon form (pivots marked)',
          lin().matTex(G.fin, { aug: 1, marca: G.pivotes }));

        var filas = G.pivotes.map(function (p) {
          return [K('a_{' + (p[0] + 1) + (p[1] + 1) + '} = ' + FT(G.fin.a[p[0]][p[1]])),
            'row ' + (p[0] + 1), 'column ' + (p[1] + 1) + ' (unknown ' + vars[p[1]] + ')'];
        });
        h += '<h5>The pivots</h5>';
        h += filas.length
          ? S.tabla(['Pivot', 'Row', 'Column'], filas)
          : '<p class="sysb-txt">There is no pivot: all the coefficients are zero.</p>';
        h += '<p class="sysb-txt">A <b>pivot</b> is the first non-zero element of a row in echelon form. ' +
          'The number of pivots in the coefficient part is the <b>rank</b> of ' + K('A') + '.</p>';

        var dg = diagnosticoFilas(G.fin);
        var rA = lin().rango(pa.A), rAb = lin().rango(M);
        h += S.kvs([
          'rank(A) = <b>' + rA + '</b>',
          'rank(A|B) = <b>' + rAb + '</b>',
          'unknowns = <b>' + (M.c - 1) + '</b>',
          'zero rows = <b>' + dg.nulas.length + '</b>',
          'impossible rows = <b>' + dg.incompatibles.length + '</b>'
        ]);
        if (dg.nulas.length) {
          h += '<p class="sysb-txt">Zero rows (' + K('0 = 0') + '): ' + dg.nulas.join(', ') +
            '. They correspond to equations that were a combination of the others; they can be crossed out without losing anything.</p>';
        }
        if (dg.incompatibles.length) {
          h += '<p class="ap-warn">Impossible row: number ' + dg.incompatibles[0].fila + ' has become ' +
            K('0 = ' + FT(dg.incompatibles[0].valor)) + '. No triple of numbers can satisfy it, ' +
            'so the system has no solution.</p>';
        }

        var D = lin().discute(pa.A, pa.b, vars);
        h += '<h5>Conclusion</h5>';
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
    S.shell(node, 'Matrix form of a system',
      'Any linear system can be written as ' + K('A \\cdot X = B') + 'where ' + K('A') +
      ' is the coefficient matrix, ' + K('X') + ' the column of unknowns and ' + K('B') +
      ' the column of constant terms. In <b>system → matrices</b> mode write one equation per line ' +
      '(<code>2x-3y+z=5</code>, <code>x+y=2</code>, with decimals <code>0.5</code> or fractions <code>3/4</code>). ' +
      'In <b>matrices → system</b> mode write the augmented matrix with the numbers separated by spaces ' +
      '(<code>2 -3 1 5</code>) and the applet reconstructs the equations.',
      [
        {
          id: 'modo', label: 'Direction', type: 'select', value: 'sm', ancho: '16rem',
          options: [
            { value: 'sm', label: 'system → matrices' },
            { value: 'ms', label: 'matrices → system' }
          ]
        },
        {
          id: 'sis', label: 'System (one equation per line)', type: 'textarea', rows: 3,
          value: '2x-3y+z=5\nx+y-z=0\n3x+2y=7', ancho: '20rem'
        },
        {
          id: 'M', label: 'Augmented matrix (one row per line)', type: 'textarea', rows: 3,
          value: '2 -3 1 5\n1 1 -1 0\n3 2 0 7', ancho: '16rem'
        },
        chips([
          { txt: 'SCD · 3×3', tip: 'unique solution', set: { modo: 'sm', sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', M: '1 1 1 6\n2 -1 1 3\n1 2 -1 2' } },
          { txt: 'SCI · repeated equation', tip: 'infinitely many solutions', set: { modo: 'sm', sis: 'x+y+z=3\n2x+2y+2z=6\nx-y=0', M: '1 1 1 3\n2 2 2 6\n1 -1 0 0' } },
          { txt: 'SI · contradiction', tip: 'no solution', set: { modo: 'sm', sis: 'x+y=1\nx+y=2\nx-y=0', M: '1 1 1\n1 1 2\n1 -1 0' } },
          { txt: 'System 2×2', tip: 'small matrices', set: { modo: 'sm', sis: '2x+3y=5\nx-y=1', M: '2 3 5\n1 -1 1' } },
          { txt: 'From matrices to system', tip: 'way back', set: { modo: 'ms', M: '1 0 -2 4\n0 1 3 -1\n2 1 0 5', sis: 'x-2z=4\ny+3z=-1\n2x+y=5' } },
          { txt: 'With fractions', tip: 'coefficients 1/2', set: { modo: 'sm', sis: '1/2x+y=3\nx-1/3y=1', M: '1/2 1 3\n1 -1/3 1' } }
        ])
      ],
      safe(function (v) {
        var A, b, vars, h = '';
        if (v.modo === 'sm') {
          var sis = leeSistema(v.sis, null, 1, 4);
          A = sis.A; b = sis.b; vars = sis.vars;
          h += caja('Starting system', lin().sisTex(A, b, vars));
        } else {
          var M = leeMatriz(v.M, 0, 0, 'the augmented matrix');
          if (M.c < 2) throw Error('Each row needs at least two numbers: coefficients and constant term.');
          var pa = parte(M);
          A = pa.A; b = pa.b;
          vars = ['x', 'y', 'z', 't'].slice(0, A.c);
          h += caja('Starting augmented matrix', lin().matTex(M, { aug: 1 }));
          h += caja('System represented by', lin().sisTex(A, b, vars));
          h += '<p class="sysb-txt">Each row is an equation: the first column multiplies ' + K(vars[0]) +
            ', the second multiplies ' + K(vars[1] || 'y') + ', and the right-hand column (after the bar) collects ' +
            'the constant terms.</p>';
        }

        var Xtex = '\\left(\\begin{array}{c}' + vars.join(' \\\\ ') + '\\end{array}\\right)';
        var Btex = '\\left(\\begin{array}{c}' +
          b.map(function (f) { return FT(f); }).join(' \\\\ ') + '\\end{array}\\right)';
        h += '<h5>The three matrices</h5>';
        h += caja('Coefficient matrix A (' + A.f + '×' + A.c + ')', lin().matTex(A));
        h += caja('Matrix of unknowns X (' + A.c + '×1)', Xtex);
        h += caja('Matrix of constant terms B (' + A.f + '×1)', Btex);
        h += caja('Matrix form of the system',
          lin().matTex(A) + ' \\cdot ' + Xtex + ' = ' + Btex);
        h += '<p class="sysb-txt">The product ' + K('A \\cdot X') + ' is computed row by column: the row ' +
          K('i') + ' of ' + K('A') + ' multiplied by the column ' + K('X') +
          ' reproduces exactly the left-hand side of the equation ' + K('i') + '.</p>';
        var prodFilas = [];
        var i, j;
        for (i = 0; i < A.f; i++) {
          var trozos = [];
          for (j = 0; j < A.c; j++) {
            var cij = A.a[i][j];
            trozos.push((j === 0 ? (negF(cij) ? '-' : '') : (negF(cij) ? ' - ' : ' + ')) + FT(absF(cij)) + ' \\cdot ' + vars[j]);
          }
          prodFilas.push([K('\\text{row } ' + (i + 1)), K(trozos.join('')), K(FT(b[i]))]);
        }
        h += S.tabla(['Row of A', 'Product row × X', 'Constant term'], prodFilas);

        h += '<h5>Augmented matrix</h5>';
        var Ab = lin().matAmpliada(A, b);
        h += caja('Augmented matrix (A|B)', lin().matTex(Ab, { aug: 1 }));
        h += '<p class="sysb-txt">The augmented matrix stores all the information of the system in a single table: ' +
          'to the left of the bar, the coefficients; to the right, the constant terms. It is the matrix ' +
          'used in Gaussian elimination.</p>';

        var D = lin().discute(A, b, vars);
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        h += bloqueSolucion(D);
        if (D.tipo === 'SCD') {
          var comprobado = lin().matPorVector(A, D.sol);
          h += caja('Checking the product A · X',
            lin().matTex(A) + ' \\cdot \\left(\\begin{array}{c}' +
            D.sol.map(function (f) { return FT(f); }).join(' \\\\ ') +
            '\\end{array}\\right) = \\left(\\begin{array}{c}' +
            comprobado.map(function (f) { return FT(f); }).join(' \\\\ ') +
            '\\end{array}\\right)');
          h += '<p class="ap-ok">The result matches with ' + K('B') + ': the solution found is correct.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     8 · Tema 4.10 · rango y discusión (Rouché-Frobenius)
     ================================================================== */
  R.rangoDiscusion = function (node) {
    S.shell(node, 'Rank and discussion of a system',
      'The Rouché–Frobenius theorem compares ' + K('\\operatorname{rank}(A)') + ' with ' +
      K('\\operatorname{rank}(A|B)') + ' and with the number of unknowns ' + K('n') + '. ' +
      'Write the system with one equation per line: <code>2x-3y+z=5</code>, <code>x+y-z=0</code>. ' +
      'You can use integers, decimals (<code>0.5x+y=1</code>) and fractions (<code>3/4x-y=2</code>), ' +
      'and put unknowns on both sides (<code>3x=2y-1</code>). You can write 2 to 4 equations.',
      [
        {
          id: 'sis', label: 'System (one equation per line)', type: 'textarea', rows: 4,
          value: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2', ancho: '22rem'
        },
        chips([
          { txt: 'SCD · rank = rank = n', tip: 'unique solution', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2' } },
          { txt: 'SCI · rank = rank < n', tip: 'a parameter', set: { sis: 'x+y+z=3\n2x+y-z=2\n3x+2y=5' } },
          { txt: 'SCI · two parameters', tip: 'rank 1', set: { sis: 'x+y+z=3\n2x+2y+2z=6' } },
          { txt: 'YES · rank(A) < rank(A|B)', tip: 'no solution', set: { sis: 'x+y+z=1\n2x+2y+2z=5\nx-y=0' } },
          { txt: 'More equations than unknowns', tip: '4 equations, 3 unknowns', set: { sis: 'x+y+z=6\n2x-y+z=3\nx+2y-z=2\n4x+2y+z=11' } },
          { txt: 'Simple 2×2 system', tip: 'to start with', set: { sis: '2x+3y=5\nx-y=1' } }
        ])
      ],
      safe(function (v) {
        var sis = leeSistema(v.sis, null, 1, 5);
        var A = sis.A, b = sis.b, vars = sis.vars;
        var D = lin().resuelve(A, b, vars);
        var Ab = D.Ab;

        var h = caja('System', lin().sisTex(A, b, vars));
        h += caja('Coefficient matrix and augmented matrix',
          'A = ' + lin().matTex(A) + ' \\qquad (A|B) = ' + lin().matTex(Ab, { aug: 1 }));

        h += '<h5>Step 1 · calculate the two ranks</h5>';
        var GA = lin().gauss(A, { aug: 0 });
        var GAb = lin().gauss(Ab, { aug: 1 });
        h += caja('Row reducing A, there are ' + D.rA + ' pivot(s)',
          lin().matTex(GA.fin, { marca: GA.pivotes }));
        h += caja('Row reducing (A|B), there are ' + D.rAb + ' pivot(s)',
          lin().matTex(GAb.fin, { aug: 1, marca: GAb.pivotes }));

        h += '<h5>Step 2 · apply the theorem</h5>';
        var comparacion;
        if (D.rA < D.rAb) comparacion = '\\operatorname{rank}(A) = ' + D.rA + ' < \\operatorname{rank}(A|B) = ' + D.rAb;
        else if (D.rA === D.n) comparacion = '\\operatorname{rank}(A) = \\operatorname{rank}(A|B) = ' + D.rA + ' = n';
        else comparacion = '\\operatorname{rank}(A) = \\operatorname{rank}(A|B) = ' + D.rA + ' < n = ' + D.n;
        h += caja('Comparison', comparacion);
        h += S.tabla(['Situation', 'Type of system', 'Is it ours?'], [
          {
            celdas: [K('\\operatorname{rank}(A) < \\operatorname{rank}(A|B)'), 'inconsistent: no solution',
              D.tipo === 'SI' ? S.badge('yes', 'si') : ''],
            clase: D.tipo === 'SI' ? 'sysb-ok' : ''
          },
          {
            celdas: [K('\\operatorname{rank}(A) = \\operatorname{rank}(A|B) = n'), 'consistent determinate: one solution',
              D.tipo === 'SCD' ? S.badge('yes', 'si') : ''],
            clase: D.tipo === 'SCD' ? 'sysb-ok' : ''
          },
          {
            celdas: [K('\\operatorname{rank}(A) = \\operatorname{rank}(A|B) < n'), 'consistent indeterminate: infinitely many solutions',
              D.tipo === 'SCI' ? S.badge('yes', 'si') : ''],
            clase: D.tipo === 'SCI' ? 'sysb-ok' : ''
          }
        ]);
        h += '<div class="sysb-tipo">' + insignia(D.tipo) + '</div>';
        h += bloqueDiscusion(D);
        if (D.tipo === 'SCI') {
          h += '<p class="sysb-txt">The <b>degrees of freedom</b> are ' + K('n - \\operatorname{rank}(A) = ' +
            D.n + ' - ' + D.rA + ' = ' + (D.n - D.rA)) + ': that is the number of parameters needed ' +
            'to describe all the solutions.</p>';
        }
        h += bloqueSolucion(D);

        h += '<h5>Step 3 · check</h5>';
        if (D.tipo === 'SCD') {
          var comp = lin().compruebaSol(A, b, D.sol);
          h += S.tabla(['Equation', 'Left-hand side', 'It should equal', 'Does it match?'],
            comp.filas.map(function (f) {
              return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                f.ok ? S.badge('yes', 'si') : S.badge('no', 'no')];
            }));
        } else if (D.tipo === 'SCI') {
          var ej = D.param.expr.map(function (e) { return e.cte; });
          var compi = lin().compruebaSol(A, b, ej);
          h += '<p class="sysb-txt">Giving the value ' + K('0') + ' to all the parameters we obtain a particular ' +
            'solution, ' + K('\\left(' + ej.map(function (f) { return FT(f); }).join(',\\; ') + '\\right)') +
            ', which is used to check that the general formula is correct:</p>';
          h += S.tabla(['Equation', 'Left-hand side', 'It should equal', 'Does it match?'],
            compi.filas.map(function (f) {
              return [K('E_' + f.ecuacion), K(FT(f.valor)), K(FT(f.esperado)),
                f.ok ? S.badge('yes', 'si') : S.badge('no', 'no')];
            }));
        } else {
          h += '<p class="sysb-txt">There is nothing to check: row reduction produces an impossible equality, ' +
            'so no list of values can satisfy all the equations at once.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · Tema 4.10 · discusión con parámetro por Gauss
     ================================================================== */
  R.discuteGauss = function (node) {
    S.shell(node, 'Discussion with a parameter using Gaussian elimination',
      'Write the 3×4 augmented matrix with <b>one row per line</b> and four entries separated by spaces. ' +
      'Each entry can be an integer (<code>2</code>, <code>-1</code>), a decimal ' +
      '(<code>0.5</code>), a fraction (<code>3/4</code>) or an expression with the parameter ' + K('k') +
      ' (<code>k</code>, <code>k-1</code>, <code>2k+3</code>). For example: <code>k 1 1 3</code> / ' +
      '<code>1 k 1 3</code> / <code>1 1 k 3</code>. The applet calculates the exact <b>critical values</b> ' +
      'of ' + K('k') + ' (those that change the ranks) and discuss each case. Row-reduce without ever dividing by ' + K('k') + '.',
      [
        {
          id: 'M', label: 'Augmented matrix with parameter k', type: 'textarea', rows: 3,
          value: 'k 1 1 3\n1 k 1 3\n1 1 k 3', ancho: '18rem'
        },
        { id: 'k', label: 'Value of k', type: 'range', min: -5, max: 5, step: 0.5, value: 2 },
        chips([
          { txt: 'Critical values k = 1 and k = −2', tip: 'all three types appear: one solution, infinitely many and none', set: { M: 'k 1 1 3\n1 k 1 3\n1 1 k 3', k: 2 } },
          { txt: 'SCD except for one value', tip: 'a single critical value', set: { M: '1 1 1 6\n2 -1 1 3\n1 2 k 2', k: 0 } },
          { txt: 'SCI at the critical value', tip: 'at k = 4 a zero row appears', set: { M: '1 1 1 3\n1 2 3 6\n2 3 k 9', k: 4 } },
          { txt: 'SI at the critical value', tip: 'at k = 4 we get 0 = 1', set: { M: '1 1 1 1\n1 2 3 2\n2 3 k 4', k: 4 } },
          { txt: 'Parameter in the constant term', tip: 'only B changes', set: { M: '1 1 1 k\n2 -1 1 3\n1 2 -1 2', k: 6 } },
          { txt: 'No critical values', tip: 'SCD for all k', set: { M: '1 0 0 k\n0 1 0 2\n0 0 1 3', k: 1 } }
        ])
      ],
      safe(function (v) {
        var lineas = String(v.M || '').split(/[\n;]+/)
          .map(function (l) { return l.trim(); })
          .filter(function (l) { return l !== ''; });
        if (lineas.length !== 3) {
          throw Error('Write exactly 3 rows, one per line. Example:\nk 1 1 3\n1 k 1 3\n1 1 k 3');
        }
        var P = lineas.map(function (l, i) {
          var t = l.split(/\s+/).filter(function (x) { return x !== ''; });
          if (t.length !== 4) {
            throw Error('Row ' + (i + 1) + ' has ' + t.length + ' entries and should have 4 ' +
              '(three coefficients and the constant term). Separate them with spaces.');
          }
          return t.map(function (x, j) {
            return polK(x, 'the entry in row ' + (i + 1) + ', column ' + (j + 1));
          });
        });
        var kVal = FR(String(v.k));
        var vars = ['x', 'y', 'z'];

        var h = caja('Augmented matrix with a parameter', matPolTex(P, 1));

        /* --- escalonamiento con el parámetro --- */
        var n = 3;
        var G = gaussK(P), U = G.M;
        h += '<h5>Step 1 · row reduction without dividing by ' + K('k') + '</h5>';
        h += G.pasos.map(function (p, i) {
          return S.paso(String(i + 1), KD(p.op) + KD(matPolTex(p.M, 1)));
        }).join('') || '<p class="sysb-txt">The matrix is already in echelon form.</p>';
        h += caja('Echelon form (pivots boxed)', matEscTex(U));
        h += '<p class="sysb-txt">Only row swaps and combinations ' +
          K('F_i \\to a\\,F_i - q(k)\\,F_j') + ' with ' + K('a') + ' a non-zero number have been used: they are valid for ' +
          '<b>every</b> ' + K('k') + ', because we never divide by an expression that could be 0.</p>';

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
            throw Error('An equation of degree 3 or more in k appears that cannot be factorized with the methods ' +
              'of this course. Use coefficients of degree 1 in k.');
          }
        });
        var general = { rA: rAgen, rAb: rAbgen, tipo: rAgen < rAbgen ? 'SI' : (rAgen === n ? 'SCD' : 'SCI') };
        var especiales = raicesDe(pivotes.concat(libres))
          .map(function (r) { return { raiz: r, caso: casoK(P, r, vars) }; })
          .filter(function (x) { return x.caso.rA !== general.rA || x.caso.rAb !== general.rAb; });
        var todas = especiales.map(function (x) { return x.raiz; });
        h += '<p class="sysb-txt">Pivots: ' + pivotes.map(function (p) { return K(factorizadoK(p)); }).join(', ') +
          (libres.length ? '. In the row without a pivot we get ' + K('0 = ' + factorizadoK(libres[0])) : '') + '.</p>';
        if (rAgen < n) {
          h += '<p class="sysb-txt">There is a row with no coefficients: ' + K('\\operatorname{rank}(A) \\le ' + rAgen) +
            ' for <b>every</b> ' + K('k') + ', so the system never has a unique solution.</p>';
        }
        if (todas.length) {
          var causa = libres.length
            ? (todas.length > 1 ? 'they zero' : 'it zeroes') + ' a pivot or the constant term of the row without a pivot'
            : (todas.length > 1 ? 'they zero' : 'it zeroes') + ' a pivot';
          h += '<p class="sysb-txt">' + (todas.length > 1 ? 'The <b>critical values</b> are ' : 'The <b>critical value</b> is ') +
            K(textoRaices(todas)) + ': ' + causa + ' and ' + (todas.length > 1 ? 'change' : 'changes') + ' the ranks.</p>';
        } else {
          h += '<p class="sysb-txt">No real value of ' + K('k') + ' changes the ranks: the discussion is the ' +
            'same for every ' + K('k') + '.</p>';
        }

        /* --- tabla de casos --- */
        h += '<h5>Step 2 · discussion by cases</h5>';
        var filas = [];
        var fila = function (etq, caso) {
          return [K(etq), K(caso.M ? lin().matTex(lin().Mat(caso.M), { aug: 1 }) : '\\text{a pivot vanishes}'),
            'rank(A) = ' + caso.rA + ' · rank(A|B) = ' + caso.rAb, insignia(caso.tipo)];
        };
        var etq = todas.length
          ? todas.map(function (r) { return 'k \\neq ' + (r.frac ? FT(r.frac) : r.tex); }).join(', \\; ')
          : '\\text{any } k';
        filas.push([K(etq), K('\\text{see echelon form}'),
          'rank(A) = ' + general.rA + ' · rank(A|B) = ' + general.rAb + (general.tipo === 'SCD' ? ' = n' : ''),
          insignia(general.tipo)]);
        especiales.forEach(function (x) {
          var r = x.raiz;
          filas.push(fila('k = ' + (r.frac ? FT(r.frac) : r.tex), x.caso));
        });
        h += S.tabla(['Case', 'Augmented matrix', 'Ranks', 'Type'], filas);
        h += '<p class="sysb-txt">A value of ' + K('k') + ' is critical when substituting it <b>removes a ' +
          'pivot</b>: then you have to look at the last column to know whether the row is ' + K('0 = 0') +
          ' (if there is no other contradiction, infinitely many solutions) or ' + K('0 = c') + ' with ' + K('c \\neq 0') +
          ' (inconsistent).</p>';

        /* --- Gauss para el valor del deslizador --- */
        h += '<h5>Step 3 · Gauss for ' + K('k = ' + FT(kVal)) + '</h5>';
        var M2 = evalMat(P, kVal), p2 = parte(M2);
        var D2 = lin().discute(p2.A, p2.b, vars);
        h += caja('Augmented matrix with that value', lin().matTex(M2, { aug: 1 }));
        var G2 = lin().gauss(M2, { aug: 1 });
        h += pasosGauss(G2, 1, 1) || '<p class="sysb-txt">With that value the matrix is already in row echelon form.</p>';
        h += caja('Row echelon form', lin().matTex(G2.fin, { aug: 1, marca: G2.pivotes }));
        var dg2 = diagnosticoFilas(G2.fin);
        if (dg2.incompatibles.length) {
          h += '<p class="ap-warn">Row ' + dg2.incompatibles[0].fila + ' is left ' +
            K('0 = ' + FT(dg2.incompatibles[0].valor)) + ': impossible. That value of ' + K('k') +
            ' makes the system inconsistent.</p>';
        }
        if (dg2.nulas.length) {
          h += '<p class="sysb-txt">With that value of ' + K('k') + ' , we get ' + dg2.nulas.length +
            ' zero row(s): some information is redundant and infinitely many solutions appear.</p>';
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
      titulo: 'Cinema tickets',
      texto: 'At a cinema session 90 tickets were sold and 615 € were collected. An adult ticket ' +
        'costs 8 € and a child ticket 5 €. How many tickets of each type were sold?',
      pista: 'Let x be the number of adult tickets and y the number of child tickets.',
      vars: ['x', 'y'],
      incognitas: 'x = adult tickets, y = child tickets',
      ecus: ['x+y=90', '8x+5y=615'],
      unidades: ['adult tickets', 'child tickets'],
      comentario: 'The first equation counts tickets and the second one counts euros. Mixing units in the same ' +
        'equation is the most common mistake in this kind of problem.'
    },
    {
      id: 'numeros',
      titulo: 'Two numbers',
      texto: 'The sum of two numbers is 45 and their difference is 11. What are those numbers?',
      pista: 'Let x be the larger number and y the smaller one.',
      vars: ['x', 'y'],
      incognitas: 'x = larger number, y = smaller number',
      ecus: ['x+y=45', 'x-y=11'],
      unidades: ['(larger number)', '(smaller number)'],
      comentario: 'Adding the two equations eliminates y: it is the ideal case for the elimination method.'
    },
    {
      id: 'granja',
      titulo: 'Chickens and rabbits',
      texto: 'In a farmyard there are chickens and rabbits. Together they have 30 heads and 84 legs. How many animals are there ' +
        'of each class?',
      pista: 'Each animal has a head; chickens have 2 legs and rabbits 4.',
      vars: ['x', 'y'],
      incognitas: 'x = chickens, y = rabbits',
      ecus: ['x+y=30', '2x+4y=84'],
      unidades: ['gallinas', 'conejos'],
      comentario: 'The legs equation is simplified by dividing by 2: x + 2y = 42. Simplifying before ' +
        'solving saves calculations.'
    },
    {
      id: 'edades',
      titulo: 'Ages of mother and son',
      texto: 'A mother is 30 years older than her son. In 10 years the mother\'s age will be three times ' +
        'the son\'s. How old is each of them now?',
      pista: 'Let x be the mother\'s age and y the son\'s age today.',
      vars: ['x', 'y'],
      incognitas: 'x = mother\'s age today, y = son\'s age today',
      ecus: ['x-y=30', 'x+10=3(y+10)'],
      unidades: ['years (mother)', 'years (son)'],
      comentario: 'In age problems it is worth always writing which moment each equation refers to: ' +
        'today, in 10 years, 5 years ago…'
    },
    {
      id: 'cafe',
      titulo: 'Coffee blend',
      texto: 'We want to prepare 20 kg of a coffee blend costing 6.50 €/kg by mixing a 5 €/kg coffee with ' +
        'another one at 8 €/kg. How many kilos of each are needed?',
      pista: 'Let x be the kilos of the 5 €/kg coffee and y those of the 8 €/kg coffee.',
      vars: ['x', 'y'],
      incognitas: 'x = kg of 5 €/kg coffee, y = kg of 8 €/kg coffee',
      ecus: ['x+y=20', '5x+8y=130'],
      unidades: ['kg of cheap coffee', 'kg of expensive coffee'],
      comentario: 'The total cost of the blend is 20 · 6.50 = 130 €. Mixture problems always involve one ' +
        'quantity equation and one value equation.'
    },
    {
      id: 'cursos',
      titulo: 'Three year groups',
      texto: 'A school has 100 students split into three year groups A, B and C. Year A has 10 more students ' +
        'than B, and C has half as many students as A. How many students are there in each group?',
      pista: 'Let x, y, z be the number of students in A, B and C.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = students in A, y = students in B, z = students in C',
      ecus: ['x+y+z=100', 'x-y=10', 'x-2z=0'],
      unidades: ['students in A', 'students in B', 'students in C'],
      comentario: '“Half of A” translates as z = x/2, that is, x − 2z = 0. It is worth removing ' +
        'denominators as soon as they appear.'
    },
    {
      id: 'fondos',
      titulo: 'Three investment funds',
      texto: 'A person invests 12,000 € in three funds that pay 3%, 5% and 4% a year. After one ' +
        'year they receive 500 € in interest and know that the amount invested in the third fund equals the sum of the amounts ' +
        'invested in the other two. How much was invested in each fund?',
      pista: 'Let x, y, z be the amounts invested in each fund, in euros.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = € at 3%, y = € at 5%, z = € at 4%',
      ecus: ['x+y+z=12000', '3x+5y+4z=50000', 'x+y-z=0'],
      unidades: ['€ 3 %', '€ 5 %', '€ 4 %'],
      comentario: 'The interest equation, 0.03x + 0.05y + 0.04z = 500, has been multiplied by 100 in order to ' +
        'work with whole numbers: 3x + 5y + 4z = 50,000.'
    },
    {
      id: 'monedas',
      titulo: 'Coins of 1, 2 and 5 euros',
      texto: 'A piggy bank holds 30 coins of 1 €, 2 € and 5 €, adding up to 87 €. In addition, the number of ' +
        '1 € coins equals the total number of 2 € and 5 € coins. How many coins of each value are there?',
      pista: 'Let x, y, z be the number of 1 €, 2 € and 5 € coins.',
      vars: ['x', 'y', 'z'],
      incognitas: 'x = 1 € coins, y = 2 € coins, z = 5 € coins',
      ecus: ['x+y+z=30', 'x+2y+5z=87', 'x-y-z=0'],
      unidades: ['coins of 1 €', 'coins of 2 €', 'coins of 5 €'],
      comentario: 'One equation counts coins and another counts euros: they are different quantities and cannot be ' +
        'added together.'
    },
    {
      id: 'perimetro',
      titulo: 'A badly described rectangle (SCI case)',
      texto: 'The perimeter of a rectangle is 20 m and the sum of its base and height is 10 m. What are its ' +
        'base and height?',
      pista: 'Let x be the base and y the height.',
      vars: ['x', 'y'],
      incognitas: 'x = base, y = height',
      ecus: ['2x+2y=20', 'x+y=10'],
      unidades: ['m (base)', 'm (height)'],
      esperadoTipo: 'SCI',
      comentario: 'The two equations say the same thing: the second is the first divided by 2. The system is ' +
        'consistent indeterminate and the problem, as stated, does not have a unique solution. We need ' +
        'more data.'
    },
    {
      id: 'fruta',
      titulo: 'An impossible invoice (SI case)',
      texto: 'A greengrocer sells 3 kg of pears and 2 kg of apples for 11 € and, with the same prices, 6 kg of ' +
        'pears and 4 kg of apples for 20 €. How much does a kilo of each fruit cost?',
      pista: 'Let x be the price of a kilo of pears and y the price of a kilo of apples.',
      vars: ['x', 'y'],
      incognitas: 'x = €/kg of pears, y = €/kg of apples',
      ecus: ['3x+2y=11', '6x+4y=20'],
      unidades: ['€/kg of pears', '€/kg of apples'],
      esperadoTipo: 'SI',
      comentario: 'The second purchase is exactly double the first, so it should cost 22 € and not 20 €. ' +
        'The data contradict each other: the system is inconsistent and the problem statement is wrong.'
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
    S.shell(node, 'From the statement to the system',
      'Choose a problem, <b>state what each unknown represents</b> and write the equations, one in each ' +
      'box. Write the complete equations with the equals sign: <code>x+y=90</code>, ' +
      '<code>8x+5y=615</code>, <code>2x-3y+z=5</code>. You can use decimals (<code>0.5x+y=3</code>), ' +
      'fractions (<code>3/4x-y=2</code>), parentheses (<code>x+10=3(y+10)</code>) and unknowns on both ' +
      'sides. If the problem has only two unknowns, leave the third box empty. The applet solves ' +
      '<b>your</b> system, compares it with the correct one and then solves it by Gaussian elimination.',
      [
        {
          id: 'prob', label: 'Problem', type: 'select', value: 'cine', ancho: '18rem',
          options: BANCO.map(function (p) { return { value: p.id, label: p.titulo }; })
        },
        { id: 'inc', label: 'My unknowns', type: 'text', value: '', place: 'x = adult tickets, y = child tickets', ancho: '20rem' },
        { id: 'e1', label: 'Equation 1', type: 'text', value: '', place: 'x+y=90', ancho: '13rem' },
        { id: 'e2', label: 'Equation 2', type: 'text', value: '', place: '8x+5y=615', ancho: '13rem' },
        { id: 'e3', label: 'Equation 3 (if necessary)', type: 'text', value: '', place: 'x-2z=0', ancho: '13rem' },
        {
          id: 'ver', label: 'See the official solution', type: 'check', value: false
        },
        chips([
          {
            txt: 'SCD · cinema tickets', tip: 'unique solution',
            set: { prob: 'cine', inc: 'x = adult tickets, y = child tickets', e1: 'x+y=90', e2: '8x+5y=615', e3: '' }
          },
          {
            txt: 'SCD · three unknowns', tip: '3×3 system',
            set: { prob: 'cursos', inc: 'x = students in A, y = students in B, z = students in C', e1: 'x+y+z=100', e2: 'x-y=10', e3: 'x-2z=0' }
          },
          {
            txt: 'SCI · rectangle', tip: 'missing data',
            set: { prob: 'perimetro', inc: 'x = base, y = height', e1: '2x+2y=20', e2: 'x+y=10', e3: '' }
          },
          {
            txt: 'SI · impossible invoice', tip: 'contradictory data',
            set: { prob: 'fruta', inc: 'x = €/kg of pears, y = €/kg of apples', e1: '3x+2y=11', e2: '6x+4y=20', e3: '' }
          },
          {
            txt: 'Wrong set-up', tip: 'to see the correction',
            set: { prob: 'granja', inc: 'x = chickens, y = rabbits', e1: 'x+y=30', e2: '2x+2y=84', e3: '' }
          },
          {
            txt: 'Start from scratch', tip: 'clear the boxes',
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
          h += '<p class="sysb-txt"><b>Your unknowns:</b> ' + S.esc(decl) + '</p>';
        } else {
          h += '<p class="ap-warn">Before writing any equation, write in the box ' +
            '“My unknowns” what each letter represents, with its units. For example: ' +
            '<code>' + S.esc(P.incognitas) + '</code>. Without that phrase, a system means nothing.</p>';
        }

        if (!mias.length) {
          h += '<p class="sysb-txt">Now write your equations in the boxes above, one in each box. ' +
            'Remember: each equation translates one sentence of the problem, and both sides must measure the same thing ' +
            '(euros with euros, kilos with kilos, people with people).</p>';
          if (v.ver) h += solucionOficial(P, esp, Desp);
          return h;
        }

        /* --- se lee el sistema del alumno --- */
        var mio;
        try {
          mio = lin().parseSistema(mias.join('\n'), P.vars);
        } catch (e) {
          h += '<div class="mx-bad sysb-err">' + S.esc(e.message) + '</div>';
          h += '<p class="sysb-txt">Write each equation in full, with the equals sign and the unknowns ' +
            P.vars.map(function (q) { return '<code>' + q + '</code>'; }).join(', ') +
            '. Examples are: <code>x+y=90</code>, <code>0.5x-y=3</code>, <code>3/4x+2y=1</code>, ' +
            '<code>x+10=3(y+10)</code>.</p>';
          if (v.ver) h += solucionOficial(P, esp, Desp);
          return h;
        }

        h += caja('The system you have set up', lin().sisTex(mio.A, mio.b, P.vars));
        var Dmio = lin().discute(mio.A, mio.b, P.vars);
        h += S.kvs([
          'written equations: <b>' + mio.m + '</b>',
          'unknowns: <b>' + P.vars.join(', ') + '</b>',
          'your system is: ' + insignia(Dmio.tipo)
        ]);

        /* --- corrección: ¿mismo conjunto de soluciones? --- */
        var equivale = mismasSoluciones(mio, esp, P.vars);
        var mismoTipo = (Dmio.tipo === Desp.tipo);

        if (equivale) {
          h += '<p class="ap-ok"><b>Correct.</b> Your system and the official system have exactly ' +
            'the same solutions: they are <b>equivalent systems</b>. Your equations may be ' +
            'written in a different form (multiplied by a number, with the terms in a different order or ' +
            'added together), but they say the same thing.</p>';
        } else if (mismoTipo && Dmio.tipo === 'SCD') {
          h += '<p class="ap-warn"><b>Not yet.</b> Your system has a unique solution, but it is not the one ' +
            'the problem asks for: you get ' + K(solTexto(P.vars, Dmio.sol)) + ' but you should get ' +
            K(solTexto(P.vars, Desp.sol)) + '. Check which sentence of the problem you have translated wrongly.</p>';
        } else {
          h += '<p class="ap-warn"><b>Not yet.</b> Your system is: ' + nombreTipo(Dmio.tipo) +
            ', whereas the correct set-up gives: ' + nombreTipo(Desp.tipo) + '. ' +
            (Dmio.tipo === 'SCI'
              ? 'Getting an indeterminate system usually means that you have written the same information twice, or that an equation is missing.'
              : (Dmio.tipo === 'SI'
                ? 'Getting an inconsistent system usually means that two of your equations contradict each other: check the numbers in the problem.'
                : 'Compare your equations with the official ones, one by one.')) + '</p>';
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
                'Your equation ' + (i + 1),
                K(ec.tex),
                K(FT(val) + (bien ? ' = ' : ' \\neq ') + FT(ec.b)),
                bien ? S.badge('is satisfied by the solution of the problem', 'si')
                  : S.badge('is not satisfied: it is mistranslated', 'no')
              ],
              clase: bien ? 'ap-ok-row' : ''
            });
          });
          h += '<h5>Does the solution of the problem satisfy each of your equations?</h5>';
          h += S.tabla(['Equation', 'In tidy form', 'Substituting', 'Verdict'], filasC);
        }

        /* --- resolución oficial --- */
        if (v.ver || equivale) {
          h += solucionOficial(P, esp, Desp);
        } else {
          h += '<p class="sysb-txt">When you want to see the official set-up and its full solution, ' +
            'check the box <b>“See the official solution”</b>.</p>';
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
    var h = '<h5>Official set-up</h5>';
    h += '<p class="sysb-txt"><b>Unknowns:</b> ' + S.esc(P.incognitas) + '.</p>';
    h += caja('Problem system', lin().sisTex(esp.A, esp.b, P.vars));
    h += S.tabla(['Nº', 'Official equation in tidy form'],
      P.ecus.map(function (t, i) {
        return ['Equation ' + (i + 1), K(esp.ecus[i].tex)];
      }));

    var Rr = lin().resuelve(esp.A, esp.b, P.vars);
    h += '<h5>Solution by Gaussian elimination</h5>';
    h += caja('Augmented matrix', lin().matTex(Rr.Ab, { aug: 1 }));
    h += pasosGauss(Rr.gaussEscalonado, 1, 1);
    h += caja('Row echelon form', lin().matTex(Rr.escalonada, { aug: 1, marca: Rr.gaussEscalonado.pivotes }));
    h += bloqueDiscusion(D);
    h += bloqueSolucion(D);

    if (D.tipo === 'SCD') {
      h += '<h5>Answer with units</h5>';
      h += S.tabla(['Unknown', 'Value', 'Meaning'],
        P.vars.map(function (q, i) {
          return [K(q), K(FT(D.sol[i])), S.esc(P.unidades[i])];
        }));
      var C = lin().compruebaSol(esp.A, esp.b, D.sol);
      h += '<p class="' + (C.ok ? 'ap-ok' : 'ap-warn') + '">' +
        (C.ok ? 'Checked: the solution satisfies all the equations in the problem.'
          : 'Warning: the solution does not satisfy one of the equations; check the data.') + '</p>';
    }

    if (P.vars.length === 2) {
      h += figura2x2(esp.A, esp.b, {
        punto: D.tipo === 'SCD' ? [D.sol[0], D.sol[1]] : null,
        titulo: 'The problem seen as two lines',
        cap: 'Each condition in the problem is a line. The solution of the problem is the point where they intersect.'
      });
    }
    h += '<p class="sysb-coment"><b>Comment.</b> ' + S.esc(P.comentario) + '</p>';
    return h;
  }

  /* ==================================================================
     11 · cierre del módulo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
