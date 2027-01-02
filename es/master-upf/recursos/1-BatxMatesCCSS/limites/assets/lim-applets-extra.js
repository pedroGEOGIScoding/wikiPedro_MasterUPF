/* =====================================================================
   lim-applets-extra.js — LÍMITES · MÓDULO DE AMPLIACIÓN
   1r Batx Mates CCSS

   Se carga DESPUÉS de lim-applets.js y usa su API pública window.LIM.
   Sus applets se marcan en el .qmd con  data-applet-limx="clave"

   CLAVES DISPONIBLES
     definicion · epsilondelta
     liminf · limpunto · laterales · trozos
     asvertical · ashorizontal · asoblicua · ramas
     continuidad · discontinuidad · trozoscont · bolzano
     resumen
   ===================================================================== */

(function () {
  'use strict';

  var P = window.LIM;
  if (!P) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (n) {
      n.className = 'applet';
      n.innerHTML = '<div class="ap-err">Aviso: falta lim-applets.js. C\u00e1rgalo antes de este m\u00f3dulo.</div>';
    });
    return;
  }

  var LX = {};
  var T = P.T, TD = P.TD, INF = P.INF, LIMT = P.LIMT,
      step = P.step, warnStep = P.warnStep, key = P.key,
      ok = P.ok, bad = P.bad, note = P.note, chip = P.chip, tbl = P.tbl,
      nt = P.nt, num = P.num, fracTex = P.fracTex,
      polParse = P.polParse, polDeg = P.polDeg, polLead = P.polLead, polEval = P.polEval,
      polTex = P.polTex, polDiv = P.polDiv, polRoots = P.polRoots,
      parse = P.parse, texify = P.texify, limitAt = P.limitAt, limitInf = P.limitInf,
      plotSVG = P.plotSVG,
      rowText = P.rowText, mini = P.mini, sel = P.sel, val = P.val, nv = P.nv, iv = P.iv,
      live = P.live, shell = P.shell;
  var destaca = P.destaca;
  /* cada fórmula de una lista salta de línea entera */
  function item(t) { return '<span class="ap-res-item">' + t + '</span>'; }

  /* ---- utilidades comunes de este módulo ---------------------------- */
  var vt = P.vt, anula = P.anula, enPolo = P.enPolo, partir = P.partir;

  /* límites laterales, teniendo en cuenta si la función existe a cada lado */
  function lados(f, a) {
    function hay(sg) {
      return [1e-2, 1e-4, 1e-6].some(function (d) { return !isNaN(f(a + sg * d)); });
    }
    var Li = hay(-1) ? limitAt(f, a, '-') : { v: NaN, kind: 'dom' };
    var Ld = hay(1) ? limitAt(f, a, '+') : { v: NaN, kind: 'dom' };
    var iguales = Li.kind === Ld.kind &&
      ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) || (Li.kind === 'inf' && Li.v === Ld.v));
    return { i: Li, d: Ld, iguales: iguales };
  }
  /* texto y fórmula de un límite */
  function txt(L) {
    return L.kind === 'fin' || L.kind === 'inf' ? num(L.v, 6)
      : L.kind === 'dom' ? 'no definida' : L.kind === 'osc' ? 'no existe' : 'no se puede estimar';
  }
  function tx(L) {
    return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6)
      : L.kind === 'dom' ? '\\text{no definido}' : L.kind === 'osc' ? '\\text{no existe}' : '\\text{?}';
  }
  /* f(a), tratando como no definida la raíz del denominador */
  function enPunto(f, a) { return f.rac && anula(f.rac.Q, a) ? NaN : f(a); }
  function entorno(S, a) {
    if (S.i.kind === 'dom' && S.d.kind === 'dom') {
      throw new Error('la función no está definida cerca de x = ' + num(a) + ', así que ahí no tiene sentido hablar de límite.');
    }
  }
  /* conclusión cuando no hay límite */
  function sinLimite(S) {
    var k = [S.i.kind, S.d.kind];
    if (k.indexOf('nd') >= 0) return note('Numéricamente no se puede decidir: la función se acerca demasiado despacio. Hay que estudiarlo operando la expresión.');
    if (k.indexOf('osc') >= 0) return bad('No existe el límite') + ': la función oscila sin acercarse a ningún valor.';
    return bad('No existe el límite') + ', porque los laterales no coinciden.';
  }
  /* x − a sin dobles signos */
  function xm(a) { return a === 0 ? 'x' : 'x' + (a > 0 ? '-' : '+') + nt(Math.abs(a)); }

  /* =================================================================
     1. CONCEPTO DE LÍMITE
     ================================================================= */

  LX.definicion = function (root) {
    var out = shell(root, 'Applet · Idea intuitiva de límite', [
      'Un límite es aquel lugar al que, si no llegamos, seremos capaces de acercarnos todo lo que queramos.',
      'El applet construye las dos tablas del libro: acercándose al punto por la <b>derecha</b> y por la <b>izquierda</b>.',
      'Escribe la función con <code>x</code>. Ejemplos: <code>x^2-3</code> en $x=2$; <code>(x^2-1)/(x-1)</code> en $x=1$; <code>sen(x)/x</code> en $x=0$.',
      'Fundamental: el límite habla de los <b>alrededores</b> del punto. La función puede no existir ahí y tener límite perfectamente.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punto a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var fila = function (sg) {
        return hs.map(function (d) {
          return { cells: [num(a + sg * d, 6), T(vt(f(a + sg * d), 8))], mark: d === 0.0001 };
        });
      };
      var h = step(key('Función: ') + T('f(x)=' + texify(src)) + ' · punto ' + T('x=' + nt(a)));
      h += step(key('Acercándonos por la derecha, con valores mayores que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(1));
      h += step(key('Acercándonos por la izquierda, con valores menores que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(-1));
      var S = lados(f, a), fa = enPunto(f, a), L = null;
      entorno(S, a);
      h += step(key('Límite por la derecha: ') + chip(txt(S.d)) + ' · ' + key('por la izquierda: ') + chip(txt(S.i)));
      if (S.iguales && S.i.kind === 'fin') {
        L = (S.i.v + S.d.v) / 2;
        h += step(ok('Los dos coinciden') + ', luego existe el límite: ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(L, 6)));
      } else if (S.iguales) {
        h += step(key('Los dos laterales son infinitos del mismo signo: ') + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v)) +
          '. ' + note('Cuidado: infinito no es un número, así que también se dice que no existe el límite finito.'));
      } else if (S.i.kind === 'dom' || S.d.kind === 'dom') {
        var U = S.i.kind === 'dom' ? S.d : S.i;
        h += step('La función solo está definida por un lado de ' + T(nt(a)) + ', así que solo tiene sentido ese lateral: ' + chip(txt(U)) + '.');
        if (U.kind === 'fin') L = U.v;
      } else {
        h += step(sinLimite(S));
      }
      h += step(key('Valor de la función en el punto: ') +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('la función no está definida en x = ' + num(a))) +
        '. ' + note('El límite y el valor son cosas distintas: compáralos.'));
      var span = Math.max(2, Math.abs(a) + 2), c = L === null ? 0 : L;
      var hueco = L !== null && (!isFinite(fa) || Math.abs(fa - L) > 1e-4);
      h += plotSVG({
        x0: a - span / 2, x1: a + span / 2, y0: c - span, y1: c + span,
        curves: [{ f: f }],
        points: L === null ? [] : [{ x: a, y: L, open: hueco, lbl: hueco ? 'hueco' : 'f(' + num(a) + ')' }]
      });
      return h;
    });
  };

  LX.epsilondelta = function (root) {
    var out = shell(root, 'Applet · La definición rigurosa', [
      'La definición formal dice: $\\lim_{x \\to a}f(x)=L$ si para todo $\\varepsilon\\gt 0$ existe un $\\delta\\gt 0$ tal que, si $0\\lt \\left|x-a\\right|\\lt \\delta$, entonces $\\left|f(x)-L\\right|\\lt \\varepsilon$.',
      'En lenguaje llano: por estrecha que sea la banda horizontal $(L-\\varepsilon,\\,L+\\varepsilon)$, siempre puedo encontrar una banda vertical $(a-\\delta,\\,a+\\delta)$ en la que la función no se sale de la banda horizontal (sin contar el propio punto $a$).',
      'Mueve $\\varepsilon$ y observa cuánto hay que estrechar $\\delta$. El applet calcula el mayor $\\delta$ que sirve.',
      'Ejemplo del libro: para $\\lim_{x \\to 1}(2x+3)=5$ basta tomar $\\delta=\\dfrac{\\varepsilon}{2}$.'
    ],
      rowText('f', 'f(x)', '2*x+3') +
      '<div class="ap-row">' + mini('a', 'punto a', 1, 0.5) + mini('eps', 'epsilon', 0.4, 0.05) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), eps = nv(root, 'eps'), f = parse(src);
      if (!(eps > 0)) throw new Error('epsilon debe ser un número positivo.');
      var S = lados(f, a), unLado = S.i.kind === 'dom' || S.d.kind === 'dom';
      entorno(S, a);
      var U = S.i.kind === 'dom' ? S.d : S.i;
      if (!(U.kind === 'fin' && (unLado || S.iguales))) {
        throw new Error('en ese punto no existe el límite finito (por la izquierda: ' + txt(S.i) + '; por la derecha: ' + txt(S.d) +
          '), y la definición que estamos usando exige que exista y sea un número.');
      }
      var L = unLado ? U.v : (S.i.v + S.d.v) / 2;
      var sirve = function (d) {
        var j, x, v;
        for (j = 0; j <= 60; j++) {
          x = a - d + 2 * d * j / 60;
          if (Math.abs(x - a) < 1e-12) continue;
          v = f(x);
          if (isNaN(v) && unLado) continue;
          if (!isFinite(v) || Math.abs(v - L) >= eps) return false;
        }
        return true;
      };
      var dmax = 3, sT = dmax / 600, d = sT, lo = 0, hi = null, k;
      while (d <= dmax + 1e-9) { if (sirve(d)) lo = d; else { hi = d; break; } d += sT; }
      if (hi !== null) for (k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (sirve(m)) lo = m; else hi = m; }
      var delta = lo;
      if (!(delta > 0)) throw new Error('no encuentro ninguna banda vertical válida: prueba con un epsilon algo mayor.');
      var h = step(key('Límite: ') + TD(LIMT('x', nt(a), texify(src)) + '=' + nt(L, 6)));
      h += step(key('Banda horizontal: ') + T('\\left|f(x)-' + (L < 0 ? '\\left(' + nt(L, 4) + '\\right)' : nt(L, 4)) + '\\right|\\lt ' + nt(eps) +
        '\\ \\Longleftrightarrow\\ f(x)\\in\\left(' + nt(L - eps, 4) + ';\\ ' + nt(L + eps, 4) + '\\right)'));
      h += step(key('Mayor banda vertical que sirve: ') +
        (hi === null ? chip('cualquier δ ≤ ' + num(dmax)) : chip('δ ≈ ' + num(delta, 4))) + ', es decir ' +
        T('x\\in\\left(' + nt(unLado && S.i.kind === 'dom' ? a : a - delta, 4) + ';\\ ' + nt(unLado && S.d.kind === 'dom' ? a : a + delta, 4) + '\\right)') +
        (unLado ? ' (solo por el lado donde existe la función).' : ' quitando el propio punto.'));
      h += step(key('Interpretación: ') + 'la definición exige que esto se pueda hacer para ' + key('cualquier') +
        ' epsilon, por pequeño que sea. El applet lo comprueba para el valor elegido; demostrarlo es encontrar δ en función de ε, como en el ejemplo, donde ' +
        T('\\delta=\\varepsilon/2') + '.');
      h += step('Prueba a dividir epsilon entre diez y observa qué le ocurre a delta. ' +
        note('Esa dependencia es el corazón de la definición.'));
      var span = Math.max(delta * 3, 1);
      h += plotSVG({
        x0: a - span, x1: a + span, y0: L - eps * 4, y1: L + eps * 4,
        hasym: [L - eps, L + eps],
        curves: [{ f: f }],
        points: [{ x: a, y: L, lbl: 'L = ' + num(L, 4) }]
      });
      h += step(note('Las dos rectas verdes marcan la banda de altura epsilon. La función no se sale de ella cuando $x$ está a menos de δ de $a$.'));
      return h;
    });
  };

  /* =================================================================
     2. LÍMITE EN EL INFINITO Y EN UN PUNTO
     ================================================================= */

  LX.liminf = function (root) {
    var out = shell(root, 'Applet · Límite de una función en el infinito', [
      'Si $f(x)$ tiene límite cuando $x$ tiende a infinito, ese límite coincide con el de la sucesión $a_n=f(n)$ que se obtiene al sustituir $x$ por $n$.',
      'Por eso todo lo aprendido con sucesiones se reutiliza aquí, con una novedad: ahora también podemos ir hacia $-\\infty$.',
      'Cuidado con el recíproco: la sucesión $\\sin(\\pi n)$ vale siempre $0$, pero la función $\\sin(\\pi x)$ oscila y <b>no tiene límite</b>. Pruébalo con <code>sen(pi*x)</code>.',
      'Ejemplos del libro: <code>2/x</code> tiende a $0$ por los dos lados; <code>(4*x^3+2*x)/(x^3-7)</code> tiende a $4$ por los dos lados.',
      'Prueba también <code>x^3</code>, donde los dos límites son distintos, <code>exp(x)</code>, muy asimétrica, y <code>2*x/sqrt(x^2+1)</code>, con dos asíntotas horizontales.'
    ], rowText('f', 'f(x)', '(4*x^3+2*x)/(x^3-7)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var enInf = function (sg) {
        var hay = [1e3, 1e5, 1e6].some(function (x) { return !isNaN(f(sg * x)); });
        return hay ? limitInf(f, sg) : { v: NaN, kind: 'dom' };
      };
      var Lp = enInf(1), Lm = enInf(-1), trig = /sin|cos|tan/.test(window.mxAlias(src));
      var h = step(key('Función: ') + T('f(x)=' + texify(src)));
      h += tbl(['x', 'f(x)'], [-100000, -1000, -10, 10, 1000, 100000].map(function (x) {
        var y = f(x);
        if (trig && Math.abs(y) < 1e-9) y = 0;   /* sen(1000π) es 0 */
        return { cells: [num(x), T(vt(y, 8))], mark: Math.abs(x) === 100000 };
      }));
      h += step(key('Hacia más infinito: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' ' + chip(txt(Lp)));
      h += step(key('Hacia menos infinito: ') + T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)) + ' ' + chip(txt(Lm)));
      var fp = Lp.kind === 'fin', fm = Lm.kind === 'fin';
      h += step(fp && fm && Math.abs(Lp.v - Lm.v) < 1e-4
        ? ok('Los dos límites coinciden') + ', luego hay una sola asíntota horizontal, ' + T('y=' + nt(Lp.v, 6)) + '.'
        : fp && fm
          ? ok('Hay dos asíntotas horizontales distintas: ') + T('y=' + nt(Lp.v, 6)) + ' hacia ' + T('+' + INF) + ' y ' + T('y=' + nt(Lm.v, 6)) + ' hacia ' + T('-' + INF) + '.'
          : fp || fm
            ? note('Solo hay asíntota horizontal hacia ') + T(fp ? '+' + INF : '-' + INF) + ': ' + T('y=' + nt(fp ? Lp.v : Lm.v, 6)) + '.'
            : note('No hay asíntota horizontal: ningún límite es finito.'));
      h += destaca([T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)), T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm))].map(item).join(' '), 'límites en el infinito');
      h += step(key('Truco práctico: ') + 'con cocientes de polinomios no hace falta sustituir. Basta comparar los grados, exactamente como con las sucesiones.');
      var v = [fp ? Lp.v : null, fm ? Lm.v : null].filter(function (q) { return q !== null; });
      var lo = v.length ? Math.min.apply(null, v) - 5 : -8, hi = v.length ? Math.max.apply(null, v) + 5 : 8;
      h += plotSVG({ x0: -12, x1: 12, y0: lo, y1: hi, hasym: v, curves: [{ f: f }] });
      return h;
    });
  };

  LX.limpunto = function (root) {
    var out = shell(root, 'Applet · Límite de una función en un punto', [
      'El procedimiento del libro tiene dos pasos. Primero se <b>sustituye</b> el punto en la función. Si sale un número, en las funciones elementales ese es el límite.',
      'Si sale «número partido cero», hay que calcular los <b>límites laterales</b> para saber el signo de cada lado. Y si sale cero partido cero, hay que factorizar.',
      'Ejemplo del libro: $f(x)=\\dfrac{x+2}{x-2}$ da $-\\tfrac{1}{3}$ en $x=-1$, pero en $x=2$ hay que estudiar los laterales.',
      'Prueba <code>(x+2)/(x-2)</code> en $x=-1$ y en $x=2$, y <code>(x^2-4)/(x-2)</code> en $x=2$.'
    ],
      rowText('f', 'f(x)', '(x+2)/(x-2)') +
      '<div class="ap-row">' + mini('a', 'punto a', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = enPunto(f, a), S = lados(f, a), R = f.rac;
      var cc = R && anula(R.Q, a) && anula(R.P, a);
      var borde = S.i.kind === 'dom' || S.d.kind === 'dom', U = S.i.kind === 'dom' ? S.d : S.i;
      entorno(S, a);
      var h = step(key('Límite: ') + TD(LIMT('x', nt(a), texify(src))));
      h += step(key('Paso 1. ') + 'Sustituimos ' + T('x=' + nt(a)) + ': ' +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6))
          : R ? T('\\dfrac{' + (anula(R.P, a) ? '0' : nt(P.polEval(R.P, a), 4)) + '}{0}') + ', ' + bad(cc ? 'cero partido cero' : 'un número partido cero')
            : bad('la función no está definida en ese punto')));
      if (isFinite(fa) && (borde ? U.kind === 'fin' && Math.abs(U.v - fa) < 1e-3 : S.iguales && S.i.kind === 'fin' && Math.abs(S.i.v - fa) < 1e-4)) {
        h += step(ok('El límite es directamente ') + chip(num(fa, 6)) + ' ' + note('porque la función es continua en ese punto'));
      } else {
        h += step(key('Paso 2. ') + 'Calculamos los límites laterales, dando valores muy próximos al punto.');
        h += tbl(['x', 'f(x)'], [a - 0.1, a - 0.01, a - 0.001, a + 0.001, a + 0.01, a + 0.1].map(function (x) {
          return { cells: [num(x, 5), T(vt(f(x), 8))], mark: Math.abs(x - a) < 0.002 };
        }));
        h += step(key('Por la izquierda: ') + chip(txt(S.i)) + ' · ' + key('por la derecha: ') + chip(txt(S.d)));
        h += step(S.iguales
          ? ok('Los laterales coinciden') + ', luego ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v, 6))
          : borde
            ? 'La función solo está definida por un lado, y por ese lado ' + T(LIMT('x', nt(a) + (S.i.kind === 'dom' ? '^{+}' : '^{-}'), 'f(x)') + '=' + tx(U)) + '.'
            : sinLimite(S));
        if (S.i.kind === 'inf' || S.d.kind === 'inf') {
          var lado = S.i.kind === 'inf' ? -1 : 1, x1 = a + lado * 0.01;
          h += step(key('Cómo decidir el signo a mano: ') + 'se sustituye un valor muy próximo al punto y se mira el signo del numerador y del denominador. Con ' +
            T('x=' + nt(x1, 4)) + ' se obtiene ' + T(vt(f(x1), 4)) + ', luego ' + (lado < 0 ? 'por la izquierda' : 'por la derecha') +
            ' la función va hacia ' + T((f(x1) < 0 ? '-' : '+') + INF) + '.');
        } else if (cc) {
          h += step(key('Para hacerlo a mano: ') + 'como sale cero partido cero, se factorizan numerador y denominador, se simplifica el factor ' +
            T(xm(a)) + ' y se vuelve a sustituir.');
        }
      }
      var V = borde ? U : (S.iguales ? S.d : null);
      if (V && (V.kind === 'fin' || V.kind === 'inf')) h += destaca(T(LIMT('x', nt(a) + (borde ? (S.i.kind === 'dom' ? '^{+}' : '^{-}') : ''), 'f(x)') + '=' + tx(V)), borde ? 'límite lateral' : 'valor del límite');
      var hueco = !isFinite(fa) && S.iguales && S.i.kind === 'fin';
      h += plotSVG({
        x0: a - 5, x1: a + 5, y0: -10, y1: 10,
        vasym: S.i.kind === 'inf' || S.d.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: isFinite(fa) ? [{ x: a, y: fa, lbl: 'f(' + num(a) + ') = ' + num(fa, 3) }]
          : hueco ? [{ x: a, y: S.d.v, open: true, lbl: 'hueco' }] : []
      });
      return h;
    });
  };

  LX.laterales = function (root) {
    var out = shell(root, 'Applet · Límites laterales', [
      'Para que exista el límite en un punto interior del dominio es <b>necesario y suficiente</b> que existan los dos laterales y que coincidan.',
      'Se escriben $\\lim_{x \\to a^{-}}f(x)$ para la izquierda y $\\lim_{x \\to a^{+}}f(x)$ para la derecha.',
      'Ejemplo del libro: en $f(x)=\\dfrac{3}{x+1}$ los laterales en $x=-1$ son $-\\infty$ y $+\\infty$.',
      'Prueba <code>3/(x+1)</code> en $x=-1$; <code>abs(x)/x</code> en $x=0$; <code>1/x^2</code> en $x=0$, donde sí coinciden.'
    ],
      rowText('f', 'f(x)', 'abs(x)/x') +
      '<div class="ap-row">' + mini('a', 'punto a', 0, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var S = lados(f, a), Li = S.i, Ld = S.d;
      entorno(S, a);
      var h = step(key('Función: ') + T('f(x)=' + texify(src)) + ' · punto ' + T('x=' + nt(a)));
      h += tbl(['x por la izquierda', 'f(x)', 'x por la derecha', 'f(x)'],
        [0.1, 0.01, 0.001, 0.0001].map(function (d) {
          return {
            cells: [num(a - d, 6), T(vt(f(a - d), 6)), num(a + d, 6), T(vt(f(a + d), 6))],
            mark: d === 0.0001
          };
        }));
      h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + chip(txt(Li)));
      h += step(T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + chip(txt(Ld)));
      h += step(S.iguales
        ? (Li.kind === 'fin' ? ok('Existe el límite') + ' y vale ' + T(nt(Ld.v, 6)) + '.'
          : key('Los dos laterales son ') + T(nt(Ld.v)) + ': se escribe ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(Ld.v)) +
            ', aunque no es un límite finito.')
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'La función solo está definida por un lado de ' + T(nt(a)) + ': el único lateral con sentido es ' + chip(txt(Li.kind === 'dom' ? Ld : Li)) + '.'
          : sinLimite(S));
      if (S.iguales && (Ld.kind === 'fin' || Ld.kind === 'inf')) h += destaca(T(LIMT('x', nt(a), 'f(x)') + '=' + tx(Ld)), 'los dos laterales coinciden');
      if (Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales) {
        h += step(key('Salto: ') + 'la diferencia entre los dos laterales es ' + chip(num(Math.abs(Ld.v - Li.v), 6)) +
          '. ' + note('Es una discontinuidad de salto finito, que veremos en el apartado de continuidad.'));
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -6, y1: 6,
        vasym: Li.kind === 'inf' || Ld.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales
          ? [{ x: a, y: Li.v, open: true, color: '#2a76dd', lbl: 'izquierda' },
             { x: a, y: Ld.v, open: true, color: '#e63946', lbl: 'derecha' }]
          : []
      });
      return h;
    });
  };

  LX.trozos = function (root) {
    var out = shell(root, 'Applet · Funciones definidas a trozos', [
      'En una función a trozos hay que preguntarse siempre lo mismo: ¿en este punto <b>cambia</b> la expresión algebraica?',
      'Si cambia, se calculan los dos laterales usando cada rama. Si no cambia, basta sustituir (siempre que la rama esté definida ahí).',
      'Escribe las dos ramas y el punto de corte. Ejemplo del libro: <code>x^3-2*x+3</code> si $x\\lt 1$ y <code>3*x-2</code> si $x\\geq1$, donde los laterales son $2$ y $1$.',
      'Prueba también <code>x^3</code> con <code>3*x-2</code> en $x=1$, donde sí coinciden y la función es continua.'
    ],
      rowText('f1', 'rama izquierda, para x < c', 'x^3-2*x+3') +
      rowText('f2', 'rama derecha, para x ≥ c', '3*x-2') +
      '<div class="ap-row">' + mini('c', 'punto de corte c', 1, 0.5) +
      mini('q', 'otro punto a consultar', 0, 0.5) + '</div>');

    live(root, out, function () {
      var f1 = parse(val(root, 'f1')), f2 = parse(val(root, 'f2'));
      var c = nv(root, 'c'), q = nv(root, 'q');
      var F = function (x) { return x < c ? f1(x) : f2(x); };
      var Li = lados(f1, c).i, Ld = lados(f2, c).d, fc = enPunto(f2, c);
      var h = step(key('Función: ') + TD('f(x)=\\begin{cases}' + texify(val(root, 'f1')) + ' & \\text{si } x\\lt ' + nt(c) +
        '\\\\ ' + texify(val(root, 'f2')) + ' & \\text{si } x\\geq ' + nt(c) + '\\end{cases}'));
      h += step(key('En el punto de corte ') + T('x=' + nt(c)) + ' la expresión ' + key('sí cambia') +
        ', luego hay que calcular los dos laterales con la rama que corresponde a cada lado.');
      h += step(T(LIMT('x', nt(c) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + note('usando la rama izquierda') +
        ' · ' + T(LIMT('x', nt(c) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + note('usando la rama derecha'));
      var ig = Li.kind === Ld.kind && (Li.kind === 'fin' ? Math.abs(Li.v - Ld.v) < 1e-5 : Li.kind === 'inf' && Li.v === Ld.v);
      h += step(ig
        ? ok('Coinciden') + ', luego ' + T(LIMT('x', nt(c), 'f(x)') + '=' + nt(Ld.v, 6)) + '.'
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'Una de las ramas no está definida junto al punto de corte: solo tiene sentido el otro lateral.'
          : Li.kind === 'fin' && Ld.kind === 'fin'
            ? bad('No coinciden') + ', luego no existe el límite en ' + T('x=' + nt(c)) + '. El salto mide ' + chip(num(Math.abs(Ld.v - Li.v), 6)) + '.'
            : sinLimite({ i: Li, d: Ld }));
      h += step(key('Valor de la función en el corte: ') + T('f(' + nt(c) + ')=' + vt(fc, 6)) +
        ' ' + note('se toma la rama que incluye el igual'));
      var cont = ig && Li.kind === 'fin' && isFinite(fc) && Math.abs(fc - Ld.v) < 1e-5;
      h += step(cont ? ok('La función es continua en ') + T('x=' + nt(c)) : bad('La función no es continua en ') + T('x=' + nt(c)));
      if (Math.abs(q - c) > 1e-9) {
        var fq = enPunto(q < c ? f1 : f2, q);
        h += step(key('En el otro punto ') + T('x=' + nt(q)) + ' la expresión ' + key('no cambia') +
          ', luego basta sustituir en la rama ' + (q < c ? 'izquierda' : 'derecha') + ': ' +
          (isFinite(fq) ? T('f(' + nt(q) + ')=' + nt(fq, 6)) : bad('la función no está definida en x = ' + num(q))) + '.');
      }
      h += tbl(['x', 'f(x)'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 5), T(vt(F(x), 6))], mark: Math.abs(x - c) < 0.002 };
      }));
      var ys = [Li, Ld].filter(function (L) { return L.kind === 'fin'; }).map(function (L) { return L.v; });
      var lo = (ys.length ? Math.min.apply(null, ys) : 0) - 4, hi = (ys.length ? Math.max.apply(null, ys) : 0) + 4;
      var pts = [];
      if (Li.kind === 'fin') pts.push({ x: c, y: Li.v, open: !cont, color: '#2a76dd' });
      if (isFinite(fc)) pts.push({ x: c, y: fc, color: '#e63946' });
      h += plotSVG({
        x0: c - 4, x1: c + 4, y0: lo, y1: hi,
        curves: [
          { f: function (x) { return x < c ? f1(x) : NaN; }, color: '#2a76dd' },
          { f: function (x) { return x >= c ? f2(x) : NaN; }, color: '#e63946' }
        ],
        points: pts
      });
      h += step(note('Azul la rama izquierda, roja la derecha. Punto hueco significa que ese valor no se alcanza; punto relleno, que sí.'));
      return h;
    });
  };

  /* =================================================================
     3. ASÍNTOTAS
     ================================================================= */

  function racional(root) {
    var P1 = polParse(val(root, 'P')), Q1 = polParse(val(root, 'Q'));
    if (Math.abs(polLead(Q1)) < 1e-12) throw new Error('el denominador no puede ser nulo.');
    var f = function (x) { return polEval(P1, x) / polEval(Q1, x); };
    /* ceros del denominador: asíntota vertical o hueco, según multiplicidades */
    var raices = polRoots(Q1), vas = [], huecos = [];
    raices.forEach(function (c) {
      var e = enPolo(P1, Q1, c);
      if (e.hueco) huecos.push({ x: c, y: e.y, e: e }); else vas.push({ x: c, e: e });
    });
    return { P: P1, Q: Q1, f: f, raices: raices, vas: vas, huecos: huecos, xv: vas.map(function (v) { return v.x; }) };
  }
  function fracRac(R) { return 'f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'; }
  function signoInf(s) { return (s > 0 ? '+' : '-') + INF; }
  function puntosHueco(R) {
    return R.huecos.map(function (h) { return { x: h.x, y: h.y, open: true, lbl: 'hueco' }; });
  }
  /* posición de r(x)/Q(x) (la diferencia con la asíntota) en cada infinito */
  function posicion(r, Q) {
    var rr = r.slice();
    while (rr.length > 1 && Math.abs(rr[0]) < 1e-12) rr.shift();
    if (rr.length === 1 && Math.abs(rr[0]) < 1e-12) return { mas: 0, menos: 0 };
    var s = Math.sign(polLead(rr) / polLead(Q)), dg = polDeg(rr) - polDeg(Q);
    return { mas: s, menos: s * (Math.abs(dg % 2) === 1 ? -1 : 1) };
  }
  function donde(s) { return s > 0 ? 'por encima' : s < 0 ? 'por debajo' : 'sobre la recta (coinciden)'; }

  LX.asvertical = function (root) {
    var out = shell(root, 'Applet · Asíntotas verticales', [
      'Una función tiene una asíntota vertical en $x=c$ si alguno de los límites laterales en $c$ es $+\\infty$ o $-\\infty$.',
      'En una función racional se buscan las <b>raíces del denominador</b>. Si también anulan el numerador, hay que comparar cuántas veces se repite el factor en cada uno.',
      'Escribe los coeficientes en orden descendente. Ejemplo del libro: $\\dfrac{1-x}{x-2}$ tiene asíntota vertical en $x=2$.',
      'Prueba <code>1,-9</code> entre <code>1,0,-1</code>, que tiene dos asíntotas verticales, y <code>1,-1</code> entre <code>1,-2,1</code>, donde el factor se repite.'
    ],
      rowText('P', 'numerador', '-1,1') + rowText('Q', 'denominador', '1,-2'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var h = step(key('Función: ') + TD(fracRac(R)));
      h += step(key('Paso 1. ') + 'Buscamos las raíces del denominador: ' +
        (R.raices.length ? R.raices.map(function (r) { return chip(num(r, 4)); }).join('') : bad('no tiene raíces reales')));
      if (!R.raices.length) {
        h += step(ok('No hay asíntotas verticales') + ', porque el denominador nunca se anula.');
        h += plotSVG({ x0: -8, x1: 8, y0: -8, y1: 8, curves: [{ f: f }] });
        return h;
      }
      var ejes = [];
      R.raices.forEach(function (c) {
        var e = enPolo(R.P, R.Q, c), ct = nt(c, 4);
        if (!e.hueco) ejes.push(T('x=' + ct));
        var veces = e.mp > 0
          ? 'El numerador también se anula: el factor ' + T(xm(Math.round(c * 1e4) / 1e4)) + ' aparece ' + e.mp + (e.mp === 1 ? ' vez' : ' veces') +
            ' arriba y ' + e.mq + (e.mq === 1 ? ' vez' : ' veces') + ' abajo. '
          : '';
        if (e.hueco) {
          h += step(T('x=' + ct) + ': ' + veces + ok('No hay asíntota, sino un hueco') + ' (discontinuidad evitable): ' +
            T(LIMT('x', ct, 'f(x)') + '=' + nt(e.y, 4)) + '.');
        } else {
          h += step(T('x=' + ct) + ': ' + veces + key(veces ? 'Sigue habiendo asíntota vertical' : 'asíntota vertical') + '. ' +
            T(LIMT('x', ct + '^{-}', 'f(x)') + '=' + signoInf(e.izq)) + ' y ' +
            T(LIMT('x', ct + '^{+}', 'f(x)') + '=' + signoInf(e.der)));
        }
      });
      if (ejes.length) h += destaca(ejes.map(item).join(' '), ejes.length > 1 ? 'asíntotas verticales' : 'asíntota vertical');
      h += step(key('Cómo se decide el signo: ') + 'se sustituye un valor muy cercano a la raíz y se mira el signo del numerador y del denominador. No hace falta calcular nada más.');
      h += step(note('Una función racional puede tener tantas asíntotas verticales como raíces distintas tenga el denominador, y a lo sumo una horizontal. En general, una función puede tener como máximo dos horizontales.'));
      var base = R.xv.concat(R.huecos.map(function (q) { return q.x; }), [0]);
      var lo = Math.min.apply(null, base) - 5, hi = Math.max.apply(null, base) + 5;
      h += plotSVG({ x0: lo, x1: hi, y0: -10, y1: 10, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
      return h;
    });
  };

  LX.ashorizontal = function (root) {
    var out = shell(root, 'Applet · Asíntotas horizontales', [
      'Una función tiene una asíntota horizontal $y=k$ si $\\lim_{x \\to +\\infty}f(x)=k$ o $\\lim_{x \\to -\\infty}f(x)=k$, con $k$ finito.',
      'Para saber si la curva queda <b>por encima o por debajo</b> se estudia el signo de $f(x)-k$ para valores muy grandes, positivos y negativos.',
      'Ejemplo del libro: $\\dfrac{2x^{2}+1}{x^{2}-3x}$ tiene asíntota $y=2$, por encima cuando $x \\to +\\infty$ y por debajo cuando $x \\to -\\infty$.',
      'Escribe <code>2,0,1</code> entre <code>1,-3,0</code> para reproducirlo.'
    ],
      rowText('P', 'numerador', '2,0,1') + rowText('Q', 'denominador', '1,-3,0'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Función: ') + TD(fracRac(R)));
      h += step('Grados: numerador ' + key(String(m)) + ' y denominador ' + key(String(k)) + '.');
      if (m > k) {
        h += step(bad('No hay asíntota horizontal') + ', porque el límite en el infinito es infinito. ' +
          note(m === k + 1 ? 'Habrá que buscar una asíntota oblicua.' : 'Hay una rama parabólica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var kk = m === k ? polLead(R.P) / polLead(R.Q) : 0;
      h += destaca(T('y=' + nt(kk, 6)), m === k ? 'asíntota horizontal: cociente de los coeficientes principales' : 'asíntota horizontal: el denominador tiene mayor grado');
      h += tbl(['x', 'f(x)', 'f(x) − k', 'posición'], [1000, -1000].map(function (x) {
        var d = f(x) - kk;
        return {
          cells: [num(x), T(vt(f(x), 8)), T(vt(d, 8)), Math.abs(d) < 1e-12 ? 'coinciden' : d > 0 ? 'por encima' : 'por debajo'],
          mark: true
        };
      }));
      /* f − k = (P − kQ)/Q: el signo se lee en los términos principales */
      var r = [], i, n = Math.max(R.P.length, R.Q.length);
      for (i = 0; i < n; i++) {
        r.push((R.P[i - (n - R.P.length)] || 0) - kk * (R.Q[i - (n - R.Q.length)] || 0));
      }
      var pos = posicion(r, R.Q);
      h += step(pos.mas === 0
        ? key('Posición: ') + 'la función coincide con la recta ' + T('y=' + nt(kk, 6)) + ' en todo su dominio.'
        : key('Posición de las ramas: ') + 'hacia ' + T('+' + INF) + ' la curva queda ' + ok(donde(pos.mas)) +
          ' y hacia ' + T('-' + INF) + ' queda ' + ok(donde(pos.menos)) + ' de la asíntota.');
      h += step(key('Pregunta del libro: ') + '¿puede una función tener dos asíntotas horizontales distintas? ' +
        ok('Sí') + ', una hacia cada infinito (una función racional no, porque sus dos límites coinciden). ¿Y tres? ' + bad('No') +
        ', porque solo hay dos infinitos a los que tender.');
      h += plotSVG({
        x0: -12, x1: 12, y0: kk - 8, y1: kk + 8,
        hasym: [kk], vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R)
      });
      return h;
    });
  };

  LX.asoblicua = function (root) {
    var out = shell(root, 'Applet · Asíntotas oblicuas', [
      'Una función tiene asíntota oblicua $y=mx+n$ si $\\lim_{x \\to \\infty}\\dfrac{f(x)}{x}=m\\neq 0$ y $\\lim_{x \\to \\infty}\\left[f(x)-mx\\right]=n$.',
      'En una función racional aparece exactamente cuando el grado del numerador es <b>una unidad mayor</b> que el del denominador.',
      'Ejemplo del libro: $\\dfrac{2x^{2}-1}{x+1}$ tiene asíntota oblicua $y=2x-2$.',
      'Escribe <code>2,0,-1</code> entre <code>1,1</code> para reproducirlo. Prueba también <code>3,0,2,0</code> entre <code>1,0,-9</code>.'
    ],
      rowText('P', 'numerador', '2,0,-1') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Función: ') + TD(fracRac(R)));
      h += step('Grados: numerador ' + key(String(m)) + ' y denominador ' + key(String(k)) + '.');
      if (m !== k + 1) {
        h += step(bad('No hay asíntota oblicua') + '. ' + note(m <= k
          ? 'Con el grado del numerador menor o igual hay asíntota horizontal, no oblicua.'
          : 'Con una diferencia de grados mayor que uno aparece una rama parabólica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var dv = polDiv(R.P, R.Q), mm = dv.q[0], nn = dv.q.length > 1 ? dv.q[1] : 0;
      var pos = posicion(dv.r, R.Q), recta = polTex([mm, nn]);
      h += step(key('Paso 1. ') + T(LIMT('x', INF, '\\dfrac{f(x)}{x}') + '=' + nt(mm, 6)) + ', luego ' +
        chip(T('m=' + nt(mm, 6))) + ' ' + note('distinto de cero, así que sí existe la asíntota'));
      h += step(key('Paso 2. ') + T(LIMT('x', INF, '\\left[f(x)-mx\\right]') + '=' + nt(nn, 6)) + ', luego ' +
        chip(T('n=' + nt(nn, 6))));
      h += destaca(T('y=' + recta), 'asíntota oblicua: coincide con el cociente de la división de polinomios');
      if (pos.mas === 0) {
        h += step('La división es exacta: la función coincide con la recta ' + T('y=' + recta) + ' salvo en los puntos donde se anula el denominador.');
      } else {
        h += step(key('Vía alternativa muy útil: ') + 'al dividir, ' +
          T('f(x)=' + recta + '+\\dfrac{' + polTex(dv.r) + '}{' + polTex(R.Q) + '}') +
          '. La fracción del resto tiende a cero, luego la función se parece cada vez más a la recta.');
        h += step(key('Posición: ') + 'hacia ' + T('+' + INF) + ' la curva queda ' + donde(pos.mas) +
          ' y hacia ' + T('-' + INF) + ' queda ' + donde(pos.menos) + '.');
      }
      h += plotSVG({
        x0: -12, x1: 12, y0: -25, y1: 25,
        vasym: R.xv, oasym: [{ m: mm, n: nn }],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('La recta morada es la asíntota oblicua y las rojas las verticales.'));
      return h;
    });
  };

  LX.ramas = function (root) {
    var out = shell(root, 'Applet · Ramas infinitas y clasificación', [
      'En la gráfica de una función pueden existir tramos en los que la función se aleja indefinidamente: son las <b>ramas infinitas</b>.',
      'Si una rama infinita se acerca indefinidamente a una recta, esa recta es una <b>asíntota</b> y la rama es <b>asintótica</b>. Si no se acerca a ninguna recta, es una <b>rama parabólica</b>.',
      'El applet analiza una función racional y clasifica todas sus asíntotas de una vez.',
      'Casos para probar: <code>1,0</code> entre <code>1,-1</code>; <code>2,0,-1</code> entre <code>1,1</code>; <code>1,0,0,0</code> entre <code>1,1</code>.'
    ],
      rowText('P', 'numerador', '1,0,0,0') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Función: ') + TD(fracRac(R)));
      var rows = [];
      rows.push(['Verticales', R.xv.length ? R.xv.map(function (c) { return T('x=' + nt(c, 4)); }).join(' · ') : 'ninguna']);
      if (R.huecos.length) rows.push(['Huecos (evitables)', R.huecos.map(function (q) { return T('\\left(' + nt(q.x, 4) + ';\\ ' + nt(q.y, 4) + '\\right)'); }).join(' · ')]);
      var hk = m < k ? 0 : m === k ? polLead(R.P) / polLead(R.Q) : null;
      rows.push(['Horizontal', hk === null ? 'ninguna' : T('y=' + nt(hk, 6))]);
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        rows.push(['Oblicua', T('y=' + polTex([oas.m, oas.n]))]);
      } else rows.push(['Oblicua', 'ninguna']);
      rows.push(['Rama parabólica', m > k + 1 ? 'Sí, porque la diferencia de grados es ' + (m - k) : 'no']);
      h += tbl(['Tipo', 'Resultado'], rows.map(function (r) { return { cells: r }; }));
      h += step(key('Regla de oro: ') + 'una función racional ' + key('no') +
        ' puede tener a la vez asíntota horizontal y oblicua, porque las dos describen el mismo comportamiento en el infinito y solo puede haber uno.');
      h += step(note('Cuando la diferencia de grados es dos o más, la función crece más deprisa que cualquier recta: la rama no se pega a ninguna, y por eso se llama parabólica.'));
      h += plotSVG({
        x0: -12, x1: 12, y0: -30, y1: 30,
        vasym: R.xv, hasym: hk === null ? [] : [hk], oasym: oas ? [oas] : [],
        curves: [{ f: f }], points: puntosHueco(R), H: 320
      });
      return h;
    });
  };

  /* =================================================================
     4. CONTINUIDAD
     ================================================================= */

  LX.continuidad = function (root) {
    var out = shell(root, 'Applet · Las tres condiciones de continuidad', [
      'Una función es continua en $x=a$ si se cumplen <b>las tres</b> condiciones: existe $f(a)$, existe $\\lim_{x \\to a}f(x)$ (finito), y además coinciden.',
      'El applet comprueba las tres por separado, para que veas exactamente cuál falla.',
      'Prueba <code>x^2</code> en $x=2$, continua; <code>(x^2-1)/(x-1)</code> en $x=1$, sin valor; <code>1/x</code> en $x=0$, con asíntota.',
      'Idea intuitiva: una función es continua en un intervalo si se puede dibujar sin levantar el lápiz del papel.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punto a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = enPunto(f, a), S = lados(f, a), Li = S.i, Ld = S.d;
      entorno(S, a);
      var borde = Li.kind === 'dom' || Ld.kind === 'dom';
      var U = Li.kind === 'dom' ? Ld : Li;
      var existeF = isFinite(fa);
      var existeL = borde ? U.kind === 'fin' : S.iguales && Li.kind === 'fin';
      var L = existeL ? (borde ? U.v : (Li.v + Ld.v) / 2) : null;
      var coincide = existeF && existeL && Math.abs(fa - L) < 1e-4 * Math.max(1, Math.abs(L));
      var h = step(key('Función: ') + T('f(x)=' + texify(src)) + ' · punto ' + T('x=' + nt(a)));
      if (borde) h += step(note('La función solo está definida a un lado de ' + T('x=' + nt(a)) + ': aquí basta el límite lateral por ese lado (continuidad lateral).'));
      var porque = Li.kind === 'inf' || Ld.kind === 'inf' ? ', porque algún lateral es infinito'
        : Li.kind === 'osc' || Ld.kind === 'osc' ? ', porque la función oscila' : ', porque los laterales no coinciden';
      h += tbl(['Condición', 'Resultado'], [
        { cells: ['Existe f(a)', existeF ? ok('Sí, vale ' + num(fa, 6)) : bad('No, la función no está definida ahí')] },
        { cells: ['Existe el límite', existeL ? ok('Sí, vale ' + num(L, 6)) : bad('No' + porque)] },
        { cells: ['Coinciden', coincide ? ok('Sí') : bad('No')], mark: true }
      ]);
      h += step(coincide
        ? key('Conclusión: ') + ok('la función es continua en ') + T('x=' + nt(a))
        : key('Conclusión: ') + bad('la función es discontinua en ') + T('x=' + nt(a)));
      if (!coincide) {
        var tipo = (Li.kind === 'inf' || Ld.kind === 'inf') ? 'salto infinito'
          : existeL ? 'evitable' : (Li.kind === 'osc' || Ld.kind === 'osc') ? 'esencial (oscilante)' : 'salto finito';
        h += step(key('Tipo de discontinuidad: ') + chip(tipo) + '. ' +
          (tipo === 'evitable' ? note('Se llama evitable porque bastaría definir (o redefinir) ' + T('f(' + nt(a) + ')=' + nt(L, 6)) + ' para arreglarla.')
            : tipo === 'salto finito' ? note('El salto mide ' + num(Math.abs(Ld.v - Li.v), 6) + ' unidades.')
            : tipo === 'salto infinito' ? note('Hay una asíntota vertical en ese punto.')
            : note('No tiende a ningún valor.')));
      }
      h += step(note('Que un límite exista no garantiza continuidad. Hacen falta las tres condiciones, y la tercera es la que las une.'));
      h += plotSVG({
        x0: a - 4, x1: a + 4,
        y0: (existeL ? L : 0) - 6, y1: (existeL ? L : 0) + 6,
        vasym: (Li.kind === 'inf' || Ld.kind === 'inf') ? [a] : [],
        curves: [{ f: f }],
        points: existeL ? [{ x: a, y: L, open: !coincide, lbl: coincide ? 'continua' : 'hueco' }] : []
      });
      return h;
    });
  };

  LX.discontinuidad = function (root) {
    var out = shell(root, 'Applet · Tipos de discontinuidad', [
      'Hay tres tipos. <b>Evitable</b>: existe el límite (finito), pero no coincide con $f(a)$ o la función no está definida ahí.',
      '<b>Salto finito</b>: existen los dos laterales, son finitos, pero distintos. <b>Salto infinito</b>: algún lateral es infinito, es decir, hay asíntota vertical.',
      'Elige el tipo y el applet construye un ejemplo, lo dibuja y explica por qué pertenece a esa categoría.',
      'Reto: en la evitable, di qué valor habría que asignar para arreglarla. Es la pregunta típica de examen.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['ev', 'evitable'], ['sf', 'salto finito'], ['si', 'salto infinito']], 'ev') +
      mini('a', 'punto a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), a = nv(root, 'a');
      var h = '', f, L, pts = [], vas = [];
      var corte = a < 0 ? '\\left(' + nt(a) + '\\right)' : nt(a);
      if (t === 'ev') {
        f = function (x) { return Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a); };
        L = 2 * a;
        var num2 = a === 0 ? 'x^{2}' : 'x^{2}-' + nt(a * a);
        h += step(key('Ejemplo: ') + TD('f(x)=\\dfrac{' + num2 + '}{' + xm(a) + '}'));
        h += step('Al sustituir sale ' + T('\\dfrac{0}{0}') + '. Factorizando, ' +
          T(a === 0 ? '\\dfrac{x\\cdot x}{x}=x' : '\\dfrac{\\left(' + xm(a) + '\\right)\\left(' + xm(-a) + '\\right)}{' + xm(a) + '}=' + xm(-a)) + '.');
        h += step(key('El límite existe') + ' y vale ' + chip(num(L, 4)) + ', pero la función ' + bad('no está definida') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(key('Se evita ') + 'definiendo ' + T('f(' + nt(a) + ')=' + nt(L, 4)) +
          '. ' + note('De ahí el nombre: la discontinuidad desaparece con un solo retoque.'));
        pts = [{ x: a, y: L, open: true, lbl: 'hueco en ' + num(L, 3) }];
      } else if (t === 'sf') {
        f = function (x) { return x < a ? x * x - 1 : -x + 4; };
        var Li = a * a - 1, Ld = -a + 4;
        h += step(key('Ejemplo: ') + TD('f(x)=\\begin{cases}x^{2}-1 & \\text{si } x\\lt ' + nt(a) +
          '\\\\ -x+4 & \\text{si } x\\geq ' + nt(a) + '\\end{cases}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=' + nt(Li, 4)) + ' y ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=' + nt(Ld, 4)));
        if (Math.abs(Ld - Li) < 1e-9) {
          h += step(ok('Con este valor de a no hay salto') + ': los dos laterales coinciden y la función es continua. Prueba otro valor.');
        } else {
          h += step(key('Los dos laterales existen y son finitos, pero ') + bad('distintos') +
            ', luego no existe el límite. El salto mide ' + chip(num(Math.abs(Ld - Li), 4)) + ' unidades.');
          h += step(note('Este tipo no se puede arreglar tocando un solo valor: el hueco no es un punto, es un escalón.'));
        }
        pts = [{ x: a, y: Li, open: Math.abs(Ld - Li) > 1e-9, color: '#2a76dd' }, { x: a, y: Ld, color: '#e63946' }];
      } else {
        f = function (x) { return 1 / (x - a); };
        h += step(key('Ejemplo: ') + TD('f(x)=\\dfrac{1}{' + xm(a) + '}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=-' + INF) + ' y ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=+' + INF));
        h += step(key('Al menos un lateral es infinito') + ', luego hay una ' + chip('asíntota vertical') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(note('Aquí la función no da un salto: se escapa. Es la discontinuidad más violenta de las tres.'));
        vas = [a];
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -8, y1: 8,
        vasym: vas, curves: [{ f: f }], points: pts
      });
      h += step(key('Resumen para el examen: ') + 'primero mira si los laterales son infinitos, y si lo son, es salto infinito. Si son finitos y distintos, salto finito. Si son finitos e iguales pero no coinciden con el valor, evitable.');
      return h;
    });
  };

  /* argumentos de las llamadas a una función: tan(...) */
  function argumentos(src, nombre) {
    var s = window.mxAlias(src).replace(/\s/g, ''), res = [], re = new RegExp(nombre + '\\(', 'g'), m;
    while ((m = re.exec(s))) {
      var d = 1, j = m.index + m[0].length, ini = j;
      for (; j < s.length && d; j++) { if (s[j] === '(') d++; else if (s[j] === ')') d--; }
      res.push(s.slice(ini, j - 1));
    }
    return res;
  }
  /* Evaluación con tolerancia, solo para decidir si un extremo calculado
     numéricamente (p. ej. ±√2) pertenece al dominio: allí un resultado como
     4·10⁻¹⁶ es en realidad un cero. */
  var TOL = 1e-9;
  function cero(v) { return Math.abs(v) < TOL ? 0 : v; }
  var FRONTERA = {
    num: function (v) { return function () { return v; }; },
    x: function () { return function (x) { return x; }; },
    add: function (a, b) { return function (x) { return a(x) + b(x); }; },
    sub: function (a, b) { return function (x) { return a(x) - b(x); }; },
    mul: function (a, b) { return function (x) { return a(x) * b(x); }; },
    div: function (a, b) { return function (x) { var d = cero(b(x)); return d === 0 ? NaN : a(x) / d; }; },
    neg: function (a) { return function (x) { return -a(x); }; },
    pow: function (a, b) {
      return function (x) { var u = cero(a(x)), v = b(x); return u === 0 && v < 0 ? NaN : Math.pow(u, v); };
    },
    fun: function (n, a) {
      var F = {
        sqrt: function (v) { v = cero(v); return v < 0 ? NaN : Math.sqrt(v); },
        cbrt: function (v) { return Math.cbrt(cero(v)); }, abs: Math.abs,
        ln: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log(v); },
        log: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log10(v); },
        exp: Math.exp, sin: Math.sin, cos: Math.cos,
        tan: function (v) { return Math.abs(Math.cos(v)) < TOL ? NaN : Math.tan(v); }
      }[n];
      return function (x) { return F(a(x)); };
    }
  };

  /* «¿Existe f(x)?»: un resultado enorme (desbordamiento) o diminuto sigue siendo un valor. */
  function sat(v) { return v === Infinity ? 1e300 : v === -Infinity ? -1e300 : v; }
  var EXISTE = {
    num: function (v) { return function () { return v; }; },
    x: function () { return function (x) { return x; }; },
    add: function (a, b) { return function (x) { return sat(a(x) + b(x)); }; },
    sub: function (a, b) { return function (x) { return sat(a(x) - b(x)); }; },
    mul: function (a, b) { return function (x) { var u = a(x), v = b(x), r = u * v; return r === 0 && u && v ? 1e-300 : sat(r); }; },
    div: function (a, b) { return function (x) { var d = b(x); return d === 0 ? NaN : sat(a(x) / d); }; },
    neg: function (a) { return function (x) { return -a(x); }; },
    pow: function (a, b) {
      return function (x) {
        var u = a(x), v = b(x), r;
        if (u === 0 && v < 0) return NaN;
        r = Math.pow(u, v);
        return r === 0 && u ? 1e-300 : sat(r);
      };
    },
    fun: function (n, a) {
      var F = {
        sqrt: function (v) { return v < 0 ? NaN : Math.sqrt(v); },
        cbrt: Math.cbrt, abs: Math.abs,
        ln: function (v) { return v <= 0 ? NaN : Math.log(v); },
        log: function (v) { return v <= 0 ? NaN : Math.log10(v); },
        exp: function (v) { var r = Math.exp(v); return r === 0 ? 1e-300 : r; },
        sin: Math.sin, cos: Math.cos, tan: Math.tan
      }[n];
      return function (x) { return sat(F(a(x))); };
    }
  };

  /* Puntos de [a, b] que anulan algún denominador, a cualquier profundidad (p. ej. el de
     exp(1/(x²−2))), o que hacen infinita una tangente: allí f no existe. */
  function excluidos(src, a, b) {
    var lista = [], res = [];
    parse(src, Object.assign({}, EXISTE, {
      div: function (u, v) { lista.push(v); return EXISTE.div(u, v); },
      pow: function (u, v) { if (v(0.5) < 0) lista.push(u); return EXISTE.pow(u, v); }
    }));
    argumentos(src, 'tan').forEach(function (arg) {
      var g = parse(arg, EXISTE);
      lista.push(function (x) { return Math.cos(g(x)); });
    });
    lista.forEach(function (g) {
      window.MX.ceros(g, a, b).forEach(function (c) { if (!res.some(function (o) { return Math.abs(o - c) < 1e-9; })) res.push(c); });
    });
    return res;
  }

  /* Estudio en [-lim, lim] */
  function dominioEn(f, src, lim) {
    var cortes = [], fz = parse(src, FRONTERA), fx = parse(src, EXISTE);
    var huecos = excluidos(src, -lim, lim), puntos = huecos.slice();
    var def = function (x) {
      return !huecos.some(function (h) { return Math.abs(h - x) < 1e-12; }) && isFinite(fx(x));
    };
    var frontera = function (x0, x1) {
      var d0 = def(x0), i, m;
      for (i = 0; i < 60; i++) { m = (x0 + x1) / 2; if (def(m) === d0) x0 = m; else x1 = m; }
      var r = Math.round(m * 1000) / 1000;
      return { x: Math.abs(r - m) < 1e-6 ? r : m, dentro: isFinite(fz(m)) };
    };
    var xs = [], i0;
    for (i0 = -100 * lim; i0 <= 100 * lim; i0++) xs.push(i0 / 100);
    var tramos = [], ini = null, k;
    for (k = 0; k < xs.length; k++) {
      var d = def(xs[k]);
      if (d && ini === null) ini = k === 0 ? { x: -Infinity, dentro: false } : frontera(xs[k - 1], xs[k]);
      if (!d && ini !== null) { cortes.push([ini, frontera(xs[k - 1], xs[k])]); ini = null; }
    }
    if (ini !== null) cortes.push([ini, { x: Infinity, dentro: false }]);
    /* un solo punto sin definir entre dos tramos: es un punto excluido */
    cortes.forEach(function (t) {
      var ult = tramos[tramos.length - 1];
      if (ult && Math.abs(t[0].x - ult[1]) < 1e-5) { puntos.push(ult[1]); ult[1] = t[1].x; ult[3] = t[1].dentro; }
      else tramos.push([t[0].x, t[1].x, t[0].dentro, t[1].dentro]);
    });
    puntos.sort(function (u, v) { return u - v; });
    puntos = puntos.filter(function (v, q) {
      return (!q || v - puntos[q - 1] > 1e-4) && tramos.some(function (t) { return v > t[0] + 1e-5 && v < t[1] - 1e-5; });
    });
    return { puntos: puntos, tramos: tramos, lim: lim };
  }

  /* Dominio de una expresión: puntos y tramos donde no existe. Solo se dice que
     un tramo llega hasta ∞ si la función sigue existiendo más allá de la ventana. */
  function dominio(f, src) {
    if (f.rac) {
      return { puntos: polRoots(f.rac.Q).slice(), tramos: [[-Infinity, Infinity, false, false]] };
    }
    var fx = parse(src, EXISTE);
    var sigue = function (s, desde) {
      for (var k = 1; k <= 400; k++) if (Number.isNaN(fx(s * (desde + 0.4937 * k)))) return false;
      return !excluidos(src, s < 0 ? -desde - 200 : desde, s < 0 ? -desde : desde + 200).length;
    };
    var D = dominioEn(f, src, 10);
    var abreIzq = function () { return D.tramos.length > 0 && D.tramos[0][0] === -Infinity; };
    var abreDer = function () { return D.tramos.length > 0 && D.tramos[D.tramos.length - 1][1] === Infinity; };
    var izq = sigue(-1, 10), der = sigue(1, 10);
    if (!D.tramos.length || !izq || !der) {    /* hay fronteras o puntos excluidos lejos */
      var D2 = dominioEn(f, src, 200);
      if (D2.tramos.length && ((D2.tramos.length <= 6 && D2.puntos.length <= 6) || !D.tramos.length)) {
        D = D2; izq = sigue(-1, 200); der = sigue(1, 200);
      }
    }
    if (abreIzq() && !izq) { D.tramos[0][0] = -D.lim; D.tramos[0][2] = true; D.recortado = true; }
    if (abreDer() && !der) { var u = D.tramos[D.tramos.length - 1]; u[1] = D.lim; u[3] = true; D.recortado = true; }
    return D;
  }
  function dominioTex(D) {
    if (!D.tramos.length) return '\\varnothing';
    var t = D.tramos, u;
    if (t.length === 1 && t[0][0] === -Infinity && t[0][1] === Infinity) u = '\\mathbb{R}';
    else u = t.map(function (q) {
      if (q[1] - q[0] < 1e-9) return '\\left\\{' + nt(q[0], 3) + '\\right\\}';
      return (q[2] ? '\\left[' : '\\left(') + (q[0] === -Infinity ? '-' + INF : nt(q[0], 3)) + ';\\ ' +
        (q[1] === Infinity ? '+' + INF : nt(q[1], 3)) + (q[3] ? '\\right]' : '\\right)');
    }).join('\\cup ');
    if (D.puntos.length) {
      u = (t.length > 1 ? '\\left(' + u + '\\right)' : u) + '-\\left\\{' + D.puntos.map(function (v) { return nt(v, 3); }).join(';\\ ') + '\\right\\}';
    }
    return u;
  }

  var FAMILIA = { pol: 'x^3-2*x+1', rac: '(1-x)/(x-2)', raiz: 'sqrt(x+1)', exp: 'exp(x-1)', log: 'log(x+3)' };

  LX.trozoscont = function (root) {
    var out = shell(root, 'Applet · Continuidad de funciones elementales', [
      'Cada familia de funciones tiene su regla. Las <b>polinómicas</b> son continuas en todo $\\mathbb{R}$. Las <b>racionales</b> fallan donde se anula el denominador.',
      'Las <b>raíces de índice par</b> no existen donde el radicando es negativo. Las <b>exponenciales</b> son continuas donde lo es su exponente.',
      'Las <b>logarítmicas</b> solo existen donde el argumento es positivo. De las trigonométricas básicas, solo la tangente tiene discontinuidades.',
      'Elige la familia (se carga un ejemplo que puedes cambiar) y el applet determina dónde es continua, con la figura correspondiente.'
    ],
      '<div class="ap-row">' + sel('t', 'familia', [
        ['pol', 'polinómica'], ['rac', 'racional'], ['raiz', 'raíz cuadrada'],
        ['exp', 'exponencial'], ['log', 'logarítmica']
      ], 'rac') + '</div>' +
      rowText('f', 'función', '(1-x)/(x-2)'));

    var fam = root.querySelector('[data-role="t"]'), fun = root.querySelector('[data-role="f"]');
    var carga = function () { fun.value = FAMILIA[fam.value]; };
    fam.addEventListener('input', carga);
    fam.addEventListener('change', carga);

    live(root, out, function () {
      var t = val(root, 't'), src = val(root, 'f'), f = parse(src);
      var h = step(key('Función: ') + T('f(x)=' + texify(src)));
      var msg = {
        pol: ['Las funciones polinómicas son continuas en ' + T('\\mathbb{R}') + '.',
              'No hay ningún punto problemático: sumas y productos de continuas siguen siendo continuas.'],
        rac: ['Las racionales no son continuas donde se anula el denominador.',
              'Iguala el denominador a cero y resuelve: esos puntos quedan fuera del dominio.'],
        raiz: ['Con índice par, la función no existe donde el radicando es negativo.',
               'Resuelve la inecuación «radicando mayor o igual que cero». Con índice impar no hay restricción.'],
        exp: ['Las exponenciales son continuas donde lo es el exponente; si este es un polinomio, en todo ' + T('\\mathbb{R}') + '.',
              'La potencia de base positiva siempre existe cuando el exponente existe.'],
        log: ['Las logarítmicas solo existen donde el argumento es positivo.',
              'Resuelve la inecuación «argumento mayor que cero», con desigualdad estricta.']
      }[t];
      var s = window.mxAlias(src).replace(/\s/g, '');
      var ok1 = { pol: !/sqrt|cbrt|ln|log|exp|abs|sin|sen|cos|tan|\/\(?[^\d]*x/.test(s), rac: !!(f.rac), raiz: /sqrt/.test(s),
        exp: /exp|e\^|\d\^\(?[^\d]*x/.test(s), log: /ln|log/.test(s) }[t];
      if (!ok1) h += warnStep('La función escrita no parece de la familia elegida: la regla que se muestra es la de esa familia, pero el dominio se calcula para tu función.');
      h += step(key('Regla de la familia: ') + msg[0]);
      h += step(key('Cómo se aplica: ') + msg[1]);
      var D = dominio(f, src);
      h += destaca(T(dominioTex(D)), 'es continua en este conjunto' + (f.rac ? '' : ' ' + (D.lim === 200 ? '(estudiado entre −200 y 200)' : '(estudiado entre −10 y 10)')));
      if (D.recortado) h += warnStep('Fuera de la ventana el dominio vuelve a interrumpirse (por ejemplo, porque se repite periódicamente): aquí solo aparecen los intervalos estudiados.');
      if (D.puntos.length) h += step(key('Puntos excluidos: ') + D.puntos.map(function (v) { return chip('x = ' + num(v, 3)); }).join(''));
      h += step(key('Ejemplos del libro: ') + T('\\dfrac{1-x}{x-2}') + ' es continua en ' +
        T('\\mathbb{R}-\\left\\{2\\right\\}') + '; ' + T('\\sqrt{x+1}') + ' en ' + T('\\left[-1;\\ +' + INF + '\\right)') +
        '; ' + T('\\log(x+3)') + ' en ' + T('\\left(-3;\\ +' + INF + '\\right)') + '.');
      var vas = D.puntos.filter(function (c) { return Math.abs(f(c - 1e-6)) > 1e3 || Math.abs(f(c + 1e-6)) > 1e3; });
      h += plotSVG({ x0: -10, x1: 10, y0: -8, y1: 8, vasym: vas, curves: [{ f: f }] });
      return h;
    });
  };

  LX.bolzano = function (root) {
    var out = shell(root, 'Applet · Teorema de Bolzano', [
      'Si $f$ es continua en un intervalo cerrado $[a,b]$ y toma <b>signos distintos</b> en los extremos, entonces existe al menos un punto interior donde vale cero.',
      'Es el <b>teorema de Bolzano</b>, y su utilidad práctica es enorme: permite localizar soluciones de ecuaciones que no se saben resolver.',
      'Escribe la función y el intervalo. Ejemplos: <code>x^3-x-1</code> en $[1,2]$; <code>x^2-2</code> en $[1,2]$; <code>exp(x)-3</code> en $[0,2]$. Prueba <code>1/x</code> en $[-1,1]$: ¿se puede aplicar?',
      'El applet aplica el método de bisección, que es la demostración del teorema convertida en algoritmo.'
    ],
      rowText('f', 'f(x)', 'x^3-x-1') +
      '<div class="ap-row">' + mini('a', 'extremo a', 1, 0.5) + mini('b', 'extremo b', 2, 0.5) +
      mini('k', 'pasos de bisección', 8) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), b = nv(root, 'b');
      var kk = window.MX.leeEntero(root.querySelector('[data-role="k"]'), 1, 20), f = parse(src);
      if (!(a < b)) throw new Error('el extremo a debe ser menor que b.');
      var fa = f(a), fb = f(b);
      var h = step(key('Función: ') + T('f(x)=' + texify(src)) + ' en ' + T('\\left[' + nt(a) + ';\\ ' + nt(b) + '\\right]'));
      h += step(T('f(' + nt(a) + ')=' + vt(fa, 6)) + ' y ' + T('f(' + nt(b) + ')=' + vt(fb, 6)));
      /* continuidad en [a, b] */
      var malo = null, i;
      if (f.rac) {
        polRoots(f.rac.Q).forEach(function (r) { if (malo === null && r >= a - 1e-9 && r <= b + 1e-9) malo = r; });
      } else {
        for (i = 0; i <= 2000 && malo === null; i++) { var x = a + (b - a) * i / 2000; if (!isFinite(f(x))) malo = x; }
        if (malo === null) {
          var D = dominio(f, src);
          D.puntos.forEach(function (r) { if (malo === null && r > a && r < b) malo = r; });
        }
      }
      if (malo !== null) {
        h += step(bad('No se puede aplicar') + ': la función no es continua (ni siquiera está definida) en ' + T('x=' + nt(malo, 4)) +
          ', que pertenece al intervalo. ' + note('La continuidad es una hipótesis imprescindible del teorema.'));
        /* solo hay asíntota si la función se dispara; un hueco evitable se marca con un punto vacío */
        var polo = Math.abs(f(malo - 1e-6)) > 1e3 || Math.abs(f(malo + 1e-6)) > 1e3;
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], vasym: polo ? [malo] : [] });
        return h;
      }
      if (fa === 0 || fb === 0) {
        h += step(ok('Un extremo ya es solución') + ': ' + T('f(' + nt(fa === 0 ? a : b) + ')=0') +
          '. El teorema pide signos estrictamente distintos, pero aquí no hace falta.');
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], points: [{ x: fa === 0 ? a : b, y: 0 }] });
        return h;
      }
      if (!(fa * fb < 0)) {
        h += step(bad('No se cumple la hipótesis') + ': los dos valores tienen el mismo signo, luego el teorema ' +
          key('no dice nada') + '. ' + note('Cuidado: eso no significa que no haya solución, solo que este teorema no la garantiza.'));
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0] });
        return h;
      }
      var lo = a, hi = b, rows = [], exacta = null;
      /* unas siete cifras: la tabla tiene que caber en el móvil */
      var corto = function (v) {
        var cifras = Math.abs(v) >= 1 ? Math.floor(Math.log10(Math.abs(v))) + 1 : 1;
        return num(v, Math.max(1, 7 - cifras));
      };
      var grande = function (y) {
        if (!(Math.abs(y) >= 1e7 && isFinite(y))) return vt(y, 5);
        var p = y.toExponential(3).split('e');
        return String(parseFloat(p[0])).replace('.', '{,}') + '\\cdot 10^{' + parseInt(p[1], 10) + '}';
      };
      for (i = 1; i <= kk; i++) {
        var m = (lo + hi) / 2, fm = f(m);
        rows.push({ cells: [String(i), corto(lo), corto(hi), corto(m), T(grande(fm))], mark: i === kk || fm === 0 });
        if (fm === 0) { exacta = m; break; }
        if (f(lo) * fm < 0) hi = m; else lo = m;
      }
      var c = exacta !== null ? exacta : (lo + hi) / 2;
      if (Math.abs(f(c)) > 1e3 * Math.max(1, Math.abs(fa), Math.abs(fb))) {
        h += step(bad('Atención') + ': la función no es continua en el intervalo (se dispara cerca de ' + T('x=' + nt(c, 4)) + '), así que el teorema no se puede aplicar.');
        return h;
      }
      h += step(ok('Los signos son distintos') + ' y ' + T('f') + ' es continua en el intervalo, luego existe al menos un punto ' +
        T('c\\in\\left(' + nt(a) + ';\\ ' + nt(b) + '\\right)') + ' con ' + T('f(c)=0') + '.');
      h += tbl(['Paso', 'a', 'b', 'punto medio', 'f del punto medio'], rows);
      h += exacta !== null
        ? destaca(T('c=' + nt(exacta, 8)), 'solución exacta')
        : destaca(T('c\\approx ' + nt(c, 8)), 'solución aproximada, con un error menor que ' + num((hi - lo) / 2, 8));
      h += step(note('Cada paso divide el intervalo por dos, luego el error se reduce a la mitad. Con veinte pasos el intervalo inicial se ha dividido por más de un millón.'));
      h += step(key('Aquí se juntan dos temas: ') + 'la cota de error del tema de números reales y la continuidad de este. La bisección no da el valor exacto, da un valor con ' + key('error acotado') + '.');
      h += plotSVG({
        x0: a - 0.5, x1: b + 0.5, y0: Math.min(fa, fb) - 2, y1: Math.max(fa, fb) + 2,
        hasym: [0], curves: [{ f: f }],
        points: [{ x: c, y: 0, lbl: 'c ≈ ' + num(c, 5) }]
      });
      return h;
    });
  };

  LX.resumen = function (root) {
    var out = shell(root, 'Applet · Estudio completo de una función racional', [
      'Applet de síntesis: reúne todo el tema en un solo análisis. Dominio, límites en el infinito, límites en los puntos problemáticos, asíntotas y continuidad.',
      'Escribe los coeficientes del numerador y del denominador en orden descendente.',
      'Casos recomendados: <code>2,0,1</code> entre <code>1,-3,0</code>; <code>1,0,-9</code> entre <code>1,0,-1</code>; <code>1,0,-4</code> entre <code>1,-3,2</code>.',
      'Es exactamente el guion que se pide en un examen. Úsalo para autocorregirte después de hacerlo a mano.'
    ],
      rowText('P', 'numerador', '1,0,-9') + rowText('Q', 'denominador', '1,0,-1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = R.raices;
      var h = step(key('Función: ') + TD(fracRac(R)));
      var dom = '\\mathbb{R}' + (roots.length ? '-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(';\\ ') + '\\right\\}' : '');
      h += step(key('1. Dominio: ') + T(dom));
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      h += step(key('2. Límites en el infinito: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' y ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)));
      h += step(key('3. Asíntotas verticales: ') + (R.vas.length
        ? R.vas.map(function (v) {
            return chip('x = ' + num(v.x, 4) + ' (' + (v.e.izq < 0 ? '−∞' : '+∞') + ' | ' + (v.e.der < 0 ? '−∞' : '+∞') + ')');
          }).join('')
        : ok('ninguna')));
      var hor = m < k ? 0 : (m === k ? polLead(R.P) / polLead(R.Q) : null);
      h += step(key('4. Asíntota horizontal: ') + (hor !== null ? chip(T('y=' + nt(hor, 6))) : ok('ninguna')));
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        h += step(key('5. Asíntota oblicua: ') + chip(T('y=' + polTex([oas.m, oas.n]))));
      } else {
        h += step(key('5. Asíntota oblicua: ') + (m > k + 1
          ? note('ninguna, pero hay rama parabólica porque la diferencia de grados es ' + (m - k))
          : ok('ninguna')));
      }
      h += step(key('6. Continuidad: ') + 'continua en todo su dominio, ' + T(dom) + '.');
      h += step(key('7. Discontinuidades: ') +
        R.vas.map(function (v) { return chip('salto infinito en x = ' + num(v.x, 4)); }).join('') +
        R.huecos.map(function (q) { return chip('evitable en x = ' + num(q.x, 4) + ' (hueco en y = ' + num(q.y, 4) + ')'); }).join('') +
        (!roots.length ? ok('ninguna') : ''));
      h += plotSVG({
        x0: -12, x1: 12, y0: -20, y1: 20, H: 330,
        vasym: R.xv, hasym: hor !== null ? [hor] : [], oasym: oas ? [oas] : [],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('Rojo, asíntotas verticales. Verde, horizontal. Morado, oblicua. Compara siempre la gráfica con tus cálculos: si no encajan, uno de los dos está mal.'));
      return h;
    });
  };

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (node) {
      var k = node.getAttribute('data-applet-limx');
      if (typeof LX[k] === 'function') {
        try { LX[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = P.errBox('el applet \u00ab' + k + '\u00bb no ha podido iniciarse: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = P.errBox('no existe ning\u00fan applet con la clave \u00ab' + k +
          '\u00bb en el m\u00f3dulo de ampliaci\u00f3n.');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.LIMX = { applets: LX };
})();
