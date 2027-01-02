/* =====================================================================
   est5-applets-b.js · Tema 5 Distribuciones binomial y normal · 2.º Batx
   Ruta: 2-Batx-estadistica/dist-bi-norm/assets/est5-applets-b.js

   Applets de los apartados 5.5 a 5.8. Necesita est5-applets.js
   (window.EST5), que se carga antes.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EST5;
  if (!S) return;
  var R = S.registry, t = S.t, COMA = S.COMA, red = S.red, nu = S.nu, nf = S.nf, k = S.k, kf = S.kf,
      K = S.K, KD = S.KD, num = S.num, entero = S.entero, prob = S.prob, escribe = S.escribe,
      Phi = S.Phi, tabZ = S.tabZ, invTab = S.invTab, binom = S.binom, binomSuma = S.binomSuma,
      dens = S.dens, COL = S.COL, sx = S.sx, sl = S.sl, figura = S.figura, barras = S.barras,
      curva = S.curva, shell = S.shell, resultado = S.resultado, tarjeta = S.tarjeta, nota = S.nota,
      aviso = S.aviso, bien = S.bien, kvs = S.kvs, tabla = S.tabla, preset = S.preset, pasos = S.pasos;
  /* «=» si el valor mostrado es exacto; «≈» solo si está redondeado */
  function ig(x, d) {
    var p = Math.pow(10, d === undefined ? 4 : d);
    return Math.abs(x * p - Math.round(x * p)) < 1e-7 * Math.max(1, Math.abs(x)) ? '=' : '\\approx ';
  }

  function positivo(txt, nombre) {
    var v = num(txt, nombre);
    if (!(v > 0)) throw Error(nombre + t(': debe ser mayor que 0.', ': ha de ser més gran que 0.', ': must be greater than 0.'));
    return v;
  }
  /* z redondeada como en clase, para KaTeX */
  function zk(z) { return k(red(z, 2), 2); }
  /* texto de Φ para un z positivo o negativo */
  function fiTex(z) {
    var a = red(Math.abs(z), 2);
    return z < 0 && a !== 0 ? '\\left[1-\\Phi(' + k(a, 2) + ')\\right]' : '\\Phi(' + k(a, 2) + ')';
  }
  function fiNum(z) {
    var a = red(Math.abs(z), 2), v = kf(tabZ(a), 4);
    return z < 0 && a !== 0 ? '(1-' + v + ')' : v;
  }

  /* ==================================================================
     5.5 · la campana de Gauss
     ================================================================== */
  R.campana = function (node) {
    var P = { '1': 0.6826, '2': 0.9544, '3': 0.9974 };
    shell(node, t('La campana de Gauss', 'La campana de Gauss', 'The bell curve'),
      t('Mueve $\\mu$ y $\\sigma$. En gris queda la curva de referencia $N(100,15)$.',
        'Mou $\\mu$ i $\\sigma$. En gris queda la corba de referència $N(100,15)$.',
        'Move $\\mu$ and $\\sigma$. The grey curve is the reference $N(100,15)$.'),
      [
        { id: 'mu', label: '$\\mu$', type: 'range', min: 70, max: 130, value: 100 },
        { id: 's', label: '$\\sigma$', type: 'range', min: 4, max: 30, value: 15 },
        { id: 'k', label: t('Zona sombreada', 'Zona ombrejada', 'Shaded region'), type: 'select', value: '1', options: [
          { value: '1', label: 'μ ± σ' }, { value: '2', label: 'μ ± 2σ' }, { value: '3', label: 'μ ± 3σ' }] },
        { type: 'presets', list: [
          { label: 'N(100, 15)', apply: preset({ mu: 100, s: 15 }) },
          { label: 'N(100, 5)', apply: preset({ mu: 100, s: 5 }) },
          { label: 'N(120, 15)', apply: preset({ mu: 120, s: 15 }) },
          { label: 'N(100, 25)', apply: preset({ mu: 100, s: 25 }) }] }
      ],
      function (v) {
        var mu = Number(v.mu), s = Number(v.s), c = Number(v.k);
        var paso = s * (S.ancho() - 48) / 120;
        var cuales = paso >= 46 ? [-3, -2, -1, 0, 1, 2, 3] : paso >= 23 ? [-2, 0, 2] : [-3, 0, 3];
        var ticks = cuales.map(function (j) { return { x: mu + j * s, l: nu(mu + j * s, 0), linea: j === 0 }; });
        return curva({ f: function (x) { return dens(x, mu, s); }, x0: 40, x1: 160, a: mu - c * s, b: mu + c * s,
            curvas: [{ f: function (x) { return dens(x, 100, 15); }, color: COL.gris }], ticks: ticks,
            alt: t('Curva normal con la zona central sombreada', 'Corba normal amb la zona central ombrejada', 'Normal curve with the central region shaded'),
            pie: t('El área total de cada campana es 1.', 'L’àrea total de cada campana és 1.', 'The total area of each bell is 1.') }) +
          resultado(nf(P[v.k], 4), 'P(' + nu(mu - c * s) + ' ≤ X ≤ ' + nu(mu + c * s) + ')') +
          kvs([['X', 'N(' + nu(mu) + (COMA ? '; ' : ', ') + nu(s) + ')'],
               [t('Máximo en', 'Màxim a', 'Maximum at'), 'x = ' + nu(mu)],
               [t('Puntos de inflexión', 'Punts d’inflexió', 'Inflection points'), nu(mu - s) + t(' y ', ' i ', ' and ') + nu(mu + s)]]) +
          nota(t('Al cambiar $\\mu$ la campana se desplaza; al aumentar $\\sigma$ se ensancha y se aplana.',
                 'En canviar $\\mu$ la campana es desplaça; en augmentar $\\sigma$ s’eixampla i s’aplana.',
                 'Changing $\\mu$ slides the bell; increasing $\\sigma$ makes it wider and flatter.'));
      });
  };

  /* ==================================================================
     5.5 · tabla N(0,1) interactiva
     ================================================================== */
  R.tablaNormal = function (node) {
    var api = shell(node, t('La tabla N(0, 1)', 'La taula N(0, 1)', 'The N(0, 1) table'),
      t('De $z$ a probabilidad: escribe $z$ o pulsa una casilla. De probabilidad a $z$: cambia el modo y escribe el área que queda a la izquierda.',
        'De $z$ a probabilitat: escriu $z$ o prem una casella. De probabilitat a $z$: canvia el mode i escriu l’àrea que queda a l’esquerra.',
        'From $z$ to probability: type $z$ or click a cell. From probability to $z$: change the mode and type the area to the left.'),
      [
        { id: 'modo', label: t('Modo', 'Mode', 'Mode'), type: 'select', value: 'z', options: [
          { value: 'z', label: t('de z a probabilidad', 'de z a probabilitat', 'from z to probability') },
          { value: 'p', label: t('de probabilidad a z', 'de probabilitat a z', 'from probability to z') }] },
        { id: 'z', label: '$z$', value: 1.45 },
        { id: 'p', label: '$P(Z\\le z)$', value: 0.95 }
      ],
      function (v, ctl) {
        var inverso = v.modo === 'p';
        ctl.z.parentNode.style.display = inverso ? 'none' : '';
        ctl.p.parentNode.style.display = inverso ? '' : 'none';
        var z, p, celdas = [];
        if (inverso) {
          p = prob(v.p, 'P');
          if (p <= 0 || p >= 1) throw Error(t('Escribe una probabilidad entre 0 y 1, sin incluirlos.', 'Escriu una probabilitat entre 0 i 1, sense incloure’ls.', 'Type a probability strictly between 0 and 1.'));
          z = p >= 0.5 ? invTab(p) : -invTab(1 - p);
        } else {
          z = red(num(v.z, 'z'), 2);
          if (Math.abs(z) > 3.99) throw Error(t('Escribe un valor de z entre −3,99 y 3,99.', 'Escriu un valor de z entre −3,99 i 3,99.', 'Type a value of z between −3.99 and 3.99.'));
        }
        var a = Math.abs(z), cien = a * 100;
        if (Math.abs(cien - Math.round(cien)) > 1e-6) celdas = [Math.floor(cien), Math.ceil(cien)];
        else celdas = [Math.round(cien)];
        var area = tabZ(z);
        var h = curva({ H: 240, f: function (x) { return dens(x, 0, 1); }, x0: -4, x1: 4, a: -4, b: z,
          ticks: [{ x: -3, l: nu(-3) }, { x: 0, l: '0' }, { x: 3, l: '3' }].concat(Math.abs(z) > 0.3 && Math.abs(Math.abs(z) - 3) > 0.3 ? [{ x: z, l: nu(z, 3), linea: true, w: 700 }] : []),
          alt: t('Área a la izquierda de z', 'Àrea a l’esquerra de z', 'Area to the left of z') });
        if (inverso) {
          h += resultado(nu(z, 3), 'z') +
            (p < 0.5 ? nota(t('Como el área es menor que 0,5, $z$ es negativo: se busca $1-p$ en la tabla y se cambia el signo.',
                              'Com que l’àrea és menor que 0,5, $z$ és negatiu: es busca $1-p$ a la taula i es canvia el signe.',
                              'As the area is less than 0.5, $z$ is negative: look up $1-p$ in the table and change the sign.')) : '') +
            (celdas.length > 1 ? nota(t('El área cae justo entre dos casillas: se toma el punto medio.',
                                        'L’àrea cau just entre dues caselles: es pren el punt mitjà.',
                                        'The area falls exactly between two cells: take the midpoint.')) : '');
        } else {
          h += resultado(nf(area, 4), 'P(Z ≤ ' + nu(z, 2) + ')') +
            KD(z < 0 ? 'P(Z\\le ' + k(z, 2) + ')=1-\\Phi(' + k(a, 2) + ')=1-' + kf(tabZ(a), 4) + '=' + kf(area, 4)
                     : 'P(Z\\le ' + k(z, 2) + ')=\\Phi(' + k(z, 2) + ')=' + kf(area, 4)) +
            kvs([['P(Z > ' + nu(z, 2) + ')', nf(1 - area, 4)]]);
        }
        if (a > 2.99) return h + nota(t('Esta tabla llega hasta 2,99. Más allá, el área es casi 1.',
                                        'Aquesta taula arriba fins a 2,99. Més enllà, l’àrea és gairebé 1.',
                                        'This table goes up to 2.99. Beyond that the area is almost 1.'));
        var filas = celdas.map(function (c) { return Math.floor(c / 10); });
        var cols = celdas.map(function (c) { return c % 10; });
        var th = '<div class="ap-tblwrap ap-zwrap"><table class="ap-z"><thead><tr><th>z</th>';
        for (var j = 0; j < 10; j++) th += '<th' + (cols.indexOf(j) >= 0 ? ' class="ap-col"' : '') + '>' + nf(j / 100, 2) + '</th>';
        th += '</tr></thead><tbody>';
        for (var f = 0; f < 30; f++) {
          var enFila = filas.indexOf(f) >= 0;
          th += '<tr><th' + (enFila ? ' class="ap-fila"' : '') + '>' + nf(f / 10, 1) + '</th>';
          for (var c = 0; c < 10; c++) {
            var idx = f * 10 + c;
            var cl = celdas.indexOf(idx) >= 0 ? 'ap-cruce' : enFila ? 'ap-fila' : cols.indexOf(c) >= 0 ? 'ap-col' : '';
            th += '<td' + (cl ? ' class="' + cl + '"' : '') + ' data-z="' + idx + '">' + nf(Phi(idx / 100), 4) + '</td>';
          }
          th += '</tr>';
        }
        /* deja a la vista la casilla marcada si la tabla no cabe entera */
        setTimeout(function () {
          var caja = node.querySelector('table.ap-z'), c = caja && caja.querySelector('td.ap-cruce');
          if (c) caja.parentNode.scrollLeft = Math.max(0, c.offsetLeft - caja.parentNode.clientWidth / 2);
        }, 0);
        return h + th + '</tbody></table></div>';
      });
    api.out.addEventListener('click', function (ev) {
      var td = ev.target.closest('td[data-z]');
      if (!td) return;
      api.ctl.modo.value = 'z';
      api.ctl.z.value = escribe((Number(td.getAttribute('data-z')) / 100).toFixed(2));
      api.run();
    });
  };

  /* ==================================================================
     5.5 · tipificar paso a paso
     ================================================================== */
  R.tipificar = function (node) {
    function pon(mu, s, tipo, a, b) { return preset({ mu: mu, s: s, tipo: tipo, a: a, b: b === undefined ? a : b }); }
    shell(node, t('Tipificar paso a paso', 'Tipificar pas a pas', 'Standardising step by step'),
      t('Elige la normal y la probabilidad que buscas. Arriba está la variable $X$; debajo, la variable tipificada $Z$.',
        'Tria la normal i la probabilitat que busques. A dalt hi ha la variable $X$; a sota, la variable tipificada $Z$.',
        'Choose the normal distribution and the probability you want. Above is the variable $X$; below, the standardised variable $Z$.'),
      [
        { id: 'mu', label: '$\\mu$', value: 6 },
        { id: 's', label: '$\\sigma$', value: 4 },
        { id: 'tipo', label: t('Probabilidad', 'Probabilitat', 'Probability'), type: 'select', value: 'le', options: [
          { value: 'le', label: 'P(X ≤ a)' }, { value: 'ge', label: 'P(X ≥ a)' }, { value: 'between', label: 'P(a ≤ X ≤ b)' }] },
        { id: 'a', label: '$a$', value: 9 },
        { id: 'b', label: '$b$', value: 12 },
        { type: 'presets', list: [
          { label: 'N(6, 4): X ≤ 9', apply: pon(6, 4, 'le', 9) },
          { label: t('N(8,5; 2,5): de 8 a 9,3', 'N(8,5; 2,5): de 8 a 9,3', 'N(8.5, 2.5): 8 to 9.3'), apply: pon(8.5, 2.5, 'between', 8, 9.3) },
          { label: t('Gripe: X ≥ 10', 'Grip: X ≥ 10', 'Flu: X ≥ 10'), apply: pon(7, 3, 'ge', 10) },
          { label: t('Peras: de 150 a 180', 'Peres: de 150 a 180', 'Pears: 150 to 180'), apply: pon(190, 35, 'between', 150, 180) },
          { label: t('Vacas: de 531 a 629', 'Vaques: de 531 a 629', 'Cows: 531 to 629'), apply: pon(580, 25, 'between', 531, 629) }] }
      ],
      function (v, ctl) {
        var mu = num(v.mu, 'μ'), s = positivo(v.s, 'σ'), a = num(v.a, 'a'), b = a;
        var dos = v.tipo === 'between';
        ctl.b.parentNode.style.display = dos ? '' : 'none';
        if (dos) { b = num(v.b, 'b'); if (b < a) throw Error(t('Hace falta que a ≤ b.', 'Cal que a ≤ b.', 'You need a ≤ b.')); }
        var za = red((a - mu) / s, 2), zb = red((b - mu) / s, 2);
        var lim = function (z) { return Math.max(-4, Math.min(4, z)); };
        var zona = v.tipo === 'le' ? [-4, lim(za)] : v.tipo === 'ge' ? [lim(za), 4] : [lim(za), lim(zb)];
        var zonaX = [mu + zona[0] * s, mu + zona[1] * s];
        var tx = [], tz = [];
        [-3, 0, 3].forEach(function (j) {
          var cerca = Math.abs(j - za) < 0.55 || (dos && Math.abs(j - zb) < 0.55);
          if (!cerca) { tx.push({ x: mu + j * s, l: nu(mu + j * s, 2) }); tz.push({ x: j, l: nu(j) }); }
        });
        tx.push({ x: a, l: nu(a, 2), linea: true, w: 700 });
        tz.push({ x: za, l: nu(za, 2), linea: true, w: 700 });
        if (dos) { tx.push({ x: b, l: nu(b, 2), linea: true, w: 700 }); tz.push({ x: zb, l: nu(zb, 2), linea: true, w: 700 }); }
        var p, formula;
        if (v.tipo === 'le') {
          p = tabZ(za);
          formula = 'P(X\\le ' + k(a) + ')=P(Z\\le ' + zk(za) + ')=' + fiTex(za) + '=' + (za < 0 ? '1-' + kf(tabZ(-za), 4) + '=' : '') + kf(p, 4);
        } else if (v.tipo === 'ge') {
          p = red(1 - tabZ(za), 4);
          formula = 'P(X\\ge ' + k(a) + ')=P(Z\\ge ' + zk(za) + ')=' + (za < 0 ? '\\Phi(' + zk(-za) + ')=' : '1-\\Phi(' + zk(za) + ')=1-' + kf(tabZ(za), 4) + '=') + kf(p, 4);
        } else {
          p = red(tabZ(zb) - tabZ(za), 4);
          formula = 'P(' + k(a) + '\\le X\\le ' + k(b) + ')=P(' + zk(za) + '\\le Z\\le ' + zk(zb) + ')=' + fiNum(zb) + '-' + fiNum(za) + '=' + kf(p, 4);
        }
        var alt = t('Área pedida bajo la curva', 'Àrea demanada sota la corba', 'Required area under the curve');
        var paso1 = K('z=\\dfrac{' + k(a) + (mu < 0 ? '+' + k(-mu) : '-' + k(mu)) + '}{' + k(s) + '}' + ig(za, 2) + zk(za));
        if (dos) paso1 += ' · ' + K('\\dfrac{' + k(b) + (mu < 0 ? '+' + k(-mu) : '-' + k(mu)) + '}{' + k(s) + '}' + ig(zb, 2) + zk(zb));
        return curva({ H: 220, f: function (x) { return dens(x, mu, s); }, x0: mu - 4 * s, x1: mu + 4 * s, a: zonaX[0], b: zonaX[1], ticks: tx, alt: alt, pie: 'X ~ N(' + nu(mu) + (COMA ? '; ' : ', ') + nu(s) + ')' }) +
          curva({ H: 220, f: function (x) { return dens(x, 0, 1); }, x0: -4, x1: 4, a: zona[0], b: zona[1], ticks: tz, alt: alt, pie: 'Z ~ N(0, 1)' }) +
          pasos([t('Tipifica: ', 'Tipifica: ', 'Standardise: ') + paso1,
                 t('Escribe la probabilidad con $Z$ y usa la tabla.', 'Escriu la probabilitat amb $Z$ i fes servir la taula.', 'Write the probability in terms of $Z$ and use the table.')]) +
          KD(formula) +
          resultado(nf(p, 4), t('probabilidad (con la tabla)', 'probabilitat (amb la taula)', 'probability (from the table)'));
      });
  };

  /* ==================================================================
     5.5 · problema inverso: de la probabilidad al valor
     ================================================================== */
  R.inverso = function (node) {
    function pon(mu, s, tipo, p) { return preset({ mu: mu, s: s, tipo: tipo, p: p }); }
    shell(node, t('De la probabilidad al valor', 'De la probabilitat al valor', 'From probability to value'),
      t('Elige qué porcentaje conoces y obtén el valor de corte $x=\\mu+z\\,\\sigma$.',
        'Tria quin percentatge coneixes i obtén el valor de tall $x=\\mu+z\\,\\sigma$.',
        'Choose the percentage you know and get the cut-off value $x=\\mu+z\\,\\sigma$.'),
      [
        { id: 'mu', label: '$\\mu$', value: 70 },
        { id: 's', label: '$\\sigma$', value: 8 },
        { id: 'tipo', label: t('El porcentaje queda', 'El percentatge queda', 'The percentage lies'), type: 'select', value: 'izq', options: [
          { value: 'izq', label: t('por debajo de x', 'per sota de x', 'below x') },
          { value: 'der', label: t('por encima de x', 'per sobre de x', 'above x') },
          { value: 'cen', label: t('en el centro', 'al centre', 'in the centre') }] },
        { id: 'p', label: t('Porcentaje (%)', 'Percentatge (%)', 'Percentage (%)'), value: 90 },
        { type: 'presets', list: [
          { label: t('Percentil 90 del peso', 'Percentil 90 del pes', '90th percentile of weight'), apply: pon(70, 8, 'izq', 90) },
          { label: t('10 % superior de CI', '10 % superior de QI', 'Top 10% of IQ'), apply: pon(100, 15, 'der', 10) },
          { label: t('El 5 % más bajo', 'El 5 % més baix', 'The lowest 5%'), apply: pon(8.5, 2.5, 'izq', 5) },
          { label: t('Huevos: 80 % central', 'Ous: 80 % central', 'Eggs: central 80%'), apply: pon(65, 6, 'cen', 80) },
          { label: t('Nota de corte', 'Nota de tall', 'Pass mark'), apply: pon(60, 5, 'izq', 67) }] }
      ],
      function (v) {
        var mu = num(v.mu, 'μ'), s = positivo(v.s, 'σ');
        var pc = num(v.p, t('Porcentaje', 'Percentatge', 'Percentage'));
        if (!(pc > 0 && pc < 100)) throw Error(t('El porcentaje debe estar entre 0 y 100, sin incluirlos.', 'El percentatge ha d’estar entre 0 i 100, sense incloure’ls.', 'The percentage must be strictly between 0 and 100.'));
        var p = pc / 100;
        var A = red(v.tipo === 'izq' ? p : v.tipo === 'der' ? 1 - p : (1 + p) / 2, 6);
        var z = A >= 0.5 ? invTab(A) : -invTab(red(1 - A, 6));
        var x = mu + z * s, x2 = mu - z * s;
        var zona = v.tipo === 'izq' ? [mu - 4 * s, x] : v.tipo === 'der' ? [x, mu + 4 * s] : [x2, x];
        var ticks = [{ x: x, l: nu(x, 2), linea: true, w: 700 }];
        if (v.tipo === 'cen') ticks.push({ x: x2, l: nu(x2, 2), linea: true, w: 700 });
        if (Math.abs(z) > 0.55) ticks.push({ x: mu, l: 'μ = ' + nu(mu, 2) });
        var h = curva({ H: 260, f: function (q) { return dens(q, mu, s); }, x0: mu - 4 * s, x1: mu + 4 * s, a: zona[0], b: zona[1], ticks: ticks,
          alt: t('Valor de corte bajo la curva normal', 'Valor de tall sota la corba normal', 'Cut-off value under the normal curve') });
        var lineas = [];
        lineas.push(t('Área acumulada a la izquierda que hay que buscar: ', 'Àrea acumulada a l’esquerra que cal buscar: ', 'Cumulative area to the left to look up: ') + '<b>' + nu(A, 4) + '</b>');
        if (A < 0.5) lineas.push(t('Es menor que 0,5: busca ', 'És menor que 0,5: busca ', 'It is below 0.5: look up ') + nu(1 - A, 4) + t(' y cambia el signo.', ' i canvia el signe.', ' and change the sign.'));
        lineas.push(t('En la tabla, ', 'A la taula, ', 'From the table, ') + K('z=' + k(z, 3)));
        lineas.push(t('Destipifica: ', 'Destipifica: ', 'Convert back: ') +
          K((v.tipo === 'cen' ? '\\mu\\pm z\\sigma=' + k(mu) + '\\pm ' + k(z, 3) + '\\cdot ' + k(s) : 'x=' + k(mu) + (z < 0 ? '-' : '+') + k(Math.abs(z), 3) + '\\cdot ' + k(s))));
        return h + pasos(lineas) +
          resultado(v.tipo === 'cen' ? '(' + nu(x2, 2) + (COMA ? '; ' : ', ') + nu(x, 2) + ')' : nu(x, 3),
            v.tipo === 'cen' ? t('intervalo central', 'interval central', 'central interval') : 'x');
      });
  };

  /* ==================================================================
     5.5 · comparar dos puntuaciones tipificadas
     ================================================================== */
  R.comparaZ = function (node) {
    function pon(x1, m1, s1, x2, m2, s2) { return preset({ x1: x1, m1: m1, s1: s1, x2: x2, m2: m2, s2: s2 }); }
    shell(node, t('Comparar dos puntuaciones', 'Comparar dues puntuacions', 'Comparing two scores'),
      t('Cada dato se compara con su propio grupo. Gana el que tiene mayor $z$.',
        'Cada dada es compara amb el seu propi grup. Guanya la que té la $z$ més gran.',
        'Each value is compared with its own group. The one with the larger $z$ ranks higher.'),
      [
        { id: 'x1', label: t('Dato A', 'Dada A', 'Value A'), value: 8 },
        { id: 'm1', label: '$\\mu_A$', value: 6 },
        { id: 's1', label: '$\\sigma_A$', value: 1.5 },
        { id: 'x2', label: t('Dato B', 'Dada B', 'Value B'), value: 8.5 },
        { id: 'm2', label: '$\\mu_B$', value: 7 },
        { id: 's2', label: '$\\sigma_B$', value: 1 },
        { type: 'presets', list: [
          { label: t('Ana y Bruno', 'L’Anna i en Bru', 'Ana and Bruno'), apply: pon(8, 6, 1.5, 8.5, 7, 1) },
          { label: t('Motos y coches', 'Motos i cotxes', 'Motorbikes and cars'), apply: pon(1320, 1280, 200, 1100, 1060, 180) }] }
      ],
      function (v) {
        var x1 = num(v.x1, 'A'), m1 = num(v.m1, 'μA'), s1 = positivo(v.s1, 'σA');
        var x2 = num(v.x2, 'B'), m2 = num(v.m2, 'μB'), s2 = positivo(v.s2, 'σB');
        var z1 = (x1 - m1) / s1, z2 = (x2 - m2) / s2;
        var W = S.ancho(), H = 270, L = 24, T = 40, B = 40, max = dens(0, 0, 1) * 1.05;
        var X = function (z) { return L + (z + 4) / 8 * (W - 2 * L); };
        var Y = function (y) { return H - B - y / max * (H - T - B); };
        var pts = [];
        for (var i = 0; i <= 240; i++) { var z = -4 + 8 * i / 240; pts.push(X(z).toFixed(1) + ',' + Y(dens(z, 0, 1)).toFixed(1)); }
        var g = '<polyline fill="none" stroke="' + COL.eje + '" stroke-width="3" points="' + pts.join(' ') + '"/>';
        g += sl(L, Y(0), W - L, Y(0), COL.eje, 1.8);
        for (var j = -3; j <= 3; j++) g += sx(X(j), H - 14, nu(j), { size: 16 });
        var c1 = Math.max(-4, Math.min(4, z1)), c2 = Math.max(-4, Math.min(4, z2));
        g += sl(X(c1), 34, X(c1), Y(0), COL.azul, 3.5) + sl(X(c2), 34, X(c2), Y(0), COL.naranja, 3.5);
        var junto = Math.abs(X(c1) - X(c2)) < 30;
        g += sx(X(c1) - (junto ? (z1 <= z2 ? 14 : -14) : 0), 26, 'A', { size: 20, fill: COL.azul, weight: 700 });
        g += sx(X(c2) + (junto ? (z1 <= z2 ? 14 : -14) : 0), 26, 'B', { size: 20, fill: COL.naranja, weight: 700 });
        var igual = Math.abs(z1 - z2) < 1e-9;
        return figura(g, W, H, t('Las dos puntuaciones tipificadas sobre N(0, 1)', 'Les dues puntuacions tipificades sobre N(0, 1)', 'Both standardised scores on N(0, 1)'),
            t('Azul: A. Naranja: B. El eje está en desviaciones típicas.', 'Blau: A. Taronja: B. L’eix està en desviacions típiques.', 'Blue: A. Orange: B. The axis is in standard deviations.')) +
          KD('z_A=\\dfrac{' + k(x1) + '-' + k(m1) + '}{' + k(s1) + '}' + ig(z1, 2) + k(z1, 2) + '\\qquad z_B=\\dfrac{' + k(x2) + '-' + k(m2) + '}{' + k(s2) + '}' + ig(z2, 2) + k(z2, 2)) +
          bien(igual ? t('Las dos están igual de bien situadas en su grupo.', 'Totes dues estan igual de ben situades dins del seu grup.', 'Both rank equally within their groups.')
            : z1 > z2 ? t('<b>A</b> está mejor situado respecto de su grupo.', '<b>A</b> està més ben situada respecte del seu grup.', '<b>A</b> ranks higher within its group.')
            : t('<b>B</b> está mejor situado respecto de su grupo.', '<b>B</b> està més ben situada respecte del seu grup.', '<b>B</b> ranks higher within its group.'));
      });
  };

  /* ==================================================================
     5.6 · intervalos característicos
     ================================================================== */
  R.intervalos = function (node) {
    var Z = { '80': 1.282, '90': 1.645, '95': 1.96, '98': 2.326, '99': 2.575, s1: 1, s2: 2, s3: 3 };
    var P = { '80': 0.8, '90': 0.9, '95': 0.95, '98': 0.98, '99': 0.99, s1: 0.6826, s2: 0.9544, s3: 0.9974 };
    function pon(mu, s, niv, x) { return preset({ mu: mu, s: s, niv: niv, x: x }); }
    var pc = function (x) { return nu(100 * x, 2) + (COMA ? ' %' : '%'); };
    shell(node, t('Intervalos característicos', 'Intervals característics', 'Characteristic intervals'),
      t('Elige la normal y la probabilidad central. Después comprueba si un dato concreto queda dentro.',
        'Tria la normal i la probabilitat central. Després comprova si una dada concreta queda dins.',
        'Choose the normal distribution and the central probability. Then check whether a given value falls inside.'),
      [
        { id: 'mu', label: '$\\mu$', value: 190 },
        { id: 's', label: '$\\sigma$', value: 35 },
        { id: 'niv', label: t('Probabilidad central', 'Probabilitat central', 'Central probability'), type: 'select', value: '95', options: [
          { value: '80', label: pc(0.8) }, { value: '90', label: pc(0.9) }, { value: '95', label: pc(0.95) },
          { value: '98', label: pc(0.98) }, { value: '99', label: pc(0.99) },
          { value: 's1', label: 'μ ± σ' }, { value: 's2', label: 'μ ± 2σ' }, { value: 's3', label: 'μ ± 3σ' }] },
        { id: 'x', label: t('Dato a comprobar', 'Dada per comprovar', 'Value to check'), value: 270 },
        { type: 'presets', list: [
          { label: t('Peras', 'Peres', 'Pears'), apply: pon(190, 35, '95', 270) },
          { label: t('Botellas', 'Ampolles', 'Bottles'), apply: pon(500, 4, '95', 490) },
          { label: t('Alturas', 'Alçades', 'Heights'), apply: pon(170, 8, 's3', 197) },
          { label: t('Salarios', 'Salaris', 'Salaries'), apply: pon(1450, 116.5, '99', 1150) },
          { label: t('Vacas', 'Vaques', 'Cows'), apply: pon(580, 25, '95', 600) }] }
      ],
      function (v) {
        var mu = num(v.mu, 'μ'), s = positivo(v.s, 'σ'), z = Z[v.niv], p = P[v.niv];
        var a = mu - z * s, b = mu + z * s;
        var x = String(v.x).trim() === '' ? null : num(v.x, t('Dato', 'Dada', 'Value'));
        var f = function (q) { return dens(q, mu, s); };
        var ticks = [{ x: a, l: nu(a, 2), linea: true, w: 700 }, { x: mu, l: 'μ = ' + nu(mu, 2) }, { x: b, l: nu(b, 2), linea: true, w: 700 }];
        var h = curva({ H: 260, f: f, x0: mu - 4 * s, x1: mu + 4 * s,
          areas: [[a, b, '#9cc3ee'], [mu - 4 * s, a, '#f6c98a'], [b, mu + 4 * s, '#f6c98a']], ticks: ticks,
          alt: t('Intervalo central bajo la curva normal', 'Interval central sota la corba normal', 'Central interval under the normal curve'),
          pie: t('En azul, la probabilidad central; en naranja, las dos colas.', 'En blau, la probabilitat central; en taronja, les dues cues.', 'The central probability is in blue; the two tails in orange.') });
        h += KD((v.niv.charAt(0) === 's' ? '\\mu\\pm ' + (z > 1 ? z : '') + '\\sigma=' : '\\mu\\pm z_{\\alpha/2}\\,\\sigma=') + k(mu) + '\\pm ' + k(z, 3) + '\\cdot ' + k(s) + '=' + k(mu) + '\\pm ' + k(z * s, 3)) +
          resultado('(' + nu(a, 2) + (COMA ? '; ' : ', ') + nu(b, 2) + ')', t('intervalo', 'interval', 'interval')) +
          kvs([[t('Dentro', 'Dins', 'Inside'), pc(p)], [t('En cada cola', 'A cada cua', 'In each tail'), pc((1 - p) / 2)]]);
        if (x !== null) {
          var zx = (x - mu) / s;
          var dentro = x >= a && x <= b;
          h += (dentro ? bien : aviso)('<b>' + nu(x) + '</b> ' +
            (dentro ? t('está dentro del intervalo', 'és dins de l’interval', 'is inside the interval')
                    : t('queda fuera del intervalo: es poco habitual según este criterio', 'queda fora de l’interval: és poc habitual segons aquest criteri', 'falls outside the interval: unusual by this criterion')) +
            ' ($z' + ig(zx, 2) + k(zx, 2) + '$).');
        }
        return h;
      });
  };

  /* ==================================================================
     5.7 · aproximación de la binomial por la normal
     ================================================================== */
  R.aproximacion = function (node) {
    function pon(n, p, tipo, a, b) { return preset({ n: n, p: p, tipo: tipo, a: a, b: b === undefined ? a : b }); }
    shell(node, t('Aproximar y comparar', 'Aproximar i comparar', 'Approximate and compare'),
      t('Compara el valor exacto con la aproximación normal, con y sin corrección de continuidad.',
        'Compara el valor exacte amb l’aproximació normal, amb correcció de continuïtat i sense.',
        'Compare the exact value with the normal approximation, with and without continuity correction.'),
      [
        { id: 'n', label: '$n$', value: 100, inputmode: 'numeric' },
        { id: 'p', label: '$p$', value: 0.4 },
        { id: 'tipo', label: t('Suceso', 'Succés', 'Event'), type: 'select', value: 'between', options: [
          { value: 'eq', label: 'X = a' }, { value: 'le', label: 'X ≤ a' }, { value: 'lt', label: 'X < a' },
          { value: 'ge', label: 'X ≥ a' }, { value: 'gt', label: 'X > a' }, { value: 'between', label: 'a ≤ X ≤ b' }] },
        { id: 'a', label: '$a$', value: 35, inputmode: 'numeric' },
        { id: 'b', label: '$b$', value: 45, inputmode: 'numeric' },
        { type: 'presets', list: [
          { label: t('Ruleta', 'Ruleta', 'Roulette'), apply: pon(100, 0.4, 'between', 35, 45) },
          { label: t('400 monedas', '400 monedes', '400 coins'), apply: pon(400, 0.5, 'gt', 210) },
          { label: t('Sondeo', 'Sondeig', 'Survey'), apply: pon(50, 0.15, 'gt', 5) },
          { label: t('Test al azar', 'Test a l’atzar', 'Random test'), apply: pon(100, 0.2, 'gt', 25) },
          { label: 'Overbooking', apply: pon(280, 0.95, 'eq', 270) },
          { label: t('B(12; 0,15)', 'B(12; 0,15)', 'B(12, 0.15)'), apply: pon(12, 0.15, 'ge', 3) }] }
      ],
      function (v, ctl) {
        var n = entero(v.n, 1, 2000, 'n'), p = prob(v.p, 'p');
        if (p <= 0 || p >= 1) throw Error(t('Aquí p debe estar entre 0 y 1, sin incluirlos.', 'Aquí p ha d’estar entre 0 i 1, sense incloure’ls.', 'Here p must be strictly between 0 and 1.'));
        var a = entero(v.a, 0, n, 'a'), b = a, dos = v.tipo === 'between';
        ctl.b.parentNode.style.display = dos ? '' : 'none';
        if (dos) { b = entero(v.b, 0, n, 'b'); if (b < a) throw Error(t('Hace falta que a ≤ b.', 'Cal que a ≤ b.', 'You need a ≤ b.')); }
        var mu = n * p, s = Math.sqrt(n * p * (1 - p));
        var lo = { eq: a, le: 0, lt: 0, ge: a, gt: a + 1, between: a }[v.tipo];
        var hi = { eq: a, le: a, lt: a - 1, ge: n, gt: n, between: b }[v.tipo];
        var exacto = hi < lo ? 0 : binomSuma(n, p, lo, hi);
        /* extremos con y sin corrección; null = sin límite */
        var cc = { eq: [a - 0.5, a + 0.5], le: [null, a + 0.5], lt: [null, a - 0.5], ge: [a - 0.5, null], gt: [a + 0.5, null], between: [a - 0.5, b + 0.5] }[v.tipo];
        var sc = { eq: [a, a], le: [null, a], lt: [null, a], ge: [a, null], gt: [a, null], between: [a, b] }[v.tipo];
        function area(r) {
          var hasta = r[1] === null ? 1 : tabZ((r[1] - mu) / s);
          var desde = r[0] === null ? 0 : tabZ((r[0] - mu) / s);
          return Math.max(0, red(hasta - desde, 4));
        }
        function suceso(r) {
          if (r[0] === null) return 'P(Y\\le ' + k(r[1]) + ')=P(Z\\le ' + zk((r[1] - mu) / s) + ')';
          if (r[1] === null) return 'P(Y\\ge ' + k(r[0]) + ')=P(Z\\ge ' + zk((r[0] - mu) / s) + ')';
          return 'P(' + k(r[0]) + '\\le Y\\le ' + k(r[1]) + ')=P(' + zk((r[0] - mu) / s) + '\\le Z\\le ' + zk((r[1] - mu) / s) + ')';
        }
        var con = area(cc), sin = area(sc);
        var np = n * p, nq = n * (1 - p), vale = np >= 5 - 1e-9 && nq >= 5 - 1e-9;
        var cond = 'n·p = ' + nu(np, 2) + t(' y ', ' i ', ' and ') + 'n·q = ' + nu(nq, 2) + '. ';
        var h = (vale ? bien : aviso)(cond + (vale
          ? t('Se cumplen las dos condiciones: se puede aproximar.', 'Es compleixen les dues condicions: es pot aproximar.', 'Both conditions hold: the approximation can be used.')
          : t('No se cumplen: <b>no</b> conviene aproximar. Los resultados normales se muestran solo para comparar.', 'No es compleixen: <b>no</b> convé aproximar. Els resultats normals es mostren només per comparar.', 'They do not hold: you should <b>not</b> approximate. The normal results are shown only for comparison.')));
        h += kvs([['Y', 'N(' + nu(mu, 2) + (COMA ? '; ' : ', ') + nf(s, 2) + ')']]) + KD(suceso(cc) + '' + ig(con, 4) + kf(con, 4));
        h += tabla([t('Método', 'Mètode', 'Method'), t('Probabilidad', 'Probabilitat', 'Probability'), t('Error', 'Error', 'Error')], [
          [t('Binomial exacta', 'Binomial exacta', 'Exact binomial'), nf(exacto, 4), '—'],
          [t('Normal con corrección', 'Normal amb correcció', 'Normal with correction'), nf(con, 4), nf(Math.abs(red(exacto, 4) - con), 4)],
          [t('Normal sin corrección', 'Normal sense correcció', 'Normal without correction'), nf(sin, 4), nf(Math.abs(red(exacto, 4) - sin), 4)]]);
        var d0 = 0, d1 = n;
        if (n > 30) { d0 = Math.max(0, Math.floor(Math.min(mu - 3.5 * s, a - 1))); d1 = Math.min(n, Math.ceil(Math.max(mu + 3.5 * s, b + 1))); }
        if (d1 - d0 > 400) return h + nota(t('El intervalo es demasiado ancho para dibujar las barras.', 'L’interval és massa ample per dibuixar les barres.', 'The range is too wide to draw the bars.'));
        var xs = [], ys = [];
        for (var i = d0; i <= d1; i++) { xs.push(i); ys.push(binom(n, i, p)); }
        return h + barras({ xs: xs, ys: ys, curve: function (q) { return dens(q, mu, s); }, mark: function (j) { return xs[j] >= lo && xs[j] <= hi; },
          ejeX: t('número de éxitos', 'nombre d’èxits', 'number of successes'),
          alt: t('Barras de la binomial y curva normal', 'Barres de la binomial i corba normal', 'Binomial bars and normal curve'),
          pie: t('En azul, las barras del suceso; en rojo, la curva normal.', 'En blau, les barres del succés; en vermell, la corba normal.', 'The bars of the event are in blue; the normal curve in red.') });
      });
  };

  /* ==================================================================
     5.8 · mapa del tema
     ================================================================== */
  R.mapaTema5 = function (node) {
    var M = [
      { id: '5.1', pag: '01-variables-aleatorias', col: '#1a6fc4',
        tit: t('Variables aleatorias', 'Variables aleatòries', 'Random variables'),
        preg: t('¿Cómo convierto los resultados en números?', 'Com converteixo els resultats en nombres?', 'How do I turn outcomes into numbers?'),
        idea: t('Una variable aleatoria asigna un número a cada resultado del experimento. Es discreta si se cuenta y continua si se mide.',
                'Una variable aleatòria assigna un nombre a cada resultat de l’experiment. És discreta si es compta i contínua si es mesura.',
                'A random variable assigns a number to each outcome of the experiment. It is discrete if you count and continuous if you measure.'),
        form: 'X:\\;E\\longrightarrow\\mathbb{R}',
        ej: t('Al lanzar tres monedas, $X$ = número de caras toma los valores 0, 1, 2 y 3.', 'En llançar tres monedes, $X$ = nombre de cares pren els valors 0, 1, 2 i 3.', 'Tossing three coins, $X$ = number of heads takes the values 0, 1, 2 and 3.') },
      { id: '5.2', pag: '02-distribucion-discreta', col: '#155a9c',
        tit: t('Distribución discreta', 'Distribució discreta', 'Discrete distribution'),
        preg: t('¿Cómo se reparte la probabilidad y cuál es su centro?', 'Com es reparteix la probabilitat i quin n’és el centre?', 'How is the probability shared out and where is its centre?'),
        idea: t('Cada valor tiene su probabilidad y todas suman 1. La media indica el centro y la desviación típica, la dispersión.',
                'Cada valor té la seva probabilitat i totes sumen 1. La mitjana indica el centre i la desviació típica, la dispersió.',
                'Each value has its probability and they all add up to 1. The mean gives the centre and the standard deviation the spread.'),
        form: '\\mu=\\sum x_i\\,p_i\\qquad \\sigma^2=\\sum x_i^2\\,p_i-\\mu^2',
        ej: t('En un dado equilibrado, $\\mu=3{,}5$.', 'En un dau equilibrat, $\\mu=3{,}5$.', 'For a fair die, $\\mu=3.5$.') },
      { id: '5.3', pag: '03-1-distribucion-binomial', col: '#2e7d32',
        tit: t('Distribución binomial', 'Distribució binomial', 'Binomial distribution'),
        preg: t('¿Cuántos éxitos habrá en n intentos?', 'Quants èxits hi haurà en n intents?', 'How many successes will there be in n trials?'),
        idea: t('$n$ pruebas independientes, con dos resultados y la misma probabilidad de éxito $p$.',
                '$n$ proves independents, amb dos resultats i la mateixa probabilitat d’èxit $p$.',
                '$n$ independent trials with two outcomes and the same probability of success $p$.'),
        form: 'P(X=k)=\\binom{n}{k}p^k q^{n-k}\\qquad \\mu=np\\qquad \\sigma=\\sqrt{npq}',
        ej: t('En un test de 8 preguntas con 5 opciones, $X\\sim B(8;\\,0{,}2)$.', 'En un test de 8 preguntes amb 5 opcions, $X\\sim B(8;\\,0{,}2)$.', 'In an 8-question test with 5 options, $X\\sim B(8,\\,0.2)$.') },
      { id: '5.4', pag: '04-variables-continuas', col: '#00796b',
        tit: t('Variables continuas', 'Variables contínues', 'Continuous variables'),
        preg: t('¿Qué hago cuando la variable se mide?', 'Què faig quan la variable es mesura?', 'What do I do when the variable is measured?'),
        idea: t('La probabilidad de un intervalo es el área bajo la función de densidad, y la de un punto es 0.',
                'La probabilitat d’un interval és l’àrea sota la funció de densitat, i la d’un punt és 0.',
                'The probability of an interval is the area under the density function, and that of a single point is 0.'),
        form: 'f(x)\\ge 0\\qquad P(X=a)=0',
        ej: t('Si $X\\sim U(0,20)$, entonces $P(5\\le X\\le 12)=0{,}35$.', 'Si $X\\sim U(0,20)$, aleshores $P(5\\le X\\le 12)=0{,}35$.', 'If $X\\sim U(0,20)$, then $P(5\\le X\\le 12)=0.35$.') },
      { id: '5.5', pag: '05-1-distribucion-normal', col: '#e07b00',
        tit: t('Distribución normal', 'Distribució normal', 'Normal distribution'),
        preg: t('¿Qué probabilidad hay bajo la campana?', 'Quina probabilitat hi ha sota la campana?', 'What probability lies under the bell?'),
        idea: t('Toda normal se lleva a la estándar tipificando, y la estándar se calcula con la tabla.',
                'Tota normal es porta a l’estàndard tipificant, i l’estàndard es calcula amb la taula.',
                'Every normal is turned into the standard one by standardising, and the standard one is read from the table.'),
        form: 'Z=\\dfrac{X-\\mu}{\\sigma}\\sim N(0,1)',
        ej: t('Si $X\\sim N(6,4)$, $P(X\\le 9)=P(Z\\le 0{,}75)=0{,}7734$.', 'Si $X\\sim N(6,4)$, $P(X\\le 9)=P(Z\\le 0{,}75)=0{,}7734$.', 'If $X\\sim N(6,4)$, $P(X\\le 9)=P(Z\\le 0.75)=0.7734$.') },
      { id: '5.6', pag: '06-intervalos-caracteristicos', col: '#a85a00',
        tit: t('Intervalos característicos', 'Intervals característics', 'Characteristic intervals'),
        preg: t('¿Entre qué valores está el 95 % central?', 'Entre quins valors hi ha el 95 % central?', 'Between which values does the central 95% lie?'),
        idea: t('Son intervalos centrados en la media que contienen una probabilidad fijada.',
                'Són intervals centrats en la mitjana que contenen una probabilitat fixada.',
                'They are intervals centred on the mean that contain a fixed probability.'),
        form: '\\left(\\mu-z_{\\alpha/2}\\,\\sigma,\\ \\mu+z_{\\alpha/2}\\,\\sigma\\right)',
        ej: t('Peras $N(190,35)$: el 95 % está entre 121,4 y 258,6 g.', 'Peres $N(190,35)$: el 95 % és entre 121,4 i 258,6 g.', 'Pears $N(190,35)$: 95% lie between 121.4 and 258.6 g.') },
      { id: '5.7', pag: '07-aproximacion-binomial-normal', col: '#8e24aa',
        tit: t('Aproximación binomial–normal', 'Aproximació binomial–normal', 'Normal approximation'),
        preg: t('¿Qué hago si n es muy grande?', 'Què faig si n és molt gran?', 'What do I do if n is very large?'),
        idea: t('Si $np\\ge5$ y $nq\\ge5$, la binomial se aproxima por una normal con corrección de continuidad.',
                'Si $np\\ge5$ i $nq\\ge5$, la binomial s’aproxima per una normal amb correcció de continuïtat.',
                'If $np\\ge5$ and $nq\\ge5$, the binomial is approximated by a normal with continuity correction.'),
        form: 'B(n,p)\\approx N\\!\\left(np,\\ \\sqrt{npq}\\right)',
        ej: t('En 400 lanzamientos de moneda, $P(X>210)\\approx 0{,}1469$.', 'En 400 llançaments de moneda, $P(X>210)\\approx 0{,}1469$.', 'In 400 coin tosses, $P(X>210)\\approx 0.1469$.') }
    ];
    var ap = t('Apartado', 'Apartat', 'Section');

    function lineas(txt, max) {
      var pal = txt.split(' '), l1 = '', l2 = '';
      pal.forEach(function (w) {
        if (!l2 && (l1 + ' ' + w).trim().length <= max) l1 = (l1 + ' ' + w).trim();
        else l2 = (l2 + ' ' + w).trim();
      });
      return [l1, l2];
    }
    function mapa(sel) {
      /* 4, 3 o 2 columnas según el ancho disponible */
      var W = S.ancho(), nc = W >= 660 ? 4 : W >= 420 ? 3 : 2, hueco = W < 340 ? 12 : 18, bh = 92, paso = bh + 18;
      var bw = (W - 8 - hueco * (nc - 1)) / nc, filas = Math.ceil(M.length / nc), H = filas * paso + 6, g = '';
      var tam = bw >= 170 ? 17 : bw >= 130 ? 15 : bw >= 120 ? 14 : 13, max = Math.min(19, Math.floor(bw / (tam * 0.5)));
      M.forEach(function (m, i) {
        var fila = Math.floor(i / nc), col = i % nc;
        var enFila = fila === filas - 1 ? M.length - nc * fila : nc;
        var x = 4 + col * (bw + hueco) + (nc - enFila) * (bw + hueco) / 2, y = 8 + fila * paso;
        var on = i === sel, l = lineas(m.tit, max);
        g += '<g data-bloque="' + i + '" style="cursor:pointer">' +
          '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="12" fill="' + (on ? m.col : '#f4f7f9') + '" stroke="' + m.col + '" stroke-width="' + (on ? 4 : 2) + '"/>' +
          sx(x + bw / 2, y + 30, m.id, { size: 21, weight: 700, fill: on ? '#fff' : m.col }) +
          sx(x + bw / 2, y + 56, l[0], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) +
          (l[1] ? sx(x + bw / 2, y + 76, l[1], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) : '') + '</g>';
        if (col < enFila - 1) g += sl(x + bw, y + bh / 2, x + bw + hueco, y + bh / 2, COL.eje, 2.4);
      });
      return figura(g, W, H, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
        t('Pulsa un bloque o elígelo en el selector.', 'Prem un bloc o tria’l al selector.', 'Click a block or choose it from the menu.'));
    }

    var api = shell(node, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
      t('Cada apartado responde a una pregunta y aporta una herramienta.',
        'Cada apartat respon una pregunta i aporta una eina.',
        'Each section answers one question and gives you one tool.'),
      [ { id: 'ap', label: ap, type: 'select', value: '0', options: M.map(function (m, i) { return { value: String(i), label: m.id + ' · ' + m.tit }; }) } ],
      function (v) {
        var i = Number(v.ap), m = M[i];
        return mapa(i) +
          tarjeta(ap + ' ' + m.id + ' · ' + m.tit,
            '<p><b>' + t('Pregunta que responde:', 'Pregunta que respon:', 'Question it answers:') + '</b> ' + m.preg + '</p>' +
            '<p>' + m.idea + '</p>' + KD(m.form) +
            '<p><b>' + t('Ejemplo:', 'Exemple:', 'Example:') + '</b> ' + m.ej + '</p>' +
            '<p><a href="' + m.pag + '.html">' + t('Ir al apartado ', 'Ves a l’apartat ', 'Go to section ') + m.id + '</a></p>') +
          tabla([ap, t('Pregunta', 'Pregunta', 'Question')], M.map(function (x, j) {
            return { celdas: [x.id + ' · ' + x.tit, x.preg], clase: j === i ? 'ap-hi' : '' };
          }));
      });
    api.out.addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-bloque]');
      if (!g) return;
      api.ctl.ap.value = g.getAttribute('data-bloque');
      api.run();
    });
  };
})();
