/* =====================================================================
   der-applets-extra.js — DERIVADA DE UNA FUNCION · 1r Batx Mates CCSS
   MOTOR 2. Apartados 4 a 7: funcion derivada, derivadas elementales,
   producto y cociente, y regla de la cadena.

   UBICACION
     es/master-upf/recursos/1-BatxMatesCCSS/derivadas/assets/der-applets-extra.js

   DEPENDENCIA CRITICA
     Se carga DESPUES de der-applets.js y reutiliza su nucleo mediante
     window.DER.core. No duplica el analizador, ni el derivador simbolico,
     ni el generador de figuras: todo viene de ahi.

   ATRIBUTO DE INSERCION, el mismo del tema
     <div data-applet-der="clave"></div>

   CONVENIO DE COMPOSICION, heredado
     lineT() para rectas, en la forma canonica y=mx+n.
     tex()   para expresiones, conservando el orden de los terminos.
   ===================================================================== */

(function () {
  'use strict';

  if (!window.DER || !window.DER.core) {
    console.warn('derivades der-applets-extra.js no troba window.DER.core. ' +
      'Revisa l\'ordre de càrrega en assets/_scripts.html: der-applets.js va primer.');
    return;
  }

  var C = window.DER.core;
  var reg = window.DER.reg;

  /* atajos, para no escribir C. delante de todo */
  var T = C.T, TD = C.TD, qt = C.qt, nt = C.nt, num = C.num, par = C.par;
  var coefV = C.coefV, lineT = C.lineT, nz = C.nz;
  var parse = C.parse, D = C.D, simpN = C.simpN, tex = C.tex, ev = C.ev, subst = C.subst;
  var N = C.N, XV = C.XV, add = C.add, mul = C.mul, dv = C.dv, pw = C.pw, fnode = C.fnode;
  var readF = C.readF, fnOf = C.fnOf, dnum = C.dnum;
  var plot = C.plot, tbl = C.tbl;
  var shell = C.shell, live = C.live, readS = C.readS, readN = C.readN;
  var rowText = C.rowText, mini = C.mini, sel = C.sel, row = C.row, rng = C.rng;
  var step = C.step, warnStep = C.warnStep, errBox = C.errBox;
  var key = C.key, ok = C.ok, bad = C.bad, note = C.note, chip = C.chip;
  var SINTAXIS = C.SINTAXIS;

  /* Sustituye la variable por (x+h) SOLO para mostrarlo. El nucleo maneja
     una sola variable, y en la salida LaTeX la unica letra x que aparece
     es la variable, de modo que el reemplazo textual es seguro. */
  function conMasH(txt) {
    return String(txt).replace(/x/g, '\\left(x+h\\right)');
  }

  /* Compara la derivada que escribe el alumno con la verdadera, en varios
     puntos. Devuelve {bien, detalle}. Mucho mas robusto que comparar textos. */
  function comparaEn(astAlumno, dfReal, puntos) {
    var fA = fnOf(astAlumno), i, x, va, vr, filas = [], fallos = 0;
    for (i = 0; i < puntos.length; i++) {
      x = puntos[i];
      va = fA(x); vr = dfReal(x);
      if (!isFinite(va) || !isFinite(vr)) continue;
      var difiere = Math.abs(va - vr) > 1e-6 * (1 + Math.abs(vr));
      if (difiere) fallos++;
      filas.push([T('x=' + nt(x)), T(nt(va, 6)), T(nt(vr, 6)),
        difiere ? bad('no') : ok('si')]);
    }
    return { bien: fallos === 0 && filas.length > 0, filas: filas, fallos: fallos };
  }

  /* ===================================================================
     APARTADO 4 · FUNCION DERIVADA
     =================================================================== */

  /* ---------- Applet · De la derivada en un punto a la funcion derivada ---------- */

  reg('funcionderivada', function (node) {
    var out = shell(node, 'Applet · D\'un punt a tots els punts', [
      'Escriu una funció i l\'applet calcula la vostra ' + key('funció derivada') +
      ', no sols el valor en un punt. Després avalua ' + T("f'") + ' en diversos punts de cop.',
      'Comença amb <code>2x^2</code>: surt ' + T("f'(x)=4x") + ', i per tant ' + T("f'(1)=4") +
      ' i ' + T("f'(-4)=-16") + ' sense tornar a prendre límits.',
      'Prova <code>1-3x^2</code>: surt ' + T("f'(x)=-6x") + '. És l\'exemple 4 del llibre.',
      'Prova <code>sqrt(x)</code> i fixeu-te en el domini: la funció existeix en ' + T('x=0') +
      ' però la seva derivada no. El domini de ' + T("f'") + ' pot ser més petit que el de ' + T('f') + '.',
      'Canvia el pas de la taula per a explorar la zona que us interessi.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '2x^2') +
      row(mini('a', 'des x =', -3, 0.5) + mini('p', 'paso', 1, 0.5) + mini('n', 'quants', 7, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '2x^2');
      var a = readN(node, 'a', -3), p = readN(node, 'p', 1);
      var n = Math.max(2, Math.min(20, Math.round(readN(node, 'n', 7))));
      if (Math.abs(p) < 1e-9) return errBox('el pas no pot ser zero.');

      var h = step('Funció: ' + TD('f(x)=' + F.tx));
      if (!F.dtx) return h + warnStep('No puc derivar aquesta expressió amb regles: ' + (F.derr || ''));
      h += step(key('Funció derivada: ') + TD("f'(x)=" + F.dtx));
      h += step(note('La derivada conserva l\'ordre dels termes de ') + T('f') +
        note(': cada sumant de dalt té la seva derivada en la mateixa posició.'));

      var filas = [], i, x, fx, dx;
      for (i = 0; i < n; i++) {
        x = a + i * p;
        fx = F.f(x); dx = F.df(x);
        filas.push([T('x=' + nt(x)),
          isFinite(fx) ? T(nt(fx, 5)) : bad('no existeix'),
          isFinite(dx) ? key(T(nt(dx, 5))) : bad('no existeix'),
          !isFinite(dx) ? '\u2014' : (dx > 1e-9 ? ok('creix') : (dx < -1e-9 ? bad('decreix') : chip('tangent horitzontal')))]);
      }
      h += tbl([T('Punt'), T('f(x)'), T("f'(x)"), 'Comportament'], filas);

      var huecos = filas.filter(function (r) { return r[2].indexOf('no existeix') >= 0; }).length;
      if (huecos) {
        h += warnStep('Hi ha ' + huecos + ' punt(s) on ' + T("f'") + ' no existeix. ' +
          'Recorda: ' + key('el domini de la derivada pot ser més restrictiu') +
          ' que el de la funció. En el cas de ' + T('\\sqrt{x}') + ' la funció admet ' + T('x=0') +
          ' i la derivada exigeix ' + T('x>0') + '.');
      }

      var lo = a, hi = a + (n - 1) * p, sp = Math.abs(hi - lo) || 2;
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: F.f, color: '#2563eb' }],
        caption: 'La funció ' + T('f') + ', en blau.'
      });
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: F.df, color: '#059669' }],
        caption: 'La seva funció derivada ' + T("f'") + ', en verd. Cada alçada d\'aquí és un pendent de dalt.'
      });
      return h;
    });
  });

  /* ---------- Applet · La definicion con x generica ---------- */

  reg('defgeneral', function (node) {
    var out = shell(node, 'Applet · La definició amb ' + T('x') + ' genèrica', [
      'Aquest applet munta l\'esquema de la definició sense fixar el punt. En lloc de ' +
      T('a') + ' deixa la ' + T('x') + ' lliure, que és el que produeix una ' + key('f\u00f3rmula') +
      ' en comptes d\'un número.',
      'Comença amb <code>x^2</code>: Veureu ' + T('f(x+h)=\\left(x+h\\right)^{2}') +
      ' i el resultat ' + T("f'(x)=2x") + '.',
      'Prova <code>2x^3</code>, que és l\'exemple 6 del llibre: surt ' + T("f'(x)=6x^{2}") + '.',
      'Prova <code>sqrt(x)</code>: aquí cal multiplicar pel conjugat, i surt ' +
      T("f'(x)=\\dfrac{1}{2\\sqrt{x}}") + '.',
      'La taula de comprovació usa un ' + T('h') + ' molt petit en diversos punts, ' +
      'perquè vegis que la fórmula funciona en tots alhora i no sols en un.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2')
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2');
      var h = step(key('Pas 1. ') + 'La funció: ' + TD('f(x)=' + F.tx));
      h += step(key('Pas 2. ') + 'Substituïm ' + T('x') + ' per ' + T('x+h') + ' en tota l\'expressió: ' +
        TD('f(x+h)=' + conMasH(F.tx)));
      h += step(key('Pas 3. ') + 'Restem i dividim entre ' + T('h') + ': ' +
        TD('\\dfrac{f(x+h)-f(x)}{h}=\\dfrac{' + conMasH(F.tx) + '-\\left(' + F.tx + '\\right)}{h}'));
      h += step(key('Pas 4. ') + 'Simplifiquem fins que desaparegui el ' + T('h') +
        ' del denominador i fem ' + T('h\\to 0') + '.');

      if (!F.dtx) return h + warnStep('No puc completar el pas 4 amb regles per a aquesta expressió: ' + (F.derr || ''));
      h += step(key('Resultat: ') + TD("f'(x)=" + F.dtx));

      var pts = [-2, -1, -0.5, 0.5, 1, 2, 3], filas = [], i, x, apr, exa;
      for (i = 0; i < pts.length; i++) {
        x = pts[i];
        apr = (F.f(x + 1e-6) - F.f(x - 1e-6)) / 2e-6;
        exa = F.df(x);
        if (!isFinite(apr) || !isFinite(exa)) {
          filas.push([T('x=' + nt(x)), bad('fora del domini'), bad('\u2014'), '\u2014']);
          continue;
        }
        filas.push([T('x=' + nt(x)), T(nt(apr, 6)), key(T(nt(exa, 6))),
          Math.abs(apr - exa) < 1e-4 * (1 + Math.abs(exa)) ? ok('coincide') : bad('difiere')]);
      }
      h += step('Comprovació de la fórmula en diversos punts alhora:');
      h += tbl([T('Punt'), 'Quocient amb ' + T('h=10^{-6}'), T("f'(x)") + ' amb la fórmula', ''], filas);
      h += step(note('Una sola fórmula serveix per a tots els punts. Això és el que estalvia la funció derivada: ') +
        'mai més cal prendre límits per a aquesta funció.');
      return h;
    });
  });

  /* ---------- Applet · Derivadas sucesivas ---------- */

  reg('sucesivas', function (node) {
    var out = shell(node, 'Applet · Derivades successives', [
      'Deriva una vegada i una altra. La segona derivada mesura com canvia el pendent; la tercera, com canvia aquesta variació.',
      'Comença amb <code>x^3</code>: surt ' + T('3x^{2}') + ', ' + T('6x') + ', ' + T('6') +
      ' i després ' + T('0') + '. Un polinomi de grau ' + T('n') + ' s\'anul·la en derivar ' + T('n+1') + ' vegades.',
      'Prova <code>x^4</code>, <code>sqrt(x)</code> i <code>1/x</code>: en els dos últims les derivades ' +
      'no s\'acaben mai, només canvien d\'exponent.',
      'Prova <code>exp(x)</code>: és l\'única funció que es queda igual en derivar, ' +
      'per això és tan important en matemàtiques financeres.',
      'Prova <code>sense(x)</code>: les derivades es repeteixen amb un període quatre.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^3') +
      row(mini('a', 'avaluar en x =', 2, 0.5) + mini('k', 'quantes derivades', 4, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^3');
      var a = readN(node, 'a', 2);
      var k = Math.max(1, Math.min(6, Math.round(readN(node, 'k', 4))));

      var h = step('Funció de partida: ' + TD('f(x)=' + F.tx));
      var cur = F.ast, filas = [], i, nombres = ["f'", "f''", "f'''", "f^{(4)}", "f^{(5)}", "f^{(6)}"];
      var nula = 0;
      for (i = 0; i < k; i++) {
        try { cur = simpN(D(cur)); } catch (e) {
          filas.push([T(nombres[i] + '(x)'), bad('no derivable: ' + e.message), '\u2014']);
          break;
        }
        var txi = tex(cur), vi = ev(cur, a);
        if (Math.abs(vi) < 1e-12 && txi === '0' && !nula) nula = i + 1;
        filas.push([T(nombres[i] + '(x)'), TD(txi).replace(/\$\$/g, '$'),
          isFinite(vi) ? T(nt(vi, 5)) : bad('no existeix')]);
      }
      h += tbl(['Derivada', 'Expressió', 'Valor en ' + T('x=' + qt(a))], filas);

      if (nula) {
        h += step(ok('La derivada d\'ordre ' + nula + ' és idènticament zero.') +
          ' Això identifica un polinomi de grau ' + (nula - 1) + ': cada derivada baixa el grau en una unitat, ' +
          'i en arribar a la constant la següent s\'anul·la.');
      } else {
        h += step(note('Les derivades no s\'esgoten. ') +
          'En potències negatives o fraccionàries, i en exponencials, logaritmes i funcions trigonomètriques, ' +
          'es pot derivar indefinidament.');
      }

      h += step(key('Per a què serveix la segona derivada. ') +
        'Si ' + T("f'") + ' diu si la funció puja o baixa, ' + T("f''") +
        ' diu si aquesta pujada s\'està accelerant o frenant. En el pròxim tema serà l\'eina ' +
        'per a distingir màxims de mínims i per a parlar de concavitat.');

      var sp = Math.max(2, Math.abs(a) * 1.5);
      var d1 = null, d2 = null;
      try { d1 = simpN(D(F.ast)); d2 = simpN(D(d1)); } catch (e) { }
      var curvas = [{ f: F.f, color: '#2563eb' }];
      if (d1) curvas.push({ f: fnOf(d1), color: '#059669' });
      if (d2) curvas.push({ f: fnOf(d2), color: '#b45309', dash: '5 4' });
      h += plot({
        xmin: a - sp, xmax: a + sp, curves: curvas,
        caption: 'Blau ' + T('f') + ', verde ' + T("f'") + ', taronja discontinua ' + T("f''") + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Suma y producto por un numero ---------- */

  reg('reglassuma', function (node) {
    var out = shell(node, 'Applet · Suma de funcions i producte per un nombre', [
      'Les dues primeres regles, i les més fàcils: la derivada d\'una suma és la suma de les derivades, ' +
      'i una constant que multiplica es queda tal qual.',
      'Comença amb ' + T('k_{1}=1') + ', <code>x^2</code>, ' + T('k_{2}=1') + ', <code>x</code>: ' +
      'és l\'exemple 5 del llibre i surt ' + T("h'(x)=2x+1") + '.',
      'Prova ' + T('k_{1}=2') + ' amb <code>x^3</code> i ' + T('k_{2}=0') + ': sale ' + T('6x^{2}') + '.',
      'Prova ' + T('k_{1}=3') + ' amb <code>x^4</code> i ' + T('k_{2}=-5') + ' amb <code>x^2</code>, ' +
      'i comprova que pots derivar cada tros per separat.',
      'Pregunta important: funciona el mateix amb un producte? És a dir, és ' +
      T("(f\\cdot g)'=f'\\cdot g'") + '? Ho veurem en l\'apartat 6, i la resposta és que no.'
    ].concat(SINTAXIS),
      row(mini('k1', 'k\u2081', 1, 1)) + rowText('f1', 'primera funció', 'x^2') +
      row(mini('k2', 'k\u2082', 1, 1)) + rowText('f2', 'segona funció', 'x') +
      row(mini('a', 'avaluar en x =', 2, 0.5))
    );

    live(node, out, function () {
      var k1 = readN(node, 'k1', 1), k2 = readN(node, 'k2', 1), a = readN(node, 'a', 2);
      var A = readF(node, 'f1', 'x^2'), B = readF(node, 'f2', 'x');
      if (!A.dast || !B.dast) return errBox('alguna de les dues funcions no es pot derivar amb regles.');

      var H = simpN(add(mul(N(k1), A.ast), mul(N(k2), B.ast)));
      var DH = simpN(D(H));
      var hf = fnOf(H), dhf = fnOf(DH);

      var h = step('Funció composta per suma: ' + TD('h(x)=' + tex(H)));
      h += step(key('Pas 1. ') + 'Derivam cada sumant per separat: ' +
        TD("\\left(" + A.tx + "\\right)'=" + A.dtx) +
        TD("\\left(" + B.tx + "\\right)'=" + B.dtx));
      h += step(key('Pas 2. ') + 'Els nombres que multipliquen es conserven: ' +
        TD("h'(x)=" + par(k1) + '\\cdot\\left(' + A.dtx + '\\right)' +
        (k2 < 0 ? '' : '+') + par(k2) + '\\cdot\\left(' + B.dtx + '\\right)'));
      h += step(key('Resultat simplificat: ') + TD("h'(x)=" + tex(DH)));
      h += step('Valors en ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(hf(a), 5)) +
        ' i ' + T("h'(" + par(a) + ')=' + nt(dhf(a), 5)) + '.');

      h += step(note('Les dues regles en símbols: ') +
        TD("\\left[f(x)+g(x)\\right]'=f'(x)+g'(x)\\qquad\\left[k\\cdot f(x)\\right]'=k\\cdot f'(x)"));
      h += step(note('De la segona es dedueix la de la resta, perquè restar és sumar ') +
        T('-1') + note('.'));
      return h;
    });
  });

  /* ===================================================================
     APARTADO 5 · DERIVADAS DE FUNCIONES ELEMENTALES
     =================================================================== */

  var TABLA = [
    { n: 'Constant', f: 'k', d: '0', ej: 'f(x)=-2\\ \\Rightarrow\\ f\'(x)=0', pr: 'La gràfica és horitzontal: el seu pendent és zero en tots els punts.' },
    { n: 'Identitat', f: 'x', d: '1', ej: 'f(x)=x\\ \\Rightarrow\\ f\'(x)=1', pr: 'La recta ' + T('y=x') + ' té pendent 1 en tots els punts.' },
    { n: 'Potencial', f: 'x^{n}', d: 'n\\,x^{n-1}', ej: 'f(x)=x^{5}\\ \\Rightarrow\\ f\'(x)=5x^{4}', pr: 'L\'exponent baixa a multiplicar i es redueix en una unitat. Val per ' + T('n') + ' sencer, negatiu o fraccionari.' },
    { n: 'Arrel quadrada', f: '\\sqrt{x}', d: '\\dfrac{1}{2\\sqrt{x}}', ej: 'f(9)\'=\\dfrac{1}{6}', pr: 'És el cas ' + T('n=\\tfrac{1}{2}') + ' de la potencial. Ull: exigeix ' + T('x>0') + '.' },
    { n: 'Rec\u00edproca', f: '\\dfrac{1}{x}', d: '-\\dfrac{1}{x^{2}}', ej: 'f(2)\'=-\\dfrac{1}{4}', pr: 'És el cas ' + T('n=-1') + '. Sempre negativa: la funció decreix en cada branca.' },
    { n: 'Exponencial de base a', f: 'a^{x}', d: 'a^{x}\\ln a', ej: 'f(x)=5^{x}\\ \\Rightarrow\\ f\'(x)=5^{x}\\ln 5', pr: 'Apareix un ' + T('\\ln a') + ' que molts alumnes obliden.' },
    { n: 'Exponencial natural', f: 'e^{x}', d: 'e^{x}', ej: 'f\'(0)=1', pr: 'L\'única que no canvia en derivar, perquè ' + '\\ln e=1' + '.' },
    { n: 'Logaritme de base a', f: '\\log_{a}x', d: '\\dfrac{1}{x\\ln a}', ej: 'f(x)=\\log_{8}x\\ \\Rightarrow\\ f\'(x)=\\dfrac{1}{x\\ln 8}', pr: 'El ' + T('\\ln a') + ' està en el denominador, no multiplicant.' },
    { n: 'Logaritme neperià', f: '\\ln x', d: '\\dfrac{1}{x}', ej: 'f\'(1)=1', pr: 'Cas ' + T('a=e') + '. La derivada més senzilla de totes les logarítmiques.' },
    { n: 'Sin', f: '\\sin x', d: '\\cos x', ej: 'f\'(0)=1', pr: 'Derivar desplaça la gràfica un quart de període.' },
    { n: 'Cosinus', f: '\\cos x', d: '-\\sin x', ej: 'f\'(0)=0', pr: 'Aquí apareix el signe menys. És l\'error més repetit de les trigonomètriques.' },
    { n: 'Tangent', f: '\\tan x', d: '\\dfrac{1}{\\cos^{2}x}=1+\\tan^{2}x', ej: 'f\'(0)=1', pr: 'Les dues formes són equivalents; usa la que et convingui.' },
    { n: 'Arc sinus', f: '\\arcsin x', d: '\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=1', pr: 'Només definida per ' + T('-1<x<1') + '.' },
    { n: 'Arc cosinus', f: '\\arccos x', d: '-\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=-1', pr: 'L\'oposada de l\'anterior.' },
    { n: 'Arc tangent', f: '\\arctan x', d: '\\dfrac{1}{1+x^{2}}', ej: 'f\'(0)=1', pr: 'Definida en tot ' + '\\mathbb{R}' + ', i sempre positiva.' }
  ];

  /* ---------- Applet · Tabla de derivadas elementales ---------- */

  reg('tabla', function (node) {
    var opciones = TABLA.map(function (r, i) { return [String(i), r.n]; });
    var out = shell(node, 'Applet · Taula de derivades elementals', [
      'La taula completa, sempre visible. Tria una família en el desplegable i avall apareix la seva explicació i la seva comprovació numèrica.',
      'No hi ha drecera: aquestes quinze regles cal sabre-les-hi. Però sí que hi ha ordre, ' +
      'perquè l\'arrel i la recíproca són casos particulars de la potencial.',
      'La fila seleccionada apareix ressaltada. Canvia el punt de comprovació per a veure ' +
      'on cada regla es trenca per domini.',
      'Comença per la ' + key('Potencial') + ': és la que més s\'usa i de la qual surten altres dues.'
    ],
      row(sel('k', 'familia', opciones, '2') + mini('x', 'comprovar en x =', 2, 0.5))
    );

    live(node, out, function () {
      var k = Math.max(0, Math.min(TABLA.length - 1, Math.round(readN(node, 'k', 2))));
      var x = readN(node, 'x', 2);

      var filas = TABLA.map(function (r, i) {
        return { mark: i === k, c: [r.n, T(r.f), T(r.d)] };
      });
      var h = tbl(['Família', T('f(x)'), T("f'(x)")], filas);

      var R = TABLA[k];
      h += step(key('Família triada: ') + R.n + '. ' + TD('f(x)=' + R.f + '\\qquad f\'(x)=' + R.d));
      h += step(note(R.pr));
      h += step('Exemple: ' + TD(R.ej));

      /* comprobacion numerica cuando la familia se puede escribir en el parser */
      var src = { 0: '5', 1: 'x', 2: 'x^5', 3: 'sqrt(x)', 4: '1/x', 5: '5^x', 6: 'exp(x)',
        7: 'log(x)', 8: 'ln(x)', 9: 'sin(x)', 10: 'cos(x)', 11: 'tan(x)',
        12: 'asin(x)', 13: 'acos(x)', 14: 'atan(x)' }[k];
      if (src) {
        try {
          var A = simpN(parse(src)), DA = simpN(D(A));
          var exa = ev(DA, x), apr = (ev(A, x + 1e-6) - ev(A, x - 1e-6)) / 2e-6;
          if (!isFinite(exa) || !isFinite(apr)) {
            h += warnStep('En ' + T('x=' + qt(x)) + ' aquesta funció o la seva derivada no estan definides. ' +
              'Canvia el punt de comprovació: no totes les famílies admeten qualsevol valor.');
          } else {
            h += step('Comprovació amb <code>' + src + '</code> en ' + T('x=' + qt(x)) + ': ' +
              'la regla dóna ' + key(T(nt(exa, 6))) + ' i el càlcul numèric ' + T(nt(apr, 6)) + '. ' +
              (Math.abs(exa - apr) < 1e-4 * (1 + Math.abs(exa)) ? ok('Coincideixen.') : bad('No coincideixen.')));
            h += plot({
              h: 240, xmin: x - 3, xmax: x + 3,
              curves: [{ f: fnOf(A), color: '#2563eb' }, { f: fnOf(DA), color: '#059669' }],
              pts: [{ x: x, y: ev(A, x), color: '#dc2626' }],
              caption: 'Blau la funció, verd la seva derivada, punt vermell el valor comprovat.'
            });
          }
        } catch (e) {
          h += warnStep('El parser no admet aquesta família directament: ' + e.message);
        }
      }
      return h;
    });
  });

  /* ---------- Applet · Regla de la potencia ---------- */

  reg('potencial', function (node) {
    var out = shell(node, 'Applet · Regla de la potència', [
      'La regla ' + T("\\left(x^{n}\\right)'=n\\,x^{n-1}") + ' val per a qualsevol exponent: ' +
      'sencer, negatiu o fraccionari. Aquest applet ho demostra cas per cas.',
      'Pon ' + T('n=2') + ': sale ' + T('2x') + '. Pon ' + T('n=5') + ': sale ' + T('5x^{4}') + '.',
      'Pon ' + T('n=-2') + ', que és ' + T('\\dfrac{1}{x^{2}}') + ': sale ' + T('-2x^{-3}=-\\dfrac{2}{x^{3}}') +
      '. Aquest és l\'exemple 8b del llibre.',
      'Pon ' + T('n=0{,}5') + ', que és ' + T('\\sqrt{x}') + ': sale ' + T('\\dfrac{1}{2\\sqrt{x}}') + '.',
      'Pon ' + T('n=0') + ': la funció és la constant ' + T('1') + ' i la derivada, zero. ' +
      'La regla ho prediu sola.',
      'El truc d\'examen és sempre el mateix: ' + key('reescriure la funció com a potència') +
      ' abans de derivar. Ni les arrels ni les fraccions necessiten regla pròpia.'
    ],
      row(mini('n', 'exponente n', 2, 0.5) + mini('x', 'avaluar en x =', 3, 0.5))
    );

    live(node, out, function () {
      var n = readN(node, 'n', 2), x = readN(node, 'x', 3);
      var f = function (t) { return Math.pow(t, n); };
      var df = function (t) { return n * Math.pow(t, n - 1); };

      var h = step('Funció: ' + TD('f(x)=x^{' + qt(n) + '}'));
      var reesc = '';
      if (n === 0.5) reesc = 'x^{1/2}=\\sqrt{x}';
      else if (n === -1) reesc = 'x^{-1}=\\dfrac{1}{x}';
      else if (n < 0 && Number.isInteger(n)) reesc = 'x^{' + qt(n) + '}=\\dfrac{1}{x^{' + qt(-n) + '}}';
      else if (n === 1 / 3) reesc = 'x^{1/3}=\\sqrt[3]{x}';
      if (reesc) h += step(note('Escrita d\'una altra manera: ') + T(reesc));

      h += step(key('Apliquem la regla. ') + 'L\'exponent baixa a multiplicar i es redueix en una unitat: ' +
        TD("f'(x)=" + qt(n) + 'x^{' + qt(n) + '-1}=' + (nz(n) === 0 ? '0' : coefV(n, 'x^{' + qt(n - 1) + '}'))));

      var fx = f(x), dx = df(x);
      h += step('En ' + T('x=' + qt(x)) + ': ' + T('f(' + par(x) + ')=' + nt(fx, 6)) + ' i ' +
        T("f'(" + par(x) + ')=' + nt(dx, 6)) + '.');

      if (!isFinite(fx) || !isFinite(dx)) {
        h += warnStep('En ' + T('x=' + qt(x)) + ' no hi ha valor. Amb exponent negatiu la funció ' +
          'no admet ' + T('x=0') + '; amb exponent fraccionari de denominador parell, no admet ' + T('x<0') + '.');
      }

      var filas = [-2, -1, -0.5, 0.5, 1, 2, 3, 4].map(function (m) {
        return { mark: Math.abs(m - n) < 1e-9,
          c: [T('x^{' + qt(m) + '}'), T(m === 0 ? '0' : coefV(m, 'x^{' + qt(m - 1) + '}')),
            T(nt(m * Math.pow(x, m - 1), 5))] };
      });
      h += step('La mateixa regla per a diversos exponents, avaluada en ' + T('x=' + qt(x)) + ':');
      h += tbl([T('f(x)'), T("f'(x)"), T("f'(" + qt(x) + ')')], filas);

      var lo = n < 0 || n % 1 !== 0 ? 0.2 : -3;
      h += plot({
        xmin: lo, xmax: Math.max(4, x + 1),
        curves: [{ f: f, color: '#2563eb' }, { f: df, color: '#059669' }],
        pts: [{ x: x, y: fx, color: '#dc2626' }],
        caption: 'Blau ' + T('x^{' + qt(n) + '}') + ', verd la seva derivada.'
      });
      return h;
    });
  });

  /* ---------- Applet · Exponenciales y logaritmos ---------- */

  reg('exponlog', function (node) {
    var out = shell(node, 'Applet · Exponenciales i logaritmos', [
      'Les dues regles que més s\'obliden, perquè porten un ' + T('\\ln a') +
      ' que no apareix en cap altra part.',
      TD("\\left(a^{x}\\right)'=a^{x}\\ln a\\qquad\\left(\\log_{a}x\\right)'=\\dfrac{1}{x\\ln a}"),
      'Pon ' + T('a=5') + ': la derivada de ' + T('5^{x}') + ' és ' + T('5^{x}\\ln 5') + '.',
      'Pon ' + T('a=8') + ' i mira la fila del logaritme: surt ' + T('\\dfrac{1}{x\\ln 8}') + '.',
      'Pon ' + T('a=2{,}71828') + ', pràcticament el número ' + T('e') + ': el ' + T('\\ln a') +
      ' val gairebé ' + T('1') + ' i les dues regles se simplifiquen. Aquesta és tota la màgia de ' + T('e') + '.',
      'Fixa\'t on va el ' + T('\\ln a') + ': ' + key('multiplicando') + ' en l\'exponencial, ' +
      key('dividiendo') + ' en el logaritme.'
    ],
      row(mini('a', 'base a', 5, 0.5) + mini('x', 'avaluar en x =', 2, 0.5))
    );

    live(node, out, function () {
      var a = readN(node, 'a', 5), x = readN(node, 'x', 2);
      if (a <= 0) return errBox('la base d\'una exponencial o d\'un logaritme ha de ser positiva.');
      if (Math.abs(a - 1) < 1e-9) return errBox('la base no pot ser 1: el logaritme no existiria i l\'exponencial seria constant.');

      var lna = Math.log(a);
      var h = step('Base triada: ' + T('a=' + nt(a)) + ', ' + T('\\ln a=' + nt(lna, 6)) + '.');

      h += step(key('Exponencial. ') + TD("f(x)=" + nt(a) + "^{x}\\ \\Rightarrow\\ f'(x)=" +
        nt(a) + "^{x}\\cdot\\ln " + nt(a)));
      h += step('En ' + T('x=' + qt(x)) + ': ' + T(nt(a) + '^{' + qt(x) + '}=' + nt(Math.pow(a, x), 5)) +
        ' i la derivada val ' + key(T(nt(Math.pow(a, x) * lna, 5))) + '.');

      h += step(key('Logar\u00edtmica. ') + TD("g(x)=\\log_{" + nt(a) + "}x\\ \\Rightarrow\\ g'(x)=" +
        "\\dfrac{1}{x\\ln " + nt(a) + "}"));
      if (x > 0) {
        h += step('En ' + T('x=' + qt(x)) + ': la derivada val ' + key(T(nt(1 / (x * lna), 6))) + '.');
      } else {
        h += warnStep('El logaritme només existeix per ' + T('x>0') + '. Canvia el punt d\'avaluació.');
      }

      if (Math.abs(lna - 1) < 0.01) {
        h += step(ok('Amb aquesta base, ') + T('\\ln a\\approx 1') + ok(', i les dues fórmules es queden netes: ') +
          T("\\left(e^{x}\\right)'=e^{x}") + ' i ' + T("\\left(\\ln x\\right)'=\\dfrac{1}{x}") +
          '. Per això ' + T('e') + ' és la base natural.');
      }

      var filas = [2, 3, 10, Math.E].map(function (b) {
        return { mark: Math.abs(b - a) < 0.01,
          c: [T(nt(b, 4)), T(nt(b, 4) + '^{x}\\ln ' + nt(b, 4)), T('\\dfrac{1}{x\\ln ' + nt(b, 4) + '}'),
            T(nt(Math.log(b), 5))] };
      });
      h += tbl(['Base', 'Derivada de ' + T('a^{x}'), 'Derivada de ' + T('\\log_{a}x'), T('\\ln a')], filas);

      h += step(note('Truc previ molt útil: abans de derivar un logaritme, aplica les seves propietats. ') +
        T('\\ln x^{2}=2\\ln x') + note(', i derivar això és moltíssim més fàcil: surt ') +
        T('\\dfrac{2}{x}') + note('.'));

      h += plot({
        xmin: -2, xmax: 3,
        curves: [{ f: function (t) { return Math.pow(a, t); }, color: '#2563eb' },
        { f: function (t) { return Math.pow(a, t) * lna; }, color: '#059669', dash: '5 4' }],
        caption: 'Blau ' + T('a^{x}') + ', verd discontinu la seva derivada. Són proporcionals: aquest és el factor ' + T('\\ln a') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Trigonometricas ---------- */

  reg('trigo', function (node) {
    var out = shell(node, 'Applet · Derivades trigonomètriques', [
      'Les tres bàsiques, amb el signe menys del cosinus ben visible, que és on es perden més punts.',
      TD("\\left(\\sin x\\right)'=\\cos x\\qquad\\left(\\cos x\\right)'=-\\sin x\\qquad\\left(\\tan x\\right)'=\\dfrac{1}{\\cos^{2}x}"),
      'Mou el control lliscant i observa el gràfic: la derivada del sinus ' + key('és el si desplaçat') +
      ' un quart de tornada. Derivar equival a avançar l\'ona.',
      'Ponte en ' + T('x=0') + ': el si val ' + T('0') + ' i la seva derivada ' + T('1') +
      '. Aquí la corba puja amb pendent màxim.',
      'Ponte en ' + T('x\\approx 1{,}5708') + ', és a dir ' + T('\\tfrac{\\pi}{2}') + ': el si val ' + T('1') +
      ' i la seva derivada ' + T('0') + '. És la cresta, amb tangent horitzontal.',
      'L\'angle es mesura sempre en ' + key('radianes') + '. Les fórmules no valen en graus.'
    ],
      rng('x', 'x (radianes)', -6.28, 6.28, 0.01, 0)
    );

    live(node, out, function () {
      var x = readN(node, 'x', 0);
      var s = Math.sin(x), c = Math.cos(x), t = Math.tan(x);

      var h = step('Punt: ' + T('x=' + nt(x, 4)) + ' radiants, que són ' + num(x * 180 / Math.PI, 2) + ' grados.');
      h += tbl(['Funció', 'El seu valor', 'La seva derivada', 'Valor de la derivada'], [
        [T('\\sin x'), T(nt(s, 5)), T('\\cos x'), key(T(nt(c, 5)))],
        [T('\\cos x'), T(nt(c, 5)), T('-\\sin x'), key(T(nt(-s, 5)))],
        [T('\\tan x'), Math.abs(c) < 1e-6 ? bad('no existeix') : T(nt(t, 5)),
          T('\\dfrac{1}{\\cos^{2}x}'), Math.abs(c) < 1e-6 ? bad('no existeix') : key(T(nt(1 / (c * c), 5)))]
      ]);

      if (Math.abs(c) < 0.02) {
        h += warnStep('Aqu\u00ed ' + T('\\cos x\\approx 0') + ', i la tangent té una asímptota vertical. ' +
          'Ni ' + T('\\tan x') + ' ni la seva derivada existeixen en aquests punts.');
      }
      if (Math.abs(s) < 0.02) {
        h += step(ok('En aquest punt el si s\'anul·la i la seva derivada val ') + T(nt(c, 3)) +
          ok(', en valor absolut la màxima possible.') + ' El sinus creua l\'eix amb la major inclinació.');
      }
      if (Math.abs(Math.abs(s) - 1) < 0.02) {
        h += step(ok('Estem en una cresta o en una vall: ') + T('\\cos x\\approx 0') +
          ok(', tangent horitzontal.') + ' Aquí el si aconsegueix un extrem.');
      }

      h += plot({
        xmin: -6.5, xmax: 6.5, ymin: -1.6, ymax: 1.6,
        curves: [{ f: Math.sin, color: '#2563eb' }, { f: Math.cos, color: '#059669', dash: '5 4' }],
        pts: [{ x: x, y: s, color: '#dc2626' }, { x: x, y: c, color: '#b45309' }],
        segs: [{ x1: x - 1, y1: s - c, x2: x + 1, y2: s + c, color: '#dc2626', width: 1.8 }],
        caption: 'Blau ' + T('\\sin x') + ', verd discontinu ' + T('\\cos x') +
          '. La recta vermella és la tangent al si: la seva inclinació és l\'altura verda.'
      });
      return h;
    });
  });

  /* ---------- Applet · Entrenador de derivadas ---------- */

  var BANCO = [
    'x^7', '4x^3', 'x^2-5x+2', 'sqrt(x)', '1/x', '3/x^2', 'x^5-x', '2x^4+3x^2-7',
    'exp(x)', '5^x', 'ln(x)', 'log(x)', 'sin(x)', 'cos(x)', 'tan(x)',
    '3sin(x)', 'x+cos(x)', '2exp(x)-x^2', 'sqrt(x)+1/x', 'x^3-3x+ln(x)'
  ];

  reg('entrenador', function (node) {
    var estado = { i: 0 };
    var out = shell(node, 'Applet · Entrenador de derivades', [
      'Aquí derives tu. L\'applet proposa una funció, escriu la seva derivada i comprova si és correcta.',
      'La comprovació és ' + key('numèricA') + ': avalua la teva resposta i la veritable en diversos punts. ' +
      'Així accepta qualsevol forma equivalent, no sols la que jo escriuria.',
      'Exemple: si la funció és <code>x^2-5x+2</code>, introduïu <code>2x-5</code> i premeu Comprovació.',
      'Formes equivalents valen. Per a <code>sqrt(x)</code> s\'accepten <code>1/(2sqrt(x))</code> ' +
      'i també <code>0.5x^(-0.5)</code>.',
      'Polsa ' + key('Una altra funció') + ' per a canviar d\'exercici. No miris la solució abans d\'intentar-ho.'
    ],
      rowText('r', 'la teva derivada:', '') +
      row('<button class="ap-btn" data-role="comp">Comprova</button>' +
        '<button class="ap-btn ap-alt" data-role="nueva">Una altra funció</button>' +
        '<button class="ap-btn ap-alt" data-role="ver">Visualitza la solució</button>')
    );

    var btnNueva = node.querySelector('[data-role="nueva"]');
    var btnVer = node.querySelector('[data-role="ver"]');
    var campo = node.querySelector('[data-role="r"]');
    if (btnNueva) {
      btnNueva.addEventListener('click', function () {
        estado.i = Math.floor(Math.random() * BANCO.length);
        estado.ver = false;
        if (campo) campo.value = '';
      });
    }
    if (btnVer) {
      btnVer.addEventListener('click', function () { estado.ver = true; });
    }
    estado.i = Math.floor(Math.random() * BANCO.length);

    live(node, out, function () {
      var src = BANCO[estado.i];
      var A = simpN(parse(src)), DA = simpN(D(A));
      var h = step(key('Deriva aquesta funció: ') + TD('f(x)=' + tex(A)));
      h += step(note('Escrita en sintaxi del teclat: ') + '<code>' + src + '</code>');

      var resp = readS(node, 'r', '').replace(/\s/g, '');
      if (!resp) {
        h += step('Escriu la vostra resposta al camp i feu clic ' + key('Comprova') + '.');
      } else {
        var AA;
        try { AA = simpN(parse(resp)); } catch (e) {
          h += warnStep('No entenc la teva resposta: ' + e.message);
          return h;
        }
        h += step('La vostra resposta, interpretada: ' + TD("f'(x)=" + tex(AA)));
        var puntos = [0.7, 1.3, 2.1, 3.4, -0.6, -1.8, 4.2];
        var r = comparaEn(AA, fnOf(DA), puntos);
        if (r.filas.length === 0) {
          h += warnStep('No he pogut comparar en cap punt: revisa el domini de la teva expressió.');
        } else if (r.bien) {
          h += step(ok('Correcte ') + 'La vostra derivada coincideix amb la vertadera en tots els punts provats.');
        } else {
          h += warnStep(bad('Encara no. ') + 'Difereix a ' + r.fallos + ' de els ' + r.filas.length +
            ' punts provats. Mira la taula per a localitzar l\'error, i revisa si heu oblidat ' +
            'un signe, un coeficient o el ' + T('\\ln a') + ' d\'una exponencial.');
        }
        h += tbl(['Punt', 'La teva derivada', 'La veritable', 'Coincideix?'], r.filas);
      }

      if (estado.ver) {
        h += step(key('Solució: ') + TD("f'(x)=" + tex(DA)));
        h += step(note('Qualsevol forma equivalent és igual de vàlida. El que importa és el valor, no l\'escriptura.'));
      }
      return h;
    });
  });

  /* ===================================================================
     APARTADO 6 · PRODUCTO Y COCIENTE
     =================================================================== */

  /* ---------- Applet · Regla del producto ---------- */

  reg('producto', function (node) {
    var out = shell(node, 'Applet · Regla del producte', [
      'Escriu els dos factors per separat i l\'applet aplica la regla pas a pas, ' +
      'sense saltar-se cap substitució.',
      TD("\\left[f(x)\\cdot g(x)\\right]'=f'(x)\\cdot g(x)+f(x)\\cdot g'(x)"),
      'Es recita així: ' + key('la derivada de la primera per la segona sense derivar, més la primera sense derivar per la derivada de la segona') + '.',
      'Comença amb <code>x</code> i <code>cos(x)</code>: surt ' + T('\\cos x-x\\sin x') +
      '. És l\'exemple resolt 12a del llibre.',
      'Prova <code>x^2+1</code> i <code>ln(x)</code>: surt ' + T('2x\\ln x+x+\\dfrac{1}{x}') + '.',
      'Proveu <code>exp(x)</code> i <code>sin(x)</code>, i després <code>sin(x)</code> i <code>cos(x)</code>.'
    ].concat(SINTAXIS),
      rowText('f', 'primer factor f(x) =', 'x') +
      rowText('g', 'segundo factor g(x) =', 'cos(x)') +
      row(mini('a', 'avaluar en x =', 1, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'x'), B = readF(node, 'g', 'cos(x)');
      var a = readN(node, 'a', 1);
      if (!A.dast || !B.dast) return errBox('algun dels factors no es pot derivar amb regles.');

      var H = simpN(mul(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Producte: ' + TD('h(x)=\\left(' + A.tx + '\\right)\\cdot\\left(' + B.tx + '\\right)'));
      h += step(key('Pas 1. ') + 'Identifiquem els dos factors: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Pas 2. ') + 'Derivam cadascun per separat: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Pas 3. ') + 'Substituïm en la fórmula: ' +
        TD("h'(x)=\\underbrace{\\left(" + A.dtx + "\\right)\\cdot\\left(" + B.tx + "\\right)}_{f'\\cdot g}" +
        "+\\underbrace{\\left(" + A.tx + "\\right)\\cdot\\left(" + B.dtx + "\\right)}_{f\\cdot g'}"));
      h += step(key('Resultat: ') + TD("h'(x)=" + tex(DH)));

      var hv = ev(H, a), dv2 = ev(DH, a);
      h += step('En ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(hv, 5)) +
        ' i ' + T("h'(" + par(a) + ')=' + nt(dv2, 5)) + '.');

      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      h += step(note('Comprovació numèrica independent: ') + T(nt(apr, 6)) + '. ' +
        (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('Coincideix.') : bad('No coincideix.')));

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: hv, color: '#dc2626' }],
        caption: 'Blau el producte, verd discontinu la seva derivada.'
      });
      return h;
    });
  });

  /* ---------- Applet · Regla del cociente ---------- */

  reg('cocienteregla', function (node) {
    var out = shell(node, 'Applet · Regla del quocient', [
      'La més temuda, sobretot per l\'ordre de la resta, que no es pot canviar.',
      TD("\\left[\\dfrac{f(x)}{g(x)}\\right]'=\\dfrac{f'(x)\\cdot g(x)-f(x)\\cdot g'(x)}{\\left[g(x)\\right]^{2}}"),
      'Es recita així: ' + key('derivada del numerador pel denominador sense derivar, menys el numerador sense derivar per la derivada del denominador, tot entre el denominador al quadrat') + '.',
      'Comença amb <code>exp(x)</code> entre <code>x^2+1</code>: és l\'exemple 13a del llibre.',
      'Prova <code>x^2+x-3</code> entre <code>x+1</code>, i <code>sqrt(x)</code> entre <code>3x+4</code>.',
      'Prova <code>x</code> entre <code>x^2+1</code> i cerca on la derivada s\'anul·la: ' +
      'sortirà en ' + T('x=\\pm 1') + ', que és l\'exercici de tangents horitzontals de l\'apartat 3.',
      key('L\'ordre de la resta importa') + '. Si l\'inverteix, el resultat canvia de signe i l\'exercici està malament.'
    ].concat(SINTAXIS),
      rowText('f', 'numerador f(x) =', 'exp(x)') +
      rowText('g', 'denominador g(x) =', 'x^2+1') +
      row(mini('a', 'avaluar en x =', 1, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'exp(x)'), B = readF(node, 'g', 'x^2+1');
      var a = readN(node, 'a', 1);
      if (!A.dast || !B.dast) return errBox('el numerador o el denominador no es poden derivar amb regles.');
      if (Math.abs(B.f(a)) < 1e-12) {
        return errBox('el denominador s\'anul·la en ' + T('x=' + qt(a)) +
          '. Aquí la funció no existeix i no es pot derivar. Canvia el punt.');
      }

      var H = simpN(dv(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Quocient: ' + TD('h(x)=\\dfrac{' + A.tx + '}{' + B.tx + '}'));
      h += step(key('Pas 1. ') + 'Numerador i denominador: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Pas 2. ') + 'Les seves derivades: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Pas 3. ') + 'Substituïm, cuidant l\'ordre de la resta: ' +
        TD("h'(x)=\\dfrac{\\left(" + A.dtx + "\\right)\\left(" + B.tx + "\\right)-\\left(" +
        A.tx + "\\right)\\left(" + B.dtx + "\\right)}{\\left(" + B.tx + "\\right)^{2}}"));
      h += step(key('Resultat: ') + TD("h'(x)=" + tex(DH)));

      var dv2 = ev(DH, a);
      h += step('En ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(ev(H, a), 5)) +
        ' i ' + T("h'(" + par(a) + ')=' + nt(dv2, 5)) + '.');

      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      h += step(note('Comprovació numèrica: ') + T(nt(apr, 6)) + '. ' +
        (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('Coincideix.') : bad('No coincideix.')));

      h += warnStep('Si s\'ha escrit la resta a l\'inrevés, obtindreu ' + T(nt(-dv2, 5)) +
        ' en lloc de ' + T(nt(dv2, 5)) + '. És l\'error més freqüent, i canvia per complet ' +
        'les conclusions sobre creixement.');

      h += step(note('Drecera que convé conèixer: si el denominador és un nombre, no cal aquesta regla. ') +
        T("\\left[\\dfrac{f(x)}{5}\\right]'=\\dfrac{f'(x)}{5}") + note(', perquè dividir entre 5 és multiplicar per ') +
        T('\\tfrac{1}{5}') + note('.'));

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(H, a), color: '#dc2626' }],
        caption: 'Blau el quocient, verd discontinu la seva derivada.'
      });
      return h;
    });
  });

  /* ---------- Applet · El error de derivar factor a factor ---------- */

  reg('errorcomun', function (node) {
    var out = shell(node, 'Applet · Per què no es deriva factor a factor', [
      'La suma sí que es deriva tros a tros. El producte i el quocient ' + key('no') +
      '. Aquest applet ho demostra amb números, que és l\'única forma que es quedi gravat.',
      'Comença amb <code>x^2</code> i <code>x^3</code>: el producte és ' + T('x^{5}') +
      ', la derivada del qual és ' + T('5x^{4}') + '. Però ' + T("f'\\cdot g'=2x\\cdot 3x^{2}=6x^{3}") +
      ', que no s\'assembla en res.',
      'Prova <code>x</code> i <code>x</code>: el producte és ' + T('x^{2}') + ' i la seva derivada ' + T('2x') +
      ', mentre que ' + T("f'\\cdot g'=1") + '. Amb ' + T('x=5') + ' això són ' + T('10') + ' enfront de ' + T('1') + '.',
      'Prova també el quocient i compara amb ' + T("\\dfrac{f'}{g'}") + '.',
      'Canvia el punt d\'avaluació: no hi ha cap punt en què les dues columnes coincideixin, ' +
      'excepte coincidències aïllades sense cap valor general.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2') +
      rowText('g', 'g(x) =', 'x^3') +
      row(mini('a', 'avaluar en x =', 2, 0.5))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'x^2'), B = readF(node, 'g', 'x^3');
      var a = readN(node, 'a', 2);
      if (!A.dast || !B.dast) return errBox('alguna funció no es pot derivar amb regles.');

      var P = simpN(mul(A.ast, B.ast)), DP = simpN(D(P));
      var Q = simpN(dv(A.ast, B.ast)), DQ = simpN(D(Q));
      var malP = simpN(mul(A.dast, B.dast));
      var malQ = simpN(dv(A.dast, B.dast));
      var S = simpN(add(A.ast, B.ast)), DS = simpN(D(S));
      var bienS = simpN(add(A.dast, B.dast));

      var h = step('Funcions: ' + TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx) +
        'amb ' + T("f'(x)=" + A.dtx) + ' i ' + T("g'(x)=" + B.dtx) + '.');

      h += tbl(['Operació', 'Derivada correcta', 'El que molts escriuen', 'En ' + T('x=' + qt(a))], [
        ['Suma ' + T('f+g'), T(tex(DS)), T(tex(bienS)), ok('coincideixen: ' + num(ev(DS, a), 4))],
        ['Producte ' + T('f\\cdot g'), T(tex(DP)), T(tex(malP)),
          bad(num(ev(DP, a), 4) + ' enfront de ' + num(ev(malP, a), 4))],
        ['Quocient ' + T('f/g'), T(tex(DQ)), T(tex(malQ)),
          bad(num(ev(DQ, a), 4) + ' enfront de ' + num(ev(malQ, a), 4))]
      ]);

      h += step(ok('La suma s\u00ed. ') + 'La derivada d\'una suma és la suma de les derivades, i això es demostra ' +
        'directament amb la definició, perquè el límit d\'una suma és la suma dels límits.');
      h += warnStep(bad('El producte no. ') + 'Cal usar ' + T("f'g+fg'") +
        '. I el quocient exigeix ' + T("\\dfrac{f'g-fg'}{g^{2}}") + '. No hi ha drecera.');

      h += step(key('Una manera de recordar per què. ') +
        'Pensa a l\'àrea d\'un rectangle de costats ' + T('f') + ' i ' + T('g') +
        '. Si els dos costats creixen, l\'àrea creix per ' + key('dues franges') +
        ': una d\'alçada ' + T('g') + ' i una altra d\'amplària ' + T('f') +
        '. D\'aquí els dos sumants de la regla del producte.');

      var sp = Math.max(1.5, Math.abs(a));
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(DP), color: '#059669' }, { f: fnOf(malP), color: '#dc2626', dash: '5 4' }],
        pts: [{ x: a, y: ev(DP, a), color: '#059669' }, { x: a, y: ev(malP, a), color: '#dc2626' }],
        caption: 'Verd la derivada correcta del producte, vermell discontinu l\'error ' + T("f'\\cdot g'") +
          '. Són corbes diferents.'
      });
      return h;
    });
  });

  /* ===================================================================
     APARTADO 7 · REGLA DE LA CADENA
     =================================================================== */

  /* ---------- Applet · Composicion y regla de la cadena ---------- */

  reg('cadena', function (node) {
    var out = shell(node, 'Applet · Regla de la cadena, capa per capa', [
      'Escriu la funció ' + key('externa') + ' i la ' + key('interna') +
      '. En l\'externa usa ' + T('x') + ' com si fos ' + T('u') + ': l\'applet farà la substitució.',
      TD("\\left[g\\left(f(x)\\right)\\right]'=g'\\left(f(x)\\right)\\cdot f'(x)"),
      'Comença amb externa <code>cos(x)</code> i interna <code>x^4</code>: la composició és ' +
      T('\\cos x^{4}') + ' i la derivada ' + T('-4x^{3}\\sin x^{4}') + '. És l\'exemple del llibre.',
      'Prova externa <code>sqrt(x)</code> i interna <code>3x+1</code>: surt ' +
      T('\\dfrac{3}{2\\sqrt{3x+1}}') + '. Compara amb el que surt sense la cadena i veureu que manca ' + T('3') + '.',
      'Prova externa <code>exp(x)</code> i interna <code>7x-4</code>: surt ' + T('7e^{7x-4}') + '.',
      'Prova externa <code>ln(x)</code> i interna <code>2x^3-5</code>: surt ' + T('\\dfrac{6x^{2}}{2x^{3}-5}') + '.',
      'L\'última fila compara la derivada obtinguda amb la cadena i l\'obtinguda derivant la composició directament. Han de coincidir sempre.'
    ].concat(SINTAXIS),
      rowText('g', 'externa g(o), escrita amb x:', 'cos(x)') +
      rowText('f', 'interna f(x) =', 'x^4') +
      row(mini('a', 'avaluar en x =', 1, 0.25))
    );

    live(node, out, function () {
      var G = readF(node, 'g', 'cos(x)'), F = readF(node, 'f', 'x^4');
      var a = readN(node, 'a', 1);
      if (!G.dast || !F.dast) return errBox('alguna de les dues capes no es pot derivar amb regles.');

      var COMP = simpN(subst(G.ast, F.ast));
      var DCOMP = simpN(D(COMP));
      var GPfx = simpN(subst(G.dast, F.ast));
      var CADENA = simpN(mul(GPfx, F.dast));

      var h = step(key('Pas 1. ') + 'Les dues capes: ' +
        TD('g(u)=' + G.tx.replace(/x/g, 'u') + '\\qquad f(x)=' + F.tx));
      h += step(key('Pas 2. ') + 'La composició, substituint ' + T('u') + ' per ' + T('f(x)') + ': ' +
        TD('g\\left(f(x)\\right)=' + tex(COMP)));
      h += step(key('Pas 3. ') + 'Derivam cada capa per separat: ' +
        TD("g'(u)=" + G.dtx.replace(/x/g, 'u') + "\\qquad f'(x)=" + F.dtx));
      h += step(key('Pas 4. ') + 'En ' + T("g'") + ' cambiamos ' + T('u') + ' per ' + T('f(x)') + ': ' +
        TD("g'\\left(f(x)\\right)=" + tex(GPfx)));
      h += step(key('Pas 5. ') + 'Multipliquem per la derivada de la interna: ' +
        TD("\\left[g\\left(f(x)\\right)\\right]'=\\left(" + tex(GPfx) + "\\right)\\cdot\\left(" + F.dtx + "\\right)"));
      h += step(key('Resultat: ') + TD(tex(CADENA)));

      var v1 = ev(CADENA, a), v2 = ev(DCOMP, a);
      h += tbl(['Via de càlcul', 'Expressió', 'Valor en ' + T('x=' + qt(a))], [
        ['Regla de la cadena', T(tex(CADENA)), key(T(nt(v1, 6)))],
        ['Derivant la composició directament', T(tex(DCOMP)), key(T(nt(v2, 6)))],
        ['Coincideixen?', '', isFinite(v1) && isFinite(v2) && Math.abs(v1 - v2) < 1e-6 * (1 + Math.abs(v2)) ? ok('s\u00ed') : bad('no')]
      ]);

      var sinCadena = ev(GPfx, a);
      h += warnStep('L\'error típic és oblidar el factor ' + T("f'(x)") + '. Si et quedés en ' +
        T(tex(GPfx)) + ', en ' + T('x=' + qt(a)) + ' obtingues ' + T(nt(sinCadena, 5)) +
        ' en lloc de ' + T(nt(v1, 5)) + '. ' + key('La cadena no és opcional') + '.');

      var sp = Math.max(1.5, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(COMP), color: '#2563eb' }, { f: fnOf(CADENA), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(COMP, a), color: '#dc2626' }],
        caption: 'Blau la composició, verd discontinu la seva derivada.'
      });
      return h;
    });
  });

  /* ---------- Applet · Identificar las capas de una funcion ---------- */

  function capas(ast) {
    var lista = [], cur = ast, g = 0;
    while (g++ < 12) {
      if (cur.k === 'f') {
        lista.push({ d: 'funció ' + cur.n, nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.b.k === 'n') {
        lista.push({ d: 'potència d\'exponent ' + qt(cur.b.v), nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.a.k === 'n') {
        lista.push({ d: 'exponencial de base ' + qt(cur.a.v), nodo: cur });
        cur = cur.b;
      } else break;
    }
    return { lista: lista, nucleo: cur };
  }

  reg('cadenacapas', function (node) {
    var out = shell(node, 'Applet · Quantes capes té aquesta funció?', [
      'Abans de derivar cal ' + key('leer') + ' la funció: saber quina és la principal i quin el seu argument. ' +
      'Aquest applet la desmunta per tu.',
      'Comença amb <code>cos(x^2)</code>: dues capes, cosinus per fora i quadrat per dins.',
      'Prova <code>sqrt(sin(x))</code>: arrel per fora, sinus per dins.',
      'Prova <code>ln(sin(x)^2)</code>: ' + key('tres') + ' capes. És l\'exemple 6.16 dels apunts de teoria.',
      'Prova <code>(x^3-2x)^4</code>: la capa externa és una potència, no una funció amb nom.',
      'Us amb la diferència: <code>cos(x)*ln(x)</code> és un ' + key('producto') +
      ', i <code>cos(ln(x))</code> és una ' + key('composició') + '. No es deriven igual.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'ln(sin(x)^2)') +
      row(mini('a', 'avaluar en x =', 1, 0.25))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'ln(sin(x)^2)');
      var a = readN(node, 'a', 1);
      var K = capas(F.ast);

      var h = step('Funció: ' + TD('f(x)=' + F.tx));

      if (K.lista.length === 0) {
        h += step(note('Aquesta funció no és una composició: és elemental, o una suma, un producte o un quocient. ') +
          'Aquí no fa falta la regla de la cadena, sinó les de l\'apartat 6.');
      } else {
        h += step('Té ' + key(K.lista.length + (K.lista.length === 1 ? ' capa' : ' capas')) +
          ' de composició, de fora cap a dins:');
        var filas = K.lista.map(function (c, i) {
          return [String(i + 1) + '\u00ba', c.d, T(tex(c.nodo))];
        });
        filas.push([String(K.lista.length + 1) + '\u00ba', 'nucli', T(tex(K.nucleo))]);
        h += tbl(['Ordre', 'Què és', 'Expressió en aquest nivell'], filas);
        h += step(note('Es deriva de fora cap a dins, i es van multiplicant totes les derivades. ') +
          'Cada capa afegeix un factor al producte final.');
      }

      if (F.dtx) {
        h += step(key('Derivada completa: ') + TD("f'(x)=" + F.dtx));
        var dv3 = F.df(a);
        h += step('En ' + T('x=' + qt(a)) + ' vale ' + T(nt(dv3, 6)) + '. ' +
          note('Comprovació numèrica: ') + T(nt((F.f(a + 1e-6) - F.f(a - 1e-6)) / 2e-6, 6)) + '.');
      } else {
        h += warnStep('No puc derivar aquesta expressió amb regles: ' + (F.derr || ''));
      }

      h += step(key('Consell de lectura. ') + 'Pregunta-te sempre: si hauríeu d\'avaluar aquesta funció ' +
        'en ' + T('x=2') + ' amb una calculadora, ' + key('quina tecla prémeria l\'última?') +
        ' Aquesta és la capa externa, i per ella es comença a derivar.');
      return h;
    });
  });

  /* ---------- Applet · Derivacion logaritmica ---------- */

  reg('logaritmica', function (node) {
    var out = shell(node, 'Applet · Derivació logarítmica', [
      'Per a funcions del tipus ' + T('y=u(x)^{v(x)}') + ', amb variable a la base ' + key('y') +
      ' en l\'exponent. No hi ha regla directa que mereixi memoritzar-se: es prenen logaritmes.',
      'El procediment té cinc passos, i l\'applet els mostra tots amb les teves funcions.',
      'Comença amb la base <code>2x</code> i exponent <code>x+5</code>: és l\'exemple 6.18 de les anotacions.',
      'Prova base <code>sin(x)</code> i exponent <code>x^3-2</code>, l\'exemple 6.19.',
      'Prova base <code>x</code> i exponent <code>x</code>: la famosa ' + T('x^{x}') +
      ', la derivada del qual és ' + T('x^{x}\\left(\\ln x+1\\right)') + '.',
      'L\'avantatge no és la fórmula: és que converteix una potència complicada en un ' + key('producto') +
      ', que ja saps derivar.'
    ].concat(SINTAXIS),
      rowText('u', 'base u(x) =', '2x') +
      rowText('v', 'exponente v(x) =', 'x+5') +
      row(mini('a', 'avaluar en x =', 1, 0.25))
    );

    live(node, out, function () {
      var U = readF(node, 'u', '2x'), V = readF(node, 'v', 'x+5');
      var a = readN(node, 'a', 1);
      if (!U.dast || !V.dast) return errBox('la base o l\'exponent no es poden derivar amb regles.');

      var Y = simpN(pw(U.ast, V.ast));
      var DY = simpN(D(Y));
      var corchete = simpN(add(mul(V.dast, fnode('ln', U.ast)), dv(mul(V.ast, U.dast), U.ast)));

      var h = step('Funció: ' + TD('y=\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Pas 1. ') + 'Prenem logaritmes en els dos membres: ' +
        TD('\\ln y=\\ln\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Pas 2. ') + 'Baixem l\'exponent amb la propietat ' + T('\\ln u^{v}=v\\ln u') + ': ' +
        TD('\\ln y=\\left(' + V.tx + '\\right)\\cdot\\ln\\left(' + U.tx + '\\right)'));
      h += step(key('Pas 3. ') + 'Derivam els dos membres. A l\'esquerra actua la regla de la cadena; ' +
        'a la dreta, la del producte: ' +
        TD("\\dfrac{y'}{y}=\\left(" + V.dtx + "\\right)\\ln\\left(" + U.tx + "\\right)+\\left(" +
        V.tx + "\\right)\\cdot\\dfrac{" + U.dtx + "}{" + U.tx + "}"));
      h += step(key('Pas 4. ') + 'Acomiadaments ' + T("y'") + ' multiplicant per ' + T('y') + ': ' +
        TD("y'=\\left[" + tex(corchete) + "\\right]\\cdot\\left(" + U.tx + "\\right)^{" + V.tx + "}"));
      h += step(key('Pas 5. ') + 'I ja està. Resultat ordenat: ' + TD("y'=" + tex(DY)));

      var v1 = ev(DY, a), v2 = ev(corchete, a) * ev(Y, a);
      var apr = (ev(Y, a + 1e-6) - ev(Y, a - 1e-6)) / 2e-6;
      h += tbl(['Via', 'Valor en ' + T('x=' + qt(a))], [
        ['Derivació logarítmica', key(T(nt(v2, 6)))],
        ['Derivada simbòlica directa', key(T(nt(v1, 6)))],
        ['Càlcul numèric', T(nt(apr, 6))],
        ['Coincideixen les tres?', isFinite(v1) && isFinite(v2) && isFinite(apr) &&
          Math.abs(v1 - v2) < 1e-5 * (1 + Math.abs(v1)) &&
          Math.abs(v1 - apr) < 1e-3 * (1 + Math.abs(v1)) ? ok('s\u00ed') : bad('revisa el domini en aquest punt')]
      ]);

      if (U.f(a) <= 0) {
        h += warnStep('En ' + T('x=' + qt(a)) + ' la base val ' + T(nt(U.f(a), 4)) +
          ', que no és positiva. El logaritme no existeix aquí, i per tant tampoc aquest procediment. ' +
          'Canvia el punt d\'avaluació.');
      }

      h += step(note('Quan fa falta aquest mètode. ') + 'Només si hi ha ' + key('variable en l\'exponent i en la base') +
        ' alhora. Si l\'exponent és un nombre, utilitza la regla de potència; si la base és un nombre, ' +
        'la de l\'exponencial. Aquest mètode és per al cas mixt.');
      return h;
    });
  });

  /* ---------- Applet · Producto frente a composicion ---------- */

  reg('productovscadena', function (node) {
    var out = shell(node, 'Applet · Producte o composició: no és el mateix', [
      'Amb les mateixes dues funcions es poden formar coses molt diferents. Aquest applet les posa costat a costat.',
      'Comença amb <code>cos(x)</code> i <code>ln(x)</code>. El producte és ' + T('\\cos x\\cdot\\ln x') +
      '; la composició és ' + T('\\cos\\left(\\ln x\\right)') + '. Ni les funcions ni les derivades s\'assemblen.',
      'Prova <code>x^2</code> i <code>sin(x)</code>: producte ' + T('x^{2}\\sin x') +
      ', composició ' + T('\\sin^{2}x') + ' en un ordre i ' + T('\\sin x^{2}') + ' en l\'altre. Tres coses diferents.',
      'Fixa\'t a la fila de valors numèrics: és la prova més difícil de discutir.',
      'La confusió entre producte i composició és, amb diferència, l\'error més car d\'aquest tema, ' +
      'perquè porta a aplicar la regla equivocada des del primer pas.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'cos(x)') +
      rowText('g', 'g(x) =', 'ln(x)') +
      row(mini('a', 'avaluar en x =', 2, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'cos(x)'), B = readF(node, 'g', 'ln(x)');
      var a = readN(node, 'a', 2);
      if (!A.dast || !B.dast) return errBox('alguna funció no es pot derivar amb regles.');

      var P = simpN(mul(A.ast, B.ast));
      var C1 = simpN(subst(A.ast, B.ast));
      var C2 = simpN(subst(B.ast, A.ast));
      var DP = simpN(D(P)), DC1 = simpN(D(C1)), DC2 = simpN(D(C2));

      function fila(nombre, E, DE) {
        var ve = ev(E, a), vd = ev(DE, a);
        return [nombre, T(tex(E)), T(tex(DE)),
          isFinite(ve) ? T(nt(ve, 4)) : bad('\u2014'),
          isFinite(vd) ? key(T(nt(vd, 4))) : bad('\u2014')];
      }

      var h = step('Funcions de partida: ' + TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += tbl(['Què construïm', 'Expressió', 'La seva derivada',
        'Valor en ' + T('x=' + qt(a)), 'Derivada en ' + T('x=' + qt(a))], [
        fila('Producte ' + T('f\\cdot g'), P, DP),
        fila('Composició ' + T('f\\circ g'), C1, DC1),
        fila('Composició ' + T('g\\circ f'), C2, DC2)
      ]);

      h += step(key('Regla que s\'aplica en cada cas. ') +
        'Producte: ' + T("f'g+fg'") + '. Composició: ' + T("g'(f(x))\\cdot f'(x)") +
        '. Triar malament la regla en el primer pas arruïna tot l\'exercici.');
      h += warnStep('Observa també que ' + T('f\\circ g') + ' i ' + T('g\\circ f') +
        ' són diferents entre si. ' + key('La composició no és commutativa') +
        ', al contrari que el producte.');

      var sp = 2;
      h += plot({
        xmin: Math.max(0.05, a - sp), xmax: a + sp,
        curves: [{ f: fnOf(P), color: '#2563eb' }, { f: fnOf(C1), color: '#059669' },
        { f: fnOf(C2), color: '#b45309', dash: '5 4' }],
        caption: 'Blau el producte, verd ' + T('f\\circ g') + ', taronja discontinua ' + T('g\\circ f') + '.'
      });
      return h;
    });
  });

  console.info('derivades der-applets-extra.js carregat: 16 applets registrats.');
})();

(function () {
  function remontar() {
    var n = 0;
    document.querySelectorAll('[data-applet-der]').forEach(function (nodo) {
      if (nodo.querySelector('.ap-err')) {
        nodo.removeAttribute('data-der-listo');
        nodo.innerHTML = '';
        n++;
      }
    });
    if (n && window.DER && window.DER.boot) window.DER.boot();
    console.info('derivades remuntats: ' + n);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', remontar);
  } else {
    remontar();
  }
})();
