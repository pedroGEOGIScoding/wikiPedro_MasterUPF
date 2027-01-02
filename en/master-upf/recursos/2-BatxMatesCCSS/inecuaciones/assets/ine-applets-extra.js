/* Motor complementario · Tema 4 · Programación lineal
   Depende de ine-applets.js (window.INE). Applets: programa, resolver,
   nivel, tipos, produccion, dieta, transporte, entrenador, diagnostico.
   El mismo código sirve para es, ca y en (INE.t, INE.LANG e INE.COMA). */
(function () {
  'use strict';
  var I = window.INE;
  if (!I) return;
  var F = I.F, R = I.R, k = I.k, kd = I.kd, build = I.build, t = I.t, COMA = I.COMA;
  var LETRAS = 'ABCDEFGH';

  /* ---------- utilidades ---------- */
  function objetivo(s) {
    var p = I.comaDec(s).split(/[\s,]+/).filter(function (c) { return c.length; });
    if (p.length !== 2) return null;
    var a = I.parseEntry(p[0]), b = I.parseEntry(p[1]);
    return a && b ? { a: a, b: b } : null;
  }
  var SIN_F = function () {
    return I.err(t('Escribe <b>dos</b> coeficientes para la función objetivo, separados por un espacio (por ejemplo <code>75 80</code>).',
      'Escriu <b>dos</b> coeficients per a la funció objectiu, separats per un espai (per exemple <code>75 80</code>).',
      'Type <b>two</b> coefficients for the objective function, separated by a space (for example <code>75 80</code>).'));
  };
  function val(o, p) { return F.add(F.mul(o.a, p.x), F.mul(o.b, p.y)); }
  /* Decimal exacto si es corto; si no, fracción */
  function exacto(q) {
    var v = q.n / q.d, r = Math.round(v * 10000) / 10000;
    return Math.abs(r - v) < 1e-12 ? I.decT(r) : F.tex(q);
  }
  function num(q) {
    var s = exacto(q);
    return s.indexOf('frac') >= 0 ? s + '\\approx ' + I.decT(q.n / q.d, 2) : s;
  }
  function dinero(q) { return I.LANG === 'en' ? '€' + k(num(q)) : k(num(q)) + ' €'; }
  /* Con decimales escritos con coma, las coordenadas se separan con punto y coma */
  function punto(p) {
    var a = exacto(p.x), b = exacto(p.y), sep = (a + b).indexOf('{,}') >= 0 ? ';\\,' : ',\\,';
    return '\\left(' + a + sep + b + '\\right)';
  }
  function termino(c, v, primero) {
    if (F.isZero(c)) return '';
    var neg = c.n < 0, ab = neg ? F.neg(c) : c;
    return (primero ? (neg ? '-' : '') : (neg ? ' - ' : ' + ')) + (F.eq(ab, R(1)) ? '' : exacto(ab)) + v;
  }
  function fTex(o) {
    var s = termino(o.a, 'x', true);
    s += termino(o.b, 'y', !s);
    return s || '0';
  }
  var OBJ = function () {
    return [{ value: 'max', label: t('Maximizar', 'Maximitzar', 'Maximise') }, { value: 'min', label: t('Minimizar', 'Minimitzar', 'Minimise') }];
  };
  function verbo(modo) { return modo === 'min' ? t('Minimizar', 'Minimitzar', 'Minimise') : t('Maximizar', 'Maximitzar', 'Maximise'); }
  function activa(q, p) { return F.eq(F.add(F.mul(q.a, p.x), F.mul(q.b, p.y)), q.c); }

  /* Óptimo de f sobre la región: vértices, direcciones de recesión y empates */
  function optimo(L, o, modo) {
    var V = I.vertices(L);
    if (!I.noVacia(L)) return { V: V, vac: true, aco: true, opt: [] };
    var signo = modo === 'min' ? -1 : 1;
    var dirs = I.recesion(L);
    var mejora = function (d) { return signo * (F.num(o.a) * d[0] + F.num(o.b) * d[1]); };
    var escapa = dirs.some(function (d) { return mejora(d) > 1e-12; });
    var vs = V.map(function (p) { return val(o, p); });
    var opt = [], mejor = null;
    vs.forEach(function (q, j) {
      if (mejor === null || signo * F.num(F.sub(q, mejor)) > 1e-12) { mejor = q; opt = [j]; }
      else if (F.eq(q, mejor)) opt.push(j);
    });
    var rayo = !escapa && opt.length === 1 && dirs.some(function (d) { return Math.abs(mejora(d)) <= 1e-12; });
    var abierto = opt.some(function (j) {
      return L.some(function (q) { return q.estricta && activa(q, V[j]); });
    });
    return { V: V, vac: false, aco: !dirs.length, vs: vs, opt: escapa ? [] : opt, mejor: escapa ? null : mejor,
      escapa: escapa, rayo: rayo, abierto: abierto };
  }

  function lienzoDe(L, r) {
    var w = I.ventana(r.V, 2), z = I.lienzo({ W: 360, H: 320, xmin: w.xmin, xmax: w.xmax, ymin: w.ymin, ymax: w.ymax });
    I.ejes(z);
    if (!r.vac) { if (r.aco && r.V.length >= 3) I.region(z, r.V); else I.regionRecorte(z, L); }
    var c = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
    L.forEach(function (q, j) { I.recta(z, q, c[j % c.length]); });
    return z;
  }
  function grafico(L, r, o, items) {
    var z = lienzoDe(L, r);
    var hayOpt = o && !r.vac && r.opt && r.opt.length && !(F.isZero(o.a) && F.isZero(o.b));
    if (hayOpt) I.nivel(z, F.num(o.a), F.num(o.b), F.num(r.mejor), 'plot-level-opt');
    if (!r.vac) I.puntos(z, r.V, hayOpt ? r.opt : []);
    var ley = items || (r.vac ? [] : [['chip-region', t('Región factible', 'Regió factible', 'Feasible region')]]);
    if (hayOpt) ley = ley.concat([['chip-opt', t('Vértice óptimo', 'Vèrtex òptim', 'Optimal vertex')],
      ['chip-level-opt', t('Recta de nivel óptima', 'Recta de nivell òptima', 'Optimal level line')]]);
    return '<div class="plot-wrap">' + I.svg(z) + I.leyenda(ley) + '</div>';
  }
  function tabla(r) {
    if (!r.V.length || r.vac) return '';
    var h = '<table class="ap-tbl"><thead><tr><th>' + t('Vértice', 'Vèrtex', 'Vertex') + '</th><th>' +
      t('Coordenadas', 'Coordenades', 'Coordinates') + '</th><th>' + k('f(x,y)') + '</th></tr></thead><tbody>';
    r.V.forEach(function (p, j) {
      h += '<tr' + (r.opt.indexOf(j) >= 0 ? ' class="mx-opt-row"' : '') + '><td>' + (LETRAS[j] || 'P' + (j + 1)) +
        '</td><td>' + k(punto(p)) + '</td><td>' + k(num(r.vs[j])) + '</td></tr>';
    });
    return h + '</tbody></table>';
  }
  function conclusion(r, modo, valor) {
    var mx = modo !== 'min';
    if (r.vac) return I.err(t('La región factible está <b>vacía</b>: las restricciones son incompatibles, así que el problema <b>no tiene solución</b>.',
      'La regió factible és <b>buida</b>: les restriccions són incompatibles, de manera que el problema <b>no té solució</b>.',
      'The feasible region is <b>empty</b>: the constraints are incompatible, so the problem <b>has no solution</b>.'));
    if (r.escapa) {
      return I.warn(mx
        ? t('<b>No hay máximo</b>: la región no está acotada en esa dirección y la función puede crecer sin límite.',
          '<b>No hi ha màxim</b>: la regió no està acotada en aquesta direcció i la funció pot créixer sense límit.',
          '<b>There is no maximum</b>: the region is unbounded in that direction and the function can grow without limit.')
        : t('<b>No hay mínimo</b>: la región no está acotada en esa dirección y la función puede disminuir sin límite.',
          '<b>No hi ha mínim</b>: la regió no està acotada en aquesta direcció i la funció pot disminuir sense límit.',
          '<b>There is no minimum</b>: the region is unbounded in that direction and the function can decrease without limit.'));
    }
    if (!r.V.length) {
      return I.info(t('La región no tiene vértices: el óptimo se alcanza en toda una recta frontera. Compruébalo con las rectas de nivel.',
        'La regió no té vèrtexs: l’òptim s’assoleix en tota una recta frontera. Comprova-ho amb les rectes de nivell.',
        'The region has no vertices: the optimum is reached along a whole boundary line. Check it with the level lines.'));
    }
    var nombre = mx ? t('El <b>máximo</b>', 'El <b>màxim</b>', 'The <b>maximum</b>') : t('El <b>mínimo</b>', 'El <b>mínim</b>', 'The <b>minimum</b>');
    var donde = r.opt.map(function (j) { return (LETRAS[j] || 'P' + (j + 1)) + ' ' + k(punto(r.V[j])); });
    var h;
    if (r.opt.length === 1) {
      h = I.ok(nombre + t(' vale ', ' val ', ' is ') + (valor || soloNum)(r.mejor) +
        t(' y se alcanza en ', ' i s’assoleix a ', ', reached at ') + donde[0] + '.' +
        (r.rayo ? ' ' + t('Además, es el mismo en toda la semirrecta que sale de ese vértice: hay <b>infinitas soluciones</b>.',
          'A més, és el mateix en tota la semirecta que surt d’aquest vèrtex: hi ha <b>infinites solucions</b>.',
          'It is also the same along the whole ray starting at that vertex: there are <b>infinitely many solutions</b>.') : ''));
    } else {
      h = I.ok(nombre + t(' vale ', ' val ', ' is ') + (valor || soloNum)(r.mejor) + t(' y se alcanza en ', ' i s’assoleix a ', ', reached at ') +
        donde.join(t(' y en ', ' i a ', ' and at ')) + t(': por tanto, también en todos los puntos del segmento que los une (<b>solución múltiple</b>).',
          ': per tant, també en tots els punts del segment que els uneix (<b>solució múltiple</b>).',
          ': therefore also at every point of the segment joining them (<b>multiple solutions</b>).'));
    }
    if (r.abierto) {
      h += I.warn(t('Ese vértice está sobre una frontera estricta y no pertenece a la región: la función se acerca a ese valor, pero no llega a alcanzarlo.',
        'Aquest vèrtex és sobre una frontera estricta i no pertany a la regió: la funció s’acosta a aquest valor, però no l’arriba a assolir.',
        'That vertex lies on a strict boundary and is not part of the region: the function gets close to that value but never reaches it.'));
    }
    return h;
  }
  function soloNum(q) { return k(num(q)); }

  /* Descripción de un ejemplo, mientras los datos coincidan con él */
  function descripcion(lista, v) {
    var norm = function (s) { return String(s === undefined ? '' : s).replace(/[ \t]+/g, ' ').replace(/,/g, '.').trim(); };
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i], igual = true;
      Object.keys(e.v).forEach(function (key) { if (norm(v[key]) !== norm(e.v[key])) igual = false; });
      if (igual && e.d) return '<p>' + e.d + '</p>';
    }
    return '';
  }

  /* ---------- ejemplos del tema ---------- */
  var S_LAMP = '2 1 <= 80\n1 2 <= 100\n1 0 >= 0\n0 1 >= 0';
  var S_AVION = '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800';
  var S_CAFE = '2 1 <= 2100\n1 2 <= 2400\n1 0 >= 0\n0 1 >= 0';
  var S_DIETA = '4 5 >= 30\n2 5 >= 20\n1 0 >= 0\n0 1 >= 0';
  var D_LAMP = function () {
    return t('<b>Lámparas.</b> x = lámparas A, y = lámparas B. Montaje: A usa 2 h y B 1 h, con un máximo de 80 h. Pintura: A usa 1 h y B 2 h, con un máximo de 100 h. Beneficio: 75 € por A y 80 € por B.',
      '<b>Làmpades.</b> x = làmpades A, y = làmpades B. Muntatge: A fa servir 2 h i B 1 h, amb un màxim de 80 h. Pintura: A fa servir 1 h i B 2 h, amb un màxim de 100 h. Benefici: 75 € per A i 80 € per B.',
      '<b>Lamps.</b> x = lamps A, y = lamps B. Assembly: A takes 2 h and B 1 h, with at most 80 h. Painting: A takes 1 h and B 2 h, with at most 100 h. Profit: €75 per A and €80 per B.');
  };
  var D_AVION = function () {
    return t('<b>Aviones.</b> x = aviones A, y = aviones B. A cuesta 30 millones y da 4 de beneficio; B cuesta 20 y da 3. Hay 1800 millones y no se pueden fabricar más de 80 aviones.',
      '<b>Avions.</b> x = avions A, y = avions B. A costa 30 milions i en dona 4 de benefici; B en costa 20 i en dona 3. Hi ha 1800 milions i no es poden fabricar més de 80 avions.',
      '<b>Aircraft.</b> x = aircraft A, y = aircraft B. A costs 30 million and earns 4; B costs 20 and earns 3. There are 1800 million and no more than 80 aircraft can be built.');
  };
  var D_CAFE = function () {
    return t('<b>Café.</b> x = kg de mezcla A, y = kg de mezcla B. Hay 700 kg de café C: ⅔x + ⅓y ≤ 700, es decir, 2x + y ≤ 2100. Hay 800 kg de café K: ⅓x + ⅔y ≤ 800, es decir, x + 2y ≤ 2400. Beneficio: 2,2 €/kg de A y 2,6 €/kg de B.',
      '<b>Cafè.</b> x = kg de barreja A, y = kg de barreja B. Hi ha 700 kg de cafè C: ⅔x + ⅓y ≤ 700, és a dir, 2x + y ≤ 2100. Hi ha 800 kg de cafè K: ⅓x + ⅔y ≤ 800, és a dir, x + 2y ≤ 2400. Benefici: 2,2 €/kg d’A i 2,6 €/kg de B.',
      '<b>Coffee.</b> x = kg of blend A, y = kg of blend B. There are 700 kg of coffee C: ⅔x + ⅓y ≤ 700, that is, 2x + y ≤ 2100. There are 800 kg of coffee K: ⅓x + ⅔y ≤ 800, that is, x + 2y ≤ 2400. Profit: €2.2/kg of A and €2.6/kg of B.');
  };
  var D_DIETA = function () {
    return t('<b>Dieta.</b> x = paquetes P₁, y = paquetes P₂. Se necesitan al menos 30 unidades de pienso A (4x + 5y ≥ 30) y 20 de pienso B (2x + 5y ≥ 20). P₁ cuesta 2,50 € y P₂, 3,25 €.',
      '<b>Dieta.</b> x = paquets P₁, y = paquets P₂. Calen almenys 30 unitats de pinso A (4x + 5y ≥ 30) i 20 de pinso B (2x + 5y ≥ 20). P₁ costa 2,50 € i P₂, 3,25 €.',
      '<b>Diet.</b> x = packets of P₁, y = packets of P₂. At least 30 units of feed A (4x + 5y ≥ 30) and 20 of feed B (2x + 5y ≥ 20) are needed. P₁ costs €2.50 and P₂ €3.25.');
  };
  function ejemplos(claves) {
    var todos = {
      lamp: { l: t('Lámparas', 'Làmpades', 'Lamps'), v: { modo: 'max', f: '75 80', S: S_LAMP }, d: D_LAMP() },
      avion: { l: t('Aviones', 'Avions', 'Aircraft'), v: { modo: 'max', f: '4 3', S: S_AVION }, d: D_AVION() },
      cafe: { l: t('Café', 'Cafè', 'Coffee'), v: { modo: 'max', f: t('2,2 2,6', '2,2 2,6', '2.2 2.6'), S: S_CAFE }, d: D_CAFE() },
      dieta: { l: t('Dieta', 'Dieta', 'Diet'), v: { modo: 'min', f: t('2,5 3,25', '2,5 3,25', '2.5 3.25'), S: S_DIETA }, d: D_DIETA() }
    };
    return claves.map(function (c) { return todos[c]; });
  }
  var L_F = function () { return t('Función objetivo: coeficientes de x e y', 'Funció objectiu: coeficients de x i y', 'Objective function: coefficients of x and y'); };
  var L_S = function () { return t('Restricciones', 'Restriccions', 'Constraints'); };
  var L_OBJ = function () { return t('Objetivo', 'Objectiu', 'Objective'); };
  function tarjeta(titulo, cuerpo) { return '<div class="ap-card"><div class="ap-card-tit">' + titulo + '</div>' + cuerpo + '</div>'; }

  /* ---------- 4.1 · plantear ---------- */
  I.reg('programa', function (n) {
    var EJ = ejemplos(['lamp', 'avion']);
    build(n, t('Applet · Plantear programación lineal', 'Applet · Plantejar programació lineal', 'Applet · Setting up a linear programme'),
      t('Elige un ejemplo o escribe tu problema: el objetivo, los dos coeficientes de la función y las restricciones. El applet ordena las cuatro piezas del programa lineal. ',
        'Tria un exemple o escriu el teu problema: l’objectiu, els dos coeficients de la funció i les restriccions. L’applet ordena les quatre peces del programa lineal. ',
        'Choose an example or type your own problem: the objective, the two coefficients of the function and the constraints. The applet organises the four parts of the linear programme. ') + '<br>' + I.FORMATO_SIS,
      [{ id: 'modo', label: L_OBJ(), type: 'select', value: 'max', options: OBJ() },
        { id: 'f', label: L_F(), type: 'text', value: '75 80' },
        { id: 'S', label: L_S(), rows: 6, value: S_LAMP },
        { type: 'presets', list: EJ }],
      function (v) {
        var o = objetivo(v.f), p = I.parseSis(v.S);
        if (!o) return SIN_F();
        if (p.err) return I.err(p.err);
        var h = descripcion(EJ, v);
        h += tarjeta(t('1. Variables', '1. Variables', '1. Variables'), '<p>' +
          t('Dos incógnitas, x e y. Escribe siempre qué representa cada una y en qué unidades.',
            'Dues incògnites, x i y. Escriu sempre què representa cadascuna i en quines unitats.',
            'Two unknowns, x and y. Always write down what each one stands for and its units.') + '</p>');
        h += tarjeta(t('2. Función objetivo', '2. Funció objectiu', '2. Objective function'),
          kd('\\text{' + verbo(v.modo) + ' }f(x,y)=' + fTex(o)));
        h += tarjeta(t('3. Restricciones', '3. Restriccions', '3. Constraints'), kd(I.texSis(p.L)));
        var r = optimo(p.L, o, v.modo);
        h += tarjeta(t('4. Región factible', '4. Regió factible', '4. Feasible region'), '<p>' +
          (r.vac ? t('Ningún punto cumple todas las restricciones: la región está vacía.', 'Cap punt compleix totes les restriccions: la regió és buida.', 'No point satisfies all the constraints: the region is empty.')
            : t('Son los puntos que cumplen <b>todas</b> las restricciones. El siguiente paso es calcular sus vértices y optimizar.',
              'Són els punts que compleixen <b>totes</b> les restriccions. El pas següent és calcular-ne els vèrtexs i optimitzar.',
              'These are the points that satisfy <b>all</b> the constraints. The next step is to find its vertices and optimise.')) + '</p>' +
          grafico(p.L, r, null));
        h += I.info(t('Antes de calcular, comprueba las unidades: todos los términos de una restricción deben medir lo mismo (horas con horas, kilos con kilos).',
          'Abans de calcular, comprova les unitats: tots els termes d’una restricció han de mesurar el mateix (hores amb hores, quilos amb quilos).',
          'Before calculating, check the units: every term in a constraint must measure the same thing (hours with hours, kilos with kilos).'));
        return h;
      });
  });

  /* ---------- 4.2 · resolver por vértices ---------- */
  I.reg('resolver', function (n) {
    var EJ = ejemplos(['lamp', 'avion', 'cafe', 'dieta']);
    build(n, t('Applet · Resolver un programa lineal', 'Applet · Resoldre un programa lineal', 'Applet · Solving a linear programme'),
      t('El applet calcula los vértices de la región, evalúa la función objetivo en cada uno y marca el óptimo. ',
        'L’applet calcula els vèrtexs de la regió, avalua la funció objectiu en cadascun i marca l’òptim. ',
        'The applet finds the vertices of the region, evaluates the objective function at each one and marks the optimum. ') + '<br>' + I.FORMATO_SIS,
      [{ id: 'modo', label: L_OBJ(), type: 'select', value: 'max', options: OBJ() },
        { id: 'f', label: L_F(), type: 'text', value: '75 80' },
        { id: 'S', label: L_S(), rows: 6, value: S_LAMP },
        { type: 'presets', list: EJ }],
      function (v) {
        var o = objetivo(v.f), p = I.parseSis(v.S);
        if (!o) return SIN_F();
        if (p.err) return I.err(p.err);
        var r = optimo(p.L, o, v.modo);
        var h = descripcion(EJ, v) + '<div class="mx-flex">' + kd('\\text{' + verbo(v.modo) + ' }f(x,y)=' + fTex(o)) + '</div>';
        if (r.vac) return h + conclusion(r, v.modo);
        h += grafico(p.L, r, o) + tabla(r) + conclusion(r, v.modo);
        h += I.info(t('<b>Teorema fundamental</b>: si la región es acotada y no vacía, la función tiene máximo y mínimo, y ambos se alcanzan en vértices. Si dos vértices empatan en el óptimo, también lo alcanzan todos los puntos del lado que los une.',
          '<b>Teorema fonamental</b>: si la regió és acotada i no és buida, la funció té màxim i mínim, i tots dos s’assoleixen en vèrtexs. Si dos vèrtexs empaten en l’òptim, també l’assoleixen tots els punts del costat que els uneix.',
          '<b>Fundamental theorem</b>: if the region is bounded and non-empty, the function has a maximum and a minimum, and both are reached at vertices. If two vertices tie for the optimum, every point of the side joining them is optimal too.'));
        return h;
      });
  });

  /* ---------- 4.3 · rectas de nivel ---------- */
  function flecha(z, o) {
    var sx = (z.X(z.xmax) - z.X(z.xmin)) / (z.xmax - z.xmin), sy = (z.Y(z.ymin) - z.Y(z.ymax)) / (z.ymax - z.ymin);
    var dx = F.num(o.a) / sx, dy = -F.num(o.b) / sy, m = Math.sqrt(dx * dx + dy * dy);
    if (!m) return;
    dx /= m; dy /= m;
    var x0 = z.W * 0.70, y0 = z.H * 0.34, x1 = x0 + 46 * dx, y1 = y0 + 46 * dy;
    z.add('<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y2="' + y1.toFixed(1) +
      '" style="stroke:#ef6c00;stroke-width:3"/>');
    z.add('<polygon points="' + (x1 + 9 * dx).toFixed(1) + ',' + (y1 + 9 * dy).toFixed(1) + ' ' + (x1 - 5 * dy).toFixed(1) + ',' + (y1 + 5 * dx).toFixed(1) +
      ' ' + (x1 + 5 * dy).toFixed(1) + ',' + (y1 - 5 * dx).toFixed(1) + '" style="fill:#ef6c00"/>');
  }

  I.reg('nivel', function (n) {
    var EJ = ejemplos(['lamp', 'avion']);
    build(n, t('Applet · Rectas de nivel', 'Applet · Rectes de nivell', 'Applet · Level lines'),
      t('Cada recta de nivel ', 'Cada recta de nivell ', 'Each level line ') + k('px+qy=k') +
      t(' une los puntos en los que la función vale lo mismo. El applet dibuja la que pasa por cada vértice; la flecha indica hacia dónde crece ',
        ' uneix els punts on la funció val el mateix. L’applet dibuixa la que passa per cada vèrtex; la fletxa indica cap on creix ',
        ' joins the points where the function takes the same value. The applet draws the one through each vertex; the arrow shows where ') + k('k') +
      t('. ', '. ', ' increases. ') + '<br>' + I.FORMATO_SIS,
      [{ id: 'modo', label: L_OBJ(), type: 'select', value: 'max', options: OBJ() },
        { id: 'f', label: L_F(), type: 'text', value: '75 80' },
        { id: 'S', label: L_S(), rows: 6, value: S_LAMP },
        { type: 'presets', list: EJ }],
      function (v) {
        var o = objetivo(v.f), p = I.parseSis(v.S);
        if (!o) return SIN_F();
        if (p.err) return I.err(p.err);
        if (F.isZero(o.a) && F.isZero(o.b)) return I.err(t('La función no puede ser la constante 0.', 'La funció no pot ser la constant 0.', 'The function cannot be the constant 0.'));
        var r = optimo(p.L, o, v.modo);
        if (r.vac) return conclusion(r, v.modo);
        var z = lienzoDe(p.L, r);
        r.vs.forEach(function (q, j) {
          if (r.opt.indexOf(j) < 0) I.nivel(z, F.num(o.a), F.num(o.b), F.num(q), 'plot-level');
        });
        if (r.opt.length) I.nivel(z, F.num(o.a), F.num(o.b), F.num(r.mejor), 'plot-level-opt');
        I.puntos(z, r.V, r.opt);
        flecha(z, o);
        var h = descripcion(EJ, v) + '<div class="plot-wrap">' + I.svg(z) + I.leyenda([
          ['chip-region', t('Región factible', 'Regió factible', 'Feasible region')],
          ['chip-level', t('Rectas paralelas f(x, y) = k', 'Rectes paral·leles f(x, y) = k', 'Parallel lines f(x, y) = k')],
          ['chip-level-opt', t('Recta de nivel óptima', 'Recta de nivell òptima', 'Optimal level line')]
        ]) + '</div>';
        if (r.V.length) {
          h += '<table class="ap-tbl"><thead><tr><th>' + t('Vértice', 'Vèrtex', 'Vertex') + '</th><th>' + t('Recta de nivel que pasa por él', 'Recta de nivell que hi passa', 'Level line through it') +
            '</th></tr></thead><tbody>';
          r.V.forEach(function (pt, j) {
            h += '<tr' + (r.opt.indexOf(j) >= 0 ? ' class="mx-opt-row"' : '') + '><td>' + (LETRAS[j] || j + 1) + ' ' + k(punto(pt)) + '</td><td>' +
              k(fTex(o) + '=' + exacto(r.vs[j])) + '</td></tr>';
          });
          h += '</tbody></table>';
        }
        h += conclusion(r, v.modo);
        h += I.info(t('Todas las rectas de nivel son paralelas. Para <b>maximizar</b>, desplázalas en el sentido de la flecha hasta la última que todavía toca la región; para <b>minimizar</b>, en el sentido contrario.',
          'Totes les rectes de nivell són paral·leles. Per <b>maximitzar</b>, desplaça-les en el sentit de la fletxa fins a l’última que encara toca la regió; per <b>minimitzar</b>, en sentit contrari.',
          'All the level lines are parallel. To <b>maximise</b>, move them in the direction of the arrow up to the last one that still touches the region; to <b>minimise</b>, move them the opposite way.'));
        return h;
      });
  });

  /* ---------- 4.4 · tipos de solución ---------- */
  I.reg('tipos', function (n) {
    var CASOS = {
      unica: { S: '1 0 >= 0\n0 1 >= 0\n1 1 <= 6\n1 2 <= 8', f: '3 2',
        d: t('Maximizamos 3x + 2y: una sola recta de nivel extrema toca la región en un vértice. <b>Solución única</b>.',
          'Maximitzem 3x + 2y: una sola recta de nivell extrema toca la regió en un vèrtex. <b>Solució única</b>.',
          'We maximise 3x + 2y: a single extreme level line touches the region at one vertex. <b>Unique solution</b>.') },
      multiple: { S: '1 0 >= 0\n0 1 >= 0\n1 1 <= 6', f: '1 1',
        d: t('Maximizamos x + y: la función es paralela a un lado de la región, así que todos los puntos de ese segmento dan el mismo óptimo.',
          'Maximitzem x + y: la funció és paral·lela a un costat de la regió, de manera que tots els punts d’aquest segment donen el mateix òptim.',
          'We maximise x + y: the function is parallel to one side of the region, so every point of that segment gives the same optimum.') },
      abierta: { S: '1 0 >= 0\n0 1 >= 0\n1 -1 >= 0', f: '1 1',
        d: t('Maximizamos x + y en una región no acotada: siempre hay una recta de nivel mejor. Aun así, el <b>mínimo</b> sí existe.',
          'Maximitzem x + y en una regió no acotada: sempre hi ha una recta de nivell millor. Tot i això, el <b>mínim</b> sí que existeix.',
          'We maximise x + y over an unbounded region: there is always a better level line. Even so, the <b>minimum</b> does exist.') },
      vacia: { S: '1 1 <= 2\n1 1 >= 8', f: '1 1',
        d: t('Las dos restricciones se contradicen: no hay región factible.', 'Les dues restriccions es contradiuen: no hi ha regió factible.', 'The two constraints contradict each other: there is no feasible region.') }
    };
    build(n, t('Applet · Tipos de solución', 'Applet · Tipus de solució', 'Applet · Types of solution'),
      t('Elige un caso y observa qué ocurre con la recta de nivel óptima.', 'Tria un cas i observa què passa amb la recta de nivell òptima.', 'Choose a case and see what happens to the optimal level line.'),
      [{ id: 'caso', label: t('Caso', 'Cas', 'Case'), type: 'select', value: 'unica', options: [
        { value: 'unica', label: t('Única', 'Única', 'Unique') }, { value: 'multiple', label: t('Múltiple', 'Múltiple', 'Multiple') },
        { value: 'abierta', label: t('No acotada', 'No acotada', 'Unbounded') }, { value: 'vacia', label: t('No factible', 'No factible', 'Infeasible') }] }],
      function (v) {
        var c = CASOS[v.caso], p = I.parseSis(c.S), o = objetivo(c.f), r = optimo(p.L, o, 'max');
        var h = '<p>' + c.d + '</p><div class="mx-flex">' + kd('f(x,y)=' + fTex(o)) + kd(I.texSis(p.L)) + '</div>';
        h += grafico(p.L, r, o) + tabla(r) + conclusion(r, 'max');
        if (v.caso === 'abierta') h += conclusion(optimo(p.L, o, 'min'), 'min');
        return h;
      });
  });

  /* ---------- 4.5 · producción y 4.6 · dieta ---------- */
  function aplicado(key, cfg) {
    I.reg(key, function (n) {
      var EJ = cfg.ejemplos();
      build(n, cfg.titulo(), cfg.instr() + '<br>' + I.FORMATO_SIS,
        [{ id: 'f', label: cfg.etiquetaF(), type: 'text', value: EJ[0].v.f },
          { id: 'S', label: L_S(), rows: 5, value: EJ[0].v.S },
          { type: 'presets', list: EJ }],
        function (v) {
          var o = objetivo(v.f), p = I.parseSis(v.S);
          if (!o) return SIN_F();
          if (p.err) return I.err(p.err);
          var r = optimo(p.L, o, cfg.modo);
          var h = descripcion(EJ, v) + '<div class="mx-flex">' + kd('\\text{' + verbo(cfg.modo) + ' }f(x,y)=' + fTex(o)) + kd(I.texSis(p.L)) + '</div>';
          if (r.vac) return h + conclusion(r, cfg.modo);
          h += grafico(p.L, r, o, [['chip-region', cfg.region()]]) + tabla(r) + conclusion(r, cfg.modo, dinero);
          return h + cfg.nota();
        });
    });
  }

  aplicado('produccion', {
    modo: 'max',
    titulo: function () { return t('Applet · Problema de producción', 'Applet · Problema de producció', 'Applet · Production problem'); },
    instr: function () {
      return t('El ejemplo de las mezclas de café. Cambia los beneficios o los recursos y observa cómo se mueve el óptimo.',
        'L’exemple de les barreges de cafè. Canvia els beneficis o els recursos i observa com es mou l’òptim.',
        'The coffee blends example. Change the profits or the resources and watch the optimum move.');
    },
    etiquetaF: function () { return t('Beneficio por unidad de x e y (€)', 'Benefici per unitat de x i y (€)', 'Profit per unit of x and y (€)'); },
    ejemplos: function () {
      var f = t('2,2 2,6', '2,2 2,6', '2.2 2.6');
      return [
        { l: t('Libro', 'Llibre', 'Textbook'), v: { f: f, S: S_CAFE }, d: D_CAFE() },
        { l: t('Más café C', 'Més cafè C', 'More coffee C'), v: { f: f, S: '2 1 <= 2400\n1 2 <= 2400\n1 0 >= 0\n0 1 >= 0' },
          d: t('Ahora hay 800 kg de café C: 2x + y ≤ 2400.', 'Ara hi ha 800 kg de cafè C: 2x + y ≤ 2400.', 'Now there are 800 kg of coffee C: 2x + y ≤ 2400.') },
        { l: t('Demanda de A limitada', 'Demanda d’A limitada', 'Limited demand for A'), v: { f: f, S: S_CAFE + '\n1 0 <= 500' },
          d: t('Solo se pueden vender 500 kg de la mezcla A: x ≤ 500.', 'Només es poden vendre 500 kg de la barreja A: x ≤ 500.', 'Only 500 kg of blend A can be sold: x ≤ 500.') }
      ];
    },
    region: function () { return t('Producciones posibles', 'Produccions possibles', 'Possible production plans'); },
    nota: function () {
      return I.info(t('Evalúa siempre la función en todos los vértices: el óptimo es el que da mayor beneficio, no el que usa más unidades.',
        'Avalua sempre la funció en tots els vèrtexs: l’òptim és el que dona més benefici, no el que fa servir més unitats.',
        'Always evaluate the function at every vertex: the optimum is the one with the largest profit, not the one that uses most units.'));
    }
  });

  aplicado('dieta', {
    modo: 'min',
    titulo: function () { return t('Applet · Problema de la dieta', 'Applet · Problema de la dieta', 'Applet · Diet problem'); },
    instr: function () {
      return t('Nutrientes mínimos al menor coste. Cambia los precios o las necesidades y observa qué pasa con el mínimo.',
        'Nutrients mínims al menor cost. Canvia els preus o les necessitats i observa què passa amb el mínim.',
        'Minimum nutrients at the lowest cost. Change the prices or the requirements and watch what happens to the minimum.');
    },
    etiquetaF: function () { return t('Precio de cada paquete P₁ y P₂ (€)', 'Preu de cada paquet P₁ i P₂ (€)', 'Price of each packet of P₁ and P₂ (€)'); },
    ejemplos: function () {
      var f = t('2,5 3,25', '2,5 3,25', '2.5 3.25');
      return [
        { l: t('Libro', 'Llibre', 'Textbook'), v: { f: f, S: S_DIETA }, d: D_DIETA() },
        { l: t('Más pienso B', 'Més pinso B', 'More feed B'), v: { f: f, S: '4 5 >= 30\n2 5 >= 25\n1 0 >= 0\n0 1 >= 0' },
          d: t('Ahora se necesitan al menos 25 unidades de pienso B.', 'Ara calen almenys 25 unitats de pinso B.', 'Now at least 25 units of feed B are needed.') }
      ];
    },
    region: function () { return t('Dietas que cumplen los mínimos', 'Dietes que compleixen els mínims', 'Diets meeting the minimums'); },
    nota: function () {
      return I.info(t('En una dieta las restricciones suelen ser «al menos», por eso la región suele ser no acotada. Eso no impide que exista un <b>mínimo</b>.',
        'En una dieta les restriccions solen ser «almenys», per això la regió sol ser no acotada. Això no impedeix que hi hagi un <b>mínim</b>.',
        'In a diet the constraints are usually “at least”, so the region is usually unbounded. That does not stop a <b>minimum</b> from existing.'));
    }
  });

  /* ---------- 4.7 · transporte ---------- */
  I.reg('transporte', function (n) {
    var BASE = '1 0 >= 0\n0 1 >= 0\n1 0 <= 20\n0 1 <= 22\n1 1 >= 12\n1 1 <= 26';
    var EJ = [
      { l: t('Libro', 'Llibre', 'Textbook'), v: { S: BASE } },
      { l: t('B1→A1: máximo 15 t', 'B1→A1: màxim 15 t', 'B1→A1: at most 15 t'), v: { S: BASE.replace('1 0 <= 20', '1 0 <= 15') },
        d: t('La ruta de B1 a A1 solo admite 15 toneladas: x ≤ 15.', 'La ruta de B1 a A1 només admet 15 tones: x ≤ 15.', 'The route from B1 to A1 can only take 15 tonnes: x ≤ 15.') },
      { l: t('Ruta B1→A1 cortada', 'Ruta B1→A1 tallada', 'Route B1→A1 closed'), v: { S: BASE.replace('1 0 <= 20', '1 0 <= 0') },
        d: t('La ruta de B1 a A1 está cortada: x ≤ 0.', 'La ruta de B1 a A1 està tallada: x ≤ 0.', 'The route from B1 to A1 is closed: x ≤ 0.') }
    ];
    var o = { a: R(-10), b: R(20) };
    build(n, t('Applet · Problema de transporte', 'Applet · Problema de transport', 'Applet · Transport problem'),
      t('Dos bosques abastecen tres aserraderos. Las incógnitas son las toneladas enviadas desde B1 a A1 (x) y a A2 (y); las demás quedan determinadas por la oferta y la demanda.',
        'Dos boscos abasteixen tres serradores. Les incògnites són les tones enviades des de B1 a A1 (x) i a A2 (y); les altres queden determinades per l’oferta i la demanda.',
        'Two forests supply three sawmills. The unknowns are the tonnes sent from B1 to A1 (x) and to A2 (y); the other amounts follow from supply and demand.'),
      [{ id: 'S', label: t('Restricciones en x e y', 'Restriccions en x i y', 'Constraints on x and y'), rows: 6, value: BASE },
        { type: 'presets', list: EJ }],
      function (v) {
        var p = I.parseSis(v.S);
        if (p.err) return I.err(p.err);
        var r = optimo(p.L, o, 'min');
        var h = descripcion(EJ, v) + '<div class="mx-flex">' + kd('\\text{' + verbo('min') + ' }f(x,y)=-10x+20y+760') + '</div>';
        if (r.vac) return h + I.err(t('No hay ningún plan de transporte que cumpla todas las restricciones.', 'No hi ha cap pla de transport que compleixi totes les restriccions.', 'No transport plan satisfies all the constraints.'));
        var total = r.vs.map(function (q) { return F.add(q, R(760)); });
        var r2 = { V: r.V, vs: total, opt: r.opt, vac: false, escapa: r.escapa, aco: r.aco, rayo: r.rayo, abierto: r.abierto,
          mejor: r.mejor === null ? null : F.add(r.mejor, R(760)) };
        h += grafico(p.L, r, o, [['chip-region', t('Planes de transporte', 'Plans de transport', 'Transport plans')]]) + tabla(r2) + conclusion(r2, 'min', dinero);
        if (r.opt.length && !r.escapa) {
          var P = r.V[r.opt[0]], x = P.x, y = P.y;
          var celdas = [[x, y, F.sub(F.sub(R(26), x), y)], [F.sub(R(20), x), F.sub(R(22), y), F.sub(F.add(x, y), R(12))]];
          var coste = [[10, 30, 10], [20, 10, 10]];
          h += '<table class="ap-tbl"><thead><tr><th>' + t('Toneladas', 'Tones', 'Tonnes') + '</th><th>A1</th><th>A2</th><th>A3</th><th>Total</th></tr></thead><tbody>';
          celdas.forEach(function (fila, i) {
            h += '<tr><td><b>B' + (i + 1) + '</b></td>' + fila.map(function (q, j) {
              return '<td>' + k(exacto(q)) + '<br><small>' + coste[i][j] + ' €/t</small></td>';
            }).join('') + '<td>' + (i ? 30 : 26) + '</td></tr>';
          });
          h += '<tr><td><b>Total</b></td><td>20</td><td>22</td><td>14</td><td>56</td></tr></tbody></table>';
          if (celdas.some(function (fila) { return fila.some(function (q) { return q.n < 0; }); })) {
            h += I.warn(t('Alguna cantidad sale <b>negativa</b>: falta una restricción. Todas las celdas de la tabla deben ser ≥ 0.',
              'Alguna quantitat surt <b>negativa</b>: hi falta una restricció. Totes les cel·les de la taula han de ser ≥ 0.',
              'Some amount is <b>negative</b>: a constraint is missing. Every cell of the table must be ≥ 0.'));
          }
        }
        h += I.info(t('La constante 760 no cambia el vértice óptimo, pero sí el coste. En transporte, la dificultad no es optimizar sino <b>elegir las incógnitas</b> y expresar las demás cantidades mediante la oferta y la demanda.',
          'La constant 760 no canvia el vèrtex òptim, però sí el cost. En transport, la dificultat no és optimitzar sinó <b>triar les incògnites</b> i expressar les altres quantitats mitjançant l’oferta i la demanda.',
          'The constant 760 does not change the optimal vertex, but it does change the cost. In transport problems the difficulty is not optimising but <b>choosing the unknowns</b> and writing the other amounts using supply and demand.'));
        return h;
      });
  });

  /* ---------- 4.8 · entrenador con corrección ---------- */
  function azar(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function genera(modo) {
    for (var intento = 0; intento < 1000; intento++) {
      var x0 = azar(1, 8), y0 = azar(1, 8), a = azar(1, 4), b = azar(1, 4), c = azar(1, 4), d = azar(1, 4);
      if (a * d === b * c) continue;
      var sg = modo === 'max' ? ' <= ' : ' >= ';
      var p = I.parseSis(['1 0 >= 0', '0 1 >= 0', a + ' ' + b + sg + (a * x0 + b * y0), c + ' ' + d + sg + (c * x0 + d * y0)].join('\n'));
      var V = I.vertices(p.L);
      if (V.length !== (modo === 'max' ? 4 : 3)) continue;
      if (V.some(function (q) { return q.x.d !== 1 || q.y.d !== 1; })) continue;
      var o = { a: R(azar(1, 9)), b: R(azar(1, 9)) };
      var r = optimo(p.L, o, modo);
      if (r.escapa || r.opt.length !== 1) continue;
      var P = r.V[r.opt[0]];
      if ((P.x.n === 0 || P.y.n === 0) && Math.random() < 0.75) continue;
      return { L: p.L, o: o, modo: modo, r: r };
    }
    var q = I.parseSis(S_LAMP), ob = { a: R(75), b: R(80) };
    return { L: q.L, o: ob, modo: 'max', r: optimo(q.L, ob, 'max') };
  }
  function cortes(q) {
    var txt = [];
    if (!F.isZero(q.a)) txt.push(k(punto({ x: F.div(q.c, q.a), y: R(0) })));
    if (!F.isZero(q.b)) txt.push(k(punto({ x: R(0), y: F.div(q.c, q.b) })));
    return txt.join(t(' y ', ' i ', ' and '));
  }

  I.reg('entrenador', function (n) {
    var api = build(n, t('Applet · Entrenador de programación lineal', 'Applet · Entrenador de programació lineal', 'Applet · Linear programming trainer'),
      t('Resuelve en el cuaderno: dibuja la región, calcula los vértices y evalúa la función en ellos. Escribe el punto óptimo y el valor de ',
        'Resol al quadern: dibuixa la regió, calcula els vèrtexs i avalua-hi la funció. Escriu el punt òptim i el valor de ',
        'Solve on paper: draw the region, find the vertices and evaluate the function at them. Type the optimal point and the value of ') + k('f') +
      t(', y pulsa <b>Comprobar</b>.', ', i prem <b>Comprovar</b>.', ', then press <b>Check</b>.'),
      [{ id: 'tipo', label: t('Practicar', 'Practicar', 'Practise'), type: 'select', value: 'max', options: [
        { value: 'max', label: t('Máximos', 'Màxims', 'Maxima') }, { value: 'min', label: t('Mínimos', 'Mínims', 'Minima') }] },
        { id: 'x', label: t('x del óptimo', 'x de l’òptim', 'x at the optimum'), type: 'text', value: '' },
        { id: 'y', label: t('y del óptimo', 'y de l’òptim', 'y at the optimum'), type: 'text', value: '' },
        { id: 'f', label: t('Valor de f', 'Valor de f', 'Value of f'), type: 'text', value: '' },
        { type: 'boton', label: t('Comprobar', 'Comprovar', 'Check'), onClick: function (c, x) { x.pedir = 'check'; } },
        { type: 'boton', label: t('Pista', 'Pista', 'Hint'), onClick: function (c, x) { x.pedir = 'pista'; } },
        { type: 'boton', label: t('Ver la solución', 'Veure la solució', 'Show the solution'), onClick: function (c, x) { x.pedir = 'sol'; } },
        { type: 'boton', label: t('Otro ejercicio', 'Un altre exercici', 'Another exercise'), onClick: function (c, x) { x.pedir = 'otro'; } }],
      function (v, ctl, x) {
        var pedir = x.pedir; x.pedir = null;
        x.n = x.n || { ok: 0, hechos: 0 };
        if (!x.q || x.tipo !== v.tipo || pedir === 'otro') {
          x.tipo = v.tipo; x.q = genera(v.tipo);
          x.msg = ''; x.ver = false; x.contado = false; x.pistas = 0; x.visto = '';
          ctl.x.value = ''; ctl.y.value = ''; ctl.f.value = '';
          v.x = v.y = v.f = '';
        }
        var q = x.q, r = q.r, P = r.V[r.opt[0]];
        var clave = v.x + '|' + v.y + '|' + v.f;
        if (clave !== x.visto) { x.msg = ''; x.visto = clave; }
        if (pedir === 'pista') x.pistas = Math.min(3, x.pistas + 1);
        if (pedir === 'sol') { x.ver = true; x.msg = ''; }
        if (pedir === 'check') {
          var px = I.parseEntry(v.x), py = I.parseEntry(v.y), pf = I.parseEntry(v.f), ok = false;
          if (!px || !py || !pf) {
            x.msg = I.info(t('Escribe los tres números: x, y y el valor de f.', 'Escriu els tres nombres: x, y i el valor de f.', 'Type all three numbers: x, y and the value of f.'));
          } else {
            var enPunto = F.eq(px, P.x) && F.eq(py, P.y);
            if (enPunto && F.eq(pf, r.mejor)) {
              ok = true;
              x.msg = I.ok(t('<b>Correcto.</b>', '<b>Correcte.</b>', '<b>Correct.</b>'));
            } else if (enPunto) {
              x.msg = I.err(t('El punto es correcto, pero el valor de f no: sustituye x e y en la función.',
                'El punt és correcte, però el valor de f no: substitueix x i y a la funció.', 'The point is right, but the value of f is not: substitute x and y into the function.'));
            } else if (!I.cumpleTodasAmplio(q.L, px, py)) {
              x.msg = I.err(t('Ese punto no cumple todas las restricciones: no está en la región factible.',
                'Aquest punt no compleix totes les restriccions: no és a la regió factible.', 'That point does not satisfy all the constraints: it is outside the feasible region.'));
            } else if (r.V.some(function (w) { return F.eq(w.x, px) && F.eq(w.y, py); })) {
              x.msg = I.err(t('Es un vértice, pero no el óptimo: compara el valor de f en <b>todos</b> los vértices.',
                'És un vèrtex, però no l’òptim: compara el valor de f en <b>tots</b> els vèrtexs.', 'It is a vertex, but not the optimal one: compare the value of f at <b>all</b> the vertices.'));
            } else {
              x.msg = I.err(t('El punto es factible, pero no es un vértice, y el óptimo se alcanza en un vértice. Revisa las intersecciones.',
                'El punt és factible, però no és un vèrtex, i l’òptim s’assoleix en un vèrtex. Revisa les interseccions.', 'The point is feasible but not a vertex, and the optimum is reached at a vertex. Check the intersections.'));
            }
            if (!x.contado) { x.n.hechos++; if (ok && !x.ver) x.n.ok++; x.contado = true; }
          }
        }
        var h = '<div class="ap-kvs"><span class="ap-kv">' + t('Aciertos a la primera', 'Encerts a la primera', 'Right first time') + ': <b>' +
          x.n.ok + ' / ' + x.n.hechos + '</b></span></div>';
        h += tarjeta(verbo(q.modo), kd('f(x,y)=' + fTex(q.o)) + kd(I.texSis(q.L)));
        if (x.pistas >= 1) {
          h += I.info('<b>' + t('Pista 1.', 'Pista 1.', 'Hint 1.') + '</b> ' + t('Dibuja las rectas frontera con sus cortes con los ejes: ', 'Dibuixa les rectes frontera fent servir els talls amb els eixos: ', 'Draw the boundary lines using their intercepts: ') +
            q.L.slice(2).map(cortes).join('; ') + '.');
        }
        if (x.pistas >= 2) {
          h += I.info('<b>' + t('Pista 2.', 'Pista 2.', 'Hint 2.') + '</b> ' + t('Los vértices son ', 'Els vèrtexs són ', 'The vertices are ') +
            r.V.map(function (w) { return k(punto(w)); }).join(', ') + '.');
        }
        if (x.pistas >= 3) {
          h += I.info('<b>' + t('Pista 3.', 'Pista 3.', 'Hint 3.') + '</b> ' + t('Calcula ', 'Calcula ', 'Work out ') + k('f') +
            t(' en cada vértice y quédate con el ', ' a cada vèrtex i queda’t amb el ', ' at each vertex and keep the ') +
            (q.modo === 'min' ? t('menor', 'més petit', 'smallest') : t('mayor', 'més gran', 'largest')) + ': ' +
            r.V.map(function (w, j) { return k('f' + punto(w) + '=' + num(r.vs[j])); }).join(', ') + '.');
        }
        h += x.msg;
        if (x.ver) h += '<p><b>' + t('Solución', 'Solució', 'Solution') + '</b></p>' + grafico(q.L, r, q.o) + tabla(r) + conclusion(r, q.modo);
        return h;
      });
    ['x', 'y', 'f'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.extra.pedir = 'check'; api.run(); }
      });
    });
  });

