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
      n.innerHTML = '<div class="ap-err">Avís: falta lim-applets.js. Carrega\'l abans d\'aquest mòdul.</div>';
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
      : L.kind === 'dom' ? 'no definida' : L.kind === 'osc' ? 'no existeix' : 'no es pot estimar';
  }
  function tx(L) {
    return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6)
      : L.kind === 'dom' ? '\\text{no definit}' : L.kind === 'osc' ? '\\text{no existeix}' : '\\text{?}';
  }
  /* f(a), tratando como no definida la raíz del denominador */
  function enPunto(f, a) { return f.rac && anula(f.rac.Q, a) ? NaN : f(a); }
  function entorno(S, a) {
    if (S.i.kind === 'dom' && S.d.kind === 'dom') {
      throw new Error('la funció no està definida a prop de x = ' + num(a) + ', així que allà no té sentit parlar de límit.');
    }
  }
  /* conclusión cuando no hay límite */
  function sinLimite(S) {
    var k = [S.i.kind, S.d.kind];
    if (k.indexOf('nd') >= 0) return note('Numèricament no es pot decidir: la funció s’hi acosta massa a poc a poc. Cal estudiar-ho operant l’expressió.');
    if (k.indexOf('osc') >= 0) return bad('No existeix el límit') + ': la funció oscil·la sense acostar-se a cap valor.';
    return bad('No existeix el límit') + ', perquè els laterals no coincideixen.';
  }
  /* x − a sin dobles signos */
  function xm(a) { return a === 0 ? 'x' : 'x' + (a > 0 ? '-' : '+') + nt(Math.abs(a)); }

  /* =================================================================
     1. CONCEPTO DE LÍMITE
     ================================================================= */

  LX.definicion = function (root) {
    var out = shell(root, 'Applet · Idea intuïtiva de límit', [
      'Un límit és aquell lloc al qual, encara que no hi arribem, ens podrem acostar tant com vulguem.',
      'L\'applet construeix les dues taules del llibre: apropant-se al punt per la <b>dreta</b> i per l\'<b>esquerra</b>.',
      'Escriu la funció amb <code>x</code>. Exemples: <code>x^2-3</code> a $x=2$; <code>(x^2-1)/(x-1)</code> a $x=1$; <code>sin(x)/x</code> a $x=0$.',
      'Fonamental: el límit parla dels <b>voltants</b> del punt. La funció pot no existir allà i tenir límit perfectament.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var fila = function (sg) {
        return hs.map(function (d) {
          return { cells: [num(a + sg * d, 6), T(vt(f(a + sg * d), 8))], mark: d === 0.0001 };
        });
      };
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' · punt ' + T('x=' + nt(a)));
      h += step(key('Acostant-nos per la dreta, amb valors més grans que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(1));
      h += step(key('Acostant-nos per l\'esquerra, amb valors més petits que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(-1));
      var S = lados(f, a), fa = enPunto(f, a), L = null;
      entorno(S, a);
      h += step(key('Límit per la dreta: ') + chip(txt(S.d)) + ' \u00b7 ' + key('per l\'esquerra: ') + chip(txt(S.i)));
      if (S.iguales && S.i.kind === 'fin') {
        L = (S.i.v + S.d.v) / 2;
        h += step(ok('Els dos coincideixen') + ', per tant el límit existeix: ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(L, 6)));
      } else if (S.iguales) {
        h += step(key('Els dos laterals són infinits del mateix signe: ') + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v)) +
          '. ' + note('Compte: l’infinit no és un nombre, per això també es diu que no existeix el límit finit.'));
      } else if (S.i.kind === 'dom' || S.d.kind === 'dom') {
        var U = S.i.kind === 'dom' ? S.d : S.i;
        h += step('La funció només està definida per un costat de ' + T(nt(a)) + ', així que només té sentit aquell lateral: ' + chip(txt(U)) + '.');
        if (U.kind === 'fin') L = U.v;
      } else {
        h += step(sinLimite(S));
      }
      h += step(key('Valor de la funció en el punt: ') +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('la funció no està definida en x = ' + num(a))) +
        '. ' + note('El límit i el valor són coses diferents: compara\'ls.'));
      var span = Math.max(2, Math.abs(a) + 2), c = L === null ? 0 : L;
      var hueco = L !== null && (!isFinite(fa) || Math.abs(fa - L) > 1e-4);
      h += plotSVG({
        x0: a - span / 2, x1: a + span / 2, y0: c - span, y1: c + span,
        curves: [{ f: f }],
        points: L === null ? [] : [{ x: a, y: L, open: hueco, lbl: hueco ? 'forat' : 'f(' + num(a) + ')' }]
      });
      return h;
    });
  };

  LX.epsilondelta = function (root) {
    var out = shell(root, 'Applet · La definició rigorosa', [
      'La definició formal diu: $\\lim_{x \\to a}f(x)=L$ si per a tot $\\varepsilon\\gt 0$ existeix un $\\delta\\gt 0$ tal que, si $0\\lt \\left|x-a\\right|\\lt \\delta$, aleshores $\\left|f(x)-L\\right|\\lt \\varepsilon$.',
      'En llenguatge planer: per estreta que sigui la banda horitzontal $(L-\\varepsilon,\\,L+\\varepsilon)$, sempre puc trobar una banda vertical $(a-\\delta,\\,a+\\delta)$ en què la funció no surt de la banda horitzontal (sense comptar el mateix punt $a$).',
      'Mou $\\varepsilon$ i observa quant s\'ha d\'estrènyer $\\delta$. L\'applet calcula la $\\delta$ més gran que serveix.',
      'Exemple del llibre: per a $\\lim_{x \\to 1}(2x+3)=5$ n’hi ha prou amb prendre $\\delta=\\dfrac{\\varepsilon}{2}$.'
    ],
      rowText('f', 'f(x)', '2*x+3') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + mini('eps', 'epsilon', 0.4, 0.05) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), eps = nv(root, 'eps'), f = parse(src);
      if (!(eps > 0)) throw new Error('epsilon ha de ser un nombre positiu.');
      var S = lados(f, a), unLado = S.i.kind === 'dom' || S.d.kind === 'dom';
      entorno(S, a);
      var U = S.i.kind === 'dom' ? S.d : S.i;
      if (!(U.kind === 'fin' && (unLado || S.iguales))) {
        throw new Error('en aquest punt no existeix el límit finit (per l’esquerra: ' + txt(S.i) + '; per la dreta: ' + txt(S.d) +
          '), i la definició que fem servir exigeix que existeixi i sigui un nombre.');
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
      if (!(delta > 0)) throw new Error('no trobo cap banda vertical vàlida: prova amb un èpsilon una mica més gran.');
      var h = step(key('Límit: ') + TD(LIMT('x', nt(a), texify(src)) + '=' + nt(L, 6)));
      h += step(key('Banda horitzontal: ') + T('\\left|f(x)-' + (L < 0 ? '\\left(' + nt(L, 4) + '\\right)' : nt(L, 4)) + '\\right|\\lt ' + nt(eps) +
        '\\ \\Longleftrightarrow\\ f(x)\\in\\left(' + nt(L - eps, 4) + ';\\ ' + nt(L + eps, 4) + '\\right)'));
      h += step(key('Banda vertical més gran que serveix: ') +
        (hi === null ? chip('qualsevol δ ≤ ' + num(dmax)) : chip('\u03B4 \u2248 ' + num(delta, 4))) + ', és a dir ' +
        T('x\\in\\left(' + nt(unLado && S.i.kind === 'dom' ? a : a - delta, 4) + ';\\ ' + nt(unLado && S.d.kind === 'dom' ? a : a + delta, 4) + '\\right)') +
        (unLado ? ' (només pel costat on existeix la funció).' : ' excloent el mateix punt.'));
      h += step(key('Interpretació: ') + 'la definició exigeix que això es pugui fer per a ' + key('qualsevol') +
        ' èpsilon, per petit que sigui. L’applet ho comprova per al valor triat; demostrar-ho és trobar δ en funció de ε, com a l’exemple, on ' +
        T('\\delta=\\varepsilon/2') + '.');
      h += step('Prova a dividir epsilon entre deu i observa què li passa a delta. ' +
        note('Aquesta dependència és el cor de la definició.'));
      var span = Math.max(delta * 3, 1);
      h += plotSVG({
        x0: a - span, x1: a + span, y0: L - eps * 4, y1: L + eps * 4,
        hasym: [L - eps, L + eps],
        curves: [{ f: f }],
        points: [{ x: a, y: L, lbl: 'L = ' + num(L, 4) }]
      });
      h += step(note('Les dues rectes verdes marquen la banda d’altura èpsilon. La funció no en surt quan $x$ és a menys de δ de $a$.'));
      return h;
    });
  };

  /* =================================================================
     2. LÍMITE EN EL INFINITO Y EN UN PUNTO
     ================================================================= */

  LX.liminf = function (root) {
    var out = shell(root, 'Applet · Límit d\'una funció a l\'infinit', [
      'Si $f(x)$ té límit quan $x$ tendeix a infinit, aquest límit coincideix amb el de la successió $a_n=f(n)$ que s\'obté substituint $x$ per $n$.',
      'Per això tot el que hem après amb successions es reutilitza aquí, amb una novetat: ara també podem anar cap a $-\\infty$.',
      'Compte amb el recíproc: la successió $\\sin(\\pi n)$ val sempre $0$, però la funció $\\sin(\\pi x)$ oscil·la i <b>no té límit</b>. Prova-ho amb <code>sin(pi*x)</code>.',
      'Exemples del llibre: <code>2/x</code> tendeix a $0$ pels dos costats; <code>(4*x^3+2*x)/(x^3-7)</code> tendeix a $4$ pels dos costats.',
      'Prova també <code>x^3</code>, on els dos límits són diferents, <code>exp(x)</code>, molt asimètrica, i <code>2*x/sqrt(x^2+1)</code>, amb dues asímptotes horitzontals.'
    ], rowText('f', 'f(x)', '(4*x^3+2*x)/(x^3-7)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var enInf = function (sg) {
        var hay = [1e3, 1e5, 1e6].some(function (x) { return !isNaN(f(sg * x)); });
        return hay ? limitInf(f, sg) : { v: NaN, kind: 'dom' };
      };
      var Lp = enInf(1), Lm = enInf(-1), trig = /sin|cos|tan/.test(window.mxAlias(src));
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)));
      h += tbl(['x', 'f(x)'], [-100000, -1000, -10, 10, 1000, 100000].map(function (x) {
        var y = f(x);
        if (trig && Math.abs(y) < 1e-9) y = 0;   /* sen(1000π) es 0 */
        return { cells: [num(x), T(vt(y, 8))], mark: Math.abs(x) === 100000 };
      }));
      h += step(key('Cap a més infinit: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' ' + chip(txt(Lp)));
      h += step(key('Cap a menys infinit: ') + T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)) + ' ' + chip(txt(Lm)));
      var fp = Lp.kind === 'fin', fm = Lm.kind === 'fin';
      h += step(fp && fm && Math.abs(Lp.v - Lm.v) < 1e-4
        ? ok('Els dos límits coincideixen') + ', així que hi ha una sola asímptota horitzontal, ' + T('y=' + nt(Lp.v, 6)) + '.'
        : fp && fm
          ? ok('Hi ha dues asímptotes horitzontals diferents: ') + T('y=' + nt(Lp.v, 6)) + ' cap a ' + T('+' + INF) + ' i ' + T('y=' + nt(Lm.v, 6)) + ' cap a ' + T('-' + INF) + '.'
          : fp || fm
            ? note('Només hi ha asímptota horitzontal cap a ') + T(fp ? '+' + INF : '-' + INF) + ': ' + T('y=' + nt(fp ? Lp.v : Lm.v, 6)) + '.'
            : note('No hi ha asímptota horitzontal: cap límit no és finit.'));
      h += destaca([T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)), T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm))].map(item).join(' '), 'límits a l\'infinit');
      h += step(key('Truc pràctic: ') + 'amb quocients de polinomis no cal substituir. N\'hi ha prou amb comparar els graus, exactament com amb les successions.');
      var v = [fp ? Lp.v : null, fm ? Lm.v : null].filter(function (q) { return q !== null; });
      var lo = v.length ? Math.min.apply(null, v) - 5 : -8, hi = v.length ? Math.max.apply(null, v) + 5 : 8;
      h += plotSVG({ x0: -12, x1: 12, y0: lo, y1: hi, hasym: v, curves: [{ f: f }] });
      return h;
    });
  };

  LX.limpunto = function (root) {
    var out = shell(root, 'Applet · Límit d\'una funció en un punt', [
      'El procediment del llibre té dos passos. Primer se <b>substitueix</b> el punt a la funció. Si surt un nombre, en les funcions elementals aquest és el límit.',
      'Si surt «nombre dividit entre zero», cal calcular els <b>límits laterals</b> per saber el signe de cada costat. I si surt zero dividit entre zero, cal factoritzar.',
      'Exemple del llibre: $f(x)=\\dfrac{x+2}{x-2}$ dona $-\\tfrac{1}{3}$ a $x=-1$, però a $x=2$ cal estudiar els límits laterals.',
      'Prova <code>(x+2)/(x-2)</code> a $x=-1$ i a $x=2$, i <code>(x^2-4)/(x-2)</code> a $x=2$.'
    ],
      rowText('f', 'f(x)', '(x+2)/(x-2)') +
      '<div class="ap-row">' + mini('a', 'punt a', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = enPunto(f, a), S = lados(f, a), R = f.rac;
      var cc = R && anula(R.Q, a) && anula(R.P, a);
      var borde = S.i.kind === 'dom' || S.d.kind === 'dom', U = S.i.kind === 'dom' ? S.d : S.i;
      entorno(S, a);
      var h = step(key('Límit: ') + TD(LIMT('x', nt(a), texify(src))));
      h += step(key('Pas 1. ') + 'Substituïm ' + T('x=' + nt(a)) + ': ' +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6))
          : R ? T('\\dfrac{' + (anula(R.P, a) ? '0' : nt(P.polEval(R.P, a), 4)) + '}{0}') + ', ' + bad(cc ? 'zero dividit entre zero' : 'un nombre dividit entre zero')
            : bad('la funció no està definida en aquest punt')));
      if (isFinite(fa) && (borde ? U.kind === 'fin' && Math.abs(U.v - fa) < 1e-3 : S.iguales && S.i.kind === 'fin' && Math.abs(S.i.v - fa) < 1e-4)) {
        h += step(ok('El límit és directament ') + chip(num(fa, 6)) + ' ' + note('perquè la funció és contínua en aquest punt'));
      } else {
        h += step(key('Pas 2. ') + 'Calculem els límits laterals, donant valors molt pròxims al punt.');
        h += tbl(['x', 'f(x)'], [a - 0.1, a - 0.01, a - 0.001, a + 0.001, a + 0.01, a + 0.1].map(function (x) {
          return { cells: [num(x, 5), T(vt(f(x), 8))], mark: Math.abs(x - a) < 0.002 };
        }));
        h += step(key('Per l\'esquerra: ') + chip(txt(S.i)) + ' \u00b7 ' + key('per la dreta: ') + chip(txt(S.d)));
        h += step(S.iguales
          ? ok('Els límits laterals coincideixen') + ', així que ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v, 6))
          : borde
            ? 'La funció només està definida per un costat, i per aquell costat ' + T(LIMT('x', nt(a) + (S.i.kind === 'dom' ? '^{+}' : '^{-}'), 'f(x)') + '=' + tx(U)) + '.'
            : sinLimite(S));
        if (S.i.kind === 'inf' || S.d.kind === 'inf') {
          var lado = S.i.kind === 'inf' ? -1 : 1, x1 = a + lado * 0.01;
          h += step(key('Com decidir el signe a mà: ') + 'se substitueix un valor molt pròxim al punt i es mira el signe del numerador i del denominador. Amb ' +
            T('x=' + nt(x1, 4)) + ' s\'obté ' + T(vt(f(x1), 4)) + ', així que ' + (lado < 0 ? 'per l’esquerra' : 'per la dreta') +
            ' la funció va cap a ' + T((f(x1) < 0 ? '-' : '+') + INF) + '.');
        } else if (cc) {
          h += step(key('Per fer-ho a mà: ') + 'com que surt zero dividit entre zero, es factoritzen numerador i denominador, se simplifica el factor ' +
            T(xm(a)) + ' i es torna a substituir.');
        }
      }
      var V = borde ? U : (S.iguales ? S.d : null);
      if (V && (V.kind === 'fin' || V.kind === 'inf')) h += destaca(T(LIMT('x', nt(a) + (borde ? (S.i.kind === 'dom' ? '^{+}' : '^{-}') : ''), 'f(x)') + '=' + tx(V)), borde ? 'límit lateral' : 'valor del límit');
      var hueco = !isFinite(fa) && S.iguales && S.i.kind === 'fin';
      h += plotSVG({
        x0: a - 5, x1: a + 5, y0: -10, y1: 10,
        vasym: S.i.kind === 'inf' || S.d.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: isFinite(fa) ? [{ x: a, y: fa, lbl: 'f(' + num(a) + ') = ' + num(fa, 3) }]
          : hueco ? [{ x: a, y: S.d.v, open: true, lbl: 'forat' }] : []
      });
      return h;
    });
  };

  LX.laterales = function (root) {
    var out = shell(root, 'Applet · Límits laterals', [
      'Perquè existeixi el límit en un punt interior del domini és <b>necessari i suficient</b> que existeixin els dos laterals i que coincideixin.',
      'S\'escriuen $\\lim_{x \\to a^{-}}f(x)$ per a l\'esquerra i $\\lim_{x \\to a^{+}}f(x)$ per a la dreta.',
      'Exemple del llibre: a $f(x)=\\dfrac{3}{x+1}$ els laterals a $x=-1$ són $-\\infty$ i $+\\infty$.',
      'Prova <code>3/(x+1)</code> a $x=-1$; <code>abs(x)/x</code> a $x=0$; <code>1/x^2</code> a $x=0$, on sí que coincideixen.'
    ],
      rowText('f', 'f(x)', 'abs(x)/x') +
      '<div class="ap-row">' + mini('a', 'punt a', 0, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var S = lados(f, a), Li = S.i, Ld = S.d;
      entorno(S, a);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' · punt ' + T('x=' + nt(a)));
      h += tbl(['x per l\'esquerra', 'f(x)', 'x per la dreta', 'f(x)'],
        [0.1, 0.01, 0.001, 0.0001].map(function (d) {
          return {
            cells: [num(a - d, 6), T(vt(f(a - d), 6)), num(a + d, 6), T(vt(f(a + d), 6))],
            mark: d === 0.0001
          };
        }));
      h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + chip(txt(Li)));
      h += step(T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + chip(txt(Ld)));
      h += step(S.iguales
        ? (Li.kind === 'fin' ? ok('Existeix el límit') + ' i val ' + T(nt(Ld.v, 6)) + '.'
          : key('Els dos laterals són ') + T(nt(Ld.v)) + ': s’escriu ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(Ld.v)) +
            ', tot i que no és un límit finit.')
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'La funció només està definida per un costat de ' + T(nt(a)) + ': l’únic lateral amb sentit és ' + chip(txt(Li.kind === 'dom' ? Ld : Li)) + '.'
          : sinLimite(S));
      if (S.iguales && (Ld.kind === 'fin' || Ld.kind === 'inf')) h += destaca(T(LIMT('x', nt(a), 'f(x)') + '=' + tx(Ld)), 'els dos límits laterals coincideixen');
      if (Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales) {
        h += step(key('Salt: ') + 'la diferència entre els dos laterals és ' + chip(num(Math.abs(Ld.v - Li.v), 6)) +
          '. ' + note('És una discontinuïtat de salt finit, que veurem en l\'apartat de continuïtat.'));
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -6, y1: 6,
        vasym: Li.kind === 'inf' || Ld.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales
          ? [{ x: a, y: Li.v, open: true, color: '#2a76dd', lbl: 'esquerra' },
             { x: a, y: Ld.v, open: true, color: '#e63946', lbl: 'dreta' }]
          : []
      });
      return h;
    });
  };

  LX.trozos = function (root) {
    var out = shell(root, 'Applet · Funcions definides a trossos', [
      'En una funció a trossos cal preguntar-se sempre el mateix: en aquest punt <b>canvia</b> l\'expressió algebraica?',
      'Si canvia, es calculen els dos laterals fent servir cada branca. Si no canvia, n’hi ha prou amb substituir (sempre que la branca hi estigui definida).',
      'Escriu les dues branques i el punt de tall. Exemple del llibre: <code>x^3-2*x+3</code> si $x\\lt 1$ i <code>3*x-2</code> si $x\\geq1$, on els laterals són $2$ i $1$.',
      'Prova també <code>x^3</code> amb <code>3*x-2</code> a $x=1$, on sí que coincideixen i la funció és contínua.'
    ],
      rowText('f1', 'branca esquerra, per a x < c', 'x^3-2*x+3') +
      rowText('f2', 'branca dreta, per a x ≥ c', '3*x-2') +
      '<div class="ap-row">' + mini('c', 'punt de tall c', 1, 0.5) +
      mini('q', 'un altre punt per consultar', 0, 0.5) + '</div>');

    live(root, out, function () {
      var f1 = parse(val(root, 'f1')), f2 = parse(val(root, 'f2'));
      var c = nv(root, 'c'), q = nv(root, 'q');
      var F = function (x) { return x < c ? f1(x) : f2(x); };
      var Li = lados(f1, c).i, Ld = lados(f2, c).d, fc = enPunto(f2, c);
      var h = step(key('Funció: ') + TD('f(x)=\\begin{cases}' + texify(val(root, 'f1')) + ' & \\text{si } x\\lt ' + nt(c) +
        '\\\\ ' + texify(val(root, 'f2')) + ' & \\text{si } x\\geq ' + nt(c) + '\\end{cases}'));
      h += step(key('En el punt de tall ') + T('x=' + nt(c)) + ' l\'expressió ' + key('sí que canvia') +
        ', així que cal calcular els dos límits laterals amb la branca que correspon a cada costat.');
      h += step(T(LIMT('x', nt(c) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + note('fent servir la branca esquerra') +
        ' \u00b7 ' + T(LIMT('x', nt(c) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + note('fent servir la branca dreta'));
      var ig = Li.kind === Ld.kind && (Li.kind === 'fin' ? Math.abs(Li.v - Ld.v) < 1e-5 : Li.kind === 'inf' && Li.v === Ld.v);
      h += step(ig
        ? ok('Coincideixen') + ', així que ' + T(LIMT('x', nt(c), 'f(x)') + '=' + nt(Ld.v, 6)) + '.'
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'Una de les branques no està definida al costat del punt de tall: només té sentit l’altre lateral.'
          : Li.kind === 'fin' && Ld.kind === 'fin'
            ? bad('No coincideixen') + ', així que no existeix el límit en ' + T('x=' + nt(c)) + '. El salt mesura ' + chip(num(Math.abs(Ld.v - Li.v), 6)) + '.'
            : sinLimite({ i: Li, d: Ld }));
      h += step(key('Valor de la funció al punt de tall: ') + T('f(' + nt(c) + ')=' + vt(fc, 6)) +
        ' ' + note('es pren la branca que inclou l\'igual'));
      var cont = ig && Li.kind === 'fin' && isFinite(fc) && Math.abs(fc - Ld.v) < 1e-5;
      h += step(cont ? ok('La funció és contínua en ') + T('x=' + nt(c)) : bad('La funció no és contínua en ') + T('x=' + nt(c)));
      if (Math.abs(q - c) > 1e-9) {
        var fq = enPunto(q < c ? f1 : f2, q);
        h += step(key('En l\'altre punt ') + T('x=' + nt(q)) + ' l\'expressió ' + key('no canvia') +
          ', per tant n’hi ha prou amb substituir a la branca ' + (q < c ? 'esquerra' : 'dreta') + ': ' +
          (isFinite(fq) ? T('f(' + nt(q) + ')=' + nt(fq, 6)) : bad('la funció no està definida en x = ' + num(q))) + '.');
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
      h += step(note('Blau la branca esquerra, vermella la dreta. Punt buit significa que aquest valor no s\'assoleix; punt ple, que sí.'));
      return h;
    });
  };

  /* =================================================================
     3. ASÍNTOTAS
     ================================================================= */

  function racional(root) {
    var P1 = polParse(val(root, 'P')), Q1 = polParse(val(root, 'Q'));
    if (Math.abs(polLead(Q1)) < 1e-12) throw new Error('el denominador no pot ser nul.');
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
    return R.huecos.map(function (h) { return { x: h.x, y: h.y, open: true, lbl: 'forat' }; });
  }
  /* posición de r(x)/Q(x) (la diferencia con la asíntota) en cada infinito */
  function posicion(r, Q) {
    var rr = r.slice();
    while (rr.length > 1 && Math.abs(rr[0]) < 1e-12) rr.shift();
    if (rr.length === 1 && Math.abs(rr[0]) < 1e-12) return { mas: 0, menos: 0 };
    var s = Math.sign(polLead(rr) / polLead(Q)), dg = polDeg(rr) - polDeg(Q);
    return { mas: s, menos: s * (Math.abs(dg % 2) === 1 ? -1 : 1) };
  }
  function donde(s) { return s > 0 ? 'per damunt' : s < 0 ? 'per sota' : 'sobre la recta (coincideixen)'; }

  LX.asvertical = function (root) {
    var out = shell(root, 'Applet · Asímptotes verticals', [
      'Una funció té una asímptota vertical a $x=c$ si algun dels límits laterals en $c$ és $+\\infty$ o $-\\infty$.',
      'En una funció racional es busquen les <b>arrels del denominador</b>. Si també anul·len el numerador, cal comparar quantes vegades es repeteix el factor en cadascun.',
      'Escriu els coeficients en ordre descendent. Exemple del llibre: $\\dfrac{1-x}{x-2}$ té asímptota vertical a $x=2$.',
      'Prova <code>1,-9</code> entre <code>1,0,-1</code>, que té dues asímptotes verticals, i <code>1,-1</code> entre <code>1,-2,1</code>, on el factor es repeteix.'
    ],
      rowText('P', 'numerador', '-1,1') + rowText('Q', 'denominador', '1,-2'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var h = step(key('Funció: ') + TD(fracRac(R)));
      h += step(key('Pas 1. ') + 'Busquem les arrels del denominador: ' +
        (R.raices.length ? R.raices.map(function (r) { return chip(num(r, 4)); }).join('') : bad('no té arrels reals')));
      if (!R.raices.length) {
        h += step(ok('No hi ha asímptotes verticals') + ', perquè el denominador mai no s\'anul·la.');
        h += plotSVG({ x0: -8, x1: 8, y0: -8, y1: 8, curves: [{ f: f }] });
        return h;
      }
      var ejes = [];
      R.raices.forEach(function (c) {
        var e = enPolo(R.P, R.Q, c), ct = nt(c, 4);
        if (!e.hueco) ejes.push(T('x=' + ct));
        var veces = e.mp > 0
          ? 'El numerador també s’anul·la: el factor ' + T(xm(Math.round(c * 1e4) / 1e4)) + ' apareix ' + e.mp + (e.mp === 1 ? ' vegada' : ' vegades') +
            ' a dalt i ' + e.mq + (e.mq === 1 ? ' vegada' : ' vegades') + ' a baix. '
          : '';
        if (e.hueco) {
          h += step(T('x=' + ct) + ': ' + veces + ok('No hi ha asímptota, sinó un forat') + ' (discontinuïtat evitable): ' +
            T(LIMT('x', ct, 'f(x)') + '=' + nt(e.y, 4)) + '.');
        } else {
          h += step(T('x=' + ct) + ': ' + veces + key(veces ? 'Continua havent-hi asímptota vertical' : 'asímptota vertical') + '. ' +
            T(LIMT('x', ct + '^{-}', 'f(x)') + '=' + signoInf(e.izq)) + ' i ' +
            T(LIMT('x', ct + '^{+}', 'f(x)') + '=' + signoInf(e.der)));
        }
      });
      if (ejes.length) h += destaca(ejes.map(item).join(' '), ejes.length > 1 ? 'asímptotes verticals' : 'asímptota vertical');
      h += step(key('Com es decideix el signe: ') + 'se substitueix un valor molt proper a l’arrel i es mira el signe del numerador i del denominador. No cal calcular res més.');
      h += step(note('Una funció racional pot tenir tantes asímptotes verticals com arrels diferents tingui el denominador, i com a màxim una d’horitzontal. En general, una funció pot tenir com a màxim dues asímptotes horitzontals.'));
      var base = R.xv.concat(R.huecos.map(function (q) { return q.x; }), [0]);
      var lo = Math.min.apply(null, base) - 5, hi = Math.max.apply(null, base) + 5;
      h += plotSVG({ x0: lo, x1: hi, y0: -10, y1: 10, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
      return h;
    });
  };

  LX.ashorizontal = function (root) {
    var out = shell(root, 'Applet · Asímptotes horitzontals', [
      'Una funció té una asímptota horitzontal $y=k$ si $\\lim_{x \\to +\\infty}f(x)=k$ o $\\lim_{x \\to -\\infty}f(x)=k$, amb $k$ finit.',
      'Per saber si la corba queda <b>per sobre o per sota</b> s’estudia el signe de $f(x)-k$ per a valors molt grans, positius i negatius.',
      'Exemple del llibre: $\\dfrac{2x^{2}+1}{x^{2}-3x}$ té l’asímptota $y=2$, per sobre quan $x \\to +\\infty$ i per sota quan $x \\to -\\infty$.',
      'Escriu <code>2,0,1</code> entre <code>1,-3,0</code> per a reproduir-lo.'
    ],
      rowText('P', 'numerador', '2,0,1') + rowText('Q', 'denominador', '1,-3,0'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Funció: ') + TD(fracRac(R)));
      h += step('Graus: numerador ' + key(String(m)) + ' i denominador ' + key(String(k)) + '.');
      if (m > k) {
        h += step(bad('No hi ha asímptota horitzontal') + ', perquè el límit en l\'infinit és infinit. ' +
          note(m === k + 1 ? 'Caldrà buscar una asímptota obliqua.' : 'Hi ha una branca parabòlica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var kk = m === k ? polLead(R.P) / polLead(R.Q) : 0;
      h += destaca(T('y=' + nt(kk, 6)), m === k ? 'asímptota horitzontal: quocient dels coeficients principals' : 'asímptota horitzontal: el denominador té més grau');
      h += tbl(['x', 'f(x)', 'f(x) \u2212 k', 'posició'], [1000, -1000].map(function (x) {
        var d = f(x) - kk;
        return {
          cells: [num(x), T(vt(f(x), 8)), T(vt(d, 8)), Math.abs(d) < 1e-12 ? 'coincideixen' : d > 0 ? 'per damunt' : 'per sota'],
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
        ? key('Posició: ') + 'la funció coincideix amb la recta ' + T('y=' + nt(kk, 6)) + ' en tot el seu domini.'
        : key('Posició de les branques: ') + 'cap a ' + T('+' + INF) + ' la corba queda ' + ok(donde(pos.mas)) +
          ' i cap a ' + T('-' + INF) + ' queda ' + ok(donde(pos.menos)) + ' de l\'asímptota.');
      h += step(key('Pregunta del llibre: ') + 'pot una funció tenir dues asímptotes horitzontals diferents? ' +
        ok('S\u00ed') + ', una cap a cada infinit (una funció racional no, perquè els seus dos límits coincideixen). I tres? ' + bad('No') +
        ', perquè només hi ha dos infinits als quals tendir.');
      h += plotSVG({
        x0: -12, x1: 12, y0: kk - 8, y1: kk + 8,
        hasym: [kk], vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R)
      });
      return h;
    });
  };

  LX.asoblicua = function (root) {
    var out = shell(root, 'Applet · Asímptotes obliqües', [
      'Una funció té asímptota obliqua $y=mx+n$ si $\\lim_{x \\to \\infty}\\dfrac{f(x)}{x}=m\\neq 0$ i $\\lim_{x \\to \\infty}\\left[f(x)-mx\\right]=n$.',
      'En una funció racional apareix exactament quan el grau del numerador és <b>una unitat major</b> que el del denominador.',
      'Exemple del llibre: $\\dfrac{2x^{2}-1}{x+1}$ té asímptota obliqua $y=2x-2$.',
      'Escriu <code>2,0,-1</code> entre <code>1,1</code> per a reproduir-lo. Prova també <code>3,0,2,0</code> entre <code>1,0,-9</code>.'
    ],
      rowText('P', 'numerador', '2,0,-1') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Funció: ') + TD(fracRac(R)));
      h += step('Graus: numerador ' + key(String(m)) + ' i denominador ' + key(String(k)) + '.');
      if (m !== k + 1) {
        h += step(bad('No hi ha asímptota obliqua') + '. ' + note(m <= k
          ? 'Amb el grau del numerador menor o igual hi ha asímptota horitzontal, no obliqua.'
          : 'Amb una diferència de graus més gran que u apareix una branca parabòlica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var dv = polDiv(R.P, R.Q), mm = dv.q[0], nn = dv.q.length > 1 ? dv.q[1] : 0;
      var pos = posicion(dv.r, R.Q), recta = polTex([mm, nn]);
      h += step(key('Pas 1. ') + T(LIMT('x', INF, '\\dfrac{f(x)}{x}') + '=' + nt(mm, 6)) + ', així que ' +
        chip(T('m=' + nt(mm, 6))) + ' ' + note('diferent de zero, així que sí que existeix l\'asímptota'));
      h += step(key('Pas 2. ') + T(LIMT('x', INF, '\\left[f(x)-mx\\right]') + '=' + nt(nn, 6)) + ', així que ' +
        chip(T('n=' + nt(nn, 6))));
      h += destaca(T('y=' + recta), 'asímptota obliqua: coincideix amb el quocient de la divisió de polinomis');
      if (pos.mas === 0) {
        h += step('La divisió és exacta: la funció coincideix amb la recta ' + T('y=' + recta) + ' excepte en els punts on s’anul·la el denominador.');
      } else {
        h += step(key('Via alternativa molt útil: ') + 'en dividir, ' +
          T('f(x)=' + recta + '+\\dfrac{' + polTex(dv.r) + '}{' + polTex(R.Q) + '}') +
          '. La fracció del residu tendeix a zero, per tant la funció s’assembla cada cop més a la recta.');
        h += step(key('Posició: ') + 'cap a ' + T('+' + INF) + ' la corba queda ' + donde(pos.mas) +
          ' i cap a ' + T('-' + INF) + ' queda ' + donde(pos.menos) + '.');
      }
      h += plotSVG({
        x0: -12, x1: 12, y0: -25, y1: 25,
        vasym: R.xv, oasym: [{ m: mm, n: nn }],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('La recta morada és l’asímptota obliqua i les vermelles les verticals.'));
      return h;
    });
  };

  LX.ramas = function (root) {
    var out = shell(root, 'Applet · Branques infinites i classificació', [
      'A la gràfica d\'una funció hi poden haver trams en els quals la funció s\'allunya indefinidament: són les <b>branques infinites</b>.',
      'Si una branca infinita s\'apropa indefinidament a una recta, aquesta recta és una <b>asímptota</b> i la branca és <b>asimptòtica</b>. Si no s\'acosta a cap recta, és una <b>branca parabòlica</b>.',
      'L\'applet analitza una funció racional i classifica totes les seves asímptotes d\'una vegada.',
      'Casos per provar: <code>1,0</code> entre <code>1,-1</code>; <code>2,0,-1</code> entre <code>1,1</code>; <code>1,0,0,0</code> entre <code>1,1</code>.'
    ],
      rowText('P', 'numerador', '1,0,0,0') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Funció: ') + TD(fracRac(R)));
      var rows = [];
      rows.push(['Verticals', R.xv.length ? R.xv.map(function (c) { return T('x=' + nt(c, 4)); }).join(' \u00b7 ') : 'cap']);
      if (R.huecos.length) rows.push(['Forats (evitables)', R.huecos.map(function (q) { return T('\\left(' + nt(q.x, 4) + ';\\ ' + nt(q.y, 4) + '\\right)'); }).join(' \u00b7 ')]);
      var hk = m < k ? 0 : m === k ? polLead(R.P) / polLead(R.Q) : null;
      rows.push(['Horitzontal', hk === null ? 'cap' : T('y=' + nt(hk, 6))]);
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        rows.push(['Obliqua', T('y=' + polTex([oas.m, oas.n]))]);
      } else rows.push(['Obliqua', 'cap']);
      rows.push(['Branca parabòlica', m > k + 1 ? 'Sí, perquè la diferència de graus és ' + (m - k) : 'no']);
      h += tbl(['Tipus', 'Resultat'], rows.map(function (r) { return { cells: r }; }));
      h += step(key('Regla d\'or: ') + 'una funció racional ' + key('no') +
        ' pot tenir alhora asímptota horitzontal i obliqua, perquè les dues descriuen el mateix comportament en l\'infinit i només pot haver-hi un.');
      h += step(note('Quan la diferència de graus és dos o més, la funció creix més de pressa que qualsevol recta: la branca no s\'enganxa a cap, i per això es diu parabòlica.'));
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
    var out = shell(root, 'Applet · Les tres condicions de continuïtat', [
      'Una funció és contínua a $x=a$ si es compleixen <b>les tres</b> condicions: existeix $f(a)$, existeix $\\lim_{x \\to a}f(x)$ (finit) i, a més, coincideixen.',
      'L\'applet comprova les tres per separat, perquè vegis exactament quina falla.',
      'Prova <code>x^2</code> a $x=2$, contínua; <code>(x^2-1)/(x-1)</code> a $x=1$, sense valor; <code>1/x</code> a $x=0$, amb asímptota.',
      'Idea intuïtiva: una funció és contínua en un interval si es pot dibuixar sense aixecar el llapis del paper.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + '</div>');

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
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' · punt ' + T('x=' + nt(a)));
      if (borde) h += step(note('La funció només està definida a un costat de ' + T('x=' + nt(a)) + ': aquí n’hi ha prou amb el límit lateral per aquell costat (continuïtat lateral).'));
      var porque = Li.kind === 'inf' || Ld.kind === 'inf' ? ', perquè algun lateral és infinit'
        : Li.kind === 'osc' || Ld.kind === 'osc' ? ', perquè la funció oscil·la' : ', perquè els laterals no coincideixen';
      h += tbl(['Condició', 'Resultat'], [
        { cells: ['Existeix f(a)', existeF ? ok('Sí, val ' + num(fa, 6)) : bad('No, la funció no està definida aquí')] },
        { cells: ['Existeix el límit', existeL ? ok('Sí, val ' + num(L, 6)) : bad('No' + porque)] },
        { cells: ['Coincideixen', coincide ? ok('S\u00ed') : bad('No')], mark: true }
      ]);
      h += step(coincide
        ? key('Conclusió: ') + ok('la funció és contínua en ') + T('x=' + nt(a))
        : key('Conclusió: ') + bad('la funció és discontínua en ') + T('x=' + nt(a)));
      if (!coincide) {
        var tipo = (Li.kind === 'inf' || Ld.kind === 'inf') ? 'salt infinit'
          : existeL ? 'evitable' : (Li.kind === 'osc' || Ld.kind === 'osc') ? 'essencial (oscil·lant)' : 'salt finit';
        h += step(key('Tipus de discontinuïtat: ') + chip(tipo) + '. ' +
          (tipo === 'evitable' ? note('S’anomena evitable perquè n’hi hauria prou amb definir (o redefinir) ' + T('f(' + nt(a) + ')=' + nt(L, 6)) + ' per a arreglar-la.')
            : tipo === 'salt finit' ? note('El salt mesura ' + num(Math.abs(Ld.v - Li.v), 6) + ' unitats.')
            : tipo === 'salt infinit' ? note('Hi ha una asímptota vertical en aquest punt.')
            : note('No tendeix a cap valor.')));
      }
      h += step(note('Que un límit existeixi no garanteix la continuïtat. Calen les tres condicions, i la tercera és la que les uneix.'));
      h += plotSVG({
        x0: a - 4, x1: a + 4,
        y0: (existeL ? L : 0) - 6, y1: (existeL ? L : 0) + 6,
        vasym: (Li.kind === 'inf' || Ld.kind === 'inf') ? [a] : [],
        curves: [{ f: f }],
        points: existeL ? [{ x: a, y: L, open: !coincide, lbl: coincide ? 'contínua' : 'forat' }] : []
      });
      return h;
    });
  };

  LX.discontinuidad = function (root) {
    var out = shell(root, 'Applet · Tipus de discontinuïtat', [
      'Hi ha tres tipus. <b>Evitable</b>: existeix el límit (finit), però no coincideix amb $f(a)$ o la funció no hi està definida.',
      '<b>Salt finit</b>: existeixen els dos laterals, són finits, però diferents. <b>Salt infinit</b>: algun lateral és infinit, és a dir, hi ha asímptota vertical.',
      'Tria el tipus i l\'applet construeix un exemple, el dibuixa i explica per què pertany a aquesta categoria.',
      'Repte: en l\'evitable, digues quin valor caldria assignar per arreglar-la. És la pregunta típica d\'examen.'
    ],
      '<div class="ap-row">' + sel('t', 'tipus', [['ev', 'evitable'], ['sf', 'salt finit'], ['si', 'salt infinit']], 'ev') +
      mini('a', 'punt a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), a = nv(root, 'a');
      var h = '', f, L, pts = [], vas = [];
      var corte = a < 0 ? '\\left(' + nt(a) + '\\right)' : nt(a);
      if (t === 'ev') {
        f = function (x) { return Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a); };
        L = 2 * a;
        var num2 = a === 0 ? 'x^{2}' : 'x^{2}-' + nt(a * a);
        h += step(key('Exemple: ') + TD('f(x)=\\dfrac{' + num2 + '}{' + xm(a) + '}'));
        h += step('En substituir surt ' + T('\\dfrac{0}{0}') + '. Factoritzant, ' +
          T(a === 0 ? '\\dfrac{x\\cdot x}{x}=x' : '\\dfrac{\\left(' + xm(a) + '\\right)\\left(' + xm(-a) + '\\right)}{' + xm(a) + '}=' + xm(-a)) + '.');
        h += step(key('El límit existeix') + ' i val ' + chip(num(L, 4)) + ', però la funció ' + bad('no està definida') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(key('S\'evita ') + 'definint ' + T('f(' + nt(a) + ')=' + nt(L, 4)) +
          '. ' + note('D\'aquí el nom: la discontinuïtat desapareix amb un sol retoc.'));
        pts = [{ x: a, y: L, open: true, lbl: 'forat a ' + num(L, 3) }];
      } else if (t === 'sf') {
        f = function (x) { return x < a ? x * x - 1 : -x + 4; };
        var Li = a * a - 1, Ld = -a + 4;
        h += step(key('Exemple: ') + TD('f(x)=\\begin{cases}x^{2}-1 & \\text{si } x\\lt ' + nt(a) +
          '\\\\ -x+4 & \\text{si } x\\geq ' + nt(a) + '\\end{cases}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=' + nt(Li, 4)) + ' i ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=' + nt(Ld, 4)));
        if (Math.abs(Ld - Li) < 1e-9) {
          h += step(ok('Amb aquest valor de a no hi ha salt') + ': els dos laterals coincideixen i la funció és contínua. Prova un altre valor.');
        } else {
          h += step(key('Els dos laterals existeixen i són finits, però ') + bad('diferents') +
            ', així que no existeix el límit. El salt mesura ' + chip(num(Math.abs(Ld - Li), 4)) + ' unitats.');
          h += step(note('Aquest tipus no es pot arreglar tocant un sol valor: el forat no és un punt, és un graó.'));
        }
        pts = [{ x: a, y: Li, open: Math.abs(Ld - Li) > 1e-9, color: '#2a76dd' }, { x: a, y: Ld, color: '#e63946' }];
      } else {
        f = function (x) { return 1 / (x - a); };
        h += step(key('Exemple: ') + TD('f(x)=\\dfrac{1}{' + xm(a) + '}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=-' + INF) + ' i ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=+' + INF));
        h += step(key('Almenys un límit lateral és infinit') + ', així que hi ha una ' + chip('asímptota vertical') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(note('Aquí la funció no dóna un salt: s\'escapa. És la discontinuïtat més violenta de les tres.'));
        vas = [a];
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -8, y1: 8,
        vasym: vas, curves: [{ f: f }], points: pts
      });
      h += step(key('Resum per a l\'examen: ') + 'primer mira si els laterals són infinits, i si ho són, és salt infinit. Si són finits i diferents, salt finit. Si són finits i iguals però no coincideixen amb el valor, evitable.');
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
    var out = shell(root, 'Applet · Continuïtat de funcions elementals', [
      'Cada família de funcions té la seva regla. Les <b>polinòmiques</b> són contínues en tot $\\mathbb{R}$. Les <b>racionals</b> fallen on s\'anul·la el denominador.',
      'Les <b>arrels d’índex parell</b> no existeixen on el radicand és negatiu. Les <b>exponencials</b> són contínues on ho és el seu exponent.',
      'Les <b>logarítmiques</b> només existeixen on l’argument és positiu. De les trigonomètriques bàsiques, només la tangent té discontinuïtats.',
      'Tria la família (es carrega un exemple que pots canviar) i l’applet determina on és contínua, amb la figura corresponent.'
    ],
      '<div class="ap-row">' + sel('t', 'família', [
        ['pol', 'polinòmica'], ['rac', 'racional'], ['raiz', 'arrel quadrada'],
        ['exp', 'exponencial'], ['log', 'logar\u00edtmica']
      ], 'rac') + '</div>' +
      rowText('f', 'funció', '(1-x)/(x-2)'));

    var fam = root.querySelector('[data-role="t"]'), fun = root.querySelector('[data-role="f"]');
    var carga = function () { fun.value = FAMILIA[fam.value]; };
    fam.addEventListener('input', carga);
    fam.addEventListener('change', carga);

    live(root, out, function () {
      var t = val(root, 't'), src = val(root, 'f'), f = parse(src);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)));
      var msg = {
        pol: ['Les funcions polinòmiques són contínues en ' + T('\\mathbb{R}') + '.',
              'No hi ha cap punt problemàtic: sumes i productes de contínues continuen sent contínues.'],
        rac: ['Les racionals no són contínues on s\'anul·la el denominador.',
              'Iguala el denominador a zero i resol: aquests punts queden fora del domini.'],
        raiz: ['Amb índex parell, la funció no existeix on el radicand és negatiu.',
               'Resol la inequació «radicand més gran o igual que zero». Amb índex senar no hi ha cap restricció.'],
        exp: ['Les exponencials són contínues on ho és l’exponent; si aquest és un polinomi, en tot ' + T('\\mathbb{R}') + '.',
              'La potència de base positiva sempre existeix quan existeix l’exponent.'],
        log: ['Les logarítmiques només existeixen on l’argument és positiu.',
              'Resol la inequació «argument més gran que zero», amb desigualtat estricta.']
      }[t];
      var s = window.mxAlias(src).replace(/\s/g, '');
      var ok1 = { pol: !/sqrt|cbrt|ln|log|exp|abs|sin|sen|cos|tan|\/\(?[^\d]*x/.test(s), rac: !!(f.rac), raiz: /sqrt/.test(s),
        exp: /exp|e\^|\d\^\(?[^\d]*x/.test(s), log: /ln|log/.test(s) }[t];
      if (!ok1) h += warnStep('La funció escrita no sembla de la família triada: la regla que es mostra és la d’aquella família, però el domini es calcula per a la teva funció.');
      h += step(key('Regla de la família: ') + msg[0]);
      h += step(key('Com s\'aplica: ') + msg[1]);
      var D = dominio(f, src);
      h += destaca(T(dominioTex(D)), 'és contínua en aquest conjunt' + (f.rac ? '' : ' ' + (D.lim === 200 ? '(estudiat entre −200 i 200)' : '(estudiat entre −10 i 10)')));
      if (D.recortado) h += warnStep('Fora de la finestra el domini es torna a interrompre (per exemple, perquè es repeteix periòdicament): aquí només apareixen els intervals estudiats.');
      if (D.puntos.length) h += step(key('Punts exclosos: ') + D.puntos.map(function (v) { return chip('x = ' + num(v, 3)); }).join(''));
      h += step(key('Exemples del llibre: ') + T('\\dfrac{1-x}{x-2}') + ' és contínua en ' +
        T('\\mathbb{R}-\\left\\{2\\right\\}') + '; ' + T('\\sqrt{x+1}') + ' en ' + T('\\left[-1;\\ +' + INF + '\\right)') +
        '; ' + T('\\log(x+3)') + ' en ' + T('\\left(-3;\\ +' + INF + '\\right)') + '.');
      var vas = D.puntos.filter(function (c) { return Math.abs(f(c - 1e-6)) > 1e3 || Math.abs(f(c + 1e-6)) > 1e3; });
      h += plotSVG({ x0: -10, x1: 10, y0: -8, y1: 8, vasym: vas, curves: [{ f: f }] });
      return h;
    });
  };

  LX.bolzano = function (root) {
    var out = shell(root, 'Applet · Teorema de Bolzano', [
      'Si $f$ és contínua en un interval tancat $[a,b]$ i pren <b>signes diferents</b> als extrems, llavors existeix almenys un punt interior on val zero.',
      'És el <b>teorema de Bolzano</b>, i la seva utilitat pràctica és enorme: permet localitzar solucions d\'equacions que no se saben resoldre.',
      'Escriu la funció i l’interval. Exemples: <code>x^3-x-1</code> a $[1,2]$; <code>x^2-2</code> a $[1,2]$; <code>exp(x)-3</code> a $[0,2]$. Prova <code>1/x</code> a $[-1,1]$: es pot aplicar?',
      'L\'applet aplica el mètode de bisecció, que és la demostració del teorema convertida en algorisme.'
    ],
      rowText('f', 'f(x)', 'x^3-x-1') +
      '<div class="ap-row">' + mini('a', 'extrem a', 1, 0.5) + mini('b', 'extrem b', 2, 0.5) +
      mini('k', 'passos de bisecció', 8) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), b = nv(root, 'b');
      var kk = window.MX.leeEntero(root.querySelector('[data-role="k"]'), 1, 20), f = parse(src);
      if (!(a < b)) throw new Error('l\'extrem a ha de ser més petit que b.');
      var fa = f(a), fb = f(b);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' en ' + T('\\left[' + nt(a) + ';\\ ' + nt(b) + '\\right]'));
      h += step(T('f(' + nt(a) + ')=' + vt(fa, 6)) + ' i ' + T('f(' + nt(b) + ')=' + vt(fb, 6)));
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
        h += step(bad('No es pot aplicar') + ': la funció no és contínua (ni tan sols està definida) a ' + T('x=' + nt(malo, 4)) +
          ', que pertany a l’interval. ' + note('La continuïtat és una hipòtesi imprescindible del teorema.'));
        /* solo hay asíntota si la función se dispara; un hueco evitable se marca con un punto vacío */
        var polo = Math.abs(f(malo - 1e-6)) > 1e3 || Math.abs(f(malo + 1e-6)) > 1e3;
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], vasym: polo ? [malo] : [] });
        return h;
      }
      if (fa === 0 || fb === 0) {
        h += step(ok('Un extrem ja és solució') + ': ' + T('f(' + nt(fa === 0 ? a : b) + ')=0') +
          '. El teorema demana signes estrictament diferents, però aquí no cal.');
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], points: [{ x: fa === 0 ? a : b, y: 0 }] });
        return h;
      }
      if (!(fa * fb < 0)) {
        h += step(bad('No es compleix la hipòtesi') + ': els dos valors tenen el mateix signe, així que el teorema ' +
          key('no diu res') + '. ' + note('Compte: això no significa que no hi hagi solució, només que aquest teorema no la garanteix.'));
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
        h += step(bad('Atenció') + ': la funció no és contínua a l’interval (es dispara a prop de ' + T('x=' + nt(c, 4)) + '), així que el teorema no es pot aplicar.');
        return h;
      }
      h += step(ok('Els signes són diferents') + ' i ' + T('f') + ' és contínua a l’interval, per tant existeix almenys un punt ' +
        T('c\\in\\left(' + nt(a) + ';\\ ' + nt(b) + '\\right)') + ' amb ' + T('f(c)=0') + '.');
      h += tbl(['Pas', 'a', 'b', 'punt mitjà', 'f del punt mitjà'], rows);
      h += exacta !== null
        ? destaca(T('c=' + nt(exacta, 8)), 'solució exacta')
        : destaca(T('c\\approx ' + nt(c, 8)), 'solució aproximada, amb un error menor que ' + num((hi - lo) / 2, 8));
      h += step(note('Cada pas divideix l\'interval per dos, així que l\'error es redueix a la meitat. Amb vint passos l\'interval inicial s\'ha dividit per més d\'un milió.'));
      h += step(key('Aquí s\'ajunten dos temes: ') + 'la fita d\'error del tema de nombres reals i la continuïtat d\'aquest. La bisecció no dona el valor exacte, dona un valor amb ' + key('error fitat') + '.');
      h += plotSVG({
        x0: a - 0.5, x1: b + 0.5, y0: Math.min(fa, fb) - 2, y1: Math.max(fa, fb) + 2,
        hasym: [0], curves: [{ f: f }],
        points: [{ x: c, y: 0, lbl: 'c \u2248 ' + num(c, 5) }]
      });
      return h;
    });
  };

  LX.resumen = function (root) {
    var out = shell(root, 'Applet · Estudi complet d\'una funció racional', [
      'Applet de síntesi: reuneix tot el tema en una sola anàlisi. Domini, límits en l\'infinit, límits en els punts problemàtics, asímptotes i continuïtat.',
      'Escriu els coeficients del numerador i del denominador en ordre descendent.',
      'Casos recomanats: <code>2,0,1</code> entre <code>1,-3,0</code>; <code>1,0,-9</code> entre <code>1,0,-1</code>; <code>1,0,-4</code> entre <code>1,-3,2</code>.',
      'És exactament el guió que es demana en un examen. Fes-lo servir per autocorregir-te després de fer-ho a mà.'
    ],
      rowText('P', 'numerador', '1,0,-9') + rowText('Q', 'denominador', '1,0,-1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = R.raices;
      var h = step(key('Funció: ') + TD(fracRac(R)));
      var dom = '\\mathbb{R}' + (roots.length ? '-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(';\\ ') + '\\right\\}' : '');
      h += step(key('1. Domini: ') + T(dom));
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      h += step(key('2. Límits a l\'infinit: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' i ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)));
      h += step(key('3. Asímptotes verticals: ') + (R.vas.length
        ? R.vas.map(function (v) {
            return chip('x = ' + num(v.x, 4) + ' (' + (v.e.izq < 0 ? '\u2212\u221E' : '+\u221E') + ' | ' + (v.e.der < 0 ? '\u2212\u221E' : '+\u221E') + ')');
          }).join('')
        : ok('cap')));
      var hor = m < k ? 0 : (m === k ? polLead(R.P) / polLead(R.Q) : null);
      h += step(key('4. Asímptota horitzontal: ') + (hor !== null ? chip(T('y=' + nt(hor, 6))) : ok('cap')));
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        h += step(key('5. Asímptota obliqua: ') + chip(T('y=' + polTex([oas.m, oas.n]))));
      } else {
        h += step(key('5. Asímptota obliqua: ') + (m > k + 1
          ? note('cap, però hi ha branca parabòlica perquè la diferència de graus és ' + (m - k))
          : ok('cap')));
      }
      h += step(key('6. Continuïtat: ') + 'contínua en tot el seu domini, ' + T(dom) + '.');
      h += step(key('7. Discontinuïtats: ') +
        R.vas.map(function (v) { return chip('salt infinit a x = ' + num(v.x, 4)); }).join('') +
        R.huecos.map(function (q) { return chip('evitable a x = ' + num(q.x, 4) + ' (forat a y = ' + num(q.y, 4) + ')'); }).join('') +
        (!roots.length ? ok('cap') : ''));
      h += plotSVG({
        x0: -12, x1: 12, y0: -20, y1: 20, H: 330,
        vasym: R.xv, hasym: hor !== null ? [hor] : [], oasym: oas ? [oas] : [],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('Vermell, asímptotes verticals. Verd, horitzontal. Lila, obliqua. Compara sempre la gràfica amb els teus càlculs: si no encaixen, un dels dos està malament.'));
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
          node.innerHTML = P.errBox('l\'applet «' + k + '» no ha pogut iniciar-se: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = P.errBox('no existeix cap applet amb la clau «' + k +
          '» en el mòdul d\'ampliació.');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.LIMX = { applets: LX };
})();
