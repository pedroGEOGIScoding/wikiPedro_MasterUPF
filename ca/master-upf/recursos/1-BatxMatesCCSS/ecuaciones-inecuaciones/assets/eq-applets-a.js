/* =====================================================================
   eq-applets-a.js · Módulo A del Tema 3 Ecuaciones e inecuaciones
   1.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales

   Applets de los apartados 3.1, 3.2 y 3.3:
     resolverLineal    resolución paso a paso de una ecuación lineal
     equivalentes      laboratorio de ecuaciones equivalentes
     clasificaLineal   única / identidad / incompatible, con la recta
     compruebaSol      comprobación de candidatos a solución
     despejaFormula    despeje de una letra en una fórmula
     problemaLineal    del enunciado al lenguaje algebraico
     incompletas       ecuaciones de segundo grado incompletas
     completarCuadrado deducción de la fórmula general
     discriminante     discriminante y número de soluciones, con parábola
     parabolaABC       deslizadores a, b, c sobre la parábola
     vieta             suma y producto de raíces, reconstrucción
     bicuadrada        cambio de variable en las bicuadradas
     bipotencial       ecuaciones ax^(2n) + bx^n + c = 0
     cambioAuxiliar    otros cambios de variable

   Depende de eq-applets.js (window.EQ). Se carga después.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EQ;
  if (!S) { console.error('[equacions] eq-applets-a.js sense nucli'); return; }

  var R = S.registry, K = S.K, KD = S.KD, F = S.Frac, T = S.pTex, esc = S.esc;
  var kf = S.kf, nc = S.nc, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales
     ================================================================== */

  /* El armazón registra los errores en una pila que no existe en este
     tema, así que cada applet atrapa sus propios avisos y los muestra
     como texto amable, sin romper la página. */
  function guarda(f) {
    return function (v, ctl, out, api) {
      try { return f(v, ctl, out, api); }
      catch (e) { return '<div class="mx-bad">' + esc(e && e.message ? e.message : String(e)) + '</div>'; }
    };
  }

  /* Lee una casilla que debe contener un número: 3, -2, 0,5 o 3/4. */
  function fr(txt, nombre) {
    var p = S.parsePol(String(txt), 'x', nombre);
    if (S.pGrado(p) > 0) throw Error(nombre + ' ha de ser un nombre, no una expressió amb x. Val un enter (3), un decimal (0,5) o una fracció (3/4).');
    return p[0];
  }
  function ft(f) { return f.tex(true); }
  function fv(f) { return f.val(); }
  function esCero(f) { return f.n === 0n; }
  function FR(n, d) { return new F(BigInt(n), BigInt(d === undefined ? 1 : d)); }

  /* Rellena controles desde un botón de escenario. */
  function pon(ctl, obj) {
    Object.keys(obj).forEach(function (k) {
      var e = ctl[k];
      if (!e) return;
      if (e.type === 'checkbox') e.checked = !!obj[k];
      else e.value = String(obj[k]);
      if (e.type === 'range') { try { e.dispatchEvent(new window.Event('input')); } catch (x) { } }
    });
  }
  function escenarios(lista, etiqueta) {
    return {
      type: 'presets',
      label: etiqueta || 'Escenaris',
      list: lista.map(function (c) {
        return { label: c.txt, title: c.tit || '', apply: function (ctl) { pon(ctl, c.set); } };
      })
    };
  }

  /* Cadena de transformaciones equivalentes. */
  function cad(filas) {
    return '<div class="eq-cadena">' + filas.map(function (f) {
      return '<div class="eq-fila ' + (f.c || '') + '">' +
        '<div class="eq-rot">' + esc(f.rot) + '</div>' +
        '<div class="eq-mat">' + K(f.tex) + '</div></div>';
    }).join('') + '</div>';
  }
  function fila(rot, tex, c) { return { rot: rot, tex: tex, c: c || '' }; }

  function tarjeta(titulo, html, clase) {
    return '<div class="ap-card ' + (clase || '') + '"><div class="ap-card-tit">' + esc(titulo) + '</div>' + html + '</div>';
  }
  function rejilla(cartas) { return '<div class="ap-grid2">' + cartas.join('') + '</div>'; }
  function enun(html) { return '<div class="ap-enun">' + html + '</div>'; }
  function nota(html) { return '<p class="ap-note">' + html + '</p>'; }

  /* Tres cajas con el caso del discriminante activo. */
  function cajasDisc(estado) {
    var defs = [
      ['dos', '\\Delta > 0', 'Dues solucions reals diferents. La paràbola talla l\'eix OX en dos punts.'],
      ['doble', '\\Delta = 0', 'Una solució doble. La paràbola és tangent a l\'eix OX: el toca sense travessar-lo.'],
      ['cap', '\\Delta < 0', 'Cap solució real. La paràbola queda sencera per damunt o per sota de l\'eix OX.']
    ];
    return '<div class="eq-disc">' + defs.map(function (d) {
      return '<div class="eq-disc-caja' + (d[0] === estado ? ' eq-on' : '') + '"><b>' + K(d[1]) + '</b>' + d[2] + '</div>';
    }).join('') + '</div>';
  }

  /* Ventana razonable para una gráfica a partir de puntos de interés. */
  function ventana(xs, f, opts) {
    opts = opts || {};
    var fin = xs.filter(function (x) { return isFinite(x); });
    var m = 3;
    if (fin.length) {
      fin.forEach(function (x) { m = Math.max(m, Math.abs(x) + 2); });
    }
    m = Math.min(20, Math.ceil(m));
    var ys = [], i, x, y;
    for (i = -60; i <= 60; i++) {
      x = m * i / 60;
      y = f(x);
      if (isFinite(y)) ys.push(y);
    }
    (opts.ys || []).forEach(function (v) { if (isFinite(v)) ys.push(v); });
    if (!ys.length) ys = [0];
    var yM = Math.max.apply(null, ys), ym = Math.min.apply(null, ys);
    if (yM > 60) yM = 60;
    if (ym < -60) ym = -60;
    yM = Math.max(2, Math.ceil(yM + 1));
    ym = Math.min(-2, Math.floor(ym - 1));
    return { xmin: -m, xmax: m, ymin: ym, ymax: yM };
  }

  /* Raíz n-ésima exacta de una fracción, si existe. */
  function raizExacta(f, n) {
    var p = Number(f.n), q = Number(f.d), s = p < 0 ? -1 : 1;
    p = Math.abs(p);
    var rp = Math.round(Math.pow(p, 1 / n)), rq = Math.round(Math.pow(q, 1 / n));
    if (Math.pow(rp, n) === p && Math.pow(rq, n) === q) return new F(BigInt(s * rp), BigInt(rq));
    return null;
  }
  /* Raíz cuadrada exacta en forma de radical simplificado: √(p/q). */
  function raizCuadTex(f) {
    var p = Number(f.n), q = Number(f.d);
    var sr = S.simplRaiz(p * q);
    var fuera = sr.fuera, dentro = sr.dentro;
    var g = S.mcd(fuera, q) || 1;
    fuera /= g; q /= g;
    var arriba = (dentro === 1) ? String(fuera) : (fuera === 1 ? '' : String(fuera)) + '\\sqrt{' + dentro + '}';
    return q === 1 ? arriba : '\\dfrac{' + arriba + '}{' + q + '}';
  }
  /* Texto exacto (o aproximado) de la raíz n-ésima de un valor de t. */
  function raizNTex(t, n) {
    /* t es un Irr del núcleo */
    if (t.esRacional()) {
      var f = t.frac();
      var ex = raizExacta(f, n);
      if (ex) return { tex: ft(ex), exacto: true, val: ex.val() };
      if (n === 2) return { tex: raizCuadTex(f), exacto: true, val: Math.sqrt(f.val()) };
      var cuerpo = f.d === 1n ? String(f.n) : '\\dfrac{' + f.n + '}{' + f.d + '}';
      return { tex: '\\sqrt[' + n + ']{' + cuerpo + '}', exacto: true, val: Math.pow(f.val(), 1 / n) };
    }
    var v = Math.pow(Math.abs(t.val()), 1 / n) * (t.val() < 0 ? -1 : 1);
    return { tex: kf(v, 4), exacto: false, val: v };
  }
  /* Logaritmo exacto: ¿t = base^k con k entero? */
  function logExacto(t, b) {
    if (!(t > 0) || !(b > 0) || b === 1) return null;
    var r = Math.round(Math.log(t) / Math.log(b));
    if (Math.abs(Math.pow(b, r) - t) < 1e-9 * Math.max(1, t)) return r;
    return null;
  }

  /* Resolución de A(x) = B(x) cuando queda de primer grado. */
  function resuelveLin(A, B) {
    var D = S.pResta(A, B);
    if (S.pEsCero(D)) return { tipo: 'identidad', tex: 'x \\in \\mathbb{R}', poli: D };
    var g = S.pGrado(D);
    if (g === 0) return { tipo: 'incompatible', tex: '\\varnothing', poli: D };
    if (g === 1) {
      var L = S.solLineal(D[1], D[0]);
      return { tipo: 'unica', x: L.x, tex: L.tex, poli: D };
    }
    return { tipo: 'grau', g: g, poli: D };
  }
  function textoTipo(Rl) {
    if (Rl.tipo === 'identidad') return S.badge('identitat: infinites solucions', 'si');
    if (Rl.tipo === 'incompatible') return S.badge('incompatible: cap solució', 'no');
    if (Rl.tipo === 'unica') return S.badge('una única solució', 'si');
    return S.badge('no és de primer grau (grau ' + Rl.g + ')', 'info');
  }

  /* Comprobación de una solución en las dos cajas grandes. */
  function comprobacionHTML(A, B, x) {
    var c = S.comprueba(A, B, x);
    return '<div class="eq-check">' +
      '<div class="eq-check-caja ' + (c.ok ? 'eq-ok' : 'eq-ko') + '">Primer membre en ' +
      K('x = ' + kf(x, 4)) + ': ' + K(kf(c.izq, 4)) + '</div>' +
      '<div class="eq-check-caja ' + (c.ok ? 'eq-ok' : 'eq-ko') + '">Segon membre en ' +
      K('x = ' + kf(x, 4)) + ': ' + K(kf(c.der, 4)) + '</div>' +
      '</div>' +
      (c.ok ? nota('Els dos membres coincideixen: la solució és correcta.')
        : nota('Els dos membres no coincideixen (es diferencien en ' + nc(c.dif, 4) + '): aquest valor no és solució.'));
  }

  /* ==================================================================
     1 · resolverLineal
     ================================================================== */
  R.resolverLineal = function (node) {
    S.shell(node, 'Resol la teva equació de primer grau pas a pas',
      'Escriu cada membre per separat, sense el signe igual i sense espais: ' +
      '<code>2(x-3)+5</code>, <code>x/2+x/3</code>, <code>0,5x-1</code>, <code>3(x-1)-2(x+4)</code>. ' +
      'Usa <code>^</code> per als exponents i la barra <code>/</code> per a dividir entre un nombre. ' +
      'L\'applet passa tot al primer membre, treu denominadors multiplicant pel m.c.m. i aïlla la incògnita.',
      [
        { id: 'izq', label: 'Primer membre', type: 'text', value: '2(x-3)+5', ancho: '15rem' },
        { id: 'der', label: 'Segon membre', type: 'text', value: 'x+1', ancho: '15rem' },
        escenarios([
          { txt: '2(x−3)+5 = x+1', set: { izq: '2(x-3)+5', der: 'x+1' } },
          { txt: 'x/2 + x/3 = 5', set: { izq: 'x/2+x/3', der: '5' } },
          { txt: '(x−1)/2 − (x+3)/5 = 1', set: { izq: '(x-1)/2-(x+3)/5', der: '1' } },
          { txt: 'identitat: 3(x−1)−2(x+4) = x−11', set: { izq: '3(x-1)-2(x+4)', der: 'x-11' } },
          { txt: 'incompatible: 2(x+1) = 2x+5', set: { izq: '2(x+1)', der: '2x+5' } },
          { txt: 'coeficients decimals', set: { izq: '0,5x-1,5', der: '0,2x+0,9' } },
          { txt: 'sorpresa: x(x−2) = x²−8', set: { izq: 'x(x-2)', der: 'x^2-8' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'el primer membre');
        var B = S.parsePol(v.der, 'x', 'el segon membre');
        var P = S.resuelveLinealPaso(v.izq, v.der);
        var Rl = resuelveLin(A, B);
        var h = S.expr('Equació de partida', T(A) + ' = ' + T(B));
        var filas = [];
        P.pasos.forEach(function (p, i) {
          filas.push(fila(p.t, p.tex, i === 0 ? 'eq-clave' : ''));
        });
        if (Rl.tipo === 'identidad') {
          filas.push(fila('Tot es cancel·la', '0 = 0', 'eq-bien'));
          h += cad(filas);
          h += S.expr('Es compleix per a qualsevol valor de x', 'x \\in \\mathbb{R}');
          h += textoTipo(Rl);
          h += nota('Els dos membres eren la mateixa expressió escrita d\'una altra forma. No és una equació amb una incògnita per aïllar, sinó una <b>identitat</b>.');
          return h;
        }
        if (Rl.tipo === 'incompatible') {
          filas.push(fila('Desapareix la x i queda', T(Rl.poli) + ' = 0', 'eq-mal'));
          h += cad(filas);
          h += S.expr('Conjunt solució', '\\varnothing');
          h += textoTipo(Rl);
          h += nota('En agrupar, els termes en x es cancel·len i queda una igualtat numèrica falsa. Cap nombre la compleix: l\'equació és <b>incompatible</b>.');
          return h;
        }
        if (Rl.tipo === 'grau') {
          h += cad(filas.concat([fila('Grau que queda', T(Rl.poli) + ' = 0', 'eq-clave')]));
          h += textoTipo(Rl);
          if (Rl.g === 2) {
            var Q = S.solCuadratica(Rl.poli[2], Rl.poli[1], Rl.poli[0]);
            h += nota('És una equació de segon grau. La seva solució s\'estudia en l\'apartat següent: ' +
              K(S.raicesTex(Q)) + '.');
          } else {
            h += nota('Aquest applet només resol equacions que acaben sent de primer grau. Prova d\'escriure dos membres els graus més alts dels quals es cancel·lin.');
          }
          return h;
        }
        h += cad(filas);
        h += S.expr('Solució', 'x = ' + ft(Rl.x) +
          (Rl.x.esEntero() ? '' : ' \\approx ' + kf(fv(Rl.x), 4)));
        h += textoTipo(Rl);
        h += '<h5 class="ap-card-tit">Comprovació</h5>' + comprobacionHTML(A, B, fv(Rl.x));
        return h;
      }));
  };

  /* ==================================================================
     2 · equivalentes
     ================================================================== */
  var OPS = [
    { value: 'mas', label: 'sumar el nombre k als dos membres' },
    { value: 'menos', label: 'restar el nombre k als dos membres' },
    { value: 'kx', label: 'sumar k·x als dos membres' },
    { value: 'por', label: 'multiplicar els dos membres per k' },
    { value: 'entre', label: 'dividir els dos membres entre k' }
  ];
  R.equivalentes = function (node) {
    S.shell(node, 'Laboratori d\'equacions equivalents',
      'Escriu una equació en dues caselles (<code>2x-3</code> i <code>x+1</code>), tria una operació i un valor de ' +
      '<code>k</code> (admet <code>-4</code>, <code>0,5</code> o <code>3/2</code>). L\'applet aplica l\'operació als ' +
      '<b>dos membres</b> i compara les solucions de l\'equació original i de la transformada. ' +
      'Prova també amb <code>k = 0</code> en multiplicar: és el cas que trenca l\'equivalència.',
      [
        { id: 'izq', label: 'Primer membre', type: 'text', value: '2x-3', ancho: '12rem' },
        { id: 'der', label: 'Segon membre', type: 'text', value: 'x+1', ancho: '12rem' },
        { id: 'op', label: 'Operació', type: 'select', options: OPS, value: 'mas' },
        { id: 'k', label: 'Valor de k', type: 'text', value: '3', ancho: '7rem' },
        escenarios([
          { txt: 'sumar 3', set: { izq: '2x-3', der: 'x+1', op: 'mas', k: '3' } },
          { txt: 'restar x', set: { izq: '2x-3', der: 'x+1', op: 'kx', k: '-1' } },
          { txt: 'multiplicar per 5', set: { izq: 'x/5-1', der: '2', op: 'por', k: '5' } },
          { txt: 'dividir entre 4', set: { izq: '4x', der: '20', op: 'entre', k: '4' } },
          { txt: 'multiplicar per 0 (perill)', set: { izq: '2x-3', der: 'x+1', op: 'por', k: '0' } },
          { txt: 'multiplicar per −1', set: { izq: '-x+2', der: '5', op: 'por', k: '-1' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'el primer membre');
        var B = S.parsePol(v.der, 'x', 'el segon membre');
        var k = fr(v.k, 'El valor de k');
        var A2, B2, rot;
        if (v.op === 'mas') { A2 = S.pSuma(A, [k]); B2 = S.pSuma(B, [k]); rot = 'Sumo ' + k.txt() + ' als dos membres'; }
        else if (v.op === 'menos') { A2 = S.pResta(A, [k]); B2 = S.pResta(B, [k]); rot = 'Resto ' + k.txt() + ' als dos membres'; }
        else if (v.op === 'kx') {
          var m = S.pMono(k, 1);
          A2 = S.pSuma(A, m); B2 = S.pSuma(B, m); rot = 'Sumo ' + k.txt() + 'x als dos membres';
        } else if (v.op === 'por') { A2 = S.pEscala(A, k); B2 = S.pEscala(B, k); rot = 'Multiplico els dos membres per ' + k.txt(); }
        else {
          if (esCero(k)) throw Error('No es pot dividir entre 0: aquesta operació no està permesa en cap pas d\'una equació.');
          A2 = S.pEscala(A, FR(1).entre(k)); B2 = S.pEscala(B, FR(1).entre(k));
          rot = 'Divideixo els dos membres entre ' + k.txt();
        }
        var R1 = resuelveLin(A, B), R2 = resuelveLin(A2, B2);
        var mismo = R1.tipo === R2.tipo &&
          (R1.tipo !== 'unica' || R1.x.cmp(R2.x) === 0) &&
          (R1.tipo !== 'grau' || R1.g === R2.g);
        var h = cad([
          fila('Equació de partida', T(A) + ' = ' + T(B), 'eq-clave'),
          fila(rot, T(A2) + ' = ' + T(B2), mismo ? 'eq-bien' : 'eq-mal')
        ]);
        h += rejilla([
          tarjeta('Solució de l\'original', KD(R1.tipo === 'unica' ? 'x = ' + ft(R1.x) : R1.tipo === 'grau' ? '\\text{grau } ' + R1.g : R1.tex), 'ap-card-ok'),
          tarjeta('Solució de la transformada', KD(R2.tipo === 'unica' ? 'x = ' + ft(R2.x) : R2.tipo === 'grau' ? '\\text{grau } ' + R2.g : R2.tex), mismo ? 'ap-card-ok' : 'ap-card-ko')
        ]);
        h += mismo ? S.badge('les dues equacions són equivalents', 'si')
          : S.badge('compte: la transformada NO és equivalent', 'no');
        if (v.op === 'por' && esCero(k)) {
          h += nota('Multiplicar per zero converteix qualsevol equació en <b>0 = 0</b>, que es compleix sempre. Es perd tota la informació: per això la regla del producte exigeix <b>k diferent de zero</b>.');
        } else if (mismo) {
          h += nota('Sumar el mateix nombre (o la mateixa expressió) als dos membres i multiplicar els dos membres per un nombre diferent de zero produeixen equacions <b>equivalents</b>: tenen exactament les mateixes solucions. Aquestes dues regles són les úniques que necessites per aïllar.');
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · clasificaLineal
     ================================================================== */
  R.clasificaLineal = function (node) {
    S.shell(node, 'Única solució, identitat o incompatible',
      'Mou els controls lliscants de <code>a</code> i <code>b</code> a l\'equació <code>ax + b = 0</code> i observa els tres ' +
      'casos possibles. Fixa\'t sobretot en el que passa quan <code>a = 0</code>: la recta es torna horitzontal i, segons ' +
      'el valor de <code>b</code>, l\'equació passa a tenir infinites solucions o cap.',
      [
        { id: 'a', label: 'Coeficient a', type: 'range', min: -5, max: 5, step: 0.5, value: 2 },
        { id: 'b', label: 'Terme independent b', type: 'range', min: -10, max: 10, step: 1, value: -6 },
        escenarios([
          { txt: '3x − 12 = 0', set: { a: 3, b: -12 } },
          { txt: '−2x + 1 = 0', set: { a: -2, b: 1 } },
          { txt: '0,5x − 4 = 0', set: { a: 0.5, b: -4 } },
          { txt: 'identitat: 0x + 0 = 0', set: { a: 0, b: 0 } },
          { txt: 'incompatible: 0x + 5 = 0', set: { a: 0, b: 5 } },
          { txt: 'incompatible: 0x − 7 = 0', set: { a: 0, b: -7 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El terme independent b');
        var L = S.solLineal(a, b);
        var pol = S.pDe([b, a]);
        var h = S.expr('Equació', T(pol) + ' = 0');
        var estado = L.tipo;
        var defs = [
          ['unica', 'a \\neq 0', 'Una única solució: ' + '<b>' + 'x = -b/a' + '</b>' + '. La recta talla l\'eix OX en un punt.'],
          ['identidad', 'a = 0,\\; b = 0', 'Queda 0 = 0, cert sempre: infinites solucions. La recta és el mateix eix OX.'],
          ['incompatible', 'a = 0,\\; b \\neq 0', 'Queda b = 0, fals: cap solució. La recta és horitzontal i no toca a l\'eix OX.']
        ];
        h += '<div class="eq-disc">' + defs.map(function (d) {
          return '<div class="eq-disc-caja' + (d[0] === estado ? ' eq-on' : '') + '"><b>' + K(d[1]) + '</b>' + d[2] + '</div>';
        }).join('') + '</div>';
        if (L.tipo === 'unica') {
          h += cad([
            fila('Passo el terme independent', ft(a) + 'x = ' + ft(b.opuesto())),
            fila('Divideixo entre el coeficient de x', 'x = \\dfrac{' + b.opuesto().tex(true) + '}{' + ft(a) + '} = ' + ft(L.x), 'eq-bien')
          ]);
        } else if (L.tipo === 'identidad') {
          h += cad([fila('Substitueixo els coeficients', '0 \\cdot x + 0 = 0'), fila('Queda', '0 = 0', 'eq-bien')]);
        } else {
          h += cad([fila('Substitueixo els coeficients', '0 \\cdot x + ' + ft(b) + ' = 0'), fila('Queda', ft(b) + ' = 0 \\;\\text{(fals)}', 'eq-mal')]);
        }
        h += S.expr('Conjunt solució', L.conj.tex());
        var av = fv(a), bv = fv(b);
        var raiz = av !== 0 ? -bv / av : 0;
        var W = ventana([raiz], function (x) { return av * x + bv; });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: function (x) { return av * x + bv; }, col: COL.azul, label: 'y = ' + T(pol), lx: 690, ly: 78 }],
          puntos: av !== 0 ? [{ x: raiz, y: 0, col: COL.rojo, tex: 'x = ' + ft(L.x) }] : [],
          cap: 'La solució de ' + K(T(pol) + ' = 0') + ' és l\'abscissa del punt on la recta ' +
            K('y = ' + T(pol)) + ' talla l\'eix OX.'
        });
        return h;
      }));
  };

  /* ==================================================================
     4 · compruebaSol
     ================================================================== */
  R.compruebaSol = function (node) {
    S.shell(node, 'Comprovador de solucions',
      'Escriu els dos membres de l\'equació i, a la tercera casella, els valors que vols comprovar separats per ' +
      'espais: <code>2 -3 1/2</code>. L\'applet substitueix cada candidat en els dos membres i et diu si la igualtat es ' +
      'compleix. A sota apareix el conjunt solució veritable, perquè compares.',
      [
        { id: 'izq', label: 'Primer membre', type: 'text', value: 'x^2-5x', ancho: '12rem' },
        { id: 'der', label: 'Segon membre', type: 'text', value: '-6', ancho: '12rem' },
        { id: 'xs', label: 'Valors a comprovar', type: 'text', value: '1 2 3 -6', ancho: '12rem' },
        escenarios([
          { txt: 'x² − 5x = −6', set: { izq: 'x^2-5x', der: '-6', xs: '1 2 3 -6' } },
          { txt: '2x − 1 = x + 1', set: { izq: '2x-1', der: 'x+1', xs: '0 1 2 3' } },
          { txt: 'x/2 + x/3 = 5', set: { izq: 'x/2+x/3', der: '5', xs: '5 6 7' } },
          { txt: 'identitat 2(x+1) = 2x+2', set: { izq: '2(x+1)', der: '2x+2', xs: '-2 0 7' } },
          { txt: 'incompatible x+1 = x+2', set: { izq: 'x+1', der: 'x+2', xs: '-1 0 1' } },
          { txt: 'arrel doble (x−3)² = 0', set: { izq: '(x-3)^2', der: '0', xs: '3 -3 0' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'el primer membre');
        var B = S.parsePol(v.der, 'x', 'el segon membre');
        var lista = S.listaReales(v.xs, 'els valors', 8);
        var filas = lista.map(function (o) {
          var c = S.comprueba(A, B, o.v);
          return {
            clase: c.ok ? 'ap-ok-row' : '',
            celdas: [K(o.tex), K(kf(c.izq, 4)), K(kf(c.der, 4)),
            c.ok ? S.badge('sí que és solució', 'si') : S.badge('no ho és', 'no')]
          };
        });
        var h = S.expr('Equació', T(A) + ' = ' + T(B));
        h += S.tabla(['Valor de x', 'Primer membre', 'Segon membre', 'Es compleix la igualtat?'], filas);
        var D = S.pResta(A, B);
        if (S.pEsCero(D)) {
          h += S.expr('Conjunt solució veritable', 'x \\in \\mathbb{R}');
          h += nota('Els dos membres són iguals terme a terme: qualsevol nombre la compleix.');
        } else if (S.pGrado(D) === 0) {
          h += S.expr('Conjunt solució veritable', '\\varnothing');
          h += nota('En restar els membres desapareix la incògnita i queda una igualtat numèrica falsa: no hi ha cap valor que la compleixi.');
        } else {
          var P = S.solPolinomica(D);
          h += S.expr('Conjunt solució veritable', P.conj.esVacio() ? '\\varnothing' : P.conj.tex());
          h += nota('Comprovar no és el mateix que resoldre: la comprovació només confirma o descarta els candidats que tu proposes. Tanmateix, és l\'hàbit que detecta la majoria dels errors de càlcul.');
        }
        return h;
      }));
  };

  /* ==================================================================
     5 · despejaFormula
     ================================================================== */
  var DESPEJES = [
    {
      txt: 'A = b·h (àrea del rectangle) → aïlla h',
      ec: 'A = b \\cdot h', obj: 'h',
      datos: [['A', '24'], ['b', '6']],
      pasos: [
        ['Fórmula de partida', 'A = b \\cdot h'],
        ['La h està multiplicada per b: passo b dividint', '\\dfrac{A}{b} = h'],
        ['Escric la incògnita en el primer membre', 'h = \\dfrac{A}{b}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('La base b no pot valer 0.'); return d[0] / d[1]; }
    },
    {
      txt: 'P = 2(b+h) (perímetre del rectangle) → aïlla h',
      ec: 'P = 2(b + h)', obj: 'h',
      datos: [['P', '30'], ['b', '9']],
      pasos: [
        ['Fórmula de partida', 'P = 2(b + h)'],
        ['Divideixo els dos membres entre 2', '\\dfrac{P}{2} = b + h'],
        ['Resto b als dos membres', '\\dfrac{P}{2} - b = h'],
        ['Solució', 'h = \\dfrac{P}{2} - b']
      ],
      calc: function (d) { return d[0] / 2 - d[1]; }
    },
    {
      txt: 'y = mx + n (recta) → aïllar x',
      ec: 'y = m x + n', obj: 'x',
      datos: [['y', '7'], ['m', '2'], ['n', '1']],
      pasos: [
        ['Fórmula de partida', 'y = m x + n'],
        ['Resto n als dos membres', 'y - n = m x'],
        ['Divideixo entre m (que ha de ser diferent de 0)', '\\dfrac{y - n}{m} = x'],
        ['Solució', 'x = \\dfrac{y - n}{m}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('Si m = 0 la recta és horitzontal i la x no es pot aïllar.'); return (d[0] - d[2]) / d[1]; }
    },
    {
      txt: 'y = mx + n (recta) → aïllar el pendent m',
      ec: 'y = m x + n', obj: 'm',
      datos: [['y', '7'], ['n', '1'], ['x', '3']],
      pasos: [
        ['Fórmula de partida', 'y = m x + n'],
        ['Resto n als dos membres', 'y - n = m x'],
        ['Divideixo entre x', '\\dfrac{y - n}{x} = m'],
        ['Solució', 'm = \\dfrac{y - n}{x}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('Amb x = 0 no es pot aïllar el pendent: aquest punt no dóna informació sobre m.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'F = (9/5)C + 32 (graus Fahrenheit) → aïlla C',
      ec: 'F = \\dfrac{9}{5}\\,C + 32', obj: 'C',
      datos: [['F', '98,6']],
      pasos: [
        ['Fórmula de partida', 'F = \\dfrac{9}{5}\\,C + 32'],
        ['Resto 32 als dos membres', 'F - 32 = \\dfrac{9}{5}\\,C'],
        ['Multiplico els dos membres per 5', '5(F - 32) = 9C'],
        ['Divideixo entre 9', 'C = \\dfrac{5(F - 32)}{9}']
      ],
      calc: function (d) { return 5 * (d[0] - 32) / 9; }
    },
    {
      txt: 'I = C·r·t (interès simple) → aïlla el temps t',
      ec: 'I = C \\cdot r \\cdot t', obj: 't',
      datos: [['I', '300'], ['C', '5000'], ['r', '0,03']],
      pasos: [
        ['Fórmula de partida', 'I = C \\cdot r \\cdot t'],
        ['C i r multipliquen a t: passen dividint', '\\dfrac{I}{C \\cdot r} = t'],
        ['Solució', 't = \\dfrac{I}{C \\cdot r}']
      ],
      calc: function (d) { if (d[1] * d[2] === 0) throw Error('Ni el capital C ni el rèdit r poden valer 0.'); return d[0] / (d[1] * d[2]); }
    },
    {
      txt: 'C = f + v·q (cost total) → aïlla la quantitat q',
      ec: 'C = f + v \\cdot q', obj: 'q',
      datos: [['C', '2100'], ['f', '1200'], ['v', '18']],
      pasos: [
        ['Fórmula de partida', 'C = f + v \\cdot q'],
        ['Resto el cost fix f', 'C - f = v \\cdot q'],
        ['Divideixo entre el cost variable unitari v', 'q = \\dfrac{C - f}{v}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('El cost variable unitari v no pot ser 0.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'e = e₀ + v·t (moviment uniforme) → aïlla t',
      ec: 'e = e_0 + v \\cdot t', obj: 't',
      datos: [['e', '250'], ['e_0', '40'], ['v', '70']],
      pasos: [
        ['Fórmula de partida', 'e = e_0 + v \\cdot t'],
        ['Resto la posició inicial', 'e - e_0 = v \\cdot t'],
        ['Divideixo entre la velocitat', 't = \\dfrac{e - e_0}{v}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('Amb velocitat 0 el mòbil no avança: el temps no es pot aïllar.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'A = (B+b)·h/2 (àrea del trapezi) → aïlla la base major B',
      ec: 'A = \\dfrac{(B + b)\\,h}{2}', obj: 'B',
      datos: [['A', '48'], ['b', '5'], ['h', '6']],
      pasos: [
        ['Fórmula de partida', 'A = \\dfrac{(B + b)\\,h}{2}'],
        ['Multiplico els dos membres per 2', '2A = (B + b)\\,h'],
        ['Divideixo entre h', '\\dfrac{2A}{h} = B + b'],
        ['Resto b', 'B = \\dfrac{2A}{h} - b']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('L\'alçada h no pot valer 0.'); return 2 * d[0] / d[2] - d[1]; }
    },
    {
      txt: 'V = πr²h (volum del cilindre) → aïlla l\'alçada h',
      ec: 'V = \\pi r^{2} h', obj: 'h',
      datos: [['V', '500'], ['r', '4']],
      pasos: [
        ['Fórmula de partida', 'V = \\pi r^{2} h'],
        ['Tot el que multiplica h passa dividint', 'h = \\dfrac{V}{\\pi r^{2}}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('El radi r no pot valer 0.'); return d[0] / (Math.PI * d[1] * d[1]); }
    }
  ];

  R.despejaFormula = function (node) {
    S.shell(node, 'Aïlla una lletra d\'una fórmula',
      'Tria la fórmula i la lletra que vols aïllar. Les caselles <code>Dada 1</code>, <code>Dada 2</code> i ' +
      '<code>Dada 3</code> recullen, en aquest ordre, els valors coneguts que apareixen llistats a la sortida; admeten ' +
      'decimals amb coma (<code>0,03</code>) i fraccions (<code>9/5</code>). Aïllar és aplicar les mateixes dues regles ' +
      'de sempre, però amb lletres en lloc de nombres.',
      [
        {
          id: 'caso', label: 'Fórmula i lletra', type: 'select', value: '0',
          options: DESPEJES.map(function (d, i) { return { value: String(i), label: d.txt }; })
        },
        { id: 'd1', label: 'Dada 1', type: 'text', value: '24', ancho: '6rem' },
        { id: 'd2', label: 'Dada 2', type: 'text', value: '6', ancho: '6rem' },
        { id: 'd3', label: 'Dada 3', type: 'text', value: '1', ancho: '6rem' },
        escenarios([
          { txt: 'àrea del rectangle', set: { caso: '0', d1: '24', d2: '6', d3: '1' } },
          { txt: 'perímetre', set: { caso: '1', d1: '30', d2: '9', d3: '1' } },
          { txt: 'recta: aïllar x', set: { caso: '2', d1: '7', d2: '2', d3: '1' } },
          { txt: 'temperatura corporal', set: { caso: '4', d1: '98,6', d2: '1', d3: '1' } },
          { txt: 'interès simple', set: { caso: '5', d1: '300', d2: '5000', d3: '0,03' } },
          { txt: 'cost total', set: { caso: '6', d1: '2100', d2: '1200', d3: '18' } },
          { txt: 'cilindre', set: { caso: '9', d1: '500', d2: '4', d3: '1' } }
        ])
      ],
      guarda(function (v) {
        var D = DESPEJES[Number(v.caso)] || DESPEJES[0];
        var brutos = [v.d1, v.d2, v.d3];
        var vals = D.datos.map(function (p, i) { return fv(fr(brutos[i], 'La dada ' + (i + 1))); });
        var h = S.expr('Fórmula', D.ec);
        h += S.kvs(D.datos.map(function (p, i) {
          return 'Dada ' + (i + 1) + ': ' + K(p[0] + ' = ' + kf(vals[i], 4));
        }).concat(['Incògnita: ' + K(D.obj)]));
        h += cad(D.pasos.map(function (p, i) {
          return fila(p[0], p[1], i === D.pasos.length - 1 ? 'eq-bien' : '');
        }));
        var res = D.calc(vals);
        if (!isFinite(res)) throw Error('Amb aquestes dades l\'aïllament no dona un nombre: revisa que cap divisor no valgui 0.');
        h += S.resultado(K(D.obj + ' = ' + kf(res, 4)), 'valor de la incògnita amb les dades escrites');
        h += nota('Fixa\'t que el procediment és exactament el mateix que en una equació numèrica: s\'aïlla la lletra buscada aplicant la regla de la suma i la regla del producte. La diferència és que el resultat és una <b>fórmula</b>, vàlida per a qualsevol dada.');
        return h;
      }));
  };

  /* ==================================================================
     6 · problemaLineal
     ================================================================== */
  var PROBLEMAS = [
    {
      txt: 'Tres nombres consecutius',
      pars: [['S', '84']],
      enun: function (p) {
        return 'La suma de tres nombres enters consecutius és <b>' + nc(fv(p[0]), 4) + '</b>. Quins són aquests nombres?';
      },
      trad: function () {
        return [['El primer nombre', 'x'], ['El següent', 'x + 1'], ['El tercer', 'x + 2'], ['La suma val S', 'x + (x+1) + (x+2) = S']];
      },
      ec: function (p) { return { a: FR(3), b: FR(3).menos(p[0]), tex: '3x + 3 = ' + ft(p[0]) }; },
      interp: function (x, p) {
        if (!x.esEntero()) return 'La solució no és entera, així que <b>no existeixen</b> tres enters consecutius amb aquesta suma. L\'enunciat seria impossible.';
        return 'Els tres nombres són ' + K(ft(x)) + ', ' + K(ft(x.mas(FR(1)))) + ' i ' + K(ft(x.mas(FR(2)))) + '.';
      }
    },
    {
      txt: 'Edats: pare i fill',
      pars: [['P', '45'], ['H', '15'], ['k', '2']],
      enun: function (p) {
        return 'Un pare té <b>' + nc(fv(p[0]), 4) + '</b> anys i el seu fill, <b>' + nc(fv(p[1]), 4) + '</b>. ' +
          'Dins de quants anys l\'edat del pare serà <b>' + nc(fv(p[2]), 4) + '</b> vegades la del fill?';
      },
      trad: function () {
        return [['Els anys que han de passar', 'x'], ['Edat del pare dins de x anys', 'P + x'],
        ['Edat del fill dins de x anys', 'H + x'], ['La condició de l\'enunciat', 'P + x = k\\,(H + x)']];
      },
      ec: function (p) {
        var a = FR(1).menos(p[2]);
        var b = p[0].menos(p[2].por(p[1]));
        return { a: a, b: b, tex: ft(p[0]) + ' + x = ' + ft(p[2]) + '(' + ft(p[1]) + ' + x)' };
      },
      interp: function (x) {
        if (fv(x) < 0) return 'La solució és negativa: la situació descrita va ocórrer fa ' + nc(-fv(x), 4) + ' anys, no ocorrerà en el futur.';
        return 'Han de passar ' + K(ft(x)) + ' anys.';
      }
    },
    {
      txt: 'Preu abans de la rebaixa',
      pars: [['C', '68'], ['d', '15']],
      enun: function (p) {
        return 'Un article costa <b>' + nc(fv(p[0]), 4) + ' €</b> després d\'aplicar-li un descompte del <b>' +
          nc(fv(p[1]), 4) + ' %</b>. Quin era el seu preu abans de la rebaixa?';
      },
      trad: function () {
        return [['El preu original', 'x'], ['El descompte aplicat', '\\dfrac{d}{100}\\,x'],
        ['El preu final', 'x - \\dfrac{d}{100}\\,x'], ['La condició de l\'enunciat', 'x\\left(1 - \\dfrac{d}{100}\\right) = C']];
      },
      ec: function (p) {
        var a = FR(1).menos(p[1].entre(FR(100)));
        return { a: a, b: p[0].opuesto(), tex: ft(a) + 'x = ' + ft(p[0]) };
      },
      interp: function (x, p) {
        return 'El preu original era ' + K(ft(x)) + ' € (aproximadament ' + nc(fv(x), 2) + ' €). ' +
          'El descompte va ser de ' + nc(fv(x) - fv(p[0]), 2) + ' €.';
      }
    },
    {
      txt: 'Dos mòbils que es troben',
      pars: [['D', '300'], ['v_1', '90'], ['v_2', '110']],
      enun: function (p) {
        return 'Dues ciutats disten <b>' + nc(fv(p[0]), 4) + ' km</b>. De cadascuna surt un cotxe al mateix temps, l\'un cap a l\'altre, ' +
          'a <b>' + nc(fv(p[1]), 4) + ' km/h</b> i <b>' + nc(fv(p[2]), 4) + ' km/h</b>. Quant triguen a trobar-se?';
      },
      trad: function () {
        return [['El temps fins a la trobada', 't'], ['Camí del primer cotxe', 'v_1 t'],
        ['Camí del segon cotxe', 'v_2 t'], ['Entre els dos recorren tota la distància', 'v_1 t + v_2 t = D']];
      },
      ec: function (p) {
        var a = p[1].mas(p[2]);
        return { a: a, b: p[0].opuesto(), tex: '(' + ft(p[1]) + ' + ' + ft(p[2]) + ')\\,t = ' + ft(p[0]) };
      },
      interp: function (x, p) {
        var horas = fv(x);
        return 'Es troben al cap de ' + K(ft(x)) + ' hores, és a dir, ' + nc(horas, 3) + ' h = ' +
          nc(Math.round(horas * 60), 0) + ' minuts. El primer cotxe haurà recorregut ' + nc(horas * fv(p[1]), 2) + ' km.';
      }
    },
    {
      txt: 'Barreja de dos cafès',
      pars: [['M', '20'], ['p_1', '6'], ['p_2', '9'], ['p', '7']],
      enun: function (p) {
        return 'Es volen barrejar <b>' + nc(fv(p[0]), 4) + ' kg</b> de cafè de <b>' + nc(fv(p[1]), 4) + ' €/kg</b> amb certa ' +
          'quantitat d\'un altre de <b>' + nc(fv(p[2]), 4) + ' €/kg</b> perquè la barreja surti a <b>' + nc(fv(p[3]), 4) + ' €/kg</b>. ' +
          'Quants quilos del segon s\'hi han d\'afegir?';
      },
      trad: function () {
        return [['Quilos del segon cafè', 'x'], ['Cost del primer', 'M \\cdot p_1'],
        ['Cost del segon', 'x \\cdot p_2'], ['Cost de la barreja', '(M + x)\\,p'],
        ['La condició de l\'enunciat', 'M p_1 + x p_2 = (M + x)\\,p']];
      },
      ec: function (p) {
        var a = p[2].menos(p[3]);
        var b = p[0].por(p[1].menos(p[3]));
        return { a: a, b: b, tex: ft(p[0]) + '\\cdot' + ft(p[1]) + ' + ' + ft(p[2]) + 'x = (' + ft(p[0]) + ' + x)\\cdot' + ft(p[3]) };
      },
      interp: function (x, p) {
        if (fv(x) < 0) return 'La solució és negativa: amb aquests preus és impossible obtenir aquest preu mitjà, perquè queda fora de l\'interval entre els dos preus.';
        return 'Cal afegir ' + K(ft(x) + '\\;\\text{kg}') + ' del segon cafè. La barreja pesarà ' +
          nc(fv(p[0]) + fv(x), 3) + ' kg.';
      }
    },
    {
      txt: 'Repartiment d\'una quantitat',
      pars: [['R', '1000'], ['d', '200']],
      enun: function (p) {
        return 'Es reparteixen <b>' + nc(fv(p[0]), 4) + ' €</b> entre tres persones: la segona rep <b>' + nc(fv(p[1]), 4) +
          ' €</b> més que la primera, i la tercera, el doble que la primera. Quant rep cadascuna?';
      },
      trad: function () {
        return [['El que rep la primera', 'x'], ['El que rep la segona', 'x + d'],
        ['El que rep la tercera', '2x'], ['El total repartit', 'x + (x + d) + 2x = R']];
      },
      ec: function (p) { return { a: FR(4), b: p[1].menos(p[0]), tex: '4x + ' + ft(p[1]) + ' = ' + ft(p[0]) }; },
      interp: function (x, p) {
        return 'Reben ' + K(ft(x)) + ' €, ' + K(ft(x.mas(p[1]))) + ' € i ' + K(ft(x.por(FR(2)))) + ' € respectivament.';
      }
    }
  ];

  R.problemaLineal = function (node) {
    S.shell(node, 'De l\'enunciat a l\'equació',
      'Tria un problema i canvia\'n les dades a les caselles <code>Dada 1</code> … <code>Dada 4</code>, que corresponen, en ' +
      'aquest ordre, a les lletres que apareixen llistades a la sortida (admeten <code>0,5</code> i <code>3/4</code>). ' +
      'L\'applet reescriu l\'enunciat, tradueix cada frase al llenguatge algebraic, planteja l\'equació, la resol i ' +
      'discuteix si la solució té sentit en el context.',
      [
        {
          id: 'prob', label: 'Problema', type: 'select', value: '0',
          options: PROBLEMAS.map(function (p, i) { return { value: String(i), label: p.txt }; })
        },
        { id: 'p1', label: 'Dada 1', type: 'text', value: '84', ancho: '6rem' },
        { id: 'p2', label: 'Dada 2', type: 'text', value: '1', ancho: '6rem' },
        { id: 'p3', label: 'Dada 3', type: 'text', value: '1', ancho: '6rem' },
        { id: 'p4', label: 'Dada 4', type: 'text', value: '1', ancho: '6rem' },
        escenarios([
          { txt: 'consecutius que sumen 84', set: { prob: '0', p1: '84', p2: '1', p3: '1', p4: '1' } },
          { txt: 'consecutius que sumen 100', set: { prob: '0', p1: '100', p2: '1', p3: '1', p4: '1' } },
          { txt: 'edats 45 i 15, doble', set: { prob: '1', p1: '45', p2: '15', p3: '2', p4: '1' } },
          { txt: 'rebaixa del 15 %', set: { prob: '2', p1: '68', p2: '15', p3: '1', p4: '1' } },
          { txt: 'trobada de dos cotxes', set: { prob: '3', p1: '300', p2: '90', p3: '110', p4: '1' } },
          { txt: 'barreja de cafès', set: { prob: '4', p1: '20', p2: '6', p3: '9', p4: '7' } },
          { txt: 'repartiment de 1000 €', set: { prob: '5', p1: '1000', p2: '200', p3: '1', p4: '1' } }
        ])
      ],
      guarda(function (v) {
        var P = PROBLEMAS[Number(v.prob)] || PROBLEMAS[0];
        var brutos = [v.p1, v.p2, v.p3, v.p4];
        var pars = P.pars.map(function (p, i) { return fr(brutos[i], 'La dada ' + (i + 1)); });
        var h = enun(P.enun(pars));
        h += S.kvs(P.pars.map(function (p, i) { return 'Dada ' + (i + 1) + ': ' + K(p[0] + ' = ' + ft(pars[i])); }));
        h += S.tabla(['En paraules', 'En llenguatge algebraic'],
          P.trad(pars).map(function (t) { return [t[0], K(t[1])]; }));
        var E = P.ec(pars);
        h += S.expr('Equació plantejada', E.tex);
        var pol = S.pDe([E.b, E.a]);
        var L = S.solLineal(E.a, E.b);
        if (L.tipo !== 'unica') {
          h += S.expr('En reduir queda', T(pol) + ' = 0');
          h += S.badge(L.tipo === 'identidad' ? 'amb aquestes dades l\'equació és una identitat' : 'amb aquestes dades el problema no té solució', L.tipo === 'identidad' ? 'info' : 'no');
          h += nota('Canvia les dades: has triat una combinació en la qual el coeficient de la incògnita s\'anul·la. És un avís valuós, perquè un problema mal plantejat es detecta just així.');
          return h;
        }
        h += cad([
          fila('Redueixo tot al primer membre', T(pol) + ' = 0', 'eq-clave'),
          fila('Agrupo', ft(E.a) + 'x = ' + ft(E.b.opuesto())),
          fila('Aïllo', 'x = ' + ft(L.x), 'eq-bien')
        ]);
        h += S.resultado(K('x = ' + ft(L.x) + (L.x.esEntero() ? '' : ' \\approx ' + kf(fv(L.x), 3))), 'solució de l\'equació');
        h += '<h5 class="ap-card-tit">Resposta al problema</h5>' + enun(P.interp(L.x, pars));
        h += nota('Resoldre l\'equació no és el final: cal <b>tornar a l\'enunciat</b> i comprovar que la solució té sentit (que no sigui negativa quan representa una quantitat, que sigui entera quan compta objectes, que les unitats quadrin).');
        return h;
      }));
  };

  /* ==================================================================
     7 · incompletas
     ================================================================== */
  R.incompletas = function (node) {
    S.shell(node, 'Equacions de segon grau incompletes',
      'Escriu els tres coeficients de <code>ax² + bx + c = 0</code>. Admeten enters (<code>-3</code>), decimals ' +
      '(<code>0,5</code>) i fraccions (<code>3/4</code>). Si <code>b = 0</code> o <code>c = 0</code> l\'applet usa el ' +
      'mètode ràpid corresponent; si l\'equació és completa t\'ho diu i aplica la fórmula general.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '0', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-9', ancho: '5rem' },
        escenarios([
          { txt: 'x² − 9 = 0', set: { a: '1', b: '0', c: '-9' } },
          { txt: '2x² − 8 = 0', set: { a: '2', b: '0', c: '-8' } },
          { txt: 'x² + 4 = 0 (sense solució)', set: { a: '1', b: '0', c: '4' } },
          { txt: '3x² − 12x = 0', set: { a: '3', b: '-12', c: '0' } },
          { txt: '5x² = 0', set: { a: '5', b: '0', c: '0' } },
          { txt: 'x² − 2 = 0 (irracional)', set: { a: '1', b: '0', c: '-2' } },
          { txt: 'completa: x² − 5x + 6 = 0', set: { a: '1', b: '-5', c: '6' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        if (esCero(a)) throw Error('Si a = 0 l\'equació no és de segon grau, sinó de primer grau. Escriu un valor de a diferent de 0.');
        var pol = S.pDe([c, b, a]);
        var Q = S.solCuadratica(a, b, c);
        var h = S.expr('Equació', T(pol) + ' = 0');
        var filas = [];
        if (esCero(b) && esCero(c)) {
          h += S.badge('incompleta amb b = 0 i c = 0', 'info');
          filas = [
            fila('Divideixo entre a', 'x^{2} = 0', 'eq-clave'),
            fila('L\'únic nombre el quadrat del qual és 0 és el 0', 'x = 0', 'eq-bien')
          ];
          h += cad(filas);
          h += S.expr('Solució (doble)', 'x_1 = x_2 = 0');
        } else if (esCero(b)) {
          h += S.badge('incompleta sense terme en x', 'info');
          var r = c.opuesto().entre(a);
          filas = [
            fila('Aïllo el quadrat', ft(a) + 'x^{2} = ' + ft(c.opuesto()), 'eq-clave'),
            fila('Divideixo entre a', 'x^{2} = ' + ft(r))
          ];
          if (fv(r) > 0) {
            var rz = raizNTex(new S.Irr(Number(r.n), 0, 1, Number(r.d)), 2);
            filas.push(fila('Arrel quadrada en els dos membres, amb els dos signes', 'x = \\pm ' + rz.tex, 'eq-bien'));
            h += cad(filas);
            h += S.expr('Solucions', 'x_1 = -' + rz.tex + ', \\quad x_2 = ' + rz.tex);
          } else if (fv(r) === 0) {
            filas.push(fila('Únic quadrat nul', 'x = 0', 'eq-bien'));
            h += cad(filas);
            h += S.expr('Solució (doble)', 'x_1 = x_2 = 0');
          } else {
            filas.push(fila('Cap nombre real té un quadrat negatiu', '\\varnothing', 'eq-mal'));
            h += cad(filas);
            h += S.expr('Conjunt solució', '\\varnothing');
          }
        } else if (esCero(c)) {
          h += S.badge('incompleta sense terme independent', 'info');
          var raiz2 = b.opuesto().entre(a);
          filas = [
            fila('Trec factor comú x', 'x\\left(' + ft(a) + 'x + ' + ft(b) + '\\right) = 0', 'eq-clave'),
            fila('Un producte és 0 si ho és algun dels seus factors', 'x = 0 \\quad\\text{o}\\quad ' + ft(a) + 'x + ' + ft(b) + ' = 0'),
            fila('Resolc el segon factor', 'x = ' + ft(raiz2), 'eq-bien')
          ];
          h += cad(filas);
          h += S.expr('Solucions', 'x_1 = 0, \\quad x_2 = ' + ft(raiz2));
          h += nota('Una equació amb <b>c = 0</b> sempre té el 0 per solució: el terme independent és justament el valor de l\'expressió en ' + K('x = 0') + '. Mai no divideixis els dos membres entre x: perdries aquesta solució.');
        } else {
          h += S.badge('equació completa: aquí no hi ha drecera', 'info');
          h += nota('Els tres coeficients són diferents de zero, així que no es pot ni aïllar el quadrat ni treure factor comú x. Cal usar la fórmula general.');
          h += cad([
            fila('Fórmula general', 'x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}', 'eq-clave'),
            fila('Substitueixo', 'x = \\dfrac{' + ft(b.opuesto()) + ' \\pm \\sqrt{' + ft(b.por(b).menos(FR(4).por(a).por(c))) + '}}{' + ft(FR(2).por(a)) + '}'),
            fila('Solucions', S.raicesTex(Q), Q.tipo === 'cap' ? 'eq-mal' : 'eq-bien')
          ]);
        }
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xs = Q.raices.map(function (r) { return r.val(); });
        xs.push(-bv / (2 * av));
        var W = ventana(xs, f, { ys: [cv - bv * bv / (4 * av)] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r, i) {
            return { x: r.val(), y: 0, col: COL.rojo, tex: 'x_' + (i + 1) + ' = ' + r.tex() };
          }),
          cap: 'Les solucions són els punts en els quals la paràbola talla l\'eix OX.'
        });
        return h;
      }));
  };

  /* ==================================================================
     8 · completarCuadrado
     ================================================================== */
  R.completarCuadrado = function (node) {
    S.shell(node, 'Completar quadrats: d\'on surt la fórmula general',
      'Escriu els coeficients de <code>ax² + bx + c = 0</code> (valen <code>-3</code>, <code>0,5</code> o <code>3/4</code>) ' +
      'i segueix les mateixes transformacions que porten, amb lletres, a la fórmula general. Marca la casella per veure la ' +
      'demostració simbòlica completa al costat del cas numèric.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-6', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '5', ancho: '5rem' },
        { id: 'gen', label: 'Mostra la demostració amb lletres', type: 'check', value: true },
        escenarios([
          { txt: 'x² − 6x + 5 = 0', set: { a: '1', b: '-6', c: '5' } },
          { txt: 'x² + 4x + 1 = 0', set: { a: '1', b: '4', c: '1' } },
          { txt: '2x² − 8x + 6 = 0', set: { a: '2', b: '-8', c: '6' } },
          { txt: 'x² − 4x + 4 = 0 (doble)', set: { a: '1', b: '-4', c: '4' } },
          { txt: 'x² + 2x + 5 = 0 (sense solució)', set: { a: '1', b: '2', c: '5' } },
          { txt: '3x² + 5x − 2 = 0', set: { a: '3', b: '5', c: '-2' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        if (esCero(a)) throw Error('Si a = 0 no hi ha cap terme de segon grau i no es pot completar cap quadrat.');
        var pol = S.pDe([c, b, a]);
        var Bc = b.entre(a), Cc = c.entre(a);
        var h2 = Bc.entre(FR(2));                    /* b / (2a) */
        var k = h2.por(h2).menos(Cc);                /* (b/2a)² − c/a = Δ/(4a²) */
        var Q = S.solCuadratica(a, b, c);
        /* sumas sin términos nulos ni coeficientes 1 */
        var X2 = 'x^{2}';
        function ter(c, x) {
          if (esCero(c)) return '';
          return ' + ' + (x && ft(c) === '1' ? '' : (x && ft(c) === '-1' ? '-' : ft(c))) + x;
        }
        function xmas(h0) { return esCero(h0) ? 'x' : 'x + ' + ft(h0); }
        var h = S.expr('Equació', T(pol) + ' = 0');
        var filas = [
          fila('Ho divideixo tot entre a perquè el quadrat quedi sol', X2 + ter(Bc, 'x') + ter(Cc, '') + ' = 0', 'eq-clave'),
          fila('Passo el terme independent a l\'altre membre', X2 + ter(Bc, 'x') + ' = ' + ft(Cc.opuesto())),
          fila('Sumo als dos membres el quadrat de la meitat del coeficient de x', X2 + ter(Bc, 'x') + ter(h2.por(h2), '') + ' = ' + ft(Cc.opuesto()) + ter(h2.por(h2), '')),
          fila('El primer membre ja és un quadrat perfecte', '\\left(x + ' + ft(h2) + '\\right)^{2} = ' + ft(k), 'eq-clave')
        ];
        if (esCero(h2)) filas.splice(2, 2, fila('No hi ha terme en x: el primer membre ja és un quadrat', X2 + ' = ' + ft(k), 'eq-clave'));
        if (fv(k) > 0) {
          var rz = raizNTex(new S.Irr(Number(k.n), 0, 1, Number(k.d)), 2);
          filas.push(fila('Arrel quadrada amb els dos signes', xmas(h2) + ' = \\pm ' + rz.tex, esCero(h2) ? 'eq-bien' : undefined));
          if (!esCero(h2)) filas.push(fila('Aïllo la x', 'x = ' + ft(h2.opuesto()) + ' \\pm ' + rz.tex, 'eq-bien'));
        } else if (fv(k) === 0) {
          filas.push(fila('El quadrat val 0: una sola possibilitat', xmas(h2) + ' = 0'));
          filas.push(fila('Solució doble', 'x = ' + ft(h2.opuesto()), 'eq-bien'));
        } else {
          filas.push(fila('Cap quadrat real no és negatiu', '\\varnothing', 'eq-mal'));
        }
        h += cad(filas);
        h += S.expr('Solucions', Q.tipo === 'cap' ? '\\varnothing' : S.raicesTex(Q));
        h += S.expr('Forma canònica de la paràbola', 'y = ' + (ft(a) === '1' ? '' : (ft(a) === '-1' ? '-' : ft(a))) + (esCero(h2) ? 'x^{2}' : '\\left(x + ' + ft(h2) + '\\right)^{2}') + ter(a.por(k).opuesto(), ''));
        h += nota('El nombre que has sumat als dos membres és el quadrat de la meitat del coeficient de ' + K('x') +
          '. Aquest és tot el truc de «completar el quadrat», i d\'aquí surt també la forma canònica, que mostra el vèrtex a simple vista.');
        if (v.gen === true || v.gen === 'true') {
          h += '<h5 class="ap-card-tit">La mateixa cadena, amb lletres</h5>';
          h += cad([
            fila('Equació general', 'ax^{2} + bx + c = 0 \\quad (a \\neq 0)', 'eq-clave'),
            fila('Multiplico els dos membres per 4a', '4a^{2}x^{2} + 4abx + 4ac = 0'),
            fila('Passo el terme independent', '4a^{2}x^{2} + 4abx = -4ac'),
            fila('Sumo b² als dos membres', '4a^{2}x^{2} + 4abx + b^{2} = b^{2} - 4ac'),
            fila('El primer membre és un quadrat perfecte', '\\left(2ax + b\\right)^{2} = b^{2} - 4ac', 'eq-clave'),
            fila('Arrel quadrada amb els dos signes', '2ax + b = \\pm\\sqrt{b^{2} - 4ac}'),
            fila('Aïllo la x', 'x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}', 'eq-bien')
          ]);
          h += nota('Multiplicar per ' + K('4a') + ' en lloc de dividir entre ' + K('a') +
            ' evita les fraccions durant tota la deducció: és la versió clàssica, la que convé saber reproduir en un examen.');
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · discriminante
     ================================================================== */
  R.discriminante = function (node) {
    S.shell(node, 'El discriminant i el nombre de solucions',
      'Escriu els coeficients de <code>ax² + bx + c = 0</code> (p. ex. <code>1</code>, <code>-5</code>, <code>6</code>). ' +
      'L\'applet calcula ' + '<code>Δ = b² − 4ac</code>' + ', il·lumina el cas que correspon, dona les solucions exactes i ' +
      'dibuixa la paràbola perquè vegis els talls amb l\'eix OX.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-5', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '6', ancho: '5rem' },
        escenarios([
          { txt: 'x² − 5x + 6 = 0', set: { a: '1', b: '-5', c: '6' } },
          { txt: 'x² − 4x + 4 = 0', set: { a: '1', b: '-4', c: '4' } },
          { txt: 'x² + x + 1 = 0', set: { a: '1', b: '1', c: '1' } },
          { txt: 'x² − 2x − 1 = 0', set: { a: '1', b: '-2', c: '-1' } },
          { txt: '−x² + 4x − 3 = 0', set: { a: '-1', b: '4', c: '-3' } },
          { txt: '6x² − 5x + 1 = 0', set: { a: '6', b: '-5', c: '1' } },
          { txt: '0,5x² − x − 1,5 = 0', set: { a: '0,5', b: '-1', c: '-1,5' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        if (esCero(a)) throw Error('Amb a = 0 no hi ha paràbola ni discriminant: l\'equació passa a ser de primer grau.');
        var pol = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var dv = fv(disc);
        var Q = S.solCuadratica(a, b, c);
        var estado = dv > 0 ? 'dos' : (dv === 0 ? 'doble' : 'cap');
        var h = S.expr('Equació', T(pol) + ' = 0');
        h += cad([
          fila('Discriminant', '\\Delta = b^{2} - 4ac = (' + ft(b) + ')^{2} - 4\\cdot(' + ft(a) + ')\\cdot(' + ft(c) + ') = ' + ft(disc), 'eq-clave')
        ]);
        h += cajasDisc(estado);
        if (estado !== 'cap') {
          h += cad([
            fila('Fórmula general', 'x = \\dfrac{' + ft(b.opuesto()) + ' \\pm \\sqrt{' + ft(disc) + '}}{' + ft(FR(2).por(a)) + '}'),
            fila('Solucions exactes', S.raicesTex(Q), 'eq-bien')
          ]);
          h += S.kvs(Q.raices.map(function (r, i) {
            return 'x_' + (i + 1) + ' ' + (r.esRacional() ? '=' : '\\approx') + ' ' + nc(r.val(), 4);
          }).map(function (t) { return K(t); }));
        } else {
          h += S.expr('Conjunt solució', '\\varnothing');
          h += nota('El discriminant és negatiu, així que la fórmula demanaria l\'arrel quadrada d\'un nombre negatiu. En el conjunt dels nombres reals aquesta arrel no existeix: l\'equació no té cap solució real.');
        }
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xv = -bv / (2 * av), yv = f(xv);
        var W = ventana(Q.raices.map(function (r) { return r.val(); }).concat([xv]), f, { ys: [yv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: 'x = ' + kf(r.val(), 3) }; })
            .concat([{ x: xv, y: yv, col: COL.verde, tex: 'V' }]),
          cap: 'En verd, el vèrtex ' + K('V\\left(' + kf(xv, 3) + ',\\, ' + kf(yv, 3) + '\\right)') +
            '. El signe de ' + K('\\Delta') + ' decideix quantes vegades la paràbola talla l\'eix OX; el signe de ' +
            K('a') + ' decideix cap on s\'obre.'
        });
        return h;
      }));
  };

  /* ==================================================================
     10 · parabolaABC
     ================================================================== */
  R.parabolaABC = function (node) {
    S.shell(node, 'Els coeficients a, b i c en la paràbola',
      'Mou els tres lliscadors i observa què canvia a la gràfica de <code>y = ax² + bx + c</code>: ' +
      '<code>a</code> obre o tanca la paràbola i decideix si mira cap amunt o cap avall, <code>c</code> és l\'altura del ' +
      'tall amb l\'eix OY, i <code>b</code> desplaça el vèrtex en horitzontal i en vertical alhora. Marca la casella per veure també la taula dels ' +
      'elements característics.',
      [
        { id: 'a', label: 'a', type: 'range', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', label: 'b', type: 'range', min: -8, max: 8, step: 0.5, value: -2 },
        { id: 'c', label: 'c', type: 'range', min: -8, max: 8, step: 0.5, value: -3 },
        { id: 'tab', label: 'Mostra la taula d\'elements', type: 'check', value: true },
        escenarios([
          { txt: 'x² − 2x − 3', set: { a: 1, b: -2, c: -3 } },
          { txt: 'paràbola cap avall', set: { a: -1, b: 2, c: 3 } },
          { txt: 'molt estreta', set: { a: 3, b: 0, c: -4 } },
          { txt: 'molt oberta', set: { a: 0.5, b: 0, c: -4 } },
          { txt: 'tangent a l\'eix OX', set: { a: 1, b: -4, c: 4 } },
          { txt: 'sense talls amb OX', set: { a: 1, b: 1, c: 3 } },
          { txt: 'a = 0: deixa de ser paràbola', set: { a: 0, b: 2, c: -3 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        var pol = S.pDe([c, b, a]);
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var h = S.expr('Funció', 'y = ' + T(pol));
        if (esCero(a)) {
          h += S.badge('amb a = 0 la gràfica és una recta, no una paràbola', 'no');
          var W0 = ventana(bv !== 0 ? [-cv / bv] : [0], f);
          h += S.ejes({
            xmin: W0.xmin, xmax: W0.xmax, ymin: W0.ymin, ymax: W0.ymax, W: 1000, H: 540,
            curvas: [{ f: f, col: COL.naranja, label: 'y = ' + T(pol), lx: 690, ly: 78 }],
            cap: 'Sense terme de segon grau la corba es converteix en una recta: per això la definició d\'equació de segon grau exigeix ' + K('a \\neq 0') + '.'
          });
          return h;
        }
        var Q = S.solCuadratica(a, b, c);
        var xvF = b.opuesto().entre(FR(2).por(a));
        var yvF = c.menos(b.por(b).entre(FR(4).por(a)));
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var xv = fv(xvF), yv = fv(yvF);
        var W = ventana(Q.raices.map(function (r) { return r.val(); }).concat([xv]), f, { ys: [yv, cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: kf(r.val(), 2) }; })
            .concat([{ x: xv, y: yv, col: COL.verde, tex: 'V' }, { x: 0, y: cv, col: COL.morado, tex: '(0,\\, ' + kf(cv, 2) + ')' }]),
          cap: 'Vermell: talls amb l\'eix OX (les solucions de l\'equació). Verd: vèrtex. Morat: tall amb l\'eix OY, sempre a l\'alçada ' + K('c') + '.'
        });
        if (v.tab === true || v.tab === 'true') {
          h += S.tabla(['Element', 'Valor'], [
            ['S\'obre cap', av > 0 ? 'amunt (a > 0): el vèrtex és un mínim' : 'avall (a < 0): el vèrtex és un màxim'],
            ['Discriminant', K('\\Delta = ' + ft(disc)) + ' ' + (fv(disc) > 0 ? S.badge('dos talls', 'si') : fv(disc) === 0 ? S.badge('tangent', 'info') : S.badge('sense talls', 'no'))],
            ['Vèrtex', K('V\\left(' + ft(xvF) + ',\\; ' + ft(yvF) + '\\right)')],
            ['Eix de simetria', K('x = ' + ft(xvF))],
            ['Tall amb OY', K('(0,\\; ' + ft(c) + ')')],
            ['Talls amb OX', Q.tipo === 'cap' ? K('\\varnothing') : K(S.raicesTex(Q))]
          ]);
        }
        h += nota('Comprova una propietat important: l\'eix de simetria ' + K('x = -\\dfrac{b}{2a}') +
          ' passa sempre pel punt mitjà dels dos talls amb l\'eix OX. Per això, si coneixes una arrel i el vèrtex, l\'altra arrel surt sense resoldre res.');
        return h;
      }));
  };

  /* ==================================================================
     11 · vieta
     ================================================================== */
  R.vieta = function (node) {
    S.shell(node, 'Suma i producte de les arrels (Cardano-Vieta)',
      'Tria les dues arrels amb els lliscadors i el coeficient principal <code>a</code>. L\'applet construeix l\' ' +
      'equació que les té per solucions, primer com <code>x² − Sx + P = 0</code> i després en la seva forma factoritzada ' +
      '<code>a(x − x₁)(x − x₂) = 0</code>, i comprova que en resoldre-la es recuperen les arrels de partida.',
      [
        { id: 'x1', label: 'Primera arrel x₁', type: 'range', min: -6, max: 6, step: 0.5, value: 2 },
        { id: 'x2', label: 'Segona arrel x₂', type: 'range', min: -6, max: 6, step: 0.5, value: 3 },
        { id: 'a', label: 'Coeficient principal a', type: 'range', min: -3, max: 3, step: 1, value: 1 },
        escenarios([
          { txt: 'arrels 2 i 3', set: { x1: 2, x2: 3, a: 1 } },
          { txt: 'arrels −1 i 4', set: { x1: -1, x2: 4, a: 1 } },
          { txt: 'arrel doble en 2', set: { x1: 2, x2: 2, a: 1 } },
          { txt: 'arrels 0,5 i −3', set: { x1: 0.5, x2: -3, a: 1 } },
          { txt: 'amb a = 2', set: { x1: 1, x2: -3, a: 2 } },
          { txt: 'amb a = −1', set: { x1: -2, x2: 5, a: -1 } },
          { txt: 'arrels oposades', set: { x1: -3, x2: 3, a: 1 } }
        ])
      ],
      guarda(function (v) {
        var r1 = fr(v.x1, 'L\'arrel x₁'), r2 = fr(v.x2, 'L\'arrel x₂'), a = fr(v.a, 'El coeficient a');
        if (esCero(a)) throw Error('Amb a = 0 l\'expressió deixa de ser de segon grau: tria un coeficient principal diferent de zero.');
        var Su = r1.mas(r2), Pr = r1.por(r2);
        var mon = S.pDe([Pr, Su.opuesto(), FR(1)]);          /* x² − Sx + P */
        var pol = S.pEscala(mon, a);                          /* a(x² − Sx + P) */
        var b = pol[1], c = pol[0];

        var h = S.expr('Arrels triades',
          'x_1 = ' + ft(r1) + ', \\qquad x_2 = ' + ft(r2));
        h += cad([
          fila('Suma', 'S = x_1 + x_2 = ' + ft(r1) + ' + \\left(' + ft(r2) + '\\right) = ' + ft(Su)),
          fila('Producte', 'P = x_1 \\cdot x_2 = ' + ft(r1) + ' \\cdot \\left(' + ft(r2) + '\\right) = ' + ft(Pr)),
          fila('Equació mònica', 'x^{2} - Sx + P = 0 \\;\\Longrightarrow\\; ' + T(mon) + ' = 0', 'eq-clave'),
          fila('Multiplicant per a', T(pol) + ' = 0', 'eq-bien')
        ]);

        h += rejilla([
          tarjeta('Forma factoritzada',
            KD(ft(a) + '\\left(x - \\left(' + ft(r1) + '\\right)\\right)\\left(x - \\left(' + ft(r2) + '\\right)\\right) = 0') +
            nota('Un producte val zero quan s\'anul·la algun dels seus factors, i per això les solucions es llegeixen directament als parèntesis.')),
          tarjeta('Forma desenvolupada',
            KD(T(pol) + ' = 0') +
            nota('Aquí les arrels estan amagades: cal resoldre l\'equació per veure-les.'))
        ]);

        /* comprobación: desarrollamos el producto de factores */
        var f1 = S.pDe([r1.opuesto(), FR(1)]), f2 = S.pDe([r2.opuesto(), FR(1)]);
        var desarrollo = S.pEscala(S.pMult(f1, f2), a);
        var coincide = S.pEsCero(S.pResta(desarrollo, pol));
        h += S.expr('Desenvolupament del producte',
          ft(a) + '\\left(x - \\left(' + ft(r1) + '\\right)\\right)\\left(x - \\left(' + ft(r2) + '\\right)\\right) = ' + T(desarrollo));
        h += (coincide
          ? S.badge('el desenvolupament coincideix amb l\'equació construïda', 'si')
          : S.badge('el desenvolupament no coincideix', 'no'));

        var Q = S.solCuadratica(pol[2], b, c);
        h += cad([
          fila('Coeficients', 'a = ' + ft(pol[2]) + ',\\quad b = ' + ft(b) + ',\\quad c = ' + ft(c)),
          fila('Comprovació de Vieta', '-\\dfrac{b}{a} = ' + ft(b.opuesto().entre(pol[2])) +
            ' = S, \\qquad \\dfrac{c}{a} = ' + ft(c.entre(pol[2])) + ' = P', 'eq-clave'),
          fila('Resolent', S.raicesTex(Q), 'eq-bien')
        ]);

        h += S.tabla(['Magnitud', 'Valor exacte', 'Regla'], [
          ['Suma de les arrels', K(ft(Su)), K('S = -\\dfrac{b}{a}')],
          ['Producte de les arrels', K(ft(Pr)), K('P = \\dfrac{c}{a}')],
          ['Equació mònica associada', K(T(mon) + ' = 0'), K('x^{2} - Sx + P = 0')],
          ['Factorització', K(ft(a) + '(x - (' + ft(r1) + '))(x - (' + ft(r2) + '))'), K('a(x - x_1)(x - x_2)')]
        ]);

        var av = fv(pol[2]), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xv = -bv / (2 * av), yv = f(xv);
        var W = ventana([fv(r1), fv(r2), xv], f, { ys: [yv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 660, ly: 74 }],
          puntos: [
            { x: fv(r1), y: 0, col: COL.rojo, tex: 'x_1 = ' + ft(r1) },
            { x: fv(r2), y: 0, col: COL.rojo, tex: 'x_2 = ' + ft(r2) },
            { x: xv, y: yv, col: COL.verde, tex: 'V' }
          ],
          cap: 'L\'abscissa del vèrtex és la mitjana de les dues arrels: ' + K('x_V = \\dfrac{x_1 + x_2}{2} = \\dfrac{S}{2}') +
            ', que és justament ' + K('-\\dfrac{b}{2a}') + '.'
        });

        h += nota('Aquestes relacions serveixen per a dues coses: <b>construir</b> una equació quan et donen les solucions ' +
          '(problema clàssic d\'examen) i <b>controlar</b> una resolució, perquè si sumes i multipliques les arrels que has ' +
          'obtingut han de sortir exactament ' + K('-b/a') + ' i ' + K('c/a') + '.');
        return h;
      }));
  };

  /* ==================================================================
     12 · bicuadrada
     ================================================================== */
  R.bicuadrada = function (node) {
    S.shell(node, 'Biquadrades: el canvi x² = t pas a pas',
      'Escriu els coeficients de <code>ax⁴ + bx² + c = 0</code>. L\'applet fa el canvi <code>x² = t</code>, resol ' +
      'l\'equació de segon grau que apareix i després <b>desfà el canvi</b> analitzant cada valor de <code>t</code> per ' +
      'separat: només els valors positius donen dues solucions, el zero en dona una i els negatius cap.',
      [
        { id: 'a', label: 'a (coeficient de x⁴)', type: 'text', value: '1', ancho: '6rem' },
        { id: 'b', label: 'b (coeficient de x²)', type: 'text', value: '-13', ancho: '6rem' },
        { id: 'c', label: 'c (terme independent)', type: 'text', value: '36', ancho: '6rem' },
        escenarios([
          { txt: 'x⁴ − 13x² + 36 = 0', tit: 'quatre solucions', set: { a: '1', b: '-13', c: '36' } },
          { txt: 'x⁴ − 5x² + 4 = 0', set: { a: '1', b: '-5', c: '4' } },
          { txt: 'x⁴ − 5x² − 36 = 0', tit: 'només dues solucions', set: { a: '1', b: '-5', c: '-36' } },
          { txt: 'x⁴ + 5x² + 4 = 0', tit: 'sense solucions reals', set: { a: '1', b: '5', c: '4' } },
          { txt: 'x⁴ − 8x² + 16 = 0', tit: 'arrel doble en t', set: { a: '1', b: '-8', c: '16' } },
          { txt: 'x⁴ − 4x² = 0', tit: 'amb t = 0', set: { a: '1', b: '-4', c: '0' } },
          { txt: '4x⁴ − 17x² + 4 = 0', set: { a: '4', b: '-17', c: '4' } },
          { txt: 'x⁴ − 3x² + 1 = 0', tit: 'arrels irracionals', set: { a: '1', b: '-3', c: '1' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        if (esCero(a)) throw Error('Amb a = 0 l\'equació no és biquadrada: es queda en una equació de segon grau en x.');
        var cero = FR(0);
        var pol4 = S.pDe([c, cero, b, cero, a]);
        var polT = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));

        var h = S.expr('Equació de partida', T(pol4) + ' = 0');
        h += cad([
          fila('Canvi de variable', 'x^{2} = t \\quad\\Longrightarrow\\quad x^{4} = \\left(x^{2}\\right)^{2} = t^{2}', 'eq-clave'),
          fila('Equació en t', T(polT, 't') + ' = 0'),
          fila('Discriminant', '\\Delta = ' + [b, a, c].map(function (f) { return fv(f) < 0 ? '\\left(' + ft(f) + '\\right)' : ft(f); })
            .reduce(function (acc, t, i) { return acc + (i === 0 ? t + '^{2} - 4' : '') + (i > 0 ? '\\cdot' + t : ''); }, '') + ' = ' + ft(disc))
        ]);

        var Q = S.solCuadratica(a, b, c);
        var estado = fv(disc) > 0 ? 'dos' : (fv(disc) === 0 ? 'doble' : 'cap');
        h += cajasDisc(estado);

        if (Q.tipo === 'cap') {
          h += S.expr('Valors de t', '\\varnothing');
          h += nota('Si l\'equació auxiliar en ' + K('t') + ' no té solució real, la biquadrada tampoc no pot tenir-ne: ' +
            'no hi ha cap nombre real el quadrat del qual serveixi.');
          h += S.expr('Conjunt solució', '\\varnothing');
          return h;
        }

        h += S.expr('Valors de t', S.raicesTex(Q).replace(/x_/g, 't_'));

        /* deshacer el cambio, raíz de t a raíz de x */
        var filas = [], sols = [];
        Q.raices.forEach(function (t, i) {
          var tv = t.val(), nom = 't_' + (i + 1) + ' = ' + t.tex();
          if (tv > 1e-12) {
            var rt = raizNTex(t, 2);
            filas.push([K(nom), K('x^{2} = ' + t.tex()), K('x = \\pm ' + rt.tex),
              S.badge('dues solucions', 'si')]);
            sols.push({ tex: rt.tex, val: rt.val });
            sols.push({ tex: '-' + rt.tex, val: -rt.val });
          } else if (Math.abs(tv) <= 1e-12) {
            filas.push([K(nom), K('x^{2} = 0'), K('x = 0'), S.badge('una solució', 'info')]);
            sols.push({ tex: '0', val: 0 });
          } else {
            filas.push([K(nom), K('x^{2} = ' + t.tex()), K('\\varnothing'),
              S.badge('cap solució real', 'no')]);
          }
        });
        h += S.tabla(['Valor de t', 'Es desfà el canvi', 'Solucions en x', 'Quantes'], filas);

        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr('Conjunt solució',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) {
          h += S.kvs(sols.map(function (s) { return K((Math.abs(s.val * 1e4 - Math.round(s.val * 1e4)) < 1e-6 ? 'x = ' : 'x \\approx ') + kf(s.val, 4)); }));
        }
        h += S.badge('l\'equació té ' + sols.length + (sols.length === 1 ? ' solució real' : ' solucions reals'),
          sols.length ? 'si' : 'no');

        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * Math.pow(x, 4) + bv * x * x + cv; };
        var W = ventana(sols.map(function (s) { return s.val; }), f, { ys: [cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.morado, label: 'y = ' + T(pol4), lx: 640, ly: 74 }],
          puntos: sols.map(function (s) { return { x: s.val, y: 0, col: COL.rojo, tex: nc(s.val, 3) }; }),
          cap: 'La corba d\'una biquadrada és simètrica respecte de l\'eix OY, perquè només apareixen potències parelles de ' +
            K('x') + '. Per això les solucions van sempre per parelles ' + K('\\pm r') + ' (excepte la solució ' + K('x = 0') + ').'
        });

        h += nota('Recompte ràpid: cada valor <b>positiu</b> de ' + K('t') + ' aporta dues solucions, el valor ' +
          K('t = 0') + ' en dona una i cada valor <b>negatiu</b> no n\'aporta cap. Per això una biquadrada pot tenir ' +
          '0, 1, 2, 3 o 4 solucions reals, però mai més de quatre.');
        return h;
      }));
  };

  /* ==================================================================
     13 · bipotencial
     ================================================================== */
  R.bipotencial = function (node) {
    S.shell(node, 'Equacions bipotencials ax²ⁿ + bxⁿ + c = 0',
      'La biquadrada no és més que el cas <code>n = 2</code> d\'una família molt més àmplia. Mou el lliscador de ' +
      '<code>n</code> i observa la diferència decisiva: quan <code>n</code> és <b>parell</b> cada valor positiu de ' +
      '<code>t</code> dona dues solucions i els negatius cap, mentre que quan <code>n</code> és <b>senar</b> cada ' +
      'valor de <code>t</code> —positiu o negatiu— en dona exactament una.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '19', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-216', ancho: '5rem' },
        { id: 'n', label: 'Exponent n', type: 'range', min: 2, max: 5, step: 1, value: 3 },
        escenarios([
          { txt: 'x⁶ + 19x³ − 216 = 0', tit: 'n = 3', set: { a: '1', b: '19', c: '-216', n: 3 } },
          { txt: 'x⁴ − 13x² + 36 = 0', tit: 'n = 2', set: { a: '1', b: '-13', c: '36', n: 2 } },
          { txt: 'x⁶ − 9x³ + 8 = 0', set: { a: '1', b: '-9', c: '8', n: 3 } },
          { txt: 'x⁸ − 17x⁴ + 16 = 0', tit: 'n = 4', set: { a: '1', b: '-17', c: '16', n: 4 } },
          { txt: 'x¹⁰ − 33x⁵ + 32 = 0', tit: 'n = 5', set: { a: '1', b: '-33', c: '32', n: 5 } },
          { txt: 'x⁶ + 7x³ − 8 = 0', tit: 'una t negativa', set: { a: '1', b: '7', c: '-8', n: 3 } },
          { txt: 'x⁸ + 5x⁴ + 4 = 0', tit: 'sense solucions', set: { a: '1', b: '5', c: '4', n: 4 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        var n = Math.round(Number(String(v.n).replace(',', '.')));
        if (!(n >= 2 && n <= 5)) n = 2;
        if (esCero(a)) throw Error('Amb a = 0 desapareix el terme de grau 2n i l\'equació deixa de ser bipotencial.');

        var coef = [], i;
        for (i = 0; i <= 2 * n; i++) coef.push(FR(0));
        coef[0] = c; coef[n] = coef[n].mas(b); coef[2 * n] = coef[2 * n].mas(a);
        var polX = S.pDe(coef);
        var polT = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var par = (n % 2 === 0);

        var h = S.expr('Equació de partida', T(polX) + ' = 0');
        h += cad([
          fila('La clau', 'x^{' + (2 * n) + '} = \\left(x^{' + n + '}\\right)^{2}', 'eq-clave'),
          fila('Canvi de variable', 'x^{' + n + '} = t'),
          fila('Equació en t', T(polT, 't') + ' = 0'),
          fila('Discriminant', '\\Delta = ' + ft(disc))
        ]);
        h += cajasDisc(fv(disc) > 0 ? 'dos' : (fv(disc) === 0 ? 'doble' : 'cap'));

        var Q = S.solCuadratica(a, b, c);
        if (Q.tipo === 'cap') {
          h += S.expr('Valors de t', '\\varnothing');
          h += S.expr('Conjunt solució', '\\varnothing');
          h += nota('Sense valors reals de ' + K('t') + ' no hi ha res a desfer: l\'equació original tampoc no té solucions reals.');
          return h;
        }
        h += S.expr('Valors de t', S.raicesTex(Q).replace(/x_/g, 't_'));

        var filas = [], sols = [];
        Q.raices.forEach(function (t, k) {
          var tv = t.val(), nom = 't_' + (k + 1) + ' = ' + t.tex();
          var ec = 'x^{' + n + '} = ' + t.tex();
          if (par) {
            if (tv > 1e-12) {
              var rp = raizNTex(t, n);
              filas.push([K(nom), K(ec), K('x = \\pm ' + rp.tex), S.badge('dues solucions', 'si')]);
              sols.push({ tex: rp.tex, val: rp.val });
              sols.push({ tex: '-' + rp.tex, val: -rp.val });
            } else if (Math.abs(tv) <= 1e-12) {
              filas.push([K(nom), K('x^{' + n + '} = 0'), K('x = 0'), S.badge('una solució', 'info')]);
              sols.push({ tex: '0', val: 0 });
            } else {
              filas.push([K(nom), K(ec), K('\\varnothing'),
                S.badge('cap: n és parell i una potència parella mai no és negativa', 'no')]);
            }
          } else {
            var ri = raizNTex(t, n);
            filas.push([K(nom), K(ec), K('x = ' + ri.tex), S.badge('una solució', 'si')]);
            sols.push({ tex: ri.tex, val: ri.val });
          }
        });
        h += S.tabla(['Valor de t', 'Es desfà el canvi', 'Solucions en x', 'Quantes'], filas);

        sols = sols.filter(function (s) { return isFinite(s.val); });
        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr('Conjunt solució',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) h += S.kvs(sols.map(function (s) { return K((Math.abs(s.val * 1e4 - Math.round(s.val * 1e4)) < 1e-6 ? 'x = ' : 'x \\approx ') + kf(s.val, 4)); }));

        h += rejilla([
          tarjeta('Si n és parell', 'Les potències ' + K('x^{n}') + ' només prenen valors més grans o iguals que zero. ' +
            'Per això cal <b>descartar</b> els valors negatius de ' + K('t') + ', i els positius donen la parella ' +
            K('\\pm\\sqrt[n]{t}') + '. Com a màxim surten quatre solucions.',
            par ? 'ap-card-ok' : ''),
          tarjeta('Si n és senar', 'La funció ' + K('x^{n}') + ' recorre tots els nombres reals, així que ' +
            '<b>qualsevol</b> valor de ' + K('t') + ' és aprofitable i dona una única solució ' + K('x = \\sqrt[n]{t}') +
            '. Com a màxim surten dues solucions.',
            par ? '' : 'ap-card-ok')
        ]);

        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * Math.pow(x, 2 * n) + bv * Math.pow(x, n) + cv; };
        var W = ventana(sols.map(function (s) { return s.val; }), f, { ys: [cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.morado, label: 'y = ' + T(polX), lx: 620, ly: 74 }],
          puntos: sols.map(function (s) { return { x: s.val, y: 0, col: COL.rojo, tex: nc(s.val, 3) }; }),
          cap: 'Els talls amb l\'eix OX són les solucions reals. Amb ' + K('n') + ' parell la corba és simètrica respecte ' +
            'de l\'eix OY; amb ' + K('n') + ' senar aquesta simetria desapareix.'
        });
        return h;
      }));
  };

  /* ==================================================================
     14 · cambioAuxiliar
     ================================================================== */
  var TIPOS = [
    { value: 'pol', label: 'Canvi t = g(x), amb g un polinomi' },
    { value: 'raiz', label: 'Canvi t = √x' },
    { value: 'exp', label: 'Canvi t = kˣ (exponencial)' }
  ];

  /* Raíces reales (aproximadas) de un polinomio, de menor a mayor grado:
     se separan con las de la derivada y se afinan por bisección. */
  function raicesNum(c) {
    while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-14) c = c.slice(0, -1);
    var n = c.length - 1, i;
    if (n < 1) return [];
    if (n === 1) return [-c[0] / c[1]];
    var p = function (x) { var v = 0, j; for (j = n; j >= 0; j--) v = v * x + c[j]; return v; };
    var escala = function (x) { var v = 0, j; for (j = n; j >= 0; j--) v = v * Math.abs(x) + Math.abs(c[j]); return v; };
    var d = [], R = 0;
    for (i = 1; i <= n; i++) d.push(i * c[i]);
    for (i = 0; i < n; i++) R = Math.max(R, Math.abs(c[i] / c[n]));
    var pts = [-R - 1].concat(raicesNum(d), [R + 1]), xs = [];
    for (i = 0; i < pts.length; i++) if (Math.abs(p(pts[i])) <= 1e-10 * escala(pts[i])) xs.push(pts[i]);
    for (i = 0; i + 1 < pts.length; i++) {
      var a = pts[i], b = pts[i + 1], fa = p(a), m, k;
      if (fa * p(b) >= 0) continue;
      for (k = 0; k < 80; k++) { m = (a + b) / 2; if (fa * p(m) <= 0) b = m; else { a = m; fa = p(a); } }
      xs.push((a + b) / 2);
    }
    xs.sort(function (u, v) { return u - v; });
    return xs.filter(function (x, j) { return j === 0 || x - xs[j - 1] > 1e-6; });
  }

  R.cambioAuxiliar = function (node) {
    S.shell(node, 'Altres canvis de variable',
      'El canvi de variable no és un truc exclusiu de les biquadrades: sempre que una equació tingui la forma ' +
      '<code>a·[cosa]² + b·[cosa] + c = 0</code>, aquesta «cosa» es pot anomenar <code>t</code>. Tria el tipus de canvi, ' +
      'ajusta els coeficients i comprova com l\'equació complicada es converteix en una de segon grau.',
      [
        { id: 'tipo', label: 'Tipus de canvi', type: 'select', options: TIPOS, value: 'pol' },
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-2', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-8', ancho: '5rem' },
        { id: 'g', label: 'Expressió g(x) (només per al primer tipus)', type: 'text', value: 'x^2-3x', ancho: '14rem' },
        { id: 'k', label: 'Base k (només per al tipus exponencial)', type: 'text', value: '2', ancho: '6rem' },
        escenarios([
          { txt: '(x²−3x)² − 2(x²−3x) − 8 = 0', set: { tipo: 'pol', a: '1', b: '-2', c: '-8', g: 'x^2-3x' } },
          { txt: '(x²+x)² − 8(x²+x) + 12 = 0', set: { tipo: 'pol', a: '1', b: '-8', c: '12', g: 'x^2+x' } },
          { txt: '(x−1)² − 5(x−1) + 6 = 0', set: { tipo: 'pol', a: '1', b: '-5', c: '6', g: 'x-1' } },
          { txt: 'x − 5√x + 6 = 0', set: { tipo: 'raiz', a: '1', b: '-5', c: '6' } },
          { txt: 'x − √x − 6 = 0', tit: 'una arrel negativa es descarta', set: { tipo: 'raiz', a: '1', b: '-1', c: '-6' } },
          { txt: '2²ˣ − 5·2ˣ + 4 = 0', set: { tipo: 'exp', a: '1', b: '-5', c: '4', k: '2' } },
          { txt: '3²ˣ − 4·3ˣ + 3 = 0', set: { tipo: 'exp', a: '1', b: '-4', c: '3', k: '3' } },
          { txt: '2²ˣ + 2ˣ − 6 = 0', tit: 'amb una t negativa', set: { tipo: 'exp', a: '1', b: '1', c: '-6', k: '2' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'El coeficient a'), b = fr(v.b, 'El coeficient b'), c = fr(v.c, 'El coeficient c');
        if (esCero(a)) throw Error('Amb a = 0 no queda cap equació de segon grau en t: el canvi de variable perd la gràcia.');
        var tipo = String(v.tipo || 'pol');
        var polT = S.pDe([c, b, a]);
        var Q = S.solCuadratica(a, b, c);
        function termino(co, fac, primero) {   /* coeficiente·factor con su signo */
          var valor = fv(co);
          if (valor === 0) return '';
          var signo = valor < 0 ? (primero ? '-' : ' - ') : (primero ? '' : ' + ');
          var abs = valor < 0 ? co.opuesto() : co;
          var num = fv(abs) === 1 && fac ? '' : ft(abs);
          return signo + num + (num && /^\d/.test(fac) ? '\\cdot ' : '') + fac;
        }
        var h = '';

        /* ---- enunciado y descripción del cambio ---- */
        var G = null, tex0 = '', texT = 't';
        if (tipo === 'pol') {
          G = S.parsePol(String(v.g || 'x'), 'x', 'L\'expressió g(x)');
          if (S.pGrado(G) < 1) throw Error('L\'expressió g(x) ha de dependre de x: prova amb x^2-3x o amb x-1.');
          var gp = '\\left(' + T(G) + '\\right)';
          tex0 = termino(a, gp + '^{2}', true) + termino(b, gp) + termino(c, '') + ' = 0';
          texT = 'g(x) = ' + T(G);
        } else if (tipo === 'raiz') {
          tex0 = termino(a, 'x', true) + termino(b, '\\sqrt{x}') + termino(c, '') + ' = 0';
          texT = '\\sqrt{x}';
        } else {
          var kb = fr(v.k, 'La base k');
          if (!(fv(kb) > 0) || fv(kb) === 1) throw Error('La base d\'una exponencial ha de ser un nombre positiu diferent de 1.');
          tex0 = termino(a, ft(kb) + '^{2x}', true) + termino(b, ft(kb) + '^{x}') + termino(c, '') + ' = 0';
          texT = ft(kb) + '^{x}';
        }

        h += S.expr('Equació de partida', tex0);
        h += cad([
          fila('Canvi de variable', 't = ' + texT, 'eq-clave'),
          fila('Equació auxiliar', T(polT, 't') + ' = 0'),
          fila('Solucions en t', Q.tipo === 'cap' ? '\\varnothing' : S.raicesTex(Q).replace(/x_/g, 't_'), 'eq-bien')
        ]);

        if (Q.tipo === 'cap') {
          h += S.expr('Conjunt solució', '\\varnothing');
          h += nota('L\'equació auxiliar no té solucions reals, així que no hi ha cap canvi a desfer.');
          return h;
        }

        /* ---- deshacer el cambio ---- */
        var filas = [], sols = [], descartes = 0, aprox = false;
        Q.raices.forEach(function (t, i) {
          var nom = 't_' + (i + 1) + ' = ' + t.tex(), tv = t.val();
          if (tipo === 'pol') {
            if (!t.esRacional()) {
              var gr = S.pGrado(G);
              var mono = gr > 2;
              for (var m = 1; m < gr; m++) if (G[m] && G[m].val() !== 0) mono = false;
              if (mono) {   /* a·x^n + b = t: se despeja con una raíz n-ésima */
                var al = G[gr], be = G[0].val(), par = gr % 2 === 0;
                var dentro = be === 0 ? t.tex() : t.tex() + (be > 0 ? ' - ' + ft(G[0]) : ' + ' + ft(G[0].opuesto()));
                if (al.val() !== 1) dentro = '\\dfrac{' + dentro + '}{' + ft(al) + '}';
                var w = (tv - be) / al.val(), raizn = '\\sqrt[' + gr + ']{' + dentro + '}';
                if (par && w < 0) {
                  filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('\\varnothing'), S.badge('cap solució', 'no')]);
                  descartes++;
                  return;
                }
                var rv = Math.sign(w) * Math.pow(Math.abs(w), 1 / gr);
                if (par) sols.push({ tex: '-' + raizn, val: -rv });
                sols.push({ tex: raizn, val: rv });
                filas.push([K(nom), K(T(G) + ' = ' + t.tex()),
                  K('x = ' + (par ? '\\pm' : '') + raizn) + ' ' + K('\\approx ' + (par ? '\\pm ' : '') + S.kf(rv, 4)),
                  S.badge(par ? '2 solucions' : 'una solució', 'si')]);
                return;
              }
              if (gr > 2) {
                aprox = true;
                var cs = []; for (var j = 0; j <= gr; j++) cs.push(G[j] ? G[j].val() : 0);
                cs[0] -= tv;
                var ns = raicesNum(cs);
                if (!ns.length) {
                  filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('\\varnothing'), S.badge('cap solució', 'no')]);
                  descartes++;
                  return;
                }
                ns.forEach(function (x) { sols.push({ tex: S.kf(x, 4), val: x }); });
                filas.push([K(nom), K(T(G) + ' = ' + t.tex()),
                  K('x \\approx ' + ns.map(function (x) { return S.kf(x, 4); }).join(',\\; ')) +
                    '<br><small>Sense fórmula exacta en aquest curs (grau 3 o més): es resol de manera aproximada.</small>',
                  S.badge(ns.length === 1 ? 'una solució' : ns.length + ' solucions', 'si')]);
                return;
              }
              /* grado 1 o 2: se resuelve g(x) = t con valores aproximados */
              var g0 = G[0].val() - tv, g1 = G[1].val(), g2 = gr === 2 ? G[2].val() : 0, xs = [];
              if (gr === 1) xs = [-g0 / g1];
              else {
                var D = g1 * g1 - 4 * g2 * g0;
                if (D > 1e-12) xs = [(-g1 - Math.sqrt(D)) / (2 * g2), (-g1 + Math.sqrt(D)) / (2 * g2)];
                else if (D > -1e-12) xs = [-g1 / (2 * g2)];
              }
              if (!xs.length) {
                filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('\\varnothing'), S.badge('cap solució', 'no')]);
                descartes++;
                return;
              }
              xs.sort(function (p, q) { return p - q; });
              aprox = true;
              xs.forEach(function (x) { sols.push({ tex: S.kf(x, 4), val: x }); });
              filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('x \\approx ' + xs.map(function (x) { return S.kf(x, 4); }).join(',\\; ')),
                S.badge(xs.length === 1 ? 'una solució' : xs.length + ' solucions', 'si')]);
              return;
            }
            var ec = S.pResta(G, S.pDe([t.frac()]));
            var P = S.solPolinomica(ec);
            if (!P.raices.length) {
              filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('\\varnothing'), S.badge('cap solució', 'no')]);
              descartes++;
              return;
            }
            var lst = P.raices.map(function (r) {
              var tx = r.raiz ? r.raiz.tex(true) : r.irr.tex();
              var vl = r.raiz ? r.raiz.val() : r.irr.val();
              sols.push({ tex: tx, val: vl });
              return tx;
            });
            filas.push([K(nom), K(T(ec) + ' = 0'), K('x = ' + lst.join(',\\; ')),
              S.badge(lst.length === 1 ? 'una solució' : lst.length + ' solucions', 'si')]);
          } else if (tipo === 'raiz') {
            if (tv < -1e-12) {
              filas.push([K(nom), K('\\sqrt{x} = ' + t.tex()),
                K('\\varnothing'), S.badge('es descarta: una arrel quadrada mai no és negativa', 'no')]);
              descartes++;
              return;
            }
            var x2 = t.esRacional() ? t.frac().por(t.frac()) : null;
            var tx2 = x2 ? ft(x2) : nc(tv * tv, 4);
            sols.push({ tex: tx2, val: tv * tv });
            filas.push([K(nom), K('\\sqrt{x} = ' + t.tex()), K('x = \\left(' + t.tex() + '\\right)^{2} = ' + tx2),
              S.badge('una solució', 'si')]);
          } else {
            var base = fv(fr(v.k, 'La base k'));
            if (tv <= 1e-12) {
              filas.push([K(nom), K(texT + ' = ' + t.tex()), K('\\varnothing'),
                S.badge('es descarta: una exponencial sempre és positiva', 'no')]);
              descartes++;
              return;
            }
            var e = logExacto(tv, base);
            var xtex = (e !== null) ? String(e) : '\\log_{' + ft(fr(v.k, 'La base k')) + '}\\left(' + t.tex() + '\\right)';
            var xval = Math.log(tv) / Math.log(base);
            sols.push({ tex: xtex, val: xval });
            filas.push([K(nom), K(texT + ' = ' + t.tex()),
              K('x = ' + xtex) + (e !== null ? '' : ' ' + K('\\approx ' + kf(xval, 4))),
              S.badge('una solució', 'si')]);
          }
        });
        h += S.tabla(['Valor de t', 'Equació en desfer el canvi', 'Solucions en x', 'Resultat'], filas);

        sols = sols.filter(function (s) { return isFinite(s.val); });
        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr(aprox && sols.length ? 'Conjunt solució (valors aproximats)' : 'Conjunt solució',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) h += S.kvs(sols.map(function (s) { return K((Math.abs(s.val * 1e4 - Math.round(s.val * 1e4)) < 1e-6 ? 'x = ' : 'x \\approx ') + kf(s.val, 4)); }));
        if (descartes > 0) {
          h += S.badge(descartes === 1 ? 's’ha descartat 1 valor de t perquè no és admissible' :
            's\'han descartat ' + descartes + ' valors de t perquè no són admissibles', 'info');
        }

        h += nota('La recepta és sempre la mateixa, en tres temps: <b>1)</b> reconèixer l\'expressió que es repeteix elevada al ' +
          'quadrat i batejar-la com a ' + K('t') + '; <b>2)</b> resoldre l\'equació de segon grau en ' + K('t') + '; ' +
          '<b>3)</b> desfer el canvi per a cada valor obtingut, <b>comprovant abans si és admissible</b> ' +
          '(les arrels quadrades no poden ser negatives i les exponencials tampoc).');
        return h;
      }));
  };

  S.extraA = true;
  if (S.monta) S.monta();
})();
