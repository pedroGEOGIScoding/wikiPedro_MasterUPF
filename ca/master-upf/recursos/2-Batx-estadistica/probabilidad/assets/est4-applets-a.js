/* =====================================================================
   est4-applets-a.js · Tema 4 Probabilidad (parte 1) · 2.º Bachillerato
   Módulo A — Apartados 4.1 (azar y frecuencias), 4.2 (espacio muestral)
   y 4.3 (sucesos aleatorios)

   Depende de window.EST4 (est4-applets.js), que debe cargarse antes.

   Applets registrados aquí (17):
     4.1  deterministaAzar · clasificador · frecuencias · falacia
     4.2  espacioMuestral · arbolMuestral · tablaDoble · cuentaMuestral
          dalembert · tresMonedas · devolucion
     4.3  tiposSuceso · vennTipos · relaciones · partesE
          trampaElemental · traductor

   Todas las probabilidades se calculan con las fracciones exactas del
   núcleo (frac, fSuma, fProd): nunca se acumula coma flotante.
   JavaScript plano (ES5), gráficos SVG propios, sin dependencias.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST4;
  if (!S) { console.error('est4-miniaplicacions-a.js: falta el nucli est4-miniaplicacions.js'); return; }
  var R = S.registry;

  /* Atajos a la API del núcleo */
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc, kf = S.kf;
  var frac = S.frac, fSuma = S.fSuma, fResta = S.fResta, fProd = S.fProd,
      fVal = S.fVal, fIgual = S.fIgual, fracTex = S.fracTex, fracTxt = S.fracTxt,
      fracFull = S.fracFull;
  var shell = S.shell, tabla = S.tabla, fichas = S.fichas, nota = S.nota,
      aviso = S.aviso, bien = S.bien, kvs = S.kvs, resultado = S.resultado,
      tarjeta = S.tarjeta, insignia = S.insignia;
  var venn = S.venn, arbol = S.arbol, COL = S.COL, svgWrap = S.svgWrap,
      txt = S.txt, line = S.line, rect = S.rect, circle = S.circle,
      leyenda = S.leyenda;
  var conjunto = S.conjunto, lista = S.lista, entero = S.entero;
  var U = S.U, I = S.I, D = S.D, Co = S.Co, subset = S.subset, igual = S.igual,
      setTxt = S.setTxt, setTex = S.setTex, partes = S.partes;
  var C = S.C, V = S.V, VR = S.VR, fact = S.fact, bigTxt = S.bigTxt, bigTex = S.bigTex;
  var rng = S.rng;

  /* ------------------------------------------------------------------
     Utilidades locales del módulo
     ------------------------------------------------------------------ */

  /* Lee un espacio muestral escrito por el alumno y exige que no esté
     vacío: sin E no hay nada que calcular. */
  function leeE(texto, tope, nombre) {
    var E = conjunto(texto, tope || 40, nombre || 'L\'espai mostral');
    if (!E.length)
      throw Error('Escriu els elements de ' + (nombre || 'E') +
                  ' separats per comes. Exemple: 1, 2, 3, 4, 5, 6');
    return E;
  }

  /* Lee un suceso y comprueba que todos sus elementos estén en E: el
     error más frecuente del alumno es inventarse un resultado. */
  function leeSuceso(texto, E, nombre) {
    var A = conjunto(texto, 64, nombre || 'El succés');
    var fuera = D(A, E);
    if (fuera.length)
      throw Error((nombre || 'El succés') + ' conté elements que no estan en E: ' +
                  fuera.join(', ') + '. Un esdeveniment és sempre un subconjunt d\'E.');
    return S.ordena(A, E);
  }

  /* Producto cartesiano de listas de etiquetas: ['C','X'] x ['1','2'] */
  function producto(listas, sep) {
    sep = sep === undefined ? '' : sep;
    var out = [''];
    listas.forEach(function (L, i) {
      var nueva = [];
      out.forEach(function (pref) {
        L.forEach(function (x) { nueva.push(i === 0 ? x : pref + sep + x); });
      });
      out = nueva;
    });
    return out;
  }

  /* Divide un texto con etapas separadas por | y opciones por comas */
  function etapas(texto, maxEtapas, maxTotal) {
    var trozos = String(texto || '').split('|');
    var L = [];
    trozos.forEach(function (t) {
      var op = t.split(',').map(function (s) { return s.trim(); })
                .filter(function (s) { return s.length; });
      if (op.length) L.push(op);
    });
    if (!L.length)
      throw Error('Escriu les etapes separades per la barra | i les opcions de cada etapa per comes. Exemple: C, X | 1, 2, 3, 4, 5, 6');
    if (L.length > (maxEtapas || 4))
      throw Error('Aquest applet dibuixa com a molt ' + (maxEtapas || 4) + ' etapes. Quitació alguna barra |.');
    var total = 1;
    L.forEach(function (op) { total *= op.length; });
    if (total > (maxTotal || 36))
      throw Error('L\'experiment tindria ' + total + ' resultats finals i no cap en la figura. Prova amb un producte de com a molt ' + (maxTotal || 36) + '.');
    return L;
  }

  /* Probabilidad exacta de un suceso con la regla de Laplace */
  function laplace(A, E) { return frac(A.length, E.length); }

  /* Fila de barras comparativas (frecuencia observada frente a teórica) */
  function barras(filas) {
    var h = '<div class="ap-bars">';
    filas.forEach(function (f) {
      var pc = Math.max(0, Math.min(100, 100 * f[1]));
      h += '<div class="ap-bar-row"><span class="ap-bar-lab">' + f[0] + '</span>' +
           '<span class="ap-bar-track"><span class="ap-bar-fill' + (f[3] ? ' ap-teo' : '') +
           '" style="width:' + nc(pc, 2).replace(',', '.') + '%"></span></span>' +
           '<span class="ap-bar-val">' + f[2] + '</span></div>';
    });
    return h + '</div>';
  }

  /* ==================================================================
     1) deterministaAzar — ¿determinista o aleatorio? (4.1)
     ================================================================== */
  var EXPERIMENTOS = [
    { id: 'ebullicion', t: 'Mesurar la temperatura d\'ebullició de l\'aigua a pressió normal',
      al: false, c: [true, true, false],
      m: 'En les mateixes condicions el resultat és sempre 100 °C. Es coneix abans de fer l\'experiment: és determinista.' },
    { id: 'fusion', t: 'Mesura la temperatura de barreja del gel a pressió normal',
      al: false, c: [true, true, false],
      m: 'Sempre 0 °C en les mateixes condicions. El resultat està fixat per la física: determinista.' },
    { id: 'dado', t: 'Llança un dau i anota el número de la cara superior',
      al: true, c: [true, true, true],
      m: 'Sabem que sortirà 1, 2, 3, 4, 5 o 6, però no quin. És l\'exemple canònic d\'experiment aleatori.' },
    { id: 'moneda', t: 'Llança una moneda i anota la cara o creu',
      al: true, c: [true, true, true],
      m: 'Els resultats possibles són cara i creu; quin surt és imprevisible. Aleatori.' },
    { id: 'piedra', t: 'Soltar una pedra des d\'un metre i veure si cau',
      al: false, c: [true, true, false],
      m: 'La gravetat determina el resultat: cau sempre. Determinista.' },
    { id: 'urna', t: 'Treure una bola d\'una urna sense mirar i anotar el seu color',
      al: true, c: [true, true, true],
      m: 'Coneixem els colors que hi ha dins, però el resultat depèn de l\'extracció concreta. Aleatori.' },
    { id: 'resto', t: 'Calcula la resta de dividir 2 elevat a 100 entre 7',
      al: false, c: [true, true, false],
      m: 'És un càlcul amb una única resposta correcta. Que encara no la sàpes no ho converteix en atzar: determinista.' },
    { id: 'altura', t: 'Pregunta l\'alçada a una persona triada a l\'atzar de la classe',
      al: true, c: [true, true, true],
      m: 'L\'altura de cada company és una dada fixa; l\'aleatoari és el mecanisme de selecció. Aquí neix la idea de mostreig.' },
    { id: 'lluvia', t: 'Predir si el matí plou a la teva ciutat',
      al: true, c: [false, true, true],
      m: 'L\'atmosfera és un sistema caòtic que no podem mesurar per complet: ho tractem com a aleatori en la pràctica, encara que no sigui repetible en condicions idèntiques.' },
    { id: 'suma', t: 'Sumar els punts de dos daus ja llançats que estan sobre la taula',
      al: false, c: [true, true, false],
      m: 'Els daus ja han caigut: el resultat existeix i només cal llegir-lo. Determinista.' },
    { id: 'ruleta', t: 'Gira una ruleta de casino i anota el color del número premiat',
      al: true, c: [true, true, true],
      m: 'Coneixem els 37 números possibles, però no quin sortirà. Aleatori.' },
    { id: 'gemelo', t: 'Encendre una bombeta nova i veure si es fon en el primer minut',
      al: true, c: [true, true, true],
      m: 'Sabem els dos desenllaços possibles i no podem anticipar quin ocorre: aleatori (així funciona el control de qualitat).' }
  ];

  var COND = [
    'Es pot repetir en condicions essencialment idèntiques',
    'Es coneix per endavant el conjunt de tots els resultats possibles',
    'No es pot predir quin resultat concret ocorrerà'
  ];

  function buscaExp(id) {
    for (var i = 0; i < EXPERIMENTOS.length; i++) if (EXPERIMENTOS[i].id === id) return EXPERIMENTOS[i];
    return EXPERIMENTOS[0];
  }

  R.deterministaAzar = function (n) {
    shell(n,
      'Determinista o aleatori',
      'Un experiment és <b>aleatori</b> quan compleix les <b>tres</b> condicions de la llista; si falla la tercera, és <b>determinista</b>. ' +
      'Tria un experiment en el desplegable, marca les condicions que tu creus que es compleixen i vaig donar si ho classifiquen com a aleatori o determinista. ' +
      'L\'applet compara la vostra resposta amb la correcta i t\'explica el motiu. ' +
      'Els botons d\'escenari et porten directament als casos que més es discuteixen en classe.',
      [
        { id: 'exp', label: 'Experiment', type: 'select',
          options: EXPERIMENTOS.map(function (e) { return { value: e.id, label: e.t }; }), value: 'dado' },
        { id: 'c1', label: '1) Repetible en les mateixes condicions', type: 'check', value: true },
        { id: 'c2', label: '2) Conec tots els resultats possibles', type: 'check', value: true },
        { id: 'c3', label: '3) No puc predir quin ocorrerà', type: 'check', value: true },
        { id: 'resp', label: 'La vostra classificació', type: 'select',
          options: [{ value: 'al', label: 'Aleatori' }, { value: 'det', label: 'Determinista' }], value: 'al' },
        { type: 'presets', list: [
          { label: 'Inicia un dau', title: 'L\'experiment aleatori de referència',
            apply: function (c) { c.exp.value = 'dado'; } },
          { label: 'Punt d\'ebullició', title: 'Determinista: la física fixa el resultat',
            apply: function (c) { c.exp.value = 'ebullicion'; } },
          { label: 'Resta d\'una divisió', title: 'No saber-ho encara no és atzar',
            apply: function (c) { c.exp.value = 'resto'; } },
          { label: 'Alçada d\'un company', title: 'La dada és fixa; l\'aleatoari és l\'elecció',
            apply: function (c) { c.exp.value = 'altura'; } },
          { label: 'Plourà demà', title: 'Assar en la pràctica: sistema caòtic',
            apply: function (c) { c.exp.value = 'lluvia'; } }
        ] }
      ],
      function (v) {
        var e = buscaExp(v.exp);
        var marcadas = [v.c1, v.c2, v.c3];
        var filas = COND.map(function (texto, i) {
          var tuya = !!marcadas[i], real = e.c[i];
          return [texto,
            insignia(tuya ? 'sí' : 'no', tuya ? 'si' : 'no'),
            insignia(real ? 'sí' : 'no', real ? 'si' : 'no'),
            insignia(tuya === real ? 'coincideix' : 'revísala', tuya === real ? 'si' : 'avi')];
        });

        var acierto = (v.resp === 'al') === e.al;
        var cabecera = tarjeta('Experiment analitzat', '<p>' + esc(e.t) + '</p>',
          e.al ? 'ap-card-ok' : 'ap-card-avi');

        var veredicto = acierto
          ? bien('Correcte: aquest experiment és <b>' + (e.al ? 'aleatorio' : 'determinista') + '</b>.')
          : aviso('Encara no. Aquest experiment és <b>' + (e.al ? 'aleatorio' : 'determinista') +
                  '</b>, no ' + (e.al ? 'determinista' : 'aleatorio') + '.');

        return cabecera +
          tabla(['Condició', 'Tu dius', 'Realitat', 'Comparació'], filas) +
          veredicto +
          nota('<b>Per què.</b> ' + e.m) +
          nota('L\'atzar no és «no saber res»: és saber-ho tot <b>menys</b> el resultat concret. ' +
               'Per això la condició 2 (conèixer els resultats possibles) és tan important com la 3.') +
          nota('<b>Per discutir.</b> Un donat obeeix les lleis de la mecànica: amb una mesura perfecta de posició, ' +
               'velocitat i fregament podríem predir la cara. És atzar de veritat o només incapacitat de mesurar? ' +
               'L\'estadística adopta una postura pràctica: tractem com a aleatori allò la informació necessària del qual ' +
               'és inaccessible. Això es diu atzar epistèmic.');
      });
  };

  /* ==================================================================
     2) clasificador — clasifica tus propios experimentos (4.1.2)
     ================================================================== */
  var PISTAS_AZAR = ['dado', 'moneda', 'urna', 'bola', 'carta', 'baraja', 'sorteo',
    'loter', 'ruleta', 'azar', 'aleatori', 'elegi', 'elige', 'quiniela', 'encuesta',
    'lluv', 'tiempo', 'nacer', 'aver', 'ganar', 'partido'];
  var PISTAS_DET = ['calcul', 'suma', 'divid', 'resto', 'ebullici', 'fusi', 'gravedad',
    'cae', 'area', 'àrea', 'perimetro', 'perímetre', 'velocitat de la llum', 'derivada',
    'resolver', 'ecuaci', 'multiplic'];

  function pista(texto) {
    var s = texto.toLowerCase();
    var az = PISTAS_AZAR.some(function (p) { return s.indexOf(p) >= 0; });
    var de = PISTAS_DET.some(function (p) { return s.indexOf(p) >= 0; });
    if (az && !de) return 'al';
    if (de && !az) return 'det';
    return null;
  }

  var LOTES = {
    clase: 'Llançar un dau de sis cares | A\n' +
           'Calcular la resta de dividir 100 entre 7 | D\n' +
           'Treure una bola d\'una urna sense mirar | A\n' +
           'Deixar anar una pedra i veure si cau | D\n' +
           'Preguntar l\'altura a un company triat a l\'atzar | A',
    fisica: 'Mesurar la temperatura d\'ebullició de l\'aigua | D\n' +
            'Mesurar la temperatura de fusió del gel | D\n' +
            'Encendre una bombeta i veure si es fundi el primer minut | A\n' +
            'Calcular l\'àrea d\'un cercle de radi 3 | D',
    juegos: 'Girar una ruleta i anotar el color | A\n' +
            'Emplenar una travessa a l\'atzar i veure els encerts | A\n' +
            'Sumar els punts de dos daus ja llançats sobre la taula | D\n' +
            'Extreure una carta de la baralla espanyola | A'
  };

  R.clasificador = function (n) {
    shell(n,
      'Classifica els vostres propis experiments',
      'Escriu <b>un experiment per línia</b> i, després d\'una barra <code>|</code>, la teva classificació: ' +
      '<code>A</code> per a aleatori i <code>DD</code> per a determinista. ' +
      'Exemple d\'una línia: <code>Llançar un dau de sis cares | A</code>. ' +
      'L\'applet recompte les vostres respostes, us recorda les tres condicions per a cada una i avisa quan detecta ' +
      'paraules que apunten a la classificació contrària. Prova després a inventar experiments que et semblin dubtosos.',
      [
        { id: 'lista', label: 'Els teus experiments (uno por línea, con | A o | D)', type: 'area', rows: 7,
          value: LOTES.clase },
        { id: 'ver', label: 'Mostra el recordatori de les tres condicions', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Lot de classe', apply: function (c) { c.lista.value = LOTES.clase; } },
          { label: 'Lot de física', apply: function (c) { c.lista.value = LOTES.fisica; } },
          { label: 'Lot de jocs', apply: function (c) { c.lista.value = LOTES.juegos; } },
          { label: 'Aïllar i escriure els meus', apply: function (c) { c.lista.value = 'Escriu aquí el teu experiment | A'; } }
        ] }
      ],
      function (v) {
        var lineas = String(v.lista || '').split('\n')
          .map(function (s) { return s.trim(); })
          .filter(function (s) { return s.length; });
        if (!lineas.length)
          throw Error('No has escrit cap experiment. Format de cada línia: text de l\'experiment | A o | D');
        if (lineas.length > 20) throw Error('Màxim 20 línies perquè la taula es llegeixi bé en classe.');

        var nAl = 0, nDet = 0, dudas = 0;
        var filas = lineas.map(function (l, i) {
          var partes2 = l.split('|');
          if (partes2.length < 2)
            throw Error('Manca la barra a la línia ' + (i + 1) + ': «' + l + '». ' +
                        'Escriu primer l\'experiment, després | i després A o D.');
          var texto = partes2[0].trim();
          var marca = partes2[1].trim().toLowerCase().charAt(0);
          if (!texto) throw Error('La línia ' + (i + 1) + ' no té text davant de la barra.');
          if (marca !== 'a' && marca !== 'd')
            throw Error('A la línia ' + (i + 1) + ' la classificació ha de ser A (aleatori) o D (determinista), no «' +
                        partes2[1].trim() + '».');
          var tuya = marca === 'a' ? 'al' : 'det';
          if (tuya === 'al') nAl++; else nDet++;
          var p = pista(texto);
          var coment;
          if (p === null) coment = insignia('sense pista automàtica', 'info') +
            ' Justifícal tu amb les tres condicions.';
          else if (p === tuya) coment = insignia('coherente', 'si') + ' Les paraules de l\'enunciat apunten en la teva mateixa direcció.';
          else { dudas++; coment = insignia('revíssal', 'avi') + ' L\'enunciat sona més a ' +
            (p === 'al' ? 'aleatorio' : 'determinista') + '. Es pot predir el resultat abans de fer-lo?'; }
          return [String(i + 1), esc(texto),
                  insignia(tuya === 'al' ? 'aleatorio' : 'determinista', tuya === 'al' ? 'si' : 'info'),
                  coment];
        });

        var recordatorio = v.ver
          ? nota('<b>Comprova cada línia amb les tres condicions:</b><ol class="ap-pasos">' +
                 '<li>' + COND[0] + '.</li><li>' + COND[1] + '.</li><li>' + COND[2] + '.</li></ol>' +
                 'Si les tres es compleixen, l\'experiment és aleatori. Si falla la tercera, és determinista.')
          : '';

        return tabla(['#', 'Experiment', 'La vostra classificació', 'Comentari'], filas) +
          kvs([['Total d\'experiments', lineas.length],
               ['Classificats com a aleatoris', nAl],
               ['Classificats com a deterministes', nDet],
               ['Marcats per a revisar', dudas]]) +
          recordatorio +
          nota('<b>Cura amb un cas molt fi.</b> «Pregunta l\'alçada a un company triat a l\'atzar» és aleatori, ' +
               'però l\'altura de cada persona és una dada fixa: l\'aleatori és el <b>mecanisme de selecció</b>. ' +
               'Aquesta distinció és la llavor del mostreig estadístic.');
      });
  };

  /* ==================================================================
     3) frecuencias — frecuencia relativa y ley de los grandes números
        (4.1.1)
     ================================================================== */
  var EXPS_FREC = {
    moneda:   { lab: 'Moneda: surt cara', p: frac(1, 2) },
    dado6:    { lab: 'Dau: surt un 6', p: frac(1, 6) },
    dadoPar:  { lab: 'Dau: surt parell', p: frac(1, 2) },
    urna:     { lab: 'Urna amb 3 vermelles i 5 blaus: surt vermella', p: frac(3, 8) },
    fabrica:  { lab: 'Control de qualitat: peça defectuosa', p: frac(11, 100) },
    ruleta:   { lab: 'Ruleta europea: surt vermell', p: frac(18, 37) }
  };

  /* Gráfico de la frecuencia relativa frente al número de repeticiones,
     con el eje horizontal en escala logarítmica: así se ve el zigzag
     inicial y la estabilización posterior. */
  function graficoLGN(puntos, p, maxN) {
    var W = 940, H = 430, ml = 96, mr = 40, mt = 40, mb = 70;
    var body = '';
    var x0 = ml, x1 = W - mr, y0 = mt, y1 = H - mb;
    var lmax = Math.max(1, Math.log(Math.max(10, maxN)) / Math.LN10);
    var pv = fVal(p);
    var yTop = Math.min(1, Math.max(pv * 2, pv + 0.25));
    function X(nn) { return x0 + (x1 - x0) * (Math.log(Math.max(1, nn)) / Math.LN10) / lmax; }
    function Y(f) { return y1 - (y1 - y0) * Math.max(0, Math.min(1, f / yTop)); }

    body += rect(x0, y0, x1 - x0, y1 - y0, '#fbfdff', '#cfd8dc', { r: 6, sw: 1.4 });
    /* rejilla horizontal */
    var k;
    for (k = 0; k <= 4; k++) {
      var fv = yTop * k / 4;
      body += line(x0, Y(fv), x1, Y(fv), '#e3ecf5', 1.2);
      body += txt(x0 - 12, Y(fv) + 7, nc(fv, 3), { anchor: 'end', size: 17, fill: '#546e7a' });
    }
    /* marcas del eje horizontal en potencias de 10 */
    for (k = 0; k <= Math.ceil(lmax); k++) {
      var nn = Math.pow(10, k);
      if (nn > Math.max(10, maxN)) break;
      body += line(X(nn), y0, X(nn), y1, '#eef3f7', 1.2);
      body += txt(X(nn), y1 + 30, bigTxt(BigInt(nn)), { size: 17, fill: '#546e7a' });
    }
    /* recta teórica */
    body += line(x0, Y(pv), x1, Y(pv), COL.rojo, 2.6, '8 6');
    body += txt(x1 - 6, Y(pv) - 12, 'P = ' + esc(fracTxt(p)) + ' = ' + nc(pv, 4),
                { anchor: 'end', size: 19, weight: 700, fill: COL.rojo });
    /* poligonal de la frecuencia relativa */
    var d = '';
    puntos.forEach(function (pt, i) { d += (i ? ' L ' : 'M ') + nc(X(pt[0]), 2).replace(',', '.') + ' ' + nc(Y(pt[1]), 2).replace(',', '.'); });
    if (d) body += S.path(d, COL.azul, 2.8);
    puntos.slice(-1).forEach(function (pt) {
      body += circle(X(pt[0]), Y(pt[1]), 7, COL.azulOsc, '#fff', 2);
    });
    body += txt((x0 + x1) / 2, H - 16, 'Nombre de repeticions N (escala logarítmica)',
                { size: 19, weight: 700, fill: COL.texto });
    body += txt(24, (y0 + y1) / 2, 'f', { size: 20, weight: 700, fill: COL.texto });
    body += txt(24, (y0 + y1) / 2 + 22, 'rel.', { size: 15, fill: '#546e7a' });
    return svgWrap(body, W, H, 'Evolució de la freqüència relativa en augmentar el nombre de repeticions',
      'La línia blava és la freqüència relativa observada; la vermella discontínua, la probabilitat teòrica.');
  }

  R.frecuencias = function (n) {
    var ctlRef = null, extraRef = null;

    function reinicia(extra) { extra.N = 0; extra.nA = 0; extra.pts = []; extra.gen = null; }

    function tanda(ctl, extra) {
      var cuantas = entero(ctl.tanda.value, 1, 200000, 'El nombre de repeticions de la tanda');
      var p = EXPS_FREC[ctl.exp.value].p;
      if (!extra.gen) {
        extra.gen = rng(entero(ctl.semilla.value, 1, 999999, 'La llavor'));
        extra.N = 0; extra.nA = 0; extra.pts = [];
      }
      var umbral = fVal(p);
      var paso = Math.max(1, Math.floor(cuantas / 120));
      for (var i = 0; i < cuantas; i++) {
        extra.N++;
        if (extra.gen() < umbral) extra.nA++;
        if (extra.N <= 20 || extra.N % paso === 0) extra.pts.push([extra.N, extra.nA / extra.N]);
      }
      if (extra.pts.length > 600) {
        var red = [];
        for (var j = 0; j < extra.pts.length; j += 2) red.push(extra.pts[j]);
        extra.pts = red;
      }
      extra.pts.push([extra.N, extra.nA / extra.N]);
    }

    var ap = shell(n,
      'Freqüència relativa i llei dels grans números',
      'La freqüència relativa d\'un esdeveniment és ' + K('f_r(A) = \\dfrac{n_A}{N}') +
      ', on ' + K('n_A') + ' és el nombre de vegades que ha ocorregut i ' + K('N') + ' el nombre de repeticions. ' +
      'Trieu un experiment, escriviu quantes repeticions que voleu fer a cada tanda (p. ex. <code>100</code>) ' +
      'i prem <b>Llançar tanda</b> tantes vegades com vulguis: les tandes es <b>acumulen</b>. ' +
      'La llavor és un nombre enter (p. ex. <code>7</code>) que fa que la simulació sigui repetible: ' +
      'amb la mateixa llavor obtindràs sempre els mateixos resultats, una cosa molt útil per a comparar en classe.',
      [
        { id: 'exp', label: 'Experiment i esdeveniment observat', type: 'select',
          options: Object.keys(EXPS_FREC).map(function (k2) { return { value: k2, label: EXPS_FREC[k2].lab }; }),
          value: 'moneda' },
        { id: 'tanda', label: 'Repeticions per tanda', type: 'number', value: 100, min: 1, max: 200000 },
        { id: 'semilla', label: 'Llavor de l\'atzar (enter)', type: 'number', value: 7, min: 1, max: 999999 },
        { type: 'boton', id: 'bLanza', label: 'Llança tanda',
          onClick: function (ctl, extra) { tanda(ctl, extra); } },
        { type: 'boton', id: 'bMil', label: 'Afegeix 1000 repeticions',
          onClick: function (ctl, extra) {
            var guarda = ctl.tanda.value; ctl.tanda.value = 1000;
            tanda(ctl, extra); ctl.tanda.value = guarda;
          } },
        { type: 'boton', id: 'bReset', label: 'Reinicia',
          onClick: function (ctl, extra) { reinicia(extra); } },
        { type: 'presets', list: [
          { label: 'Moneda, tandes de 10', apply: function (c, e) { c.exp.value = 'moneda'; c.tanda.value = 10; reinicia(e); } },
          { label: 'Dau, surt un 6', apply: function (c, e) { c.exp.value = 'dado6'; c.tanda.value = 60; reinicia(e); } },
          { label: 'Control de qualitat', apply: function (c, e) { c.exp.value = 'fabrica'; c.tanda.value = 100; reinicia(e); } },
          { label: 'Ruleta europea', apply: function (c, e) { c.exp.value = 'ruleta'; c.tanda.value = 370; reinicia(e); } }
        ] }
      ],
      function (v, ctl, extra) {
        ctlRef = ctl; extraRef = extra;
        var e = EXPS_FREC[v.exp];
        entero(v.tanda, 1, 200000, 'El nombre de repeticions de la tanda');
        entero(v.semilla, 1, 999999, 'La llavor');
        if (extra.N === undefined) reinicia(extra);
        if (!extra.N) {
          return nota('Encara no has fet cap repetició. Feu clic a <b>Llança tanda</b> per a començar a acumular dades. ' +
                      'La probabilitat teòrica d\'aquest esdeveniment és ' + K(fracTex(e.p)) + '.');
        }
        var fr = extra.nA / extra.N;
        var p = e.p, pv = fVal(p);
        var frExacta = frac(extra.nA, extra.N);
        var hitos = [10, 100, 1000, 10000, 100000];
        var filas = [];
        hitos.forEach(function (hN) {
          if (hN > extra.N) return;
          var mejor = null;
          extra.pts.forEach(function (pt) { if (pt[0] <= hN && (!mejor || pt[0] > mejor[0])) mejor = pt; });
          if (mejor) filas.push([bigTxt(BigInt(hN)), Math.round(mejor[1] * mejor[0]) + ' aprox.', nc(mejor[1], 4)]);
        });
        filas.push({ celdas: ['N = ' + bigTxt(BigInt(extra.N)) + ' (ahora)', String(extra.nA), nc(fr, 4)], clase: 'ap-hi' });

        return graficoLGN(extra.pts, p, extra.N) +
          resultado(nc(fr, 4), 'freqüència relativa observada amb N = ' + bigTxt(BigInt(extra.N))) +
          tabla(['Repeticions N', 'Casos favorables', 'Freqüència relativa'], filas) +
          kvs([['Fracció observada', fracTxt(frExacta)],
               ['Probabilitat teòrica', fracTxt(p) + ' = ' + nc(pv, 4)],
               ['Diferència', nc(Math.abs(fr - pv), 4)]]) +
          barras([['Observada', fr, nc(fr, 4), false], ['Teòrica', pv, nc(pv, 4), true]]) +
          nota('Al principi la freqüència relativa dóna salts grans; a mesura que ' + K('N') +
               ' creix s\'estabilitza al voltant d\'un valor fix. Aquest valor límit és el que diem probabilitat:' +
               KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N} = ' + fracTex(p)) +
               'Aquesta és la <b>llei dels grans nombres</b>.') +
          nota('<b>Pensament crític.</b> La llei parla de tandes <b>llargues</b>, no de la següent repetició. ' +
               'Un casino no guanya perquè encerti cada jugada, sinó perquè juga milions de vegades. ' +
               'Prova a reiniciar i fer tandes de 10: veureu que amb poques repeticions la freqüència relativa pot estar molt lluny de ' +
               K(fracTex(p)) + '.');
      });

    void ctlRef; void extraRef; return ap;
  };

  /* ==================================================================
     4) falacia — la ruleta no tiene memoria (4.1.2.1)
     ================================================================== */
  var JUEGOS_FAL = {
    ruleta: { lab: 'Ruleta europea: surt vermell', p: frac(18, 37), si: 'rojo', no: 'negre o zero' },
    moneda: { lab: 'Moneda: surt cara', p: frac(1, 2), si: 'cara', no: 'cruz' },
    dado:   { lab: 'Dau: surt un 6', p: frac(1, 6), si: 'un 6', no: 'un altre número' },
    urna:   { lab: 'Urna amb devolució: surt vermella', p: frac(3, 10), si: 'roja', no: 'no vermella' }
  };

  function potencia(p, k) {
    var r = frac(1, 1);
    for (var i = 0; i < k; i++) r = fProd(r, p);
    return r;
  }

  R.falacia = function (n) {
    shell(n,
      'La fal·làcia del jugador',
      'Acaben de sortir diverses vegades seguides el mateix resultat. Molta gent creu que «ja toca» el contrari. ' +
      'Aquí ho comprovem. Trieu el joc, escriviu quantes vegades seguides ha sortit el resultat (p. ex. <code>5</code>) ' +
      'i quantes repeticions vols simular (per exemple <code>20000</code>). ' +
      'L\'applet cerca en la simulació totes les ratxes d\'aquesta longitud i mira què va passar <b>just després</b>.',
      [
        { id: 'juego', label: 'Joc i succés', type: 'select',
          options: Object.keys(JUEGOS_FAL).map(function (k2) { return { value: k2, label: JUEGOS_FAL[k2].lab }; }),
          value: 'ruleta' },
        { id: 'racha', label: 'Veus seguides que ja ha sortit', type: 'number', value: 5, min: 1, max: 12 },
        { id: 'sim', label: 'Repeticions simulades', type: 'number', value: 20000, min: 100, max: 500000 },
        { id: 'semilla', label: 'Llavor de l\'atzar (enter)', type: 'number', value: 3, min: 1, max: 999999 },
        { type: 'presets', list: [
          { label: 'Cinc vermells seguits', apply: function (c) { c.juego.value = 'ruleta'; c.racha.value = 5; c.sim.value = 50000; } },
          { label: 'Quatre cares seguides', apply: function (c) { c.juego.value = 'moneda'; c.racha.value = 4; c.sim.value = 20000; } },
          { label: 'Dos sisos seguits', apply: function (c) { c.juego.value = 'dado'; c.racha.value = 2; c.sim.value = 60000; } },
          { label: 'Ratxa llarga: 8 cares', apply: function (c) { c.juego.value = 'moneda'; c.racha.value = 8; c.sim.value = 300000; } }
        ] }
      ],
      function (v) {
        var j = JUEGOS_FAL[v.juego];
        var k = entero(v.racha, 1, 12, 'La longitud de la ratxa');
        var N = entero(v.sim, 100, 500000, 'El nombre de repeticions simulades');
        var semilla = entero(v.semilla, 1, 999999, 'La llavor');
        var p = j.p, pv = fVal(p);

        /* Simulación: contamos qué ocurre inmediatamente después de cada
           racha de k resultados iguales al suceso observado. */
        var g = rng(semilla), racha = 0, casos = 0, siguen = 0, ultimo;
        for (var i = 0; i < N; i++) {
          ultimo = g() < pv;
          if (racha >= k) { casos++; if (ultimo) siguen++; }
          racha = ultimo ? racha + 1 : 0;
        }
        var frCond = casos ? siguen / casos : 0;

        var antes = potencia(p, k + 1);
        var pk = potencia(p, k);

        var aviso1 = casos < 30
          ? aviso('Només s\'ha trobat ' + casos + ' ratxes de longitud ' + k +
                  ' en la simulació: són poques per a fiar-se del percentatge. Augmenta les repeticions simulades.')
          : '';

        return kvs([['Ratxes de ' + k + ' encontradas', bigTxt(BigInt(casos))],
                    ['Després va sortir ' + j.si, bigTxt(BigInt(siguen))],
                    ['Freqüència relativa condicionada', nc(frCond, 4)],
                    ['Probabilitat teòrica de cada tirada', fracTxt(p) + ' = ' + nc(pv, 4)]]) +
          barras([['Després de la ratxa va sortir ' + esc(j.si), frCond, nc(frCond, 4), false],
                  ['Probabilitat de sempre', pv, nc(pv, 4), true]]) +
          aviso1 +
          bien('La proporció després de la ratxa coincideix amb la probabilitat de sempre: el joc <b>no té memòria</b>.') +
          nota('<b>Les dues preguntes que es confonen.</b>' +
               '<ol class="ap-pasos">' +
               '<li>«Quina probabilitat hi ha, <b>abans de començar</b>, que surti ' + esc(j.si) + ' ' + (k + 1) +
               ' vegades seguides?» És un producte i surt petita: ' + K('P = ' + fracTex(p) + '^{' + (k + 1) + '} = ' +
               fracTex(antes)) + ' ' + K('\\approx ' + kf(fVal(antes), 6)) + '.</li>' +
               '<li>«Ja han sortit ' + k + ' seguides. I la següent?» La resposta és ' + K(fracTex(p)) +
               ', exactament la mateixa de sempre.</li></ol>' +
               'La primera pregunta mira ' + (k + 1) + ' tirades <b>en el futur</b>; la segona mira <b>una sola</b>, ' +
               'i les ' + k + ' anteriors ja han ocorregut: la seva probabilitat ja no és ' + K(fracTex(pk)) + ', és 1.') +
          nota('<b>Per discutir.</b> Si el mateix nombre sortís 30 vegades seguides, seguiries apostant al fet que la ruleta ' +
               'no té memòria, o començaries a sospitar que la ruleta està trucada? Aquest dubte raonable és just la idea ' +
               'dels contrastos d\'hipòtesis que veuràs en el tercer trimestre.');
      });
  };

  /* ==================================================================
     5) espacioMuestral — constructor de E (4.2)
     ================================================================== */
  var BARAJA_PALOS = ['oros', 'copas', 'espadas', 'bastos'];
  var BARAJA_VAL = ['1', '2', '3', '4', '5', '6', '7', 'sota', 'caballo', 'rey'];

  function urnaComposicion(texto) {
    /* "4 R, 1 N, 2 A" -> [{k:4,c:'R'}, ...] */
    var trozos = String(texto || '').split(',').map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length; });
    if (!trozos.length)
      throw Error('Descriu l\'urna amb la quantitat i el color de cada grup, separats per comes. Exemple: 4 R, 1 N, 2 A');
    var out = [], total = 0;
    trozos.forEach(function (t) {
      var m = t.match(/^(\d+)\s*(.+)$/);
      if (!m) throw Error('No entenc «' + t + '». Escriu primer quantes boles i després el color. Exemple: 4 R');
      var k = Number(m[1]), c = m[2].trim();
      if (k < 1) throw Error('El grup "' + t + '" ha de tenir almenys una bola.');
      out.push({ k: k, c: c });
      total += k;
    });
    if (total > 40) throw Error('Usa com a molt 40 boles en total perquè la figura es llegeixi bé.');
    return out;
  }

  R.espacioMuestral = function (n) {
    shell(n,
      'Constructor d\'espais mostrals',
      'L\'espai mostral ' + K('E') + ' és el conjunt de <b>tots</b> els resultats possibles d\'un experiment aleatori, ' +
      'i cada resultat simple és un <b>succés elemental</b>. ' +
      'Tria l\'experiment en el desplegable. Per a l\'urna, descriu el seu contingut amb la quantitat i el color de cada grup ' +
      'separats per comes: <code>4 R, 1 N, 2 A</code> significa 4 vermelles, 1 negra i 2 grogues. ' +
      'Per a l\'experiment lliure, escriu els resultats separats per comes: <code>1, 2, 3, 4, 5, 6</code>. ' +
      'Canvia després «què anotes» i observa quelcom decisiu: <b>el mateix material dóna espais mostrals diferents segons la pregunta que facis</b>.',
      [
        { id: 'tipo', label: 'Experiment', type: 'select', options: [
          { value: 'moneda', label: 'Llança una moneda' },
          { value: 'dado', label: 'Llança un dau de sis cares' },
          { value: 'urna', label: 'Extreu una bola d\'una urna' },
          { value: 'baraja', label: 'Extreure una carta de la baralla espanyola (40 cartes)' },
          { value: 'quinielas', label: 'Llança un dau de quinielas (3 cares 1, 2 cares X, 1 cara 2)' },
          { value: 'libre', label: 'Experiment lliure (ho escrius tu)' }
        ], value: 'dado' },
        { id: 'urna', label: 'Contingut de l\'urna (quantitat i color)', type: 'text', value: '4 R, 1 N, 2 A' },
        { id: 'anota', label: 'Quines anotacions', type: 'select', options: [
          { value: 'grupo', label: 'Només la categoria (color de la bola, pal de la carta)' },
          { value: 'todo', label: 'L\'objecte concret (bola numerada, carta completa)' }
        ], value: 'grupo' },
        { id: 'libre', label: 'Resultats de l\'experiment lliure', type: 'text', value: 'aprovat, suspens' },
        { type: 'presets', list: [
          { label: 'Dau', apply: function (c) { c.tipo.value = 'dado'; } },
          { label: 'Urna: només color', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '4 R, 1 N, 2 A'; c.anota.value = 'grupo'; } },
          { label: 'Urna: bola concreta', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '4 R, 1 N, 2 A'; c.anota.value = 'todo'; } },
          { label: 'Baralla: pal', apply: function (c) { c.tipo.value = 'baraja'; c.anota.value = 'grupo'; } },
          { label: 'Dau de quinielas', apply: function (c) { c.tipo.value = 'quinielas'; } },
          { label: 'Boles numerades per color', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '3 B, 2 N'; c.anota.value = 'todo'; } }
        ] }
      ],
      function (v) {
        var E = [], pesos = null, comentario = '', equi = true, material = '';

        if (v.tipo === 'moneda') {
          E = ['C', 'X'];
          material = 'una moneda';
          comentario = 'C és cara i X és creu. Els dos successos elementals són equiprobables si la moneda no està trucada.';
        } else if (v.tipo === 'dado') {
          E = ['1', '2', '3', '4', '5', '6'];
          material = 'un dau de sis cares';
          comentario = 'El dau és l\'experiment aleatori de referència: sis successos elementals equiprobables.';
        } else if (v.tipo === 'quinielas') {
          E = ['1', 'X', '2'];
          pesos = [frac(3, 6), frac(2, 6), frac(1, 6)];
          equi = false;
          material = 'un dau de travesses';
          comentario = 'Encara que el dau tingui 6 cares, els resultats diferents són només 3: un resultat s\'escriu una sola vegada, ' +
                       'encara que es repeteixi en el material. Però atenció: aquí els successos elementals <b>no</b> són equiprobables.';
        } else if (v.tipo === 'urna') {
          var comp = urnaComposicion(v.urna);
          var totalBolas = comp.reduce(function (a, g) { return a + g.k; }, 0);
          material = 'una urna amb ' + totalBolas + ' bolas';
          if (v.anota === 'grupo') {
            E = comp.map(function (g) { return g.c; });
            if (E.length !== conjunto(E.join(','), 40, 'Els colors').length)
              throw Error('Heu repetit un color en la descripció de l\'urna. Junta les boles del mateix color en un sol grup.');
            pesos = comp.map(function (g) { return frac(g.k, totalBolas); });
            equi = comp.every(function (g) { return g.k === comp[0].k; });
            comentario = 'Hi ha ' + totalBolas + ' boles, però només ' + E.length + ' successos elementals, perquè hem decidit ' +
                         'anotar <b>únicament el color</b>.';
          } else {
            comp.forEach(function (g) {
              for (var i = 1; i <= g.k; i++) E.push(g.c + i);
            });
            comentario = 'Ara distingim cada bola, així que hi ha tants successos elementals com boles: ' + totalBolas +
                         '. Aquests sí que són equiprobables, i per això són els adequats per a aplicar la regla de Laplace.';
          }
        } else if (v.tipo === 'baraja') {
          material = 'una baralla espanyola de 40 cartes';
          if (v.anota === 'grupo') {
            E = BARAJA_PALOS.slice();
            pesos = [frac(10, 40), frac(10, 40), frac(10, 40), frac(10, 40)];
            comentario = 'Si només anotem el pal, hi ha 4 successos elementals i cadascun agrupa 10 cartes.';
          } else {
            BARAJA_PALOS.forEach(function (pl) {
              BARAJA_VAL.forEach(function (val) { E.push(val + ' de ' + pl); });
            });
            comentario = 'Anotant la carta completa hi ha 40 successos elementals equiprobables.';
          }
        } else {
          E = leeE(v.libre, 40, 'L\'experiment lliure');
          material = 'el teu experiment';
          comentario = 'Has descrit tu mateix l\'espai mostral. Comprova dues coses: que no falta cap resultat i que ' +
                       'cap es repeteix.';
        }

        var nE = E.length;
        var subcon = Math.pow(2, nE);
        var filas = E.map(function (x, i) {
          var p = pesos ? pesos[i] : frac(1, nE);
          return [esc(x), K(fracTex(p)), nc(fVal(p), 4), S.pct ? S.pct(fVal(p), 2) : ''];
        });
        var suma = frac(0, 1);
        E.forEach(function (x, i) { suma = fSuma(suma, pesos ? pesos[i] : frac(1, nE)); });

        return fichas(E, 'ap-in') +
          resultado(String(nE), 'successos elementals, és a dir, ' + K('|E| = ' + nE)) +
          KD('E = ' + setTex(E, E)) +
          tabla(['Succés elemental', 'Probabilitat', 'Decimal', 'Percentatge'], filas) +
          kvs([['Material de l\'experiment', material],
               ['Cardinal de E', nE],
               ['Suma de probabilitats', fracTxt(suma)],
               ['Nombre total de successos', bigTxt(BigInt(subcon)) + '  (2 elevat a ' + nE + ')']]) +
          nota(comentario) +
          (equi
            ? nota('Els esdeveniments elementals són <b>equiprobables</b>: es pot aplicar la regla de Laplace i cadascun val ' +
                   K(fracTex(frac(1, nE))) + '.')
            : aviso('Els successos elementals <b>no</b> són equiprobables. Aquí no es pot repartir la probabilitat a parts iguals ' +
                    'ni aplicar directament la regla de Laplace: cal usar la composició real de l\'experiment.')) +
          nota('<b>Conclusió que cal gravar.</b> L\'espai mostral no el determina el material de l\'experiment, ' +
               'sinó la <b>pregunta</b> que fem. Canvia «què anotes» i comprova-ho tu mateix.');
      });
  };

  /* ==================================================================
     6) arbolMuestral — el árbol como método de recuento (4.2.3.1)
     ================================================================== */
  var ESCEN_ARBOL = {
    ropa:   { et: 'R, A | V, L, C', cap: 'Camiseta (vermella o blava) i pantalons (vaquer, de lli o xandall).' },
    menu:   { et: 'P, L | P, C, H', cap: 'Primer plat (pasta o llegums) i segon (pescat, carn o ous).' },
    monedas:{ et: 'C, X | C, X | C, X', cap: 'Tres llançaments seguits d\'una moneda.' },
    dado:   { et: 'C, X | 1, 2, 3, 4, 5, 6', cap: 'Una moneda i un dau llançats alhora.' },
    urna:   { et: 'B, N, R | B, N, R', cap: 'Dues extraccions amb devolució d\'una urna amb blanca, negra i vermella.' }
  };

  R.arbolMuestral = function (n) {
    shell(n,
      'Diagrama d\'arbre per a construir E',
      'El diagrama d\'arbre dibuixa les etapes de l\'experiment una darrere d\'una altra: l\'espai mostral apareix a les ' +
      '<b>branques finals</b>. Escriu les etapes separades per la barra <code>|</code> i les opcions de cada etapa separades per comes. ' +
      'Exemple: <code>R, A | V, L, C</code> significa primera etapa amb dues opcions (R i A) i segona etapa amb tres (V, L i C). ' +
      'Fixa\'t en què el nombre de branques finals és sempre el <b>producte</b> del nombre d\'opcions de cada etapa.',
      [
        { id: 'et', label: 'Etapes i opcions (etapas con |, opciones con comas)', type: 'text', value: 'R, A | V, L, C' },
        { id: 'sep', label: 'Separador entre etapes en escriure el resultat', type: 'select',
          options: [{ value: '', label: 'Res: RV' }, { value: '-', label: 'Script: R-V' }, { value: ' ', label: 'Espai: R V' }],
          value: '' },
        { id: 'lista', label: 'Mostra a més la llista completa d\'E', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Camiseta i pantalons', apply: function (c) { c.et.value = ESCEN_ARBOL.ropa.et; } },
          { label: 'Menú del dia', apply: function (c) { c.et.value = ESCEN_ARBOL.menu.et; } },
          { label: 'Tres monedes', apply: function (c) { c.et.value = ESCEN_ARBOL.monedas.et; } },
          { label: 'Moneda i donat', apply: function (c) { c.et.value = ESCEN_ARBOL.dado.et; } },
          { label: 'Dues boles amb devolució', apply: function (c) { c.et.value = ESCEN_ARBOL.urna.et; } }
        ] }
      ],
      function (v) {
        var L = etapas(v.et, 3, 24);
        var sep = v.sep === undefined ? '' : v.sep;
        var E = producto(L, sep);
        var colores = [COL.azul, COL.rojo, COL.verde, COL.naranja];

        /* Construcción recursiva del árbol con ramas equiprobables */
        function rama(nivel, camino) {
          var nodo = { lab: nivel === 0 ? '' : camino[camino.length - 1] };
          if (nivel === L.length) { nodo.camino = camino.join(sep); return nodo; }
          nodo.hijos = L[nivel].map(function (op) {
            var hijo = rama(nivel + 1, camino.concat([op]));
            hijo.p = frac(1, L[nivel].length);
            hijo.lab = op;
            hijo.color = colores[nivel % colores.length];
            return hijo;
          });
          return nodo;
        }
        var raiz = rama(0, []);
        var fig = arbol(raiz, {
          cap: 'Cada branca final és un esdeveniment elemental. A sota de cada resultat apareix la seva probabilitat, ' +
               'i al peu es comprova que totes les branques sumen 1.',
          label: 'Arbre amb ' + E.length + ' branques finals',
          pasoX: 240, pasoY: L.length > 2 ? 54 : 64
        });

        var factores = L.map(function (op) { return op.length; });
        var totalTex = factores.join(' \\cdot ') + ' = ' + E.length;

        return fig +
          resultado(String(E.length), 'branques finals, és a dir, ' + K('|E| = ' + E.length)) +
          (v.lista ? fichas(E, 'ap-in') + KD('E = ' + setTex(E, E)) : '') +
          nota('Regla del producte: si l\'experiment té ' + L.length + ' etapes amb ' + factores.join(', ') +
               ' opcions respectivament, llavors' + KD('|E| = ' + totalTex) +
               'i, en general, per a ' + K('k') + ' etapas: ' + K('|E| = n_1 \\cdot n_2 \\cdots n_k') + '.') +
          nota('Cada esdeveniment elemental té probabilitat ' + K(fracTex(frac(1, E.length))) +
               ' perquè totes les branques són equiprobables. Aquesta és just l\'avantatge de l\'arbre: ' +
               'et dóna un espai mostral <b>fiable</b> sobre el que sí que es pot aplicar la regla de Laplace.');
      });
  };

  /* ==================================================================
     7) tablaDoble — tabla de doble entrada (4.2.3.2)
     ================================================================== */
  R.tablaDoble = function (n) {
    shell(n,
      'Taula de doble entrada per a construir E',
      'Quan l\'experiment té <b>exactament dues etapes</b>, una taula és més compacta que un arbre. ' +
      'Escriu l\'espai mostral de cada etapa amb els elements separats per comes: ' +
      'per exemple <code>C, X</code> per a la moneda i <code>1, 2, 3, 4, 5, 6</code> per al dau. ' +
      'A «ressaltar» podeu escriure un tros de text (p. ex. <code>C</code>) i l\'applet marcarà i comptarà ' +
      'totes les caselles que ho continguin, calculant la seva probabilitat exacta.',
      [
        { id: 'e1', label: 'Primera etapa (files)', type: 'text', value: 'C, X' },
        { id: 'e2', label: 'Segona etapa (columnes)', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'sep', label: 'Separador en escriure cada casella', type: 'select',
          options: [{ value: '', label: 'Res: C1' }, { value: '-', label: 'Script: C-1' }], value: '' },
        { id: 'marca', label: 'Ressalta les caselles que continguin', type: 'text', value: 'C', placeholder: 'C' },
        { type: 'presets', list: [
          { label: 'Moneda i donat', apply: function (c) { c.e1.value = 'C, X'; c.e2.value = '1, 2, 3, 4, 5, 6'; c.marca.value = 'C'; } },
          { label: 'Dos daus', apply: function (c) { c.e1.value = '1, 2, 3, 4, 5, 6'; c.e2.value = '1, 2, 3, 4, 5, 6'; c.marca.value = '6'; c.sep.value = '-'; } },
          { label: 'Dues monedes', apply: function (c) { c.e1.value = 'C, X'; c.e2.value = 'C, X'; c.marca.value = 'C'; } },
          { label: 'Dau i bola', apply: function (c) { c.e1.value = '1, 2, 3, 4, 5, 6'; c.e2.value = 'R, N'; c.marca.value = 'R'; } }
        ] }
      ],
      function (v) {
        var E1 = leeE(v.e1, 12, 'La primera etapa');
        var E2 = leeE(v.e2, 12, 'La segona etapa');
        if (E1.length * E2.length > 120)
          throw Error('La taula tindria ' + (E1.length * E2.length) + ' caselles i no es llegiria en classe. Usa etapes més curtes.');
        var sep = v.sep === undefined ? '' : v.sep;
        var marca = String(v.marca || '').trim();

        var E = [], marcadas = [];
        var filas = E1.map(function (a) {
          var celdas = [esc(a)];
          E2.forEach(function (b) {
            var cel = a + sep + b;
            E.push(cel);
            var hit = marca && cel.indexOf(marca) >= 0;
            if (hit) marcadas.push(cel);
            celdas.push(hit ? '<span class="ap-mark">' + esc(cel) + '</span>' : esc(cel));
          });
          return celdas;
        });

        var salida = '<div class="ap-tbl-wrap">' +
          tabla([''].concat(E2.map(function (b) { return esc(b); })), filas) + '</div>';

        var pMarca = '';
        if (marca) {
          var A = marcadas;
          var p = laplace(A, E);
          pMarca = fichas(A, 'ap-in2') +
            KD('P(\\text{cadires amb «' + esc(marca) + '»}) = \\dfrac{' + A.length + '}{' + E.length + '} = ' + fracFull(p)) +
            kvs([['Caselles ressaltades', A.length], ['Caselles totals', E.length]]);
          if (!A.length) pMarca += aviso('Cap casella conté «' + esc(marca) + '». És un succés impossible en aquest experiment: ' +
            K('A = \\varnothing') + ' i ' + K('P(A) = 0') + '.');
        }

        return salida +
          resultado(String(E.length), 'caselles interiors, és a dir, ' + K('|E| = ' + E1.length + ' \\cdot ' + E2.length)) +
          pMarca +
          nota('El conjunt de les caselles interiors <b>és</b> l\'espai mostral: ' +
               KD('E = E_1 \\times E_2, \\qquad |E| = |E_1| \\cdot |E_2| = ' + E1.length + ' \\cdot ' + E2.length + ' = ' + E.length) +
               'A aquesta construcció se l\'anomena <b>producte cartesià</b>, i tornarà a aparèixer en els experiments compostos.') +
          nota('Els marges de la taula són els espais mostrals simples ' + K('E_1') + ' i ' + K('E_2') +
               '; l\'interior és l\'espai mostral de l\'experiment complet. ' +
               'Aquestes mateixes taules reapareixeran en probabilitat condicionada amb el nom de <b>taules de contingència</b>.');
      });
  };

  /* ==================================================================
     8) cuentaMuestral — combinatoria cuando E no se puede dibujar
        (4.2.3.3)
     ================================================================== */
  var MODELOS = {
    VR: { lab: 'Variacions amb repetició: importa l\'ordre i es poden repetir',
          tex: function (a, b) { return 'VR_{' + a + ',' + b + '} = ' + a + '^{' + b + '}'; },
          calc: function (a, b) { return VR(a, b); },
          crit: 'Importa l\'ordre i els elements es poden repetir.' },
    V:  { lab: 'Variacions sense repetició: importa l\'ordre i no es repeteixen',
          tex: function (a, b) { return 'V_{' + a + ',' + b + '} = \\dfrac{' + a + '!}{(' + a + '-' + b + ')!}'; },
          calc: function (a, b) { return V(a, b); },
          crit: 'Importa l\'ordre i no es pot repetir cap element.' },
    P:  { lab: 'Permutacions: ordena tots els elements',
          tex: function (a) { return 'P_{' + a + '} = ' + a + '!'; },
          calc: function (a) { return fact(a); },
          crit: 'S\'ordenen tots els elements, sense deixar cap fora.' },
    C:  { lab: 'Combinacions: no importa l\'ordre i no es repeteixen',
          tex: function (a, b) { return 'C_{' + a + ',' + b + '} = \\dbinom{' + a + '}{' + b + '} = \\dfrac{' + a + '!}{' + b + '!\\,(' + a + '-' + b + ')!}'; },
          calc: function (a, b) { return C(a, b); },
          crit: 'No importa l\'ordre i no es repeteix cap element.' },
    CR: { lab: 'Combinacions amb repetició: no importa l\'ordre i sí que es repeteixen',
          tex: function (a, b) { return 'CR_{' + a + ',' + b + '} = \\dbinom{' + a + '+' + b + '-1}{' + b + '}'; },
          calc: function (a, b) { return S.CR(a, b); },
          crit: 'No importa l\'ordre i els elements es poden repetir.' }
  };

  R.cuentaMuestral = function (n) {
    shell(n,
      'Compta E amb combinatòria',
      'De vegades ' + K('|E|') + ' té milions d\'elements i només necessitem <b>explicar-ho</b>, no llistar-ho. ' +
      'Escriu quants elements diferents hi ha disponibles (<code>n</code>) i quants es trien (<code>m</code>), ' +
      'i selecciona el model. Exemple de la quiniela: <code>n = 3</code> símbols, <code>m = 14</code> caselles, ' +
      'variacions amb repetició. Abans de mirar el resultat, decideix tu dues coses: importa l\'ordre? es poden repetir?',
      [
        { id: 'modelo', label: 'Model combinatori', type: 'select',
          options: Object.keys(MODELOS).map(function (k2) { return { value: k2, label: MODELOS[k2].lab }; }),
          value: 'VR' },
        { id: 'n', label: 'n: elements disponibles', type: 'number', value: 3, min: 0, max: 400 },
        { id: 'm', label: 'm: elements que es trien', type: 'number', value: 14, min: 0, max: 400 },
        { id: 'orden', label: 'Creus que importa l\'ordre?', type: 'select',
          options: [{ value: 'si', label: 'Sí, importa l\'ordre' }, { value: 'no', label: 'No importa l\'ordre' }], value: 'si' },
        { id: 'rep', label: 'Creus que es poden repetir?', type: 'select',
          options: [{ value: 'si', label: 'Sí, es repeteixen' }, { value: 'no', label: 'No es repeteixen' }], value: 'si' },
        { type: 'presets', list: [
          { label: 'Quinzena de 14', title: '3 símbols en 14 caselles',
            apply: function (c) { c.modelo.value = 'VR'; c.n.value = 3; c.m.value = 14; c.orden.value = 'si'; c.rep.value = 'si'; } },
          { label: 'Loteria 6 de 49', title: 'No importa l\'ordre i no es repeteix',
            apply: function (c) { c.modelo.value = 'C'; c.n.value = 49; c.m.value = 6; c.orden.value = 'no'; c.rep.value = 'no'; } },
          { label: 'PIN de 4 xifres', apply: function (c) { c.modelo.value = 'VR'; c.n.value = 10; c.m.value = 4; c.orden.value = 'si'; c.rep.value = 'si'; } },
          { label: 'Nombres de 5 xifres sense repetir', apply: function (c) { c.modelo.value = 'V'; c.n.value = 9; c.m.value = 5; c.orden.value = 'si'; c.rep.value = 'no'; } },
          { label: 'Gelat de 3 sabors entre 12', apply: function (c) { c.modelo.value = 'C'; c.n.value = 12; c.m.value = 3; c.orden.value = 'no'; c.rep.value = 'no'; } },
          { label: 'Podi de 8 corredors', apply: function (c) { c.modelo.value = 'V'; c.n.value = 8; c.m.value = 3; c.orden.value = 'si'; c.rep.value = 'no'; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.n, 0, 400, 'El nombre d\'elements disponibles n');
        var mm = entero(v.m, 0, 400, 'El nombre d\'elements que es trien m');
        var mod = MODELOS[v.modelo];
        if (v.modelo === 'V' && mm > nn)
          throw Error('En les variacions sense repetició cal m ≤ n: no podeu triar ' + mm + ' elements diferents de solo ' + nn + '.');
        if (v.modelo === 'C' && mm > nn)
          throw Error('En les combinacions cal m ≤ n: no podeu triar ' + mm + ' elements diferents de solo ' + nn + '.');
        if (v.modelo === 'P' && nn > 170)
          throw Error('El factorial de ' + nn + ' és un número descomunal. Usa n ≤ 170 en aquest applet.');

        var total = mod.calc(nn, mm);
        if (total <= 0n) throw Error('Amb aquests valors no hi ha cap cas possible. Revisa n i m.');

        /* Modelo que corresponde a las respuestas del alumno */
        var suyo = v.orden === 'si' ? (v.rep === 'si' ? 'VR' : 'V') : (v.rep === 'si' ? 'CR' : 'C');
        var coincide = suyo === v.modelo || (v.modelo === 'P' && suyo === 'V' && mm === nn);

        var pUno = frac(1, 1);
        var esGrande = total > 9007199254740991n;
        var probaLinea = esGrande
          ? 'La probabilitat d\'encertar un resultat concret és ' + K('1 / ' + bigTex(total)) + ', un nombre tan petit que no cap a la pantalla.'
          : (function () {
              var f = frac(1, Number(total));
              pUno = f;
              return 'Si tots els resultats fossin equiprobables, encertar un concret tindria probabilitat ' +
                     K(fracTex(f)) + K('\\approx ' + kf(fVal(f), 10)) + '.';
            })();

        var segundos = Number(total < 1000000000000n ? total : 1000000000000n);
        var escala = '';
        if (Number.isFinite(segundos) && segundos > 100) {
          var q = segundos, u = 'segundos';
          if (q > 60) { q /= 60; u = 'minutos'; }
          if (q > 60 && u === 'minutos') { q /= 60; u = 'horas'; }
          if (q > 24 && u === 'horas') { q /= 24; u = 'días'; }
          if (q > 365 && u === 'días') { q /= 365; u = 'anys'; }
          escala = nota('<b>Per donar escala.</b> Si s\'omplen un resultat per segon, sense dormir, trigarien uns <b>' +
            nc(q, 2) + ' ' + u + '</b> a esgotar l\'espai mostral. Aquesta és la forma més honesta d\'explicar per què ' +
            '«ja em tocarà» no és una estratègia financera.');
        }

        var filasCrit = [
          ['Importa l\'ordre i es repeteixen', 'Variacions amb repetició', K('VR_{n,m} = n^m')],
          ['Importa l\'ordre i no es repeteixen', 'Variacions sense repetició', K('V_{n,m} = \\dfrac{n!}{(n-m)!}')],
          ['S\'ordenen tots', 'Permutacions', K('P_n = n!')],
          ['No importa l\'ordre i no es repeteixen', 'Combinacions', K('C_{n,m} = \\dbinom{n}{m}')],
          ['No importa l\'ordre i es repeteixen', 'Combinacions amb repetició', K('CR_{n,m} = \\dbinom{n+m-1}{m}')]
        ];

        return resultado(bigTxt(total), 'resultats possibles: ' + K('|E| = ' + bigTex(total))) +
          KD('|E| = ' + mod.tex(nn, mm) + ' = ' + bigTex(total)) +
          (coincide
            ? bien('Les dues respostes («' + (v.orden === 'si' ? 'importa l\'ordre' : 'no importa l\'ordre') + '» y «' +
                   (v.rep === 'si' ? 'es repeteixen' : 'no es repeteixen') + '») encaixen amb el model triat.')
            : aviso('Cura: amb les vostres respostes («»' + (v.orden === 'si' ? 'importa l\'ordre' : 'no importa l\'ordre') + '» y «' +
                    (v.rep === 'si' ? 'es repeteixen' : 'no es repeteixen') + '») el model adequat seria <b>' +
                    MODELOS[suyo].lab.split(':')[0] + '</b>, no el que has seleccionat. Repassa el criteri de decisió.')) +
          nota('Criteri del model triat: ' + mod.crit) +
          tabla(['Criteri', 'Model', 'Fórmula'], filasCrit) +
          nota(probaLinea) + escala +
          nota('Recorda el conveni ' + K('0! = 1') + ' i que aquestes fórmules només <b>compten</b> l\'espai mostral: ' +
               'no diuen res sobre si els seus elements són equiprobables. Això cal comprovar-ho a part.');
      });
  };

  /* ==================================================================
     9) dalembert — el error de D'Alembert (4.2.4.1)
     ================================================================== */
  R.dalembert = function (n) {
    shell(n,
      'Error de DAlembert',
      'Llançam diverses monedes alhora i comptem les cares. Un alumne escriu ' +
      K('E_{\\text{mal}} = \\{0\\text{ cares}, 1\\text{ cara}, 2\\text{ cares}\\}') +
      ' i conclou que ' + K('P(1\\text{ cara}) = 1/3') + '. És un error clàssic, i el va cometre un gran matemàtic del segle XVIII. ' +
      'Tria quantes monedes es llancen (comença per <code>2</code>) i quantes cares us interessen (p. ex. <code>1</code>). ' +
      'Compara les dues respostes i, si vols, simula molts llançaments per veure quin encerta.',
      [
        { id: 'k', label: 'Nombre de monedes', type: 'number', value: 2, min: 2, max: 5 },
        { id: 'r', label: 'Nombre de cares que s\'interessa', type: 'number', value: 1, min: 0, max: 5 },
        { id: 'sim', label: 'Llançaments simulats', type: 'number', value: 5000, min: 0, max: 200000 },
        { id: 'semilla', label: 'Llavor de l\'atzar (enter)', type: 'number', value: 11, min: 1, max: 999999 },
        { type: 'presets', list: [
          { label: 'El cas original: 2 monedes, 1 cara', apply: function (c) { c.k.value = 2; c.r.value = 1; } },
          { label: '2 monedes, 2 cares', apply: function (c) { c.k.value = 2; c.r.value = 2; } },
          { label: '3 monedes, 2 cares', apply: function (c) { c.k.value = 3; c.r.value = 2; } },
          { label: '4 monedes, 2 cares', apply: function (c) { c.k.value = 4; c.r.value = 2; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 2, 5, 'El nombre de monedes');
        var r = entero(v.r, 0, k, 'El nombre de cares');
        if (r > k) throw Error('No es pot demanar ' + r + ' cares si només llances ' + k + ' monedes.');
        var N = entero(v.sim, 0, 200000, 'El nombre de llançaments simulats');
        var semilla = entero(v.semilla, 1, 999999, 'La llavor');

        /* Espacio muestral correcto: todas las secuencias de C y X */
        var caras = [];
        for (var i = 0; i < k; i++) caras.push(['C', 'X']);
        var E = producto(caras, '');
        var A = E.filter(function (s) {
          var c = 0;
          for (var j = 0; j < s.length; j++) if (s.charAt(j) === 'C') c++;
          return c === r;
        });
        var pBien = laplace(A, E);
        var pMal = frac(1, k + 1);

        /* Árbol solo para 2 o 3 monedas: con más, la figura se satura */
        var fig = '';
        var ramaM = function (nivel, camino) {
            var nodo = { lab: nivel === 0 ? '' : camino[camino.length - 1] };
            if (nivel === k) {
              nodo.camino = camino.join('');
              nodo.color = camino.filter(function (x) { return x === 'C'; }).length === r ? COL.verde : COL.azul;
              return nodo;
            }
            nodo.hijos = ['C', 'X'].map(function (op) {
              var h = ramaM(nivel + 1, camino.concat([op]));
              h.p = frac(1, 2); h.lab = op;
              h.color = op === 'C' ? COL.azul : COL.gris;
              return h;
            });
          return nodo;
        };
        if (k <= 3) {
          fig = arbol(ramaM(0, []), {
            cap: 'Cada branca final és igual de probable: aquest és l\'espai mostral fiable.',
            label: 'Arbre de ' + k + ' monedes', pasoX: 210, pasoY: 58
          });
        }

        /* Simulación opcional */
        var simu = '';
        if (N > 0) {
          var g = rng(semilla), exitos = 0;
          for (var t = 0; t < N; t++) {
            var c2 = 0;
            for (var j2 = 0; j2 < k; j2++) if (g() < 0.5) c2++;
            if (c2 === r) exitos++;
          }
          var fr = exitos / N;
          simu = barras([
            ['Simulació (' + bigTxt(BigInt(N)) + ' lanzamientos)', fr, nc(fr, 4), false],
            ['Resposta correcta ' + esc(fracTxt(pBien)), fVal(pBien), nc(fVal(pBien), 4), true],
            ['Resposta de DAlembert ' + esc(fracTxt(pMal)), fVal(pMal), nc(fVal(pMal), 4), false]
          ]) + kvs([['Llançaments simulats', bigTxt(BigInt(N))],
                    ['Veces amb ' + r + ' cares', bigTxt(BigInt(exitos))],
                    ['Freqüència relativa', nc(fr, 4)]]);
        }

        var Emal = [];
        for (var q = 0; q <= k; q++) Emal.push(q + (q === 1 ? ' cara' : ' cares'));

        return fig +
          '<div class="ap-grid2">' +
          tarjeta('Espai mostral enganyós', fichas(Emal, 'ap-dup') +
            KD('P(' + r + '\\text{ cares}) = ' + fracTex(pMal)) +
            '<p>Té ' + (k + 1) + ' elements, però <b>no són equiprobables</b>.</p>', 'ap-card-ko') +
          tarjeta('Espai mostral fiable', fichas(E, 'ap-in') +
            KD('P(' + r + '\\text{ cares}) = \\dfrac{' + A.length + '}{' + E.length + '} = ' + fracTex(pBien)) +
            '<p>Té ' + K('2^{' + k + '} = ' + E.length) + ' branques equiprobables.</p>', 'ap-card-ok') +
          '</div>' +
          fichas(A, 'ap-in2') +
          resultado(fracTxt(pBien), 'probabilitat correcta d\'obtenir ' + r + (r === 1 ? ' cara' : ' cares')) +
          simu +
          nota('<b>On està l\'error.</b> El conjunt ' + K('\\{0, 1, \\ldots, ' + k + '\\}') +
               ' no és incorrecte com <i>descripció</i> de l\'experiment, però els seus elements no tenen la mateixa probabilitat: ' +
               'amb ' + k + ' monedes, «' + r + (r === 1 ? ' cara' : ' cares') + '" s\'aconsegueix de ' + A.length +
               ' maneres diferents i «totes cares» només d\'una.') +
          nota('La regla de Laplace ' + K('P(A) = \\dfrac{\\text{casos favorables}}{\\text{casos possibles}}') +
               ' <b>només</b> es pot aplicar quan tots els successos elementals són equiprobables. ' +
               'Per això, quan l\'experiment es realitza per etapes, l\'espai mostral fiable és sempre el de les ' +
               '<b>branques finals de l\'arbre</b>.');
      });
  };

  /* ==================================================================
     10) tresMonedas — tres monedas: E, sucesos y recuentos (4.2.4.2)
     ================================================================== */
  R.tresMonedas = function (n) {
    shell(n,
      'Tres monedes: recompte per nombre de cares',
      'Llançam diverses monedes i anotem la seqüència completa de cares (C) i creus (X). ' +
      'Trieu el nombre de monedes (comença per <code>3</code>) i el nombre de cares que voleu estudiar (p. ex. <code>2</code>). ' +
      'Marca «agrupa» per a veure com es reparteixen les branques segons quantes cares surten: aquest repartiment són, sense més, ' +
      'els números combinatoris.',
      [
        { id: 'k', label: 'Nombre de monedes', type: 'range', value: 3, min: 1, max: 6, step: 1 },
        { id: 'r', label: 'Nombre de cares que s\'interessa', type: 'number', value: 2, min: 0, max: 6 },
        { id: 'agrupa', label: 'Agrupa les branques per nombre de cares', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Tres monedes, 2 cares', apply: function (c) { c.k.value = 3; c.r.value = 2; } },
          { label: 'Tres monedes, 3 cares', apply: function (c) { c.k.value = 3; c.r.value = 3; } },
          { label: 'Dues monedes, 1 cara', apply: function (c) { c.k.value = 2; c.r.value = 1; } },
          { label: 'Cinc monedes, 3 cares', apply: function (c) { c.k.value = 5; c.r.value = 3; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 1, 6, 'El nombre de monedes');
        var r = entero(v.r, 0, 6, 'El nombre de cares');
        if (r > k) throw Error('Amb ' + k + ' monedes no pots obtenir ' + r + ' cares. Baixa el nombre de cares o puja el de monedes.');

        var listas = [];
        for (var i = 0; i < k; i++) listas.push(['C', 'X']);
        var E = producto(listas, '');
        function cuentaC(s) { var c = 0; for (var j = 0; j < s.length; j++) if (s.charAt(j) === 'C') c++; return c; }
        var A = E.filter(function (s) { return cuentaC(s) === r; });
        var p = laplace(A, E);

        var filas = [], suma = 0, sumaP = frac(0, 1);
        for (var q = 0; q <= k; q++) {
          var grupo = E.filter(function (s) { return cuentaC(s) === q; });
          var pq = laplace(grupo, E);
          suma += grupo.length;
          sumaP = fSuma(sumaP, pq);
          filas.push({
            celdas: [q + (q === 1 ? ' cara' : ' cares'),
                     K('\\dbinom{' + k + '}{' + q + '} = ' + bigTxt(C(k, q))),
                     grupo.join(', '),
                     K(fracTex(pq))],
            clase: q === r ? 'ap-hi' : ''
          });
        }
        filas.push({ celdas: ['Total', K('2^{' + k + '} = ' + E.length), String(suma) + ' ramas', K(fracTex(sumaP))], clase: 'ap-tot' });

        return fichas(E, 'ap-in') +
          KD('E = ' + setTex(E, E) + ', \\qquad |E| = 2^{' + k + '} = ' + E.length) +
          (v.agrupa ? tabla(['Descripció', 'Nombre de branques', 'Branques concretes', 'Probabilitat'], filas) : '') +
          fichas(A, 'ap-in2') +
          resultado(fracTxt(p), 'probabilitat d\'obtenir exactament ' + r + (r === 1 ? ' cara' : ' cares')) +
          KD('P(' + r + '\\text{ cares}) = \\dfrac{\\dbinom{' + k + '}{' + r + '}}{2^{' + k + '}} = \\dfrac{' +
             bigTxt(C(k, r)) + '}{' + E.length + '} = ' + fracFull(p)) +
          nota('La descripció «' + Array.apply(null, new Array(k + 1)).map(function (x, i2) {
                 return i2 + (i2 === 1 ? ' cara' : ' cares'); }).join(', ') +
               'és vàlida com a redacció, però té només ' + (k + 1) + ' elements <b>no equiprobables</b>. ' +
               'L\'espai mostral equiprobable té ' + K('2^{' + k + '} = ' + E.length) + ' elements.') +
          nota('Mira la columna del nombre de branques: ' +
               (function () { var L = []; for (var q3 = 0; q3 <= k; q3++) L.push(bigTxt(C(k, q3))); return L.join(' + '); })() +
               ' = ' + E.length + '. Acabeu de reconstruir els <b>nombres combinatoris</b> i una fila del triangle Pascal. ' +
               'Amb ells estàs a un sol pas de la distribució binomial.');
      });
  };

  /* ==================================================================
     11) devolucion — con y sin devolución (4.2.4.3)
     ================================================================== */
  R.devolucion = function (n) {
    shell(n,
      'Amb devolució i sense devolució',
      'En una urna hi ha boles diferents i extraiem diverses <b>anotant l\'ordre</b>. ' +
      'Escriu les boles separades per comes (p. ex. <code>B, N, R</code> per a blanc, negre i vermell) ' +
      'i quantes extraccions fas (per exemple <code>2</code>). ' +
      'L\'applet construeix <b>els dos</b> espais mostrals alhora per a veure exactament quins elements desapareixen ' +
      'quan la bola no es retorna.',
      [
        { id: 'bolas', label: 'Boles de l\'urna (separades per comes)', type: 'text', value: 'B, N, R' },
        { id: 'm', label: 'Nombre d\'extraccions', type: 'number', value: 2, min: 1, max: 4 },
        { id: 'cual', label: 'Espai que voleu destacar', type: 'select', options: [
          { value: 'con', label: 'Amb retorn (es retorna la bola)' },
          { value: 'sin', label: 'Sense devolució (la bola no torna)' }
        ], value: 'con' },
        { type: 'presets', list: [
          { label: 'Tres boles, dues extraccions', apply: function (c) { c.bolas.value = 'B, N, R'; c.m.value = 2; } },
          { label: 'Quatre boles, dues extraccions', apply: function (c) { c.bolas.value = 'B, N, R, V'; c.m.value = 2; } },
          { label: 'Tres boles, tres extraccions', apply: function (c) { c.bolas.value = 'B, N, R'; c.m.value = 3; } },
          { label: 'Dues boles, tres extraccions', apply: function (c) { c.bolas.value = 'B, N'; c.m.value = 3; } }
        ] }
      ],
      function (v) {
        var B = leeE(v.bolas, 6, 'Les boles de l\'urna');
        var m = entero(v.m, 1, 4, 'El nombre d\'extraccions');
        if (Math.pow(B.length, m) > 64)
          throw Error('Amb ' + B.length + ' boles i ' + m + ' extraccions hi hauria ' + Math.pow(B.length, m) +
                      ' resultats: massa per a llistar-los en classe. Redueix les boles o les extraccions.');

        /* Generamos las tuplas como listas de bolas: así detectamos las
           repeticiones sin depender de cómo se escriba cada etiqueta. */
        var tuplas = [[]];
        for (var i = 0; i < m; i++) {
          var nuevas = [];
          tuplas.forEach(function (t) {
            B.forEach(function (b) { nuevas.push(t.concat([b])); });
          });
          tuplas = nuevas;
        }
        var Econ = tuplas.map(function (t) { return t.join(''); });
        var Esin = tuplas.filter(function (t) {
          var vistos = {}, ok = true;
          t.forEach(function (b) { if (vistos[b]) ok = false; vistos[b] = 1; });
          return ok;
        }).map(function (t) { return t.join(''); });
        var perdidos = D(Econ, Esin);

        var repetidos = m > B.length;
        var cardCon = Math.pow(B.length, m);
        var cardSin = repetidos ? 0 : Number(V(B.length, m));

        var destaca = v.cual === 'con';
        var pElemCon = frac(1, cardCon);
        var pElemSin = cardSin ? frac(1, cardSin) : null;

        return '<div class="ap-grid2">' +
          tarjeta('Amb devolució', fichas(Econ, destaca ? 'ap-in' : '') +
            KD('|E| = VR_{' + B.length + ',' + m + '} = ' + B.length + '^{' + m + '} = ' + cardCon) +
            '<p>Cada resultat té probabilitat ' + K(fracTex(pElemCon)) + '.</p>',
            destaca ? 'ap-card-ok' : '') +
          tarjeta('Sense devolució', fichas(Esin, destaca ? '' : 'ap-in') +
            (repetidos
              ? '<p>És impossible: no pots treure ' + m + ' boles diferents d\'una urna amb ' + B.length + '.</p>'
              : KD('|E| = V_{' + B.length + ',' + m + '} = \\dfrac{' + B.length + '!}{(' + B.length + '-' + m + ')!} = ' + cardSin) +
                '<p>Cada resultat té probabilitat ' + K(fracTex(pElemSin)) + '.</p>'),
            destaca ? '' : 'ap-card-ok') +
          '</div>' +
          resultado(cardCon + ' enfront de ' + cardSin, 'resultats amb devolució enfront de sense devolució') +
          tarjeta('Resultats que desapareixen en no retornar la bola',
            fichas(perdidos, 'ap-out') +
            '<p>Són exactament els que repeteixen alguna bola: ' + perdidos.length + ' de els ' + cardCon + '.</p>', 'ap-card-avi') +
          nota('L\'enunciat canvia dues paraules i l\'espai mostral perd ' + perdidos.length + ' elements. ' +
               '«Amb devolució / sense devolució» és la informació més fàcil de passar per alt en llegir un problema, ' +
               'i és exactament el que distingirà els successos <b>independents</b> dels <b>dependents</b>.') +
          nota('Fixa\'t en el detall: en els dos casos anotem el <b>ordre</b>, així que BN i NB són resultats diferents. ' +
               'Si l\'enunciat digués «s\'extreuen dues boles alhora», l\'ordre ja no comptaria i caldria usar combinacions.');
      });
  };

  /* ==================================================================
     12) tiposSuceso — los cinco tipos fundamentales (4.3.1)
     ================================================================== */
  function clasificaSuceso(A, E) {
    if (!A.length) return 'imposible';
    if (A.length === E.length) return 'seguro';
    return A.length === 1 ? 'elemental' : 'compuesto';
  }
  var NOMBRE_TIPO = {
    elemental: 'Elemental', compuesto: 'Compost',
    seguro: 'Assegurança', imposible: 'Impossible'
  };

  R.tiposSuceso = function (n) {
    shell(n,
      'Els cinc tipus de succés',
      'Un <b>succès</b> és qualsevol subconjunt de l\'espai mostral. Escriu primer ' + K('E') +
      ' i després el succés ' + K('A') + ', sempre amb els elements separats per comes. ' +
      'Exemple: ' + K('E') + ' = <code>1, 2, 3, 4, 5, 6</code> y ' + K('A') + ' = <code>2, 4, 6</code>. ' +
      'Per a escriure l\'esdeveniment impossible, deixeu la casella de selecció ' + K('A') + ' buida. ' +
      'Abans de mirar el resultat, tria en el desplegable quin tipus creus que és.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'A', label: 'No s\'ha pogut succeir (vacío = esdeveniment', type: 'text', value: '2, 4, 6' },
        { id: 'tipo', label: 'Tu creus que A és...', type: 'select', options: [
          { value: 'elemental', label: 'Elemental (un sol element)' },
          { value: 'compuesto', label: 'Compost (dos o més elements)' },
          { value: 'seguro', label: 'Assegurança (coincideix amb E)' },
          { value: 'imposible', label: 'Impossible (és el conjunt buit)' }
        ], value: 'compuesto' },
        { type: 'presets', list: [
          { label: 'Surt del parell', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '2, 4, 6'; } },
          { label: 'Surt d\'un 4', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '4'; } },
          { label: 'Surt menor que 7', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3, 4, 5, 6'; } },
          { label: 'Surt d\'un 9', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = ''; } },
          { label: 'Moneda: surt cara', apply: function (c) { c.E.value = 'C, X'; c.A.value = 'C'; } },
          { label: 'Darrera xifra parell', apply: function (c) { c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.A.value = '0, 2, 4, 6, 8'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 30, 'L\'espai mostral E');
        var A = leeSuceso(v.A, E, 'El succés A');
        var Ac = Co(E, A);
        var tipo = clasificaSuceso(A, E);
        var acierto = tipo === v.tipo;

        var union = U(A, Ac), inter = I(A, Ac), doble = Co(E, Ac);
        var pA = laplace(A, E), pAc = laplace(Ac, E);

        var filas = [
          ['Elemental', 'Format per un sol element d\'E', K('\\{x\\} \\subseteq E'),
            insignia(tipo === 'elemental' ? 'és aquest' : 'no', tipo === 'elemental' ? 'si' : 'info')],
          ['Compost', 'Format per dos o més successos elementals', K('|A| \\ge 2'),
            insignia(tipo === 'compuesto' ? 'és aquest' : 'no', tipo === 'compuesto' ? 'si' : 'info')],
          ['Assegurança', 'Ocorre sempre; coincideix amb E', K('E'),
            insignia(tipo === 'seguro' ? 'és aquest' : 'no', tipo === 'seguro' ? 'si' : 'info')],
          ['Impossible', 'No ocorre mai; és el conjunt buit', K('\\varnothing'),
            insignia(tipo === 'imposible' ? 'és aquest' : 'no', tipo === 'imposible' ? 'si' : 'info')],
          ['Contrari', 'Tots els elements d\'E que no estan en A', K('\\overline{A} = E - A'),
            K(setTex(Ac, E))]
        ];

        var fig = venn({ n: 2, pinta: ['a'], color: COL.azulClaro,
          A: A, B: Ac, E: E, nombres: ['A', '~A'],
          cap: 'El rectangle és sempre E. El succés A i el seu contrari cobreixen tot E i no se solapen.',
          label: 'Diagrama de Venn d\'A i el seu contrari' });

        return fig +
          (acierto
            ? bien('Correcte: ' + K('A') + ' és un succés <b>' + NOMBRE_TIPO[tipo].toLowerCase() + '</b>.')
            : aviso('No és aquesta. Amb ' + A.length + (A.length === 1 ? ' element' : ' elements') + ' de els ' + E.length +
                    ' de ' + K('E') + ', el succés ' + K('A') + ' es <b>' + NOMBRE_TIPO[tipo].toLowerCase() + '</b>.')) +
          tabla(['Tipus', 'Definició', 'Notació', 'El vostre esdeveniment A'], filas) +
          KD('E = ' + setTex(E, E) + ', \\quad A = ' + setTex(A, E) + ', \\quad \\overline{A} = ' + setTex(Ac, E)) +
          kvs([['Cardinal de E', E.length], ['Cardinal de A', A.length],
               ['P(A)', fracTxt(pA)], ['P(contrari de A)', fracTxt(pAc)]]) +
          tabla(['Propietat del contrari', 'Càlcul amb les vostres dades', 'Es compleix?'], [
            [K('\\overline{A} = E - A'), K(setTex(Ac, E)), insignia('sí', 'si')],
            [K('A \\cup \\overline{A} = E'), K(setTex(union, E)), insignia(igual(union, E) ? 'sí' : 'no', igual(union, E) ? 'si' : 'no')],
            [K('A \\cap \\overline{A} = \\varnothing'), K(setTex(inter, E)), insignia(inter.length ? 'no' : 'sí', inter.length ? 'no' : 'si')],
            [K('\\overline{\\overline{A}} = A'), K(setTex(doble, E)), insignia(igual(doble, A) ? 'sí' : 'no', igual(doble, A) ? 'si' : 'no')],
            [K('P(A) + P(\\overline{A}) = 1'), K(fracTex(pA) + ' + ' + fracTex(pAc) + ' = ' + fracTex(fSuma(pA, pAc))),
              insignia(fIgual(fSuma(pA, pAc), frac(1, 1)) ? 'sí' : 'no', fIgual(fSuma(pA, pAc), frac(1, 1)) ? 'si' : 'no')]
          ]) +
          nota('Un esdeveniment i el seu contrari <b>cobreixen tot</b> l\'espai mostral i <b>no se solapen</b> en res. ' +
               'Aquesta parella de propietats és la que farà funcionar el teorema de la probabilitat total.') +
          nota('El succés contrari apareix escrit de quatre formes diferents i convé reconèixer-les totes: ' +
               K('\\overline{A} = A^{c} = A\' = E - A') + '.');
      });
  };

  /* ==================================================================
     13) vennTipos — las cuatro imágenes que hay que grabar (4.3.2)
     ================================================================== */
  var SITUACIONES = {
    contrario:     { lab: 'Un succés i el seu contrari', E: '1, 2, 3, 4, 5, 6', A: '1, 5', B: '2, 3, 4, 6' },
    incompatibles: { lab: 'Successos incompatibles (disjunts)', E: '1, 2, 3, 4, 5, 6', A: '1, 3', B: '2' },
    compatibles:   { lab: 'Successos compatibles', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3', B: '2, 4, 6' },
    inclusion:     { lab: 'Inclusió de successos', E: '1, 2, 3, 4, 5, 6', A: '3, 6', B: '1, 3, 4, 6' }
  };
  var REGIONES = [
    { value: 'A', label: 'A', pinta: ['a', 'ab'] },
    { value: 'B', label: 'B', pinta: ['b', 'ab'] },
    { value: 'AB', label: 'A ∩ B (els dos alhora)', pinta: ['ab'] },
    { value: 'AuB', label: 'A ∪ B (almenys un)', pinta: ['a', 'ab', 'b'] },
    { value: 'noA', label: 'Contrari de A', pinta: ['b', 'out'] },
    { value: 'soloA', label: 'Només A (A però no B)', pinta: ['a'] },
    { value: 'nada', label: 'Sense pintar res', pinta: [] }
  ];

  R.vennTipos = function (n) {
    shell(n,
      'Els tipus d\'esdeveniments en un diagrama de Venn',
      'El rectangle representa sempre l\'espai mostral ' + K('E') + ' i cada succés és una regió interior. ' +
      'Escriu ' + K('E') + ', ' + K('A') + ' i ' + K('B') + ' amb els elements separats per comes ' +
      '(per exemple ' + K('E') + ' = <code>1, 2, 3, 4, 5, 6</code>, ' + K('A') + ' = <code>1, 2, 3</code>, ' +
      K('B') + ' = <code>2, 4, 6</code>) i tria quina regió vols pintar. ' +
      'Els botons d\'escenari carreguen les quatre imatges clàssiques que convé tenir gravades.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'A', label: 'Succes A', type: 'text', value: '1, 2, 3' },
        { id: 'B', label: 'Success B', type: 'text', value: '2, 4, 6' },
        { id: 'reg', label: 'Regió que vols pintar', type: 'select',
          options: REGIONES.map(function (r) { return { value: r.value, label: r.label }; }), value: 'AB' },
        { id: 'nums', label: 'Escriu els elements dins de les regions', type: 'check', value: true },
        { type: 'presets', list: Object.keys(SITUACIONES).map(function (k2) {
            return { label: SITUACIONES[k2].lab, apply: function (c) {
              c.E.value = SITUACIONES[k2].E; c.A.value = SITUACIONES[k2].A; c.B.value = SITUACIONES[k2].B;
            } };
          }) }
      ],
      function (v) {
        var E = leeE(v.E, 24, 'L\'espai mostral E');
        var A = leeSuceso(v.A, E, 'El succés A');
        var B = leeSuceso(v.B, E, 'El succés B');
        var reg = REGIONES.filter(function (r) { return r.value === v.reg; })[0] || REGIONES[2];

        var inter = I(A, B), union = U(A, B);
        var disj = inter.length === 0;
        var compl = disj && igual(union, E);
        var incAB = subset(A, B), incBA = subset(B, A);

        var cual = compl ? 'contrario'
          : disj ? 'incompatibles'
          : (incAB || incBA) ? 'inclusion' : 'compatibles';

        var fig = venn({
          n: 2, pinta: reg.pinta, color: COL.azulClaro,
          A: A, B: B, E: v.nums ? E : null, nombres: ['A', 'B'],
          cap: 'Regió pintada: ' + esc(reg.label) + '. El rectangle sencer és E.',
          label: 'Diagrama de Venn d\'A i B amb la regió ' + reg.label
        });

        var descripciones = {
          contrario: 'A i B són <b>complementaris</b>: no se solapen i entre els dos cobreixen tot E. Per tant ' +
                     K('B = \\overline{A}') + '.',
          incompatibles: 'A i B són <b>incompatibles</b> (disjunts): ' + K('A \\cap B = \\varnothing') +
                     '. No poden ocórrer alhora, però <b>no</b> cobreixen tot E, així que no són complementaris.',
          compatibles: 'A i B són <b>compatibles</b>: comparteixen els elements ' + esc(inter.join(', ')) +
                     ', així que poden ocórrer simultàniament.',
          inclusion: 'Hi ha <b>inclusió</b>: ' + (incAB ? K('A \\subset B') : K('B \\subset A')) +
                     '. Sempre que ocorre el petit, ocorre també el gran.'
        };

        var filasP = [
          [K('P(A)'), K(fracTex(laplace(A, E))), String(A.length) + ' de ' + E.length],
          [K('P(B)'), K(fracTex(laplace(B, E))), String(B.length) + ' de ' + E.length],
          [K('P(A \\cap B)'), K(fracTex(laplace(inter, E))), String(inter.length) + ' de ' + E.length],
          [K('P(A \\cup B)'), K(fracTex(laplace(union, E))), String(union.length) + ' de ' + E.length]
        ];

        return fig +
          tarjeta('Situació detectada: ' + SITUACIONES[cual].lab, '<p>' + descripciones[cual] + '</p>',
            cual === 'compatibles' ? '' : 'ap-card-ok') +
          KD('A = ' + setTex(A, E) + ', \\quad B = ' + setTex(B, E) + ', \\quad A \\cap B = ' + setTex(inter, E) +
             ', \\quad A \\cup B = ' + setTex(union, E)) +
          tabla(['Probabilitat', 'Valor exacte', 'Casos'], filasP) +
          ((incAB || incBA)
            ? nota('Lectura probabilística de la inclusió: si ' + (incAB ? K('A \\subset B') : K('B \\subset A')) +
                   ', entonces ' + (incAB ? K('P(A) \\le P(B)') : K('P(B) \\le P(A)')) +
                   '. El succés més gran és «més fàcil».')
            : '') +
          nota('Canvia la regió pintada i observa quins elements queden dins. Les quatre imatges clàssiques són: ' +
               'un succés i el seu contrari, dos successos incompatibles, dos successos compatibles i la inclusió. ' +
               'Interioritza ara que «E = rectángulo» i «esdeveniment = región interior» us estalviarà moltíssims errors després.');
      });
  };

  /* ==================================================================
     14) relaciones — compatibles, complementarios, inclusión (4.3.3)
     ================================================================== */
  R.relaciones = function (n) {
    shell(n,
      'Relacions entre successos',
      'Escriu ' + K('E') + ' i dos o tres successos, sempre amb els elements separats per comes. ' +
      'Exemple del sorteig de loteria en el qual només mirem l\'última xifra: ' + K('E') + ' = <code>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</code>, ' +
      K('A') + ' = <code>0, 1, 2, 3</code> (menor que 4), ' + K('B') + ' = <code>0, 2, 4, 6, 8</code> (parell) i ' +
      K('C') + ' = <code>6, 7, 8, 9</code> (major que 5). ' +
      'Deixa ' + K('C') + ' buit si només vols estudiar dos successos. ' +
      'L\'applet analitza totes les parelles i et diu si són compatibles, incompatibles, complementàries o si hi ha inclusió.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9' },
        { id: 'A', label: 'Succes A', type: 'text', value: '0, 1, 2, 3' },
        { id: 'B', label: 'Success B', type: 'text', value: '0, 2, 4, 6, 8' },
        { id: 'C', label: 'Succes C (opcional)', type: 'text', value: '6, 7, 8, 9' },
        { type: 'presets', list: [
          { label: 'Darrera xifra de la loteria', apply: function (c) {
            c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.A.value = '0, 1, 2, 3'; c.B.value = '0, 2, 4, 6, 8'; c.C.value = '6, 7, 8, 9'; } },
          { label: 'Atès: A, B i C del llibre', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3'; c.B.value = '1, 3, 5'; c.C.value = '2, 4, 6'; } },
          { label: 'Complementaris: parell i senar', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '2, 4, 6'; c.B.value = '1, 3, 5'; c.C.value = ''; } },
          { label: 'Inclusió: D dins de A', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3'; c.B.value = '1, 3'; c.C.value = ''; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 24, 'L\'espai mostral E');
        var A = leeSuceso(v.A, E, 'El succés A');
        var B = leeSuceso(v.B, E, 'El succés B');
        var Cs = String(v.C || '').trim() ? leeSuceso(v.C, E, 'El succés C') : null;
        if (!A.length && !B.length) throw Error('Escriu almenys un esdeveniment amb elements. Exemple d\'A: 1, 2, 3');

        var sucesos = [['A', A], ['B', B]];
        if (Cs) sucesos.push(['C', Cs]);

        var parejas = [];
        for (var i = 0; i < sucesos.length; i++) {
          for (var j = i + 1; j < sucesos.length; j++) parejas.push([sucesos[i], sucesos[j]]);
        }

        var filas = parejas.map(function (par) {
          var X = par[0], Y = par[1];
          var inter = I(X[1], Y[1]), union = U(X[1], Y[1]);
          var disj = inter.length === 0;
          var compl = disj && igual(union, E);
          var inc = subset(X[1], Y[1]) ? X[0] + ' ⊂ ' + Y[0]
                  : subset(Y[1], X[1]) ? Y[0] + ' ⊂ ' + X[0] : '—';
          var etiqueta = compl ? insignia('complementarios', 'si')
            : disj ? insignia('incompatibles', 'avi') : insignia('compatibles', 'info');
          return [X[0] + ' i ' + Y[0], K(setTex(inter, E)), K(setTex(union, E)), etiqueta, inc];
        });

        var filasTipo = sucesos.map(function (s) {
          var t = clasificaSuceso(s[1], E);
          return [s[0], K(setTex(s[1], E)), String(s[1].length), NOMBRE_TIPO[t],
                  K(fracTex(laplace(s[1], E))), K(setTex(Co(E, s[1]), E))];
        });

        var fig = venn({
          n: Cs ? 3 : 2, pinta: [], A: A, B: B, C: Cs || [], E: E,
          nombres: ['A', 'B', 'C'],
          cap: 'Cada element d\'E apareix escrit a la regió que li correspon.',
          label: 'Diagrama de Venn amb els esdeveniments definits'
        });

        var comentarios = [];
        parejas.forEach(function (par) {
          var X = par[0], Y = par[1];
          var inter = I(X[1], Y[1]);
          if (!inter.length && igual(U(X[1], Y[1]), E))
            comentarios.push(X[0] + ' i ' + Y[0] + ' són complementaris: a més de no solapar-se, entre els dos cobreixen tot ' + K('E') + '.');
          else if (!inter.length)
            comentarios.push(X[0] + ' i ' + Y[0] + ' són incompatibles, però <b>no</b> complementaris: la seva unió és ' +
              K(setTex(U(X[1], Y[1]), E)) + ', que no és ' + K('E') + '.');
          else
            comentarios.push(X[0] + ' i ' + Y[0] + ' són compatibles: comparteixen ' + K(setTex(inter, E)) + '.');
        });

        return fig +
          tabla(['Succes', 'Conjunt', 'Cardinal', 'Tipus', 'Probabilitat', 'Contrari'], filasTipo) +
          tabla(['Parella', 'Intersecació', 'Unió', 'Relació', 'Inclusió'], filas) +
          nota('<ul><li>' + comentarios.join('</li><li>') + '</li></ul>') +
          nota('<b>Incompatible i complementari no són el mateix.</b> En llançar un dau, ' + K('A = \\{1,3\\}') + ' i ' +
               K('B = \\{2\\}') + ' són incompatibles, però no complementaris, perquè ' + K('A \\cup B = \\{1,2,3\\} \\ne E') + '. ' +
               'Complementari és un cas particular, més fort, d\'incomptable.') +
          nota('<b>I ull amb una altra confusió, la més cara del tema.</b> Incompatible no significa independent: ' +
               'incompatible és una propietat de <b>conjunts</b> (no se solapen), mentre que independent serà una propietat ' +
               'de <b>probabilitats</b>. De fet, si A i B són incompatibles i ocorre A, saps amb certesa que B no ha ocorregut: ' +
               'això és la màxima dependència possible.');
      });
  };

  /* ==================================================================
     15) partesE — el espacio de sucesos y 2 elevado a n (4.3.4)
     ================================================================== */
  R.partesE = function (n) {
    shell(n,
      'Espai de successos: per què són 2 elevat a n',
      'El conjunt de <b>tots</b> els esdeveniments d\'un experiment s\'anomena espai d\'esdeveniments i s\'escriu ' + K('\\mathcal{P}(E)') + '. ' +
      'Escriu l\'espai mostral amb els elements separats per comes, per exemple <code>C, X</code> o <code>1, 2, 3, 4, 5, 6</code>. ' +
      'L\'applet llista tots els subconjunts agrupats per grandària i comprova el recompte amb els nombres combinatoris. ' +
      'Amb més de 10 elements ja no es llisten: només s\'expliquen.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: 'C, X' },
        { id: 'ver', label: 'Mostra la llista completa de subconjunts', type: 'check', value: true },
        { id: 'tam', label: 'Destaca els esdeveniments amb aquest nombre d\'elements (-1 = ninguno)', type: 'number', value: -1, min: -1, max: 12 },
        { type: 'presets', list: [
          { label: 'Moneda (n = 2)', apply: function (c) { c.E.value = 'C, X'; } },
          { label: 'Dau (n = 6)', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; } },
          { label: 'Fruteria (n = 4)', apply: function (c) { c.E.value = 'N, M, P, C'; } },
          { label: 'Cinc colors (n = 5)', apply: function (c) { c.E.value = 'vermell, blau, verd, blanc, negre'; } },
          { label: 'Darrera xifra (n = 10)', apply: function (c) { c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.ver.value = false; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 20, 'L\'espai mostral E');
        var nE = E.length;
        if (nE > 16) throw Error('Amb ' + nE + ' elements el recompte se surt del raonable en classe. Usa com a molt 16.');
        var destaca = entero(v.tam, -1, 16, 'La mida destacada');
        var total = Math.pow(2, nE);

        var filas = [], sumaTex = [], suma = 0n;
        for (var k = 0; k <= nE; k++) {
          var cuantos = C(nE, k);
          suma += cuantos;
          sumaTex.push(bigTxt(cuantos));
          var nombre = k === 0 ? 'El succés impossible'
            : k === 1 ? 'Successos elementals'
            : k === nE ? 'El succés segur (E)' : 'Successos amb ' + k + ' elements';
          filas.push({ celdas: [nombre, K('\\dbinom{' + nE + '}{' + k + '} = ' + bigTxt(cuantos)),
                                String(k) + ' element' + (k === 1 ? '' : 's')],
                       clase: k === destaca ? 'ap-hi' : '' });
        }
        filas.push({ celdas: ['Total', K('2^{' + nE + '} = ' + bigTxt(BigInt(total))), 'tots els successos'], clase: 'ap-tot' });

        var listado = '';
        if (v.ver) {
          if (nE > 10) {
            listado = aviso('Amb ' + nE + ' elements hi hauria ' + bigTxt(BigInt(total)) +
                            ' subconjunts: massa per a llistar-los. Desmarca la casella o usa un E més petit.');
          } else {
            var P = partes(E, 1200);
            var bloques = '';
            for (var t = 0; t <= nE; t++) {
              var grupo = P.lista.filter(function (s) { return s.length === t; });
              if (!grupo.length) continue;
              bloques += '<p><b>' + grupo.length + ' succés' + (grupo.length === 1 ? '' : 's') + ' amb ' + t +
                ' element' + (t === 1 ? '' : 's') + ':</b></p>' +
                fichas(grupo.map(function (s) { return setTxt(s, E); }), t === destaca ? 'ap-in2' : 'ap-in');
            }
            listado = bloques;
          }
        }

        return resultado(bigTxt(BigInt(total)), 'successos diferents, és a dir, ' + K('|\\mathcal{P}(E)| = 2^{' + nE + '}')) +
          KD('|\\mathcal{P}(E)| = 2^{|E|} = 2^{' + nE + '} = ' + bigTxt(BigInt(total))) +
          tabla(['Grup', 'Quants hi ha', 'Mida'], filas) +
          listado +
          nota('<b>Per què surt ' + K('2^n') + '.</b> Per a construir un subconjunt recorrem els ' + nE +
               ' elements i prenem per cadascun una decisió binària: «ho fico» o «no ho fico». ' +
               'Son ' + nE + ' decisions independents amb 2 opcions cadascuna, així que per la regla del producte surten ' +
               K('2^{' + nE + '}') + ' subconjunts. I no oblides que entre ells estan sempre ' + K('\\varnothing') +
               ' i el propi ' + K('E') + '.') +
          nota('Comprovació amb combinatòria: ' + KD('\\sum_{k=0}^{' + nE + '} \\dbinom{' + nE + '}{k} = ' +
               sumaTex.join(' + ') + ' = ' + bigTxt(suma) + ' = 2^{' + nE + '}')) +
          nota('Resulta sorprenent: amb només ' + nE + ' resultats possibles es poden formular ' + bigTxt(BigInt(total)) +
               ' preguntes diferents sobre l\'experiment.');
      });
  };

  /* ==================================================================
     16) trampaElemental — el tipo no depende de la redacción (4.3.5)
     ================================================================== */
  var TRAMPAS = [
    { txt: 'Surt d\'un 2', E: '1, 2, 3, 4, 5, 6', A: '2',
      m: 'Un únic element: elemental. Aquí no hi ha parany.' },
    { txt: 'Surt múltiple de 5', E: '1, 2, 3, 4, 5, 6', A: '5',
      m: 'Sona compost perquè la frase és elaborada, però en aquest espai mostral només hi ha un múltiple de 5. El conjunt té un únic element: és elemental.' },
    { txt: 'Surt del nombre primer', E: '1, 2, 3, 4, 5, 6', A: '2, 3, 5',
      m: 'Tres elements: compost.' },
    { txt: 'Surt de senar', E: '1, 2, 3, 4, 5, 6', A: '1, 3, 5',
      m: 'Tres elements: compost.' },
    { txt: 'Surt de parell i senar alhora', E: '1, 2, 3, 4, 5, 6', A: '',
      m: 'Cap nombre és parell i senar al mateix temps: el conjunt és buit i el succés és impossible.' },
    { txt: 'Que no surti un 7', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3, 4, 5, 6',
      m: 'En un dau mai surt un 7, així que la condició la compleixen els sis resultats: és el succés segur.' },
    { txt: 'Surt del número d\'una xifra', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3, 4, 5, 6',
      m: 'Tots els resultats tenen una xifra: és el succés segur disfressat de frase complicada.' },
    { txt: 'Surt major que 4', E: '1, 2, 3, 4, 5, 6', A: '5, 6',
      m: 'Dos elements: compost. Cura amb «major que», que no inclou el 4.' },
    { txt: 'Surt d\'un nombre més gran o igual que 6', E: '1, 2, 3, 4, 5, 6', A: '6',
      m: 'Només el 6 compleix la condició: elemental, malgrat el llarga que és la frase.' },
    { txt: 'Surt de la cara', E: 'C, X', A: 'C',
      m: 'Amb la moneda, «sortir cara» és elemental: l\'espai mostral només té dos elements.' },
    { txt: 'L\'última xifra del premi és parell', E: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9', A: '0, 2, 4, 6, 8',
      m: 'Cinc elements: compost.' },
    { txt: 'L\'última xifra del premi és major que 8', E: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9', A: '9',
      m: 'Només el 9 és major que 8: elemental.' }
  ];

  R.trampaElemental = function (n) {
    shell(n,
      'El parany del succés elemental',
      'Trieu un enunciat, escriviu <b>tu</b> el conjunt que li correspon (elements separats per comes, ' +
      'per exemple <code>2, 4, 6</code>; deixa la casella buida si creus que és el succés impossible) i vaig donar de quin tipus és. ' +
      'La regla d\'or: <b>tradueix sempre la frase a un conjunt abans de classificar</b>, perquè el tipus no depèn de com ' +
      'estigui redactat l\'enunciat, sinó de quants elements de ' + K('E') + ' contiene.',
      [
        { id: 'idx', label: 'Enunciat', type: 'select',
          options: TRAMPAS.map(function (t, i) { return { value: String(i), label: t.txt }; }), value: '1' },
        { id: 'resp', label: 'El vostre conjunt (vacío = esdeveniment impossible)', type: 'text', value: '', placeholder: '5' },
        { id: 'tipo', label: 'Tu creus que és...', type: 'select', options: [
          { value: 'elemental', label: 'Elemental' }, { value: 'compuesto', label: 'Compost' },
          { value: 'seguro', label: 'Assegurança' }, { value: 'imposible', label: 'Impossible' }
        ], value: 'compuesto' },
        { type: 'presets', list: [
          { label: 'Surt múltiple de 5', apply: function (c) { c.idx.value = '1'; c.resp.value = ''; } },
          { label: 'Surt del número d\'una xifra', apply: function (c) { c.idx.value = '6'; c.resp.value = ''; } },
          { label: 'Surt del parell i senar', apply: function (c) { c.idx.value = '4'; c.resp.value = ''; } },
          { label: 'Darrera xifra major que 8', apply: function (c) { c.idx.value = '11'; c.resp.value = ''; } }
        ] }
      ],
      function (v) {
        var t = TRAMPAS[entero(v.idx, 0, TRAMPAS.length - 1, 'L\'enunciat')];
        var E = leeE(t.E, 20, 'L\'espai mostral E');
        var correcto = t.A ? leeSuceso(t.A, E, 'La solució') : [];
        var tipoOk = clasificaSuceso(correcto, E);
        var tuyo = leeSuceso(v.resp, E, 'El vostre conjunt');
        var vacio = !String(v.resp || '').trim();

        var conjOk = igual(tuyo, correcto);
        var tipoAcierto = v.tipo === tipoOk;
        var pA = laplace(correcto, E);

        var descomposicion = correcto.length > 1
          ? nota('Tot esdeveniment compost es pot escriure com a unió dels seus successos elementals: ' +
                 KD(setTex(correcto, E) + ' = ' + correcto.map(function (x) { return '\\{' + esc(x) + '\\}'; }).join(' \\cup ')) +
                 'Aquesta descomposició és la que permetrà sumar probabilitats de successos elementals.')
          : '';

        var aunSinResponder = (vacio && correcto.length)
          ? nota('Has deixat la casella buida, així que l\'applet interpreta que proposem el succés impossible.')
          : '';

        return tarjeta('Enunciat', '<p>Experiment amb ' + K('E = ' + setTex(E, E)) + '.</p><p><b>«' + esc(t.txt) + '»</b></p>') +
          aunSinResponder +
          (conjOk
            ? bien('Conjunt correcte: ' + K(setTex(correcto, E)) + '.')
            : aviso('El vostre conjunt és ' + K(setTex(tuyo, E)) + ', però el correcte ' + K(setTex(correcto, E)) + '.')) +
          (tipoAcierto
            ? bien('Tipus correcte: <b>' + NOMBRE_TIPO[tipoOk].toLowerCase() + '</b>.')
            : aviso('El tipus no és aquest: amb ' + correcto.length + (correcto.length === 1 ? ' element' : ' elements') +
                    ' de els ' + E.length + ' de ' + K('E') + ', el succés és <b>' + NOMBRE_TIPO[tipoOk].toLowerCase() + '</b>.')) +
          kvs([['Conjunt correcte', setTxt(correcto, E)],
               ['Nombre d\'elements', correcto.length],
               ['Tipus', NOMBRE_TIPO[tipoOk]],
               ['Probabilitat', fracTxt(pA)]]) +
          nota('<b>Per què.</b> ' + t.m) +
          descomposicion +
          nota('Conclusió: el tipus d\'un esdeveniment <b>no</b> depèn de la redacció, sinó de quants elements de ' + K('E') +
               ' conté. Frases llargues poden amagar successos elementals, i frases senzilles poden amagar el succés segur.');
      });
  };

  /* ==================================================================
     17) traductor — del lenguaje natural al de conjuntos (4.3.6)
     ================================================================== */
  /* Redacción natural del enunciado en los experimentos de monedas:
     «Salen al menos 2 caras», «No sale ninguna cara». */
  function fraseMonedas(cond, k) {
    if (cond.value === 'ningu') return 'No surt cap cara';
    if (cond.value === 'exact' && k === 0) return 'No surt cap cara';
    return 'Salen ' + cond.label + ' ' + k + (k === 1 ? ' cara' : ' cares');
  }

  var EXPS_TRAD = {
    monedas3: {
      lab: 'Llança tres monedes (es compten les cares)',
      frase: fraseMonedas,
      construye: function () {
        var listas = [['C', 'X'], ['C', 'X'], ['C', 'X']];
        var E = producto(listas, '');
        return E.map(function (s) {
          var c = 0; for (var i = 0; i < s.length; i++) if (s.charAt(i) === 'C') c++;
          return { lab: s, val: c };
        });
      },
      max: 3
    },
    monedas4: {
      lab: 'Llança quatre monedes (es compten les cares)',
      frase: fraseMonedas,
      construye: function () {
        var listas = [['C', 'X'], ['C', 'X'], ['C', 'X'], ['C', 'X']];
        var E = producto(listas, '');
        return E.map(function (s) {
          var c = 0; for (var i = 0; i < s.length; i++) if (s.charAt(i) === 'C') c++;
          return { lab: s, val: c };
        });
      },
      max: 4
    },
    dado: {
      lab: 'Llança un dau (es mira el nombre)',
      frase: function (cond, k) {
        if (cond.value === 'ningu') return 'Surt d\'un zero (impossible en el dau)';
        return 'Surt d\'un nombre ' + cond.rel + ' ' + k;
      },
      construye: function () {
        var L = [];
        for (var i = 1; i <= 6; i++) L.push({ lab: String(i), val: i });
        return L;
      },
      max: 6
    },
    loteria: {
      lab: 'Darrera xifra del número premiat a la loteria',
      frase: function (cond, k) {
        if (cond.value === 'ningu') return 'L\'última xifra és un zero';
        return 'L\'última xifra és ' + cond.rel + ' ' + k;
      },
      construye: function () {
        var L = [];
        for (var i = 0; i <= 9; i++) L.push({ lab: String(i), val: i });
        return L;
      },
      max: 9
    }
  };

  var CONDICIONES = [
    { value: 'exact', label: 'exactamente', rel: 'igual a', test: function (x, k) { return x === k; }, tex: 'x = k' },
    { value: 'menos', label: 'almenys', rel: 'major o igual que', test: function (x, k) { return x >= k; }, tex: 'x \\ge k' },
    { value: 'maxim', label: 'com a màxim', rel: 'menor o igual que', test: function (x, k) { return x <= k; }, tex: 'x \\le k' },
    { value: 'mas', label: 'més de', rel: 'major que', test: function (x, k) { return x > k; }, tex: 'x > k' },
    { value: 'menor', label: 'menys de', rel: 'menor que', test: function (x, k) { return x < k; }, tex: 'x < k' },
    { value: 'ningu', label: 'ninguna', rel: 'igual a', test: function (x) { return x === 0; }, tex: 'x = 0' }
  ];

  R.traductor = function (n) {
    shell(n,
      'Del llenguatge natural al llenguatge de conjunts',
      'Els problemes d\'examen estan redactats en castellà, però es resolen en teoria de conjunts. ' +
      'Tria l\'experiment i construeix l\'enunciat amb el desplegable de la condició i el nombre. ' +
      'Per exemple, «almenys» + <code>1</code> en l\'experiment de tres monedes produeix l\'enunciat ' +
      '«Surt almenys una cara». Escriu primer quants elements crees que tindrà l\'esdeveniment ' +
      '(en la casella «el teva recompte», per exemple <code>7</code>) i després compara amb la resposta de l\'applet.',
      [
        { id: 'exp', label: 'Experiment', type: 'select',
          options: Object.keys(EXPS_TRAD).map(function (k2) { return { value: k2, label: EXPS_TRAD[k2].lab }; }),
          value: 'monedas3' },
        { id: 'cond', label: 'Condició de l\'enunciat', type: 'select',
          options: CONDICIONES.map(function (c) { return { value: c.value, label: c.label }; }), value: 'menos' },
        { id: 'k', label: 'Número k de l\'enunciat', type: 'number', value: 1, min: 0, max: 9 },
        { id: 'guess', label: 'El teu recompte: quants elements tindrà el succés?', type: 'number', value: 0, min: 0, max: 64 },
        { id: 'tablaCompleta', label: 'Mostra la taula de traducció completa', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Almenys una cara', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'menos'; c.k.value = 1; } },
          { label: 'Exactament dues cares', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'exact'; c.k.value = 2; } },
          { label: 'Com a màxim dues cares', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'maxim'; c.k.value = 2; } },
          { label: 'Més de tres cares (impossible)', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'mas'; c.k.value = 3; } },
          { label: 'Donat: almenys un 5', apply: function (c) { c.exp.value = 'dado'; c.cond.value = 'menos'; c.k.value = 5; } },
          { label: 'Loteria: xifra menor que 4', apply: function (c) { c.exp.value = 'loteria'; c.cond.value = 'menor'; c.k.value = 4; } }
        ] }
      ],
      function (v) {
        var exp = EXPS_TRAD[v.exp];
        var datos = exp.construye();
        var E = datos.map(function (d) { return d.lab; });
        var cond = CONDICIONES.filter(function (c) { return c.value === v.cond; })[0] || CONDICIONES[0];
        var k = entero(v.k, 0, 9, 'El nombre k de l\'enunciat');
        var guess = entero(v.guess, 0, 64, 'El vostre recompte');

        var A = datos.filter(function (d) { return cond.test(d.val, k); }).map(function (d) { return d.lab; });
        var Ac = Co(E, A);
        var pA = laplace(A, E), pAc = laplace(Ac, E);
        var enunciado = exp.frase(cond, k);

        var filas = [];
        if (v.tablaCompleta) {
          CONDICIONES.forEach(function (c) {
            for (var kk = 0; kk <= exp.max; kk++) {
              if (c.value === 'ningu' && kk > 0) continue;
              var B = datos.filter(function (d) { return c.test(d.val, kk); }).map(function (d) { return d.lab; });
              var esActual = c.value === cond.value && (kk === k || (c.value === 'ningu' && k === 0));
              filas.push({
                celdas: [exp.frase(c, kk),
                         B.length > 12 ? '(' + B.length + ' resultados)' : setTxt(B, E),
                         String(B.length),
                         K(fracTex(laplace(B, E)))],
                clase: esActual ? 'ap-hi' : ''
              });
            }
          });
        }

        /* Con recuento 0 (valor inicial) entendemos que el alumno todavía no
           ha apostado, salvo que el suceso sea de verdad vacío. */
        var comparacion = (guess === 0 && A.length > 0)
          ? nota('Escriu el vostre recompte a la casella «El teva recompte» abans de mirar el resultat: la comparació apareixerà aquí.')
          : guess === A.length
          ? bien('El vostre recompte coincideix: el succés té <b>' + A.length + '</b> elemento' + (A.length === 1 ? '' : 's') + '.')
          : aviso('El vostre recompte era ' + guess + ', però el succés té <b>' + A.length + '</b> elemento' +
                  (A.length === 1 ? '' : 's') + '. Compte les fitxes ressaltades per a veure on s\'ha escapat.');

        var consejo = (cond.value === 'menos' || cond.value === 'maxim' || cond.value === 'mas' || cond.value === 'menor')
          ? nota('<b>Regla d\'or.</b> Les expressions «almenys» i «com a màxim» són gairebé sempre una invitació a treballar amb el ' +
                 '<b>succés contrari</b>, perquè el contrari té molts menys casos que comptar. ' +
                 'Aquí: compta directament els ' + A.length + ' resultats de ' + K('A') + ' és tediós; comptar els ' + Ac.length +
                 ' de ' + K('\\overline{A}') + ' és immediat, i després s\'aplica' +
                 KD('P(A) = 1 - P(\\overline{A}) = 1 - ' + fracTex(pAc) + ' = ' + fracTex(pA)) +
                 'Probablement és la fórmula que més exercicis resol per si sola.')
          : '';

        return tarjeta('Enunciat en castellà', '<p><b>«' + esc(enunciado) + '»</b></p>') +
          fichas(E.map(function (x) { return x; }), 'ap-in') +
          fichas(A, 'ap-in2') +
          KD('E = ' + (E.length > 12 ? '\\{\\ldots\\},\\ |E| = ' + E.length : setTex(E, E)) +
             ' \\qquad A = ' + (A.length > 12 ? '\\{\\ldots\\}' : setTex(A, E))) +
          comparacion +
          kvs([['Condició matemàtica', cond.tex.replace('k', String(k))],
               ['Elements de A', A.length + ' de ' + E.length],
               ['P(A)', fracTxt(pA)],
               ['Contrari', setTxt(Ac, E).length > 40 ? '(' + Ac.length + ' resultados)' : setTxt(Ac, E)],
               ['P(contrario)', fracTxt(pAc)]]) +
          (v.tablaCompleta ? tabla(['Enunciat en castellà', 'Subcés com a conjunt', 'Nombre d\'elements', 'Probabilitat'], filas) : '') +
          consejo +
          (A.length === 0 ? aviso('Aquest enunciat descriu el <b>succés impossible</b>: cap resultat el compleix, així que ' +
            K('A = \\varnothing') + ' i ' + K('P(A) = 0') + '.') : '') +
          (A.length === E.length ? nota('Aquest enunciat descriu el <b>succés segur</b>: ho compleixen tots els resultats, de manera que ' +
            K('A = E') + ' i ' + K('P(A) = 1') + '.') : '');
      });
  };

  /* Módulo A cargado: el núcleo espera esta marca para montar los applets. */
  S.extraA = true;
})();