/* Versión anterior del entrenador (solo calculaba la solución de los datos escritos).
   Se conserva oculta por si se quiere recuperar.
I.reg('entrenador',function(n){build(n,'Applet · Linear programming trainer','Write the constraints and an objective function; the applet finds the solution so you can compare it with your work on paper.',[{id:'modo',label:'Objective',type:'select',value:'Maximize',options:['Maximize','Minimize']},{id:'f',label:'Coefficients of f',type:'text',value:'3 2'},{id:'S',label:'Constraints',rows:6,value:'1 0 >= 0\n0 1 >= 0\n1 1 <= 10\n1 2 <= 14'}],function(v){var o=objetivo(v.f),p=I.parseSis(v.S);if(!o||p.err)return I.err(p.err||'Invalid objective function.');var r=soluciona(p.L,o,v.modo);if(r.vac)return I.err('There is no feasible region.');return '<div class="plot-wrap">'+graf(p.L,r.V,o,r.opt)+I.leyenda([['chip-region','Region'],['chip-opt','Optimum']])+'</div>'+I.ok(v.modo+' done. Draw the region, find the vertices and make the table of values on paper first; the applet is for checking, not for guessing.')})});
*/

  /* Diagnóstico interno del motor: no se usa en las páginas */
  I.reg('diagnostico', function (n) {
    n.classList.add('applet');
    var E = ['ine1g', 'ine2g', 'sisune', 'semiplano', 'metodos', 'recta', 'region', 'tiposregion', 'vertices', 'programa', 'resolver', 'nivel', 'tipos', 'produccion', 'dieta', 'transporte', 'entrenador', 'diagnostico'];
    var f = E.filter(function (x) { return !I.registry[x]; });
    n.innerHTML = '<h4 class="mx-title">' + t('Applet · Diagnóstico del motor', 'Applet · Diagnòstic del motor', 'Applet · Engine diagnostics') + '</h4>' +
      '<table class="ap-tbl"><tbody><tr><td>window.INE</td><td>' + (window.INE ? '✔' : '✗') + '</td></tr><tr><td>KaTeX</td><td>' + (window.katex ? '✔' : '✗') +
      '</td></tr><tr><td>' + t('Applets registrados', 'Applets registrats', 'Registered applets') + '</td><td>' + Object.keys(I.registry).length +
      (f.length ? ' (' + t('faltan ', 'falten ', 'missing ') + f.join(', ') + ') ✗' : ' ✔') + '</td></tr></tbody></table><p class="mx-mono" data-ine-count="1"></p>';
    setTimeout(function () {
      var a = document.querySelectorAll('[data-applet-ine]').length, b = document.querySelectorAll('[data-applet-ine][data-mounted="1"]').length, e = n.querySelector('[data-ine-count]');
      e.textContent = t('applets en la página: ', 'applets a la pàgina: ', 'applets on the page: ') + a + t(', montados: ', ', muntats: ', ', mounted: ') + b + (a === b ? ' ✔' : ' ✗');
      e.style.color = a === b ? '#1b5e20' : '#b71c1c';
    }, 120);
  });

  function mount() {
    document.querySelectorAll('[data-applet-ine]').forEach(function (n) {
      if (n.dataset.mounted) return;
      var q = I.registry[n.dataset.appletIne];
      n.dataset.mounted = '1';
      if (q) { try { q(n); } catch (e) { n.innerHTML = I.err(e.message); I.log.push(e); } }
      else n.innerHTML = I.err(t('Clave inexistente: ', 'Clau inexistent: ', 'Unknown key: ') + n.dataset.appletIne);
    });
  }
  if (document.readyState === 'complete') setTimeout(mount, 0);
  else { document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 0); }); window.addEventListener('load', mount); }
})();
