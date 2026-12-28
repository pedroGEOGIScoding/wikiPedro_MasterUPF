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
      n.innerHTML = '<div class="ap-err">Avís: falta lim-applets.js. Feu-ho clic abans d\'aquest mòdul.</div>';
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

  /* =================================================================
     1. CONCEPTO DE LÍMITE
     ================================================================= */

  LX.definicion = function (root) {
    var out = shell(root, 'Applet · Idea intuïtiva de límit', [
      'Un límit és aquell lloc al qual, si no arribem, serem capaços d\'acostar-nos tot el que vulguem.',
      'L\'applet construeix les dues taules del llibre: apropant-se al punt per la <b>dreta</b> i per la <b>esquerra</b>.',
      'Escriu la funció amb <code>x</code>. Exemples: <code>x^2-3</code> a $x=2$; <code>(x^2-1)/(x-1)</code> a $x=1$; <code>sin(x)/x</code> a $x=0$.',
      'Fonamental: el límit parla dels <b>al voltant</b> del punt. La funció pot no existir aquí i tenir límit perfectament.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += step(key('Acostant-nos per la dreta, amb valors majors que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], hs.map(function (d) {
        return { cells: [num(a + d, 6), T(nt(f(a + d), 8))], mark: d === 0.0001 };
      }));
      h += step(key('Acostant-nos per l\'esquerra, amb valors menors que ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], hs.map(function (d) {
        return { cells: [num(a - d, 6), T(nt(f(a - d), 8))], mark: d === 0.0001 };
      }));
      var Ld = limitAt(f, a, '+'), Li = limitAt(f, a, '-');
      var fa = f(a);
      h += step(key('Límit de la dreta: ') + chip(num(Ld.v, 6)) + ' \u00b7 ' +
        key('per l\'esquerra: ') + chip(num(Li.v, 6)));
      var coincide = Ld.kind === 'fin' && Li.kind === 'fin' && Math.abs(Ld.v - Li.v) < 1e-4;
      h += step(coincide
        ? ok('Els dos coincideixen') + ', després existeix el límit i val ' + chip(num((Ld.v + Li.v) / 2, 6)) +
          ': ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt((Ld.v + Li.v) / 2, 6))
        : bad('Els dos no coincideixen') + ', luego ' + key('no existeix') + ' el límit en aquest punt.');
      h += step(key('Valor de la funció en el punt: ') +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('la funció no està definida en ' + num(a))) +
        '. ' + note('El límit i el valor són coses diferents: comparals.'));
      var span = Math.max(2, Math.abs(a) + 2);
      h += plotSVG({
        x0: a - span / 2, x1: a + span / 2,
        y0: (coincide ? Ld.v : 0) - span, y1: (coincide ? Ld.v : 0) + span,
        curves: [{ f: f }],
        points: coincide ? [{ x: a, y: Ld.v, open: !isFinite(fa), lbl: isFinite(fa) ? 'f(' + num(a) + ')' : 'hueco' }] : []
      });
      return h;
    });
  };

  LX.epsilondelta = function (root) {
    var out = shell(root, 'Applet · La definició rigorosa', [
      'La definició formal diu: $\\lim_{x \\to a}f(x)=L$ si per a tot $\\varepsilon>0$ existeix un $\\delta>0$ tal que, si $0<\\left|x-a\\right|<\\delta$, llavors $\\left|f(x)-L\\right|<\\varepsilon$.',
      'En llenguatge pla: per estreta que sigui la banda horitzontal d\'alçada $\\varepsilon$ al voltant de $L$, sempre puc trobar una banda vertical d\'amplada $\\delta$ al voltant de $a$ on la funció no s\'escapa.',
      'Mou $\\varepsilon$ i observa quant s\'ha d\'estrènyer $\\delta$. L\'applet calcula el major $\\delta$ que serveix.',
      'Exemple del llibre: per a $\\lim_{x \\to 1}(2x+3)=5$ només cal prendre $\\delta<\\dfrac{\\varepsilon}{2}$.'
    ],
      rowText('f', 'f(x)', '2*x+3') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + mini('eps', 'epsilon', 0.4, 0.05) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), eps = nv(root, 'eps'), f = parse(src);
      if (!(eps > 0)) throw new Error('epsilon ha de ser un número positiu.');
      var L = limitAt(f, a, '+').v;
      if (!isFinite(L)) throw new Error('en aquest punt el límit no és finit, i la definició que estem usant exigeix que ho sigui.');
      /* mayor delta por barrido */
      var d = 0, dmax = 3, sT = dmax / 2000, x, bad2 = false;
      for (d = sT; d <= dmax; d += sT) {
        bad2 = false;
        for (var j = 1; j <= 40; j++) {
          x = a - d + 2 * d * j / 41;
          if (Math.abs(x - a) < 1e-12) continue;
          var v = f(x);
          if (!isFinite(v) || Math.abs(v - L) >= eps) { bad2 = true; break; }
        }
        if (bad2) break;
      }
      var delta = Math.max(sT, d - sT);
      var h = step(key('Límit: ') + TD(LIMT('x', nt(a), texify(src)) + '=' + nt(L, 6)));
      h += step(key('Banda horitzontal: ') + T('\\left|f(x)-' + nt(L, 4) + '\\right|<' + nt(eps) +
        '\\ \\Longleftrightarrow\\ f(x)\\in\\left(' + nt(L - eps, 4) + ',\\ ' + nt(L + eps, 4) + '\\right)'));
      h += step(key('Major banda vertical que serveix: ') + chip('\u03B4 \u2248 ' + num(delta, 4)) + ', és a dir ' +
        T('x\\in\\left(' + nt(a - delta, 4) + ',\\ ' + nt(a + delta, 4) + '\\right)') + ' llevant el propi punt.');
      h += step(key('Interpretació: ') + 'com això es pot fer per a ' + key('cualquier') + ' epsilon, per petit que sigui, queda demostrat que el límit és ' + T(nt(L, 6)) + '.');
      h += step('Prova a dividir epsilon entre deu i observa què li ocorre a delta. ' +
        note('Aquesta dependència és el cor de la definició.'));
      var span = Math.max(delta * 3, 1);
      h += plotSVG({
        x0: a - span, x1: a + span, y0: L - eps * 4, y1: L + eps * 4,
        hasym: [L - eps, L + eps], vasym: [],
        curves: [{ f: f }],
        points: [{ x: a, y: L, lbl: 'L = ' + num(L, 4) }]
      });
      h += step(note('Les dues rectes verdes marquen la banda d\'altura epsilon. La funció no se\'n surt en el tram calculat.'));
      return h;
    });
  };

  /* =================================================================
     2. LÍMITE EN EL INFINITO Y EN UN PUNTO
     ================================================================= */

  LX.liminf = function (root) {
    var out = shell(root, 'Applet · Límit d\'una funció a l\'infinit', [
      'Si considerem l\'expressió de $f(x)$ com el terme general d\'una successió, el límit de la funció quan $x$ tendeix a infinit coincideix amb el límit de la successió.',
      'Per això tot l\'après amb successions es reutilitza aquí, amb una novetat: ara també podem anar cap a $-\\infty$.',
      'Exemples del llibre: <code>2/x</code> tendeix a $0$ pels dos costats; <code>(4x^3+2x)/(x^3-7)</code> tendeix a $4$ pels dos costats.',
      'Proveu també <code>x^3</code>, on els dos límits són diferents, i <code>exp(x)</code>, molt asimètrica.'
    ], rowText('f', 'f(x)', '(4*x^3+2*x)/(x^3-7)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)));
      h += tbl(['x', 'f(x)'], [-100000, -1000, -10, 10, 1000, 100000].map(function (x) {
        return { cells: [num(x), T(nt(f(x), 8))], mark: Math.abs(x) === 100000 };
      }));
      h += step(key('Cap a més infinit: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + nt(Lp.v, 6)) +
        ' ' + chip(num(Lp.v, 6)));
      h += step(key('Cap a menys infinit: ') + T(LIMT('x', '-' + INF, 'f(x)') + '=' + nt(Lm.v, 6)) +
        ' ' + chip(num(Lm.v, 6)));
      h += step(Lp.kind === 'fin' && Lm.kind === 'fin' && Math.abs(Lp.v - Lm.v) < 1e-4
        ? ok('Els dos límits coincideixen') + ', després hi ha una sola asímptota horitzontal, ' +
          T('y=' + nt(Lp.v, 6)) + '.'
        : note('Els dos límits són diferents o no són finits: estudia amb cura cada costat per separat.'));
      h += step(key('Truc pràctic: ') + 'amb quocients de polinomis no fa falta substituir. Basta comparar els graus, exactament com amb les successions.');
      var lo = isFinite(Lp.v) && isFinite(Lm.v) ? Math.min(Lp.v, Lm.v) - 5 : -8;
      var hi = isFinite(Lp.v) && isFinite(Lm.v) ? Math.max(Lp.v, Lm.v) + 5 : 8;
      h += plotSVG({
        x0: -12, x1: 12, y0: lo, y1: hi,
        hasym: [isFinite(Lp.v) ? Lp.v : null, isFinite(Lm.v) ? Lm.v : null].filter(function (v) { return v !== null; }),
        curves: [{ f: f }]
      });
      return h;
    });
  };

  LX.limpunto = function (root) {
    var out = shell(root, 'Applet · Límit d\'una funció en un punt', [
      'El procediment del llibre té dos passos. Primer es <b>substitueix</b> el punt a la funció. Si surt un número, aquest és el límit.',
      'Si sortiu infinit, cal calcular els <b>límits laterals</b> per a saber el signe de cada costat. I si surt zero partit zero, cal factoritzar.',
      'Exemple del llibre: $f(x)=\\dfrac{x+2}{x-2}$ dóna $-\\tfrac{1}{3}$ a $x=-1$, però a $x=2$ cal estudiar els laterals.',
      'Proveu <code>(x+2)/(x-2)</code> a $x=-1$ i a $x=2$, i <code>(3x-1)/(x^2-2x+3)</code> a $x=1$.'
    ],
      rowText('f', 'f(x)', '(x+2)/(x-2)') +
      '<div class="ap-row">' + mini('a', 'punt a', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = f(a);
      var h = step(key('Límit: ') + TD(LIMT('x', nt(a), texify(src))));
      h += step(key('Pas 1. ') + 'Substituïm ' + T('x=' + nt(a)) + ': ' +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('surt una expressió sense sentit, del tipus zero partit zero o una cosa partida zero')));
      var Ld = limitAt(f, a, '+'), Li = limitAt(f, a, '-');
      if (isFinite(fa)) {
        h += step(ok('El límit és directament ') + chip(num(fa, 6)) + ' ' +
          note('perquè la funció és contínua en aquest punt'));
      } else {
        h += step(key('Pas 2. ') + 'Calculem els límits laterals, donant valors molt pròxims al punt.');
        h += tbl(['x', 'f(x)'], [a - 0.1, a - 0.01, a - 0.001, a + 0.001, a + 0.01, a + 0.1].map(function (x) {
          return { cells: [num(x, 5), T(nt(f(x), 8))], mark: Math.abs(x - a) < 0.002 };
        }));
        h += step(key('Per l\'esquerra: ') + chip(num(Li.v, 6)) + ' \u00b7 ' +
          key('per la dreta: ') + chip(num(Ld.v, 6)));
        var iguales = Li.kind === Ld.kind &&
          ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) ||
           (Li.kind === 'inf' && (Li.v > 0) === (Ld.v > 0)));
        h += step(iguales
          ? ok('Els laterals coincideixen') + ', luego ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(Ld.v, 6))
          : bad('Els laterals són diferents') + ', luego ' + key('no existeix') + ' el límit en ' + T('x=' + nt(a)) +
            '. ' + note('Així i tot sabem perfectament què fa la funció a cada costat.'));
        h += step(key('Com decidir el signe a mà: ') + 'se substitueix un valor molt pròxim al punt i es mira el signe del numerador i del denominador. Amb ' +
          T('x=' + nt(a - 0.01, 4)) + ' s\'obté ' + T(nt(f(a - 0.01), 4)) + ', després per l\'esquerra la funció va cap a ' +
          (f(a - 0.01) < 0 ? T('-' + INF) : T('+' + INF)) + '.');
      }
      h += plotSVG({
        x0: a - 5, x1: a + 5, y0: -10, y1: 10,
        vasym: isFinite(fa) ? [] : [a],
        curves: [{ f: f }],
        points: isFinite(fa) ? [{ x: a, y: fa, lbl: 'f(' + num(a) + ') = ' + num(fa, 3) }] : []
      });
      return h;
    });
  };

  LX.laterales = function (root) {
    var out = shell(root, 'Applet · Límits laterals', [
      'Perquè existeixi el límit en un punt és <b>necessari i suficient</b> que existeixin els dos laterals i que coincideixin.',
      'S\'escriuen $\\lim_{x \\to a^{-}}f(x)$ per a l\'esquerra i $\\lim_{x \\to a^{+}}f(x)$ per a la dreta.',
      'Exemple del llibre: a $f(x)=\\dfrac{3}{x+1}$ els laterals a $x=-1$ són $-\\infty$ i $+\\infty$.',
      'Proveu <code>3/(x+1)</code> a $x=-1$; <code>abs(x)/x</code> a $x=0$; <code>1/x^2</code> a $x=0$, on sí que coincideixen.'
    ],
      rowText('f', 'f(x)', 'abs(x)/x') +
      '<div class="ap-row">' + mini('a', 'punt a', 0, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var Li = limitAt(f, a, '-'), Ld = limitAt(f, a, '+');
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += tbl(['x per l\'esquerra', 'f(x)', 'x per la dreta', 'f(x)'],
        [0.1, 0.01, 0.001, 0.0001].map(function (d) {
          return {
            cells: [num(a - d, 6), T(nt(f(a - d), 6)), num(a + d, 6), T(nt(f(a + d), 6))],
            mark: d === 0.0001
          };
        }));
      h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + nt(Li.v, 6)) + ' ' + chip(num(Li.v, 6)));
      h += step(T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + nt(Ld.v, 6)) + ' ' + chip(num(Ld.v, 6)));
      var iguales = Li.kind === Ld.kind &&
        ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) ||
         (Li.kind === 'inf' && (Li.v > 0) === (Ld.v > 0)));
      h += step(iguales
        ? ok('Existeix el límit') + ' i val ' + T(nt(Ld.v, 6)) + '.'
        : bad('No existeix el límit') + ' en aquest punt, perquè els laterals no coincideixen.');
      if (Li.kind === 'fin' && Ld.kind === 'fin' && !iguales) {
        h += step(key('Salt: ') + 'la diferència entre els dos laterals és ' + chip(num(Math.abs(Ld.v - Li.v), 6)) +
          '. ' + note('És una discontinuïtat de salt finit, que veurem en l\'apartat de continuïtat.'));
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -6, y1: 6,
        vasym: Li.kind === 'inf' || Ld.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: Li.kind === 'fin' && Ld.kind === 'fin' && !iguales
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
      'Si canvia, es calculen els dos laterals usant cada branca. Si no canvia, basta substituir.',
      'Escriu les dues branques i el punt de tall. Exemple del llibre: <code>x^3-2x+3</code> si $x<1$ i <code>3x-2</code> si $x\\geq1$, on els laterals són $2$ i $1$.',
      'Proveu també <code>x^3</code> amb <code>3x-2</code> a $x=1$, on sí que coincideixen encara que la funció no estigui definida aquí.'
    ],
      rowText('f1', 'branca esquerra, per a x < c', 'x^3-2*x+3') +
      rowText('f2', 'branca dreta, per a x ≥ c', '3*x-2') +
      '<div class="ap-row">' + mini('c', 'punt de tall c', 1, 0.5) +
      mini('q', 'un altre punt a consultar', 0, 0.5) + '</div>');

    live(root, out, function () {
      var f1 = parse(val(root, 'f1')), f2 = parse(val(root, 'f2'));
      var c = nv(root, 'c'), q = nv(root, 'q');
      var F = function (x) { return x < c ? f1(x) : f2(x); };
      var Li = f1(c - 1e-7), Ld = f2(c + 1e-7);
      var h = step(key('Funció: ') + TD('f(x)=\\begin{cases}' + texify(val(root, 'f1')) + ' & \\text{si } x<' + nt(c) +
        '\\\\ ' + texify(val(root, 'f2')) + ' & \\text{si } x\\geq ' + nt(c) + '\\end{cases}'));
      h += step(key('En el punt de tall ') + T('x=' + nt(c)) + ' l\'expressió ' + key('sí que canvia') +
        ', després cal calcular els dos laterals amb la branca que correspon a cada costat.');
      h += step(T(LIMT('x', nt(c) + '^{-}', 'f(x)') + '=' + nt(Li, 6)) + ' ' + note('usant la branca esquerra') +
        ' \u00b7 ' + T(LIMT('x', nt(c) + '^{+}', 'f(x)') + '=' + nt(Ld, 6)) + ' ' + note('usant la branca dreta'));
      var ig = Math.abs(Li - Ld) < 1e-5;
      h += step(ig
        ? ok('Coincideixen') + ', després existeix el límit i val ' + chip(num(Ld, 6)) + '.'
        : bad('No coincideixen') + ', després no existeix el límit en ' + T('x=' + nt(c)) +
          '. El salt mesura ' + chip(num(Math.abs(Ld - Li), 6)) + '.');
      h += step(key('Valor de la funció en el tall: ') + T('f(' + nt(c) + ')=' + nt(f2(c), 6)) +
        ' ' + note('es pren la branca que inclou l\'igual'));
      h += step(ig && Math.abs(f2(c) - Ld) < 1e-6
        ? ok('La funció és contínua en ') + T('x=' + nt(c))
        : bad('La funció no és contínua en ') + T('x=' + nt(c)));
      if (Math.abs(q - c) > 1e-9) {
        h += step(key('En l\'altre punt ') + T('x=' + nt(q)) + ' l\'expressió ' + key('no canvia') +
          ', després basta substituir: ' + T('f(' + nt(q) + ')=' + nt(F(q), 6)) + '.');
      }
      h += tbl(['x', 'f(x)'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 5), T(nt(F(x), 6))], mark: Math.abs(x - c) < 0.002 };
      }));
      var lo = Math.min(Li, Ld) - 4, hi = Math.max(Li, Ld) + 4;
      h += plotSVG({
        x0: c - 4, x1: c + 4, y0: lo, y1: hi,
        curves: [
          { f: function (x) { return x < c ? f1(x) : NaN; }, color: '#2a76dd' },
          { f: function (x) { return x >= c ? f2(x) : NaN; }, color: '#e63946' }
        ],
        points: [{ x: c, y: Li, open: true, color: '#2a76dd' }, { x: c, y: Ld, color: '#e63946' }]
      });
      h += step(note('Blau la branca esquerra, vermella la dreta. Punt buit significa que aquest valor no s\'aconsegueix; punt farcit, que sí.'));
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
    return { P: P1, Q: Q1, f: f };
  }

  LX.asvertical = function (root) {
    var out = shell(root, 'Applet · Asíntotas verticals', [
      'Una funció té una asímptota vertical a $x=c$ si $\\lim_{x \\to c}f(x)=\\pm\\infty$.',
      'En una funció racional es busquen les <b>arrels del denominador</b> que no anul·lin també el numerador.',
      'Escriu els coeficients en ordre descendent. Exemple del llibre: $\\dfrac{1-x}{x-2}$ té asímptota vertical a $x=2$.',
      'Prova <code>1,-9</code> entre <code>1,0,-1</code>, que té dues asímptotes verticals, i observa els signes a cada costat.'
    ],
      rowText('P', 'numerador', '-1,1') + rowText('Q', 'denominador', '1,-2'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var roots = polRoots(R.Q);
      var h = step(key('Funció: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step(key('Pas 1. ') + 'Busquem les arrels del denominador: ' +
        (roots.length ? roots.map(function (r) { return chip(num(r, 4)); }).join('') : bad('no té arrels reals')));
      if (!roots.length) {
        h += step(ok('Sense asímptotes verticals') + ', perquè el denominador mai s\'anul·la.');
        h += plotSVG({ x0: -8, x1: 8, y0: -8, y1: 8, curves: [{ f: f }] });
        return h;
      }
      var vas = [];
      roots.forEach(function (c) {
        var pn = polEval(R.P, c);
        if (Math.abs(pn) < 1e-7) {
          h += step(T('x=' + nt(c, 4)) + ': el numerador ' + key('també') + ' s\'anul·la, després cal simplificar. ' +
            note('Pot no haver-hi asímptota, sinó un buit: és una discontinuïtat evitable.'));
        } else {
          vas.push(c);
          var li = f(c - 1e-4), ld = f(c + 1e-4);
          h += step(T('x=' + nt(c, 4)) + ': asímptota vertical. ' +
            T(LIMT('x', nt(c, 4) + '^{-}', 'f(x)') + '=' + (li < 0 ? '-' : '+') + INF) + ' i ' +
            T(LIMT('x', nt(c, 4) + '^{+}', 'f(x)') + '=' + (ld < 0 ? '-' : '+') + INF));
        }
      });
      h += step(key('Com es decideix el signe: ') + 'se substitueix un valor molt pròxim a l\'arrel i es mira el signe del quocient. No fa falta calcular res més.');
      h += step(note('Una funció pot tenir moltes asímptotes verticals, tantes com arrels tingui el denominador. En canvi, com veurem, només pot tenir dos horitzontals.'));
      var lo = Math.min.apply(null, vas.concat([0])) - 5, hi = Math.max.apply(null, vas.concat([0])) + 5;
      h += plotSVG({ x0: lo, x1: hi, y0: -10, y1: 10, vasym: vas, curves: [{ f: f }] });
      return h;
    });
  };

  LX.ashorizontal = function (root) {
    var out = shell(root, 'Applet · Asíntotas horitzontals', [
      'Una funció té una asímptota horitzontal a $y=k$ si $\\lim_{x \\to \\infty}f(x)=k$, amb $k$ finit.',
      'Per a saber si la corba queda <b>per damunt o per sota</b> s\'estudia el signe de $f(x)-k$ amb valors molt grans, positius i negatius.',
      'Exemple del llibre: $\\dfrac{2x^{2}+1}{x^{2}-3x}$ té asímptota a $y=2$, per damunt quan $x \\to +\\infty$ i per sota quan $x \\to -\\infty$.',
      'Escriu <code>2,0,1</code> entre <code>1,-3,0</code> per a reproduir-lo.'
    ],
      rowText('P', 'numerador', '2,0,1') + rowText('Q', 'denominador', '1,-3,0'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Funció: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step('Graus: numerador ' + key(String(m)) + ' i denominador ' + key(String(k)) + '.');
      if (m > k) {
        h += step(bad('No hi ha asímptota horitzontal') + ', perquè el límit en l\'infinit és infinit. ' +
          note(m === k + 1 ? 'Caldrà buscar una asímptota obliqua.' : 'Hi ha una branca parabòlica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: polRoots(R.Q), curves: [{ f: f }] });
        return h;
      }
      var kk = m === k ? polLead(R.P) / polLead(R.Q) : 0;
      h += step(key('Asímptota horitzontal: ') + chip(T('y=' + nt(kk, 6))) + ' ' +
        note(m === k ? 'quocient dels coeficients principals' : 'perquè el denominador té major grau'));
      var d1 = f(1000) - kk, d2 = f(-1000) - kk;
      h += tbl(['x', 'f(x)', 'f(x) \u2212 k', 'posició'], [1000, -1000].map(function (x) {
        var d = f(x) - kk;
        return {
          cells: [num(x), T(nt(f(x), 8)), T(nt(d, 8)), d > 0 ? 'per damunt' : 'per sota'],
          mark: true
        };
      }));
      h += step(key('Posició de les branques: ') + 'hacia ' + T('+' + INF) + ' la corba queda ' +
        (d1 > 0 ? ok('per damunt') : ok('per sota')) + ' i cap a ' + T('-' + INF) + ' queda ' +
        (d2 > 0 ? ok('per damunt') : ok('per sota')) + ' de l\'asímptota.');
      h += step(key('Pregunta del llibre: ') + 'pot una funció tenir dues asímptotes horitzontals diferents? ' +
        ok('S\u00ed') + ', una cap a cada infinit. I tres? ' + bad('No') +
        ', perquè només hi ha dos infinits als quals tendir.');
      h += plotSVG({
        x0: -12, x1: 12, y0: kk - 8, y1: kk + 8,
        hasym: [kk], vasym: polRoots(R.Q), curves: [{ f: f }]
      });
      return h;
    });
  };

  LX.asoblicua = function (root) {
    var out = shell(root, 'Applet \u00b7 As\u00edntotas oblicuas', [
      'Una funció té asímptota obliqua $y=mx+n$ si $\\lim_{x \\to \\infty}\\dfrac{f(x)}{x}=m\\neq 0$ i $\\lim_{x \\to \\infty}\\left[f(x)-mx\\right]=n$.',
      'En una funció racional apareix exactament quan el grau del numerador és <b>una unitat major</b> que el del denominador.',
      'Exemple del llibre: $\\dfrac{2x^{2}-1}{x+1}$ té asímptota obliqua $y=2x-2$.',
      'Escriu <code>2,0,-1</code> entre <code>1,1</code> per a reproduir-lo. Proveu també <code>3,0,2,0</code> entre <code>1,0,-9</code>.'
    ],
      rowText('P', 'numerador', '2,0,-1') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Funció: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step('Graus: numerador ' + key(String(m)) + ' i denominador ' + key(String(k)) + '.');
      if (m !== k + 1) {
        h += step(bad('No hi ha asímptota obliqua') + '. ' + note(m <= k
          ? 'Amb el grau del numerador menor o igual hi ha asímptota horitzontal, no obliqua.'
          : 'Amb una diferència de graus major que un apareix una branca parabòlica.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: polRoots(R.Q), curves: [{ f: f }] });
        return h;
      }
      var mm = f(1e6) / 1e6;
      var mExact = polLead(R.P) / polLead(R.Q);
      var nn = f(1e6) - mExact * 1e6;
      var dv = polDiv(R.P, R.Q);
      h += step(key('Pas 1. ') + T(LIMT('x', INF, '\\dfrac{f(x)}{x}') + '=' + nt(mExact, 6)) + ', luego ' +
        chip(T('m=' + nt(mExact, 6))) + ' ' + note('diferent de zero, així que sí que existeix l\'asímptota'));
      h += step(key('Pas 2. ') + T(LIMT('x', INF, '\\left[f(x)-mx\\right]') + '=' + nt(nn, 4)) + ', luego ' +
        chip(T('n=' + nt(nn, 4))));
      h += step(key('Asíntota obliqua: ') + chip(T('y=' + polTex(dv.q))) + ' ' +
        note('coincideix amb el quocient de la divisió de polinomis, i aquesta és la forma més ràpida de trobar-la'));
      h += step(key('Via alternativa molt útil: ') + 'en dividir, ' +
        T('f(x)=' + polTex(dv.q) + '+\\dfrac{' + polTex(dv.r) + '}{' + polTex(R.Q) + '}') +
        '. La resta tendeix a zero, després la funció s\'assembla cada vegada més al quocient.');
      var d1 = f(1000) - (mExact * 1000 + nn), d2 = f(-1000) - (mExact * -1000 + nn);
      h += step(key('Posició: ') + 'hacia ' + T('+' + INF) + ' la corba queda ' + (d1 > 0 ? 'per damunt' : 'per sota') +
        ' i cap a ' + T('-' + INF) + ' queda ' + (d2 > 0 ? 'per damunt' : 'per sota') + '.');
      h += plotSVG({
        x0: -12, x1: 12, y0: -25, y1: 25,
        vasym: polRoots(R.Q), oasym: [{ m: mExact, n: nn }],
        curves: [{ f: f }]
      });
      h += step(note('La recta morada és la asímptota obliqua i les vermelles les verticals.'));
      return h;
    });
  };

  LX.ramas = function (root) {
    var out = shell(root, 'Applet · Branques infinites i classificació', [
      'A la gràfica d\'una funció hi poden haver trams en els quals la funció s\'allunya indefinidament: són les <b>rames infinites</b>.',
      'Si una branca infinita s\'apropa indefinidament a una recta, aquesta recta és una <b>síntota</b> i la branca és <b>asintòtica</b>. Si no s\'acosta a cap recta, és una <b>rama parabòlica</b>.',
      'L\'applet analitza una funció racional i classifica totes les seves asímptotes d\'una vegada.',
      'Casos per a provar: <code>1,0</code> entre <code>1,-1</code>; <code>2,0,-1</code> entre <code>1,1</code>; <code>1,0,0</code> entre <code>1,1</code>.'
    ],
      rowText('P', 'numerador', '1,0,0,0') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = polRoots(R.Q);
      var h = step(key('Funció: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      var rows = [];
      var vas = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) > 1e-7; });
      rows.push(['Verticals', vas.length ? vas.map(function (c) { return 'x = ' + num(c, 4); }).join(' \u00b7 ') : 'cap']);
      var oas = null;
      if (m < k) rows.push(['Horitzontal', 'y = 0']);
      else if (m === k) rows.push(['Horitzontal', 'y = ' + num(polLead(R.P) / polLead(R.Q), 6)]);
      else rows.push(['Horitzontal', 'ninguna']);
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: polLead(R.P) / polLead(R.Q), n: f(1e6) - (polLead(R.P) / polLead(R.Q)) * 1e6 };
        rows.push(['Obliqua', 'y = ' + P.plain(polTex(dv.q))]);
      } else rows.push(['Obliqua', 'ninguna']);
      rows.push(['Branca parabòlica', m > k + 1 ? 'Sí, perquè la diferència de graus és ' + (m - k) : 'no']);
      h += tbl(['Tipus', 'Resultat'], rows.map(function (r) { return { cells: r }; }));
      h += step(key('Regla d\'or: ') + 'una funció racional ' + key('no') +
        ' pot tenir alhora asímptota horitzontal i obliqua, perquè les dues descriuen el mateix comportament en l\'infinit i només pot haver-hi un.');
      h += step(note('Quan la diferència de graus és dos o més, la funció creix més de pressa que qualsevol recta: la branca no s\'enganxa a cap, i per això es diu parabòlica.'));
      h += plotSVG({
        x0: -12, x1: 12, y0: -30, y1: 30,
        vasym: vas,
        hasym: m <= k ? [m === k ? polLead(R.P) / polLead(R.Q) : 0] : [],
        oasym: oas ? [oas] : [],
        curves: [{ f: f }], H: 320
      });
      return h;
    });
  };

  /* =================================================================
     4. CONTINUIDAD
     ================================================================= */

  LX.continuidad = function (root) {
    var out = shell(root, 'Applet · Les tres condicions de continuïtat', [
      'Una funció és contínua en $x=a$ si es compleixen <b>les tres</b> condicions: existeix $f(a)$, existeix $\\lim_{x \\to a}f(x)$, i a més coincideixen.',
      'L\'applet comprova les tres per separat, perquè vegi exactament quina falla.',
      'Proveu <code>x^2</code> a $x=2$, continueu; <code>(x^2-1)/(x-1)</code> a $x=1$, sense valor; <code>1/x</code> a $x=0$, amb asímptota.',
      'Idea intuïtiva: una funció és contínua en un punt si es pot dibuixar aquí sense aixecar el llapis del paper.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'punt a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = f(a), Li = limitAt(f, a, '-'), Ld = limitAt(f, a, '+');
      var existeF = isFinite(fa);
      var existeL = Li.kind === 'fin' && Ld.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4;
      var L = existeL ? (Li.v + Ld.v) / 2 : null;
      var coincide = existeF && existeL && Math.abs(fa - L) < 1e-5;
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += tbl(['Condició', 'Resultat'], [
        { cells: ['Existeix f(a)', existeF ? ok('Sí, val ' + num(fa, 6)) : bad('No, la funció no està definida aquí')] },
        { cells: ['Existeix el límit', existeL ? ok('Sí, val ' + num(L, 6))
            : bad('No' + (Li.kind === 'inf' || Ld.kind === 'inf' ? ', perquè algun lateral és infinit' : ', perquè els laterals no coincideixen'))] },
        { cells: ['Coincideixen', coincide ? ok('S\u00ed') : bad('No')], mark: true }
      ]);
      h += step(coincide
        ? key('Conclusió: ') + ok('la funció és contínua en ') + T('x=' + nt(a))
        : key('Conclusió: ') + bad('la funció és discontínua en ') + T('x=' + nt(a)));
      if (!coincide) {
        var tipo = (Li.kind === 'inf' || Ld.kind === 'inf') ? 'salt infinit'
          : existeL ? 'evitable' : 'salt finit';
        h += step(key('Tipus de discontinuïtat: ') + chip(tipo) + '. ' +
          (tipo === 'evitable' ? note('Es diu evitable perquè bastaria redefinir f(' + num(a) + ') = ' + num(L, 6) + ' per a arreglar-la.')
            : tipo === 'salt finit' ? note('El salt mesura ' + num(Math.abs(Ld.v - Li.v), 6) + ' unidades.')
            : note('Hi ha una asímptota vertical en aquest punt.')));
      }
      h += step(note('Que un límit existeixi no garanteix continuïtat. Fan falta les tres condicions, i la tercera és la que les uneix.'));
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
    var out = shell(root, 'Applet · Tipus de discontinuïtat', [
      'Hi ha tres tipus. <b>Evitable</b>: existeix el límit, però no coincideix amb $f(a)$ o la funció no està definida aquí.',
      '<b>Salt finit</b>: existeixen els dos laterals, són finits, però diferents. <b>Salt infinit</b>: algun lateral és infinit, és a dir, hi ha asímptota vertical.',
      'Tria el tipus i l\'applet construeix un exemple, el dibuixa i explica per què pertany a aquesta categoria.',
      'Repte: en l\'evitable, vaig donar quin valor caldria assignar per arreglar-la. És la pregunta típica d\'examen.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['ev', 'evitable'], ['sf', 'salt finit'], ['si', 'salt infinit']], 'ev') +
      mini('a', 'punt a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), a = nv(root, 'a');
      var h = '', f, L, pts = [], vas = [];
      if (t === 'ev') {
        f = function (x) { return Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a); };
        L = 2 * a;
        h += step(key('Exemple: ') + TD('f(x)=\\dfrac{x^{2}-' + nt(a * a) + '}{x-' + nt(a) + '}'));
        h += step('En substituir surt ' + T('\\dfrac{0}{0}') + '. S\'està factoritzant, ' +
          T('\\dfrac{\\left(x-' + nt(a) + '\\right)\\left(x+' + nt(a) + '\\right)}{x-' + nt(a) + '}=x+' + nt(a)) + '.');
        h += step(key('El límit existeix') + ' i val ' + chip(num(L, 4)) + ', però la funció ' + bad('no està definida') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(key('S\'evita ') + 'definiendo ' + T('f(' + nt(a) + ')=' + nt(L, 4)) +
          '. ' + note('D\'aquí el nom: la discontinuïtat desapareix amb un sol retoc.'));
        pts = [{ x: a, y: L, open: true, lbl: 'buit en ' + num(L, 3) }];
      } else if (t === 'sf') {
        f = function (x) { return x < a ? x * x - 1 : -x + 4; };
        var Li = a * a - 1, Ld = -a + 4;
        h += step(key('Exemple: ') + TD('f(x)=\\begin{cases}x^{2}-1 & \\text{si } x<' + nt(a) +
          '\\\\ -x+4 & \\text{si } x\\geq ' + nt(a) + '\\end{cases}'));
        h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + nt(Li, 4)) + ' i ' +
          T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + nt(Ld, 4)));
        h += step(key('Els dos laterals existeixen i són finits, però ') + bad('distintos') +
          ', després no existeix el límit. El salt mesura ' + chip(num(Math.abs(Ld - Li), 4)) + ' unidades.');
        h += step(note('Aquest tipus no es pot arreglar tocant un sol valor: el buit no és un punt, és un graó.'));
        pts = [{ x: a, y: Li, open: true, color: '#2a76dd' }, { x: a, y: Ld, color: '#e63946' }];
      } else {
        f = function (x) { return 1 / (x - a); };
        h += step(key('Exemple: ') + TD('f(x)=\\dfrac{1}{x-' + nt(a) + '}'));
        h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=-' + INF) + ' i ' +
          T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=+' + INF));
        h += step(key('Almenys un lateral és infinit') + ', després hi ha una ' + chip('asímptota vertical') +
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

  LX.trozoscont = function (root) {
    var out = shell(root, 'Applet · Continuïtat de funcions elementals', [
      'Cada família de funcions té la seva regla. Les <b>polinòmiques</b> són contínues en tot $\\mathbb{R}$. Les <b>racionals</b> fallen on s\'anul·la el denominador.',
      'Les <b>arrels d\'índex parell</b> no existeixen on el radicant és negatiu. Les <b>exponencials</b> són contínues en tot $\\mathbb{R}$.',
      'Les <b>logarítmiques</b> fallen on l\'argument és zero o negatiu. De les trigonomètriques, només la tangent és discontínua.',
      'Tria la família i l\'applet determina el domini de continuïtat, amb la figura corresponent.'
    ],
      '<div class="ap-row">' + sel('t', 'familia', [
        ['pol', 'polinòmica'], ['rac', 'racional'], ['raiz', 'arrel quadrada'],
        ['exp', 'exponencial'], ['log', 'logar\u00edtmica']
      ], 'rac') + '</div>' +
      rowText('f', 'funció', '(1-x)/(x-2)'));

    live(root, out, function () {
      var t = val(root, 't'), src = val(root, 'f'), f = parse(src);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)));
      var msg = {
        pol: ['Les funcions polinòmiques són contínues en ' + T('\\mathbb{R}') + '.',
              'No hi ha cap punt problemàtic: sumes i productes de contínues continuen sent contínues.'],
        rac: ['Les racionals no són contínues on s\'anul·la el denominador.',
              'Iguala el denominador a zero i resol: aquests punts queden fora del domini.'],
        raiz: ['Amb índex parell, la funció no existeix on el radicant és negatiu.',
               'Resol la inequació radicant major o igual que zero. Amb índex senar no hi ha restricció.'],
        exp: ['Les exponencials són contínues en ' + T('\\mathbb{R}') + '.',
              'Per gran o petit que sigui l\'exponent la potència sempre existeix.'],
        log: ['Les logarítmiques no són contínues on l\'argument és zero o negatiu.',
              'Resol la inequació argument major que zero, amb desigualtat estricta.']
      }[t];
      h += step(key('Regla de la família: ') + msg[0]);
      h += step(key('Com s\'aplica: ') + msg[1]);
      /* dominio numérico aproximado */
      var malos = [], x;
      for (x = -10; x <= 10; x += 0.02) { if (!isFinite(f(x))) malos.push(Math.round(x * 100) / 100); }
      var tramos = [];
      malos.forEach(function (v) {
        if (!tramos.length || v - tramos[tramos.length - 1][1] > 0.05) tramos.push([v, v]);
        else tramos[tramos.length - 1][1] = v;
      });
      h += step(key('Punts on la funció no existeix, entre −10 i 10: ') +
        (tramos.length
          ? tramos.map(function (tr) {
              return chip(Math.abs(tr[1] - tr[0]) < 0.05 ? num(tr[0], 3) : num(tr[0], 3) + ' a ' + num(tr[1], 3));
            }).join('')
          : ok('ninguno')));
      h += step(key('Exemples del llibre: ') + T('\\dfrac{1-x}{x-2}') + ' és contínua en ' +
        T('\\mathbb{R}-\\left\\{2\\right\\}') + '; ' + T('\\sqrt{x+1}') + ' en ' + T('\\left[-1,+' + INF + '\\right)') +
        '; ' + T('\\log(x+3)') + ' en ' + T('\\left(-3,+' + INF + '\\right)') + '.');
      h += plotSVG({ x0: -10, x1: 10, y0: -8, y1: 8, vasym: t === 'rac' ? tramos.map(function (tr) { return (tr[0] + tr[1]) / 2; }) : [], curves: [{ f: f }] });
      return h;
    });
  };

  LX.bolzano = function (root) {
    var out = shell(root, 'Applet · Propietats de les funcions contínues', [
      'Si $f$ és continu en un interval tancat $[a,b]$ i pren <b>signes diferents</b> als extrems, llavors existeix almenys un punt interior on val zero.',
      'És el <b>teorema de Bolzano</b>, i la seva utilitat pràctica és enorme: permet localitzar solucions d\'equacions que no se saben resoldre.',
      'Escriu la funció i l\'interval. Exemples: <code>x^3-x-1</code> a $[1,2]$; <code>x^2-2</code> a $[1,2]$; <code>exp(x)-3</code> a $[0,2]$.',
      'L\'applet aplica el mètode de bisecció, que és la demostració del teorema convertida en algorisme.'
    ],
      rowText('f', 'f(x)', 'x^3-x-1') +
      '<div class="ap-row">' + mini('a', 'extrem a', 1, 0.5) + mini('b', 'extremo b', 2, 0.5) +
      mini('k', 'passos de bisecció', 8) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), b = nv(root, 'b');
      var kk = Math.max(1, Math.min(20, iv(root, 'k'))), f = parse(src);
      if (!(a < b)) throw new Error('l\'extrem a deure ser menor que b.');
      var fa = f(a), fb = f(b);
      var h = step(key('Funció: ') + T('f(x)=' + texify(src)) + ' en ' + T('\\left[' + nt(a) + ',' + nt(b) + '\\right]'));
      h += step(T('f(' + nt(a) + ')=' + nt(fa, 6)) + ' i ' + T('f(' + nt(b) + ')=' + nt(fb, 6)));
      if (!(fa * fb < 0)) {
        h += step(bad('No es compleix la hipòtesi') + ': els dos valors tenen el mateix signe, després el teorema ' +
          key('no diu res') + '. ' + note('Cura: això no significa que no hi hagi solució, només que aquest teorema no la garanteix.'));
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0] });
        return h;
      }
      h += step(ok('Els signes són diferents') + ', després existeix almenys un punt ' + T('c\\in\\left(' + nt(a) + ',' + nt(b) + '\\right)') +
        ' amb ' + T('f(c)=0') + '.');
      var lo = a, hi = b, rows = [], i;
      for (i = 1; i <= kk; i++) {
        var m = (lo + hi) / 2, fm = f(m);
        rows.push({ cells: [String(i), num(lo, 6), num(hi, 6), num(m, 6), num(fm, 6)], mark: i === kk });
        if (f(lo) * fm <= 0) hi = m; else lo = m;
      }
      h += tbl(['Pas', 'a', 'b', 'punt mitjà', 'f del punt mitjà'], rows);
      h += step(key('Solució aproximada: ') + chip(num((lo + hi) / 2, 8)) + ' amb un error menor que ' +
        chip(num((hi - lo) / 2, 8)));
      h += step(note('Cada pas divideix l\'interval per dos, després l\'error es redueix a la meitat. Amb vint passos l\'interval inicial s\'ha dividit per més d\'un milió.'));
      h += step(key('Aquí s\'ajunten dos temes: ') + 'la cota d\'error del tema de nombres reals i la continuïtat d\'aquest. La bisecció no dóna el valor exacte, dóna un valor amb ' + key('error fitat') + '.');
      h += plotSVG({
        x0: a - 0.5, x1: b + 0.5, y0: Math.min(fa, fb) - 2, y1: Math.max(fa, fb) + 2,
        hasym: [0], curves: [{ f: f }],
        points: [{ x: (lo + hi) / 2, y: 0, lbl: 'c \u2248 ' + num((lo + hi) / 2, 5) }]
      });
      return h;
    });
  };

  LX.resumen = function (root) {
    var out = shell(root, 'Applet · Estudi complet d\'una funció racional', [
      'Applet de síntesi: reuneix tot el tema en una sola anàlisi. Domini, límits en l\'infinit, límits en els punts problemàtics, asímptotes i continuïtat.',
      'Escriu els coeficients del numerador i del denominador en ordre descendent.',
      'Casos recomanats: <code>2,0,1</code> entre <code>1,-3,0</code>; <code>1,0,-9</code> entre <code>1,0,-1</code>; <code>2,0,-1</code> entre <code>1,1</code>.',
      'És exactament el guió que es demana en un examen. Utilitzeu-lo per a autocorregir-vos després de fer-ho a mà.'
    ],
      rowText('P', 'numerador', '1,0,-9') + rowText('Q', 'denominador', '1,0,-1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = polRoots(R.Q);
      var h = step(key('Funció: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));

      var evit = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) < 1e-7; });
      var vas = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) > 1e-7; });

      h += step(key('1. Dominio: ') + T('\\mathbb{R}' + (roots.length
        ? '-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(',') + '\\right\\}'
        : '')));
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      h += step(key('2. Límits a l\'infinit: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + nt(Lp.v, 6)) + ' i ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=' + nt(Lm.v, 6)));
      h += step(key('3. Asímptotes verticals: ') + (vas.length
        ? vas.map(function (c) {
            var li = f(c - 1e-4), ld = f(c + 1e-4);
            return chip('x = ' + num(c, 4) + ' (' + (li < 0 ? '\u2212\u221E' : '+\u221E') + ' | ' +
              (ld < 0 ? '\u2212\u221E' : '+\u221E') + ')');
          }).join('')
        : ok('ninguna')));
      var hor = m < k ? 0 : (m === k ? polLead(R.P) / polLead(R.Q) : null);
      h += step(key('4. Asímptota horitzontal: ') + (hor !== null ? chip(T('y=' + nt(hor, 6))) : ok('ninguna')));
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: polLead(R.P) / polLead(R.Q), n: f(1e6) - (polLead(R.P) / polLead(R.Q)) * 1e6 };
        h += step(key('5. Asíntota obliqua: ') + chip(T('y=' + polTex(dv.q))));
      } else {
        h += step(key('5. Asíntota obliqua: ') + (m > k + 1
          ? note('cap, però hi ha branca parabòlica perquè la diferència de graus és ' + (m - k))
          : ok('ninguna')));
      }
      h += step(key('6. Continuidad: ') + 'contínua en tot el seu domini, ' +
        (roots.length ? T('\\mathbb{R}-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(',') + '\\right\\}')
          : T('\\mathbb{R}')) + '.');
      h += step(key('7. Discontinuidades: ') +
        (vas.length ? vas.map(function (c) { return chip('salt infinit en x = ' + num(c, 4)); }).join('') : '') +
        (evit.length ? evit.map(function (c) { return chip('evitable en x = ' + num(c, 4)); }).join('') : '') +
        (!vas.length && !evit.length ? ok('ninguna') : ''));
      var span = 12;
      h += plotSVG({
        x0: -span, x1: span, y0: -20, y1: 20, H: 330,
        vasym: vas, hasym: hor !== null ? [hor] : [], oasym: oas ? [oas] : [],
        curves: [{ f: f }]
      });
      h += step(note('Vermell, asímptotes verticals. Verd, horitzontal. Morat, obliqua. Compara sempre la gràfica amb els vostres càlculs: si no encaixen, un dels dos està malament.'));
      return h;
    });
  };

  /* =================================================================
     5. ARRANQUE
     ================================================================= */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (node) {
      var k = node.getAttribute('data-applet-limx');
      if (typeof LX[k] === 'function') {
        try { LX[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = P.errBox('la miniaplicació «' + k + '» no ha pogut iniciar-se: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = P.errBox('no existeix cap miniaplicació amb la clau «' + k +
          '» en el mòdul d\'ampliació.');
      }
    });
  }
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  window.LIMX = { applets: LX };
})();
