/* =====================================================================
   re-applets-c.js · Tema 1 Números reales · 1.º Bachillerato Mates CCSS
   Ruta: 1-BatxMatesCCSS/numeros-reales/assets/re-applets-c.js

   MÓDULO C · apartados 8 y 9 (radicales y logaritmos) y práctica final.

   Claves registradas
     potenciaFraccionaria · simplificaRad · operaRad · sumaRad ·
     racionalizar · comparaRad · logaritmo · propLog · cambioBase ·
     expLog · neperiano · ecuacionesLog · entrenaReales

   Depende del núcleo window.RE (re-applets.js). Sin librerías externas,
   sin módulos, estilo ES5 conservador como el resto del tema.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.RE;
  if (!S) { console.error('[reals] re-applets.js no carregat'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, nc = S.nc, kf = S.kf, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Potencia con BigInt: los radicandos a índice común crecen deprisa
     (por ejemplo 8^3 · 7^2 al pasar a índice 6) y así no se pierde
     ni una cifra por el camino. */
  function bpow(base, exp) {
    var b = BigInt(base), r = 1n;
    for (var i = 0; i < exp; i++) r *= b;
    return r;
  }

  /* Exponentes de la factorización en forma de objeto {primo: exponente} */
  function mapaFact(n) {
    var m = {};
    S.factoriza(n).forEach(function (p) { m[p[0]] = p[1]; });
    return m;
  }

  /* Escribe una potencia en KaTeX omitiendo el exponente 1 */
  function potTex(p, e) { return e === 1 ? String(p) : p + '^{' + e + '}'; }

  /* Radical con coeficiente racional (Frac) delante */
  function radFracTex(fr, idx, dentroTxt) {
    var raiz = (idx === 2 ? '\\sqrt{' + dentroTxt + '}' : '\\sqrt[' + idx + ']{' + dentroTxt + '}');
    if (dentroTxt === '1') return fr.tex();
    if (fr.d === 1n) {
      if (fr.n === 1n) return raiz;
      if (fr.n === -1n) return '-' + raiz;
      return fr.n + raiz;
    }
    var signo = fr.n < 0n ? '-' : '';
    var num = fr.n < 0n ? -fr.n : fr.n;
    return signo + '\\dfrac{' + (num === 1n ? '' : String(num)) + raiz + '}{' + fr.d + '}';
  }

  /* Valor numérico de raíz de índice idx de un BigInt, con logaritmos
     para que no desborde aunque el radicando tenga muchas cifras. */
  function valRaiz(big, idx) {
    var x = Number(big);
    if (!Number.isFinite(x) || x <= 0) return x === 0 ? 0 : NaN;
    return S.casi(Math.exp(Math.log(x) / idx));
  }

  /* Comparación tolerante para las comprobaciones numéricas */
  function casiIgual(a, b, tol) {
    tol = tol || 1e-9;
    return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
  }

  /* Etiqueta «coincide / no coincide» para las tablas de propiedades */
  function coincide(a, b) {
    return casiIgual(a, b, 1e-9) ? S.badge('coincideix', 'si') : S.badge('no coincideix', 'no');
  }

  /* Lista de enteros escrita por el alumno: "3 2 50; -2 2 8" */
  function bloques(txt, porBloque, nombre, ejemplo) {
    var bruto = String(txt || '').split(/[;\n]+/).map(function (t) { return t.trim(); })
      .filter(function (t) { return t.length; });
    if (!bruto.length) throw Error('Escriu almenys un bloc. ' + ejemplo);
    return bruto.map(function (t) {
      var p = t.split(/[\s,]+/).filter(Boolean);
      if (p.length !== porBloque)
        throw Error('Cada bloc de ' + nombre + ' necessita ' + porBloque + ' nombres enters separats per espais. ' + ejemplo);
      return p.map(function (q, i) { return S.entero(q, -9999, 9999, 'El nombre ' + (i + 1) + ' del bloc «' + t + '»'); });
    });
  }

  /* ==================================================================
     1 · POTENCIAS DE EXPONENTE FRACCIONARIO  (clave potenciaFraccionaria)
     ================================================================== */
  R.potenciaFraccionaria = function (node) {
    S.shell(node, 'Potències d\'exponent fraccionari',
      'Un exponent fraccionari no és més que un radical escrit d\'una altra manera: $a^{m/n} = \\sqrt[n]{a^{m}}$. ' +
      'Escriu la base i les dues parts de l\'exponent amb nombres enters. Exemple: base <code>8</code>, ' +
      'numerador <code>2</code> i denominador <code>3</code> per a estudiar $8^{2/3} = \\sqrt[3]{8^{2}}$.',
      [ {id:'a', label:'Base a', type:'number', value:8, min:-999, max:999},
        {id:'m', label:'Numerador m de l\'exponent', type:'number', value:2, min:-30, max:30},
        {id:'n', label:'Denominador n (índex)', type:'number', value:3, min:2, max:12},
        {type:'presets', list:[
          {label:'8^(2/3)', title:'Arrel cúbica exacta', apply:function(c){ c.a.value=8; c.m.value=2; c.n.value=3; }},
          {label:'16^(3/4)', title:'L\'exponent es pot simplificar', apply:function(c){ c.a.value=16; c.m.value=3; c.n.value=4; }},
          {label:'5^(-1/2)', title:'Exponent negatiu: passa al denominador', apply:function(c){ c.a.value=5; c.m.value=-1; c.n.value=2; }},
          {label:'32^(4/10)', title:'Fracció reductible en l\'exponent', apply:function(c){ c.a.value=32; c.m.value=4; c.n.value=10; }},
          {label:'-27^(1/3)', title:'Índex senar: sí que existeix', apply:function(c){ c.a.value=-27; c.m.value=1; c.n.value=3; }}
        ]} ],
      function (v) {
        var a = S.entero(v.a, -999, 999, 'La base');
        var m = S.entero(v.m, -30, 30, 'El numerador de l\'exponent');
        var n = S.entero(v.n, 2, 12, 'El denominador de l\'exponent (l\'índex)');
        var idx = n === 2 ? '' : '[' + n + ']';
        var A = a < 0 ? '\\left(' + a + '\\right)' : String(a);
        if (a === 0 && m <= 0) throw Error('La base 0 només admet exponents positius: $0^{-1/2}$ no existeix.');
        if (a < 0 && n % 2 === 0)
          throw Error('Amb base negativa i denominador parell la potència no està definida en els reals, perquè $\\sqrt' + idx + '{' + a + '}$ no existeix. Fes servir una base positiva o un denominador senar.');

        var fr = new S.Frac(m, n);              /* exponente reducido */
        var mR = Number(fr.n), nR = Number(fr.d);
        var reducido = (nR !== n || mR !== m);

        /* valor numérico, respetando el signo con índices impares */
        var val;
        if (a < 0) val = (m % 2 === 0 ? 1 : -1) * Math.pow(-a, m / n);
        else val = Math.pow(a, m / n);
        val = S.casi(val);

        var h = '';
        h += KD('a^{m/n} = \\sqrt[n]{a^{m}} = \\left(\\sqrt[n]{a}\\right)^{m}');
        h += '<p class="mx-info">Les dues lectures donen el mateix nombre: pots elevar primer i extreure l\'arrel després, o extreure l\'arrel i elevar després. Sol sortir més fàcil la segona.</p>';

        var expTex = (m < 0 ? '-\\dfrac{' + (-m) + '}{' + n + '}' : '\\dfrac{' + m + '}{' + n + '}');
        var pasos = '';
        pasos += S.paso(1, 'Escriptura amb exponent fraccionari: $' + A + '^{' + expTex + '}$.');
        pasos += S.paso(2, 'Pas a radical: $' + A + '^{' + expTex + '} = ' +
          (m < 0 ? '\\dfrac{1}{\\sqrt' + idx + '{' + A + '^{' + (-m) + '}}}' : '\\sqrt' + idx + '{' + A + '^{' + m + '}}') + '$.');
        if (reducido) {
          pasos += S.paso(3, 'La fracció de l\'exponent es pot simplificar: $\\dfrac{' + m + '}{' + n + '} = ' + fr.tex() +
            '$, per tant l\'índex del radical baixa de $' + n + '$ a $' + Math.abs(nR) + '$.', 'ap-paso-clave');
        } else {
          pasos += S.paso(3, 'La fracció $\\dfrac{' + m + '}{' + n + '}$ ja és irreductible: l\'índex no es pot rebaixar.');
        }
        var esEntera = Number.isInteger(val);
        pasos += S.paso(4, 'Valor: $' + A + '^{' + expTex + '} = ' + (esEntera ? String(val) : kf(val, 6) + '\\ldots') + '$ ' +
          (esEntera ? '(radical exacte)' : '(nombre irracional, s\'escriu aproximat)'), 'ap-paso-clave');
        h += pasos;

        h += S.resultado(K((esEntera ? String(val) : kf(val, 6))),
          'valor de $' + A + '^{' + expTex + '}$');

        /* Tabla de propiedades reutilizadas */
        var f2 = new S.Frac(m, n), f3 = new S.Frac(1, n);
        h += S.tabla(['Propietat de les potències', 'Traduïda a radicals', 'En aquest cas'], [
          ['$a^{p}\\cdot a^{q} = a^{p+q}$', '$\\sqrt[n]{a^{m}}\\cdot\\sqrt[n]{a} = \\sqrt[n]{a^{m+1}}$',
            '$' + A + '^{' + expTex + '}\\cdot ' + A + '^{' + f3.tex() + '} = ' + A + '^{' + f2.mas(f3).tex() + '}$'],
          ['$(a^{p})^{q} = a^{pq}$', '$\\sqrt[n]{\\sqrt[k]{a}} = \\sqrt[nk]{a}$',
            '$\\left(' + A + '^{' + expTex + '}\\right)^{' + n + '} = ' + A + '^{' + m + '}$'],
          ['$a^{-p} = \\dfrac{1}{a^{p}}$', '$a^{-m/n} = \\dfrac{1}{\\sqrt[n]{a^{m}}}$',
            '$' + A + '^{-' + (m < 0 ? (-m) + '/' + n : m + '/' + n) + '} = \\dfrac{1}{' + A + '^{' + (m < 0 ? (-m) + '/' + n : m + '/' + n) + '}}$'],
          ['$a^{0} = 1$', '$\\sqrt[n]{a^{0}} = 1$', '$' + A + '^{0} = 1$']
        ], {thPrimera:false});

        h += '<div class="mx-info">Condició d\'existència: si l\'índex $n$ és <b>parell</b>, el radicand ha de ser més gran o igual que zero; si és <b>senar</b>, val qualsevol nombre real. ' +
          'Aquí l\'índex és $' + n + '$ (' + (n % 2 === 0 ? 'parell' : 'senar') + ') i el radicand $' + A + '^{' + m + '}$ és ' +
          (a === 0 ? 'zero' : (a < 0 && m % 2 !== 0) ? 'negatiu' : 'positiu') + '.</div>';
        return h;
      });
  };

  /* ==================================================================
     2 · SIMPLIFICAR, EXTRAER E INTRODUCIR FACTORES  (clave simplificaRad)
     ================================================================== */
  R.simplificaRad = function (node) {
    S.shell(node, 'Simplificació de radicals: extreure i introduir factors',
      'Escriu el coeficient, l\'índex i el radicand amb nombres enters. Exemple: coeficient <code>3</code>, ' +
      'índex <code>2</code> i radicand <code>72</code> per a simplificar $3\\sqrt{72}$. ' +
      'L\'applet factoritza el radicand, treu tot el que es pot i també fa el camí invers (introduir factors).',
      [ {id:'k', label:'Coeficient davant', type:'number', value:3, min:-99, max:99},
        {id:'idx', label:'Índex n', type:'number', value:2, min:2, max:9},
        {id:'n', label:'Radicand', type:'number', value:72, min:-99999, max:99999},
        {type:'presets', list:[
          {label:'√72', apply:function(c){ c.k.value=1; c.idx.value=2; c.n.value=72; }},
          {label:'√108', apply:function(c){ c.k.value=1; c.idx.value=2; c.n.value=108; }},
          {label:'∛54', apply:function(c){ c.k.value=1; c.idx.value=3; c.n.value=54; }},
          {label:'5·⁴√(1250)', apply:function(c){ c.k.value=5; c.idx.value=4; c.n.value=1250; }},
          {label:'∛(-40)', apply:function(c){ c.k.value=1; c.idx.value=3; c.n.value=-40; }}
        ]} ],
      function (v) {
        var k = S.entero(v.k, -99, 99, 'El coeficient');
        var idx = S.entero(v.idx, 2, 9, 'L\'índex');
        var n = S.entero(v.n, -99999, 99999, 'El radicand');
        if (k === 0) throw Error('Amb coeficient 0 tota l\'expressió val 0: prova amb un altre coeficient, per exemple 3.');
        if (n === 0) throw Error('Amb radicand 0 l\'arrel val 0: prova amb un radicand diferent, per exemple 72.');
        var s = S.simplificaRadical(n, idx, k);

        var h = '';
        h += '<p class="mx-instr">Regla: es factoritza el radicand i, per a cada nombre primer, es divideix el seu exponent entre l\'índex. ' +
          'El <b>quocient</b> diu quants factors surten fora i el <b>residu</b> quants es queden dins.</p>';
        h += KD('\\sqrt[n]{a^{\\,qn+r}} = a^{q}\\sqrt[n]{a^{\\,r}}');

        h += S.paso(1, 'Factorització del radicand: $' + Math.abs(n) + ' = ' + s.factTex + '$' +
          (n < 0 ? ', amb el signe menys davant (l\'índex és senar, així que l\'arrel existeix)' : '') + '.');

        var filas = s.detalle.map(function (d) {
          return [K(String(d.p)), String(d.e),
            String(d.sale) + (d.sale ? ' (surt $' + potTex(d.p, d.sale) + '$ fora)' : ' (no surt res)'),
            String(d.queda) + (d.queda ? ' (queda $' + potTex(d.p, d.queda) + '$ a dins)' : ' (res a dins)')];
        });
        h += S.tabla(['Primer', 'Exponent', 'Quocient entre l\'índex ' + idx, 'Residu'], filas, {thPrimera:false});

        var texIni = (k === 1 ? '' : (k === -1 ? '-' : String(k))) + (idx === 2 ? '\\sqrt{' + n + '}' : '\\sqrt[' + idx + ']{' + n + '}');
        var texFin = S.radTex(s.fuera, idx, s.dentro);
        h += S.paso(2, 'Surt fora $' + (s.fuera / (k || 1)) + '$ i dins queda $' + s.dentro + '$; el coeficient $' + k + '$ multiplica el que ha sortit.', 'ap-paso-clave');
        h += S.paso(3, 'Resultat simplificat: $' + texIni + ' = ' + texFin + '$.', 'ap-paso-clave');

        h += S.resultado(K(texFin), 'forma simplificada de $' + texIni + '$');

        /* Camino inverso: introducir factores dentro del radical */
        var dentroTodo = Math.pow(Math.abs(s.fuera), idx) * s.dentro;
        var signoFuera = s.fuera < 0 ? '-' : '';
        h += '<h5 class="mx-title">Camí invers: introduir factors</h5>';
        h += '<p class="mx-info">Per a introduir un factor dins d\'una arrel d\'índex $' + idx + '$ cal elevar-lo a $' + idx + '$: ' +
          '$' + texFin + ' = ' + signoFuera + (idx === 2 ? '\\sqrt{' : '\\sqrt[' + idx + ']{') + Math.abs(s.fuera) + '^{' + idx + '}\\cdot ' + s.dentro + '} = ' +
          signoFuera + (idx === 2 ? '\\sqrt{' : '\\sqrt[' + idx + ']{') + dentroTodo + '}$.</p>';

        h += S.kvs([
          'Valor aproximat: <b>' + nc(k * (n < 0 && idx % 2 === 1 ? -1 : 1) * Math.pow(Math.abs(n), 1 / idx), 6) + '</b>',
          'Arrel exacta: ' + (s.exacta ? S.badge('sí, és un nombre racional', 'si') : S.badge('no, és irracional', 'avi')),
          'Condició d\'existència: ' + (idx % 2 === 0 ? 'índex parell, radicand $\\ge 0$' : 'índex senar, qualsevol radicand')
        ]);
        return h;
      });
  };

  /* ==================================================================
     3 · PRODUCTO Y COCIENTE CON DISTINTO ÍNDICE  (clave operaRad)
     ================================================================== */
  R.operaRad = function (node) {
    S.shell(node, 'Producte i quocient de radicals d\'índexs diferents',
      'Per multiplicar o dividir radicals cal reduir-los primer a <b>índex comú</b>: l\'índex comú és el mcm dels índexs. ' +
      'Escriu els dos radicands i els dos índexs amb nombres enters. Exemple: <code>8</code> amb índex <code>2</code> ' +
      'per <code>7</code> amb índex <code>3</code>, és a dir $\\sqrt{8}\\cdot\\sqrt[3]{7}$.',
      [ {id:'a', label:'Primer radicand', type:'number', value:8, min:1, max:999},
        {id:'i1', label:'Índex del primer', type:'number', value:2, min:2, max:6},
        {id:'op', label:'Operació', type:'select', value:'*',
          options:[{value:'*', label:'producte ·'}, {value:'/', label:'quocient :'}]},
        {id:'b', label:'Segon radicand', type:'number', value:7, min:1, max:999},
        {id:'i2', label:'Índex del segon', type:'number', value:3, min:2, max:6},
        {type:'presets', list:[
          {label:'√8 · ∛7', apply:function(c){ c.a.value=8; c.i1.value=2; c.b.value=7; c.i2.value=3; c.op.value='*'; }},
          {label:'∛5 · √3', apply:function(c){ c.a.value=5; c.i1.value=3; c.b.value=3; c.i2.value=2; c.op.value='*'; }},
          {label:'√12 : ∛2', apply:function(c){ c.a.value=12; c.i1.value=2; c.b.value=2; c.i2.value=3; c.op.value='/'; }},
          {label:'⁴√9 · √3', apply:function(c){ c.a.value=9; c.i1.value=4; c.b.value=3; c.i2.value=2; c.op.value='*'; }},
          {label:'√18 : √2', apply:function(c){ c.a.value=18; c.i1.value=2; c.b.value=2; c.i2.value=2; c.op.value='/'; }}
        ]} ],
      function (v) {
        var a = S.entero(v.a, 1, 999, 'El primer radicand');
        var b = S.entero(v.b, 1, 999, 'El segon radicand');
        var i1 = S.entero(v.i1, 2, 6, 'El primer índex');
        var i2 = S.entero(v.i2, 2, 6, 'El segon índex');
        var op = String(v.op) === '/' ? '/' : '*';

        var c = S.mcm(i1, i2);
        var p1 = c / i1, p2 = c / i2;

        /* exponentes primo a primo: así el radicando puede crecer todo lo
           que quiera sin perder exactitud ni desbordar. */
        var ex = {};
        var fa = mapaFact(a), fb = mapaFact(b);
        Object.keys(fa).forEach(function (p) { ex[p] = (ex[p] || 0) + fa[p] * p1; });
        Object.keys(fb).forEach(function (p) { ex[p] = (ex[p] || 0) + (op === '*' ? 1 : -1) * fb[p] * p2; });

        var fuera = new S.Frac(1, 1), dentro = 1n, dentroTex = [], primos = Object.keys(ex).map(Number).sort(function (x, y) { return x - y; });
        primos.forEach(function (p) {
          var e = ex[p], q = Math.floor(e / c), r = e - q * c;
          if (q > 0) fuera = fuera.por(new S.Frac(bpow(p, q), 1));
          if (q < 0) fuera = fuera.por(new S.Frac(1, bpow(p, -q)));
          if (r > 0) { dentro *= bpow(p, r); dentroTex.push(potTex(p, r)); }
        });

        var dentroTxt = dentro === 1n ? '1' : String(dentro);
        var finTex = radFracTex(fuera, c, dentroTxt);

        var valA = Math.pow(a, 1 / i1), valB = Math.pow(b, 1 / i2);
        var valor = S.casi(op === '*' ? valA * valB : valA / valB);

        var opTex = op === '*' ? '\\cdot' : ':';
        /* Escribe la raíz sin el índice 2 y sin el exponente 1: así el paso a
           paso se lee igual que en la pizarra cuando los índices coinciden. */
        function rad(idx, cont) { return idx === 2 ? '\\sqrt{' + cont + '}' : '\\sqrt[' + idx + ']{' + cont + '}'; }
        function pot(base, e) { return e === 1 ? String(base) : base + '^{' + e + '}'; }
        var iniTex = rad(i1, a) + ' ' + opTex + ' ' + rad(i2, b);

        var h = '';
        h += KD('\\sqrt[n]{x}\\cdot\\sqrt[n]{y} = \\sqrt[n]{x\\,y}\\qquad\\dfrac{\\sqrt[n]{x}}{\\sqrt[n]{y}} = \\sqrt[n]{\\dfrac{x}{y}}');
        h += S.paso(1, 'Els índexs són $' + i1 + '$ i $' + i2 + '$. L\'índex comú és el seu m.c.m.: $\\text{m.c.m.}(' + i1 + ',' + i2 + ') = ' + c + '$.');
        h += S.paso(2, i1 === i2
          ? 'Els dos índexs ja són iguals, així que no cal reduir res: es pot operar directament amb índex $' + c + '$.'
          : 'Es divideix l\'índex comú entre cada índex i s\'eleva el radicand a aquest quocient: ' +
            '$' + rad(i1, a) + ' = ' + rad(c, pot(a, p1)) + '$ i ' +
            '$' + rad(i2, b) + ' = ' + rad(c, pot(b, p2)) + '$.');
        h += S.paso(3, 'Ja amb el mateix índex es ' + (op === '*' ? 'multipliquen' : 'divideixen') + ' els radicands: ' +
          '$' + rad(c, pot(a, p1)) + (op === '*' ? '\\cdot' : ':') + rad(c, pot(b, p2)) + ' = ' +
          rad(c, (op === '*' ? pot(a, p1) + '\\cdot ' + pot(b, p2) : '\\dfrac{' + pot(a, p1) + '}{' + pot(b, p2) + '}')) + '$.');
        h += S.paso(4, 'Es factoritza i es simplifica el que es pugui: ' +
          '$' + iniTex + ' = ' + finTex + '$.', 'ap-paso-clave');
        h += S.resultado(K(finTex), 'resultat de $' + iniTex + '$');

        h += S.tabla(['Pas', 'Expressió'], [
          ['Enunciat', K(iniTex)],
          ['Índex comú ' + c, K(rad(c, pot(a, p1)) + (op === '*' ? '\\cdot' : ':') + rad(c, pot(b, p2)))],
          ['Factoritzat', dentroTex.length
            ? K(fuera.tex(true) + '\\,' + rad(c, dentroTex.join('\\cdot ')))
            : K(fuera.tex(true)) + ' <span class="ap-key">ja no queda radical</span>'],
          ['Simplificat', K(finTex)],
          ['Valor aproximat', K(kf(valor, 6))]
        ], {thPrimera:true});

        if (fuera.d !== 1n)
          h += '<div class="mx-info">El resultat té un denominador enter, sense arrels: l\'expressió ja està <b>racionalitzada</b> (aquesta tècnica s\'estudia a l\'apartat següent).</div>';
        h += '<div class="mx-info">Comprovació numèrica: $' + kf(valA, 6) + (op === '*' ? '\\cdot' : ':') + kf(valB, 6) + ' = ' + kf(valor, 6) + '$, i l\'expressió simplificada val ' +
          nc(fuera.val() * valRaiz(dentro, c), 6) + '.</div>';
        return h;
      });
  };

  /* ==================================================================
     4 · SUMA Y RESTA DE RADICALES SEMEJANTES  (clave sumaRad)
     ================================================================== */
  R.sumaRad = function (node) {
    S.shell(node, 'Suma i resta de radicals semblants',
      'Dos radicals són <b>semblants</b> quan, ja simplificats, tenen el mateix índex i el mateix radicand; només llavors es poden sumar. ' +
      'Escriu cada sumand amb tres nombres enters —coeficient, índex i radicand— i separa els sumands amb punt i coma. ' +
      'Exemple: <code>3 2 50; -2 2 8; 1 3 54</code> significa $3\\sqrt{50} - 2\\sqrt{8} + \\sqrt[3]{54}$.',
      [ {id:'t', label:'Sumands', type:'text', value:'3 2 50; -2 2 8; 1 3 54', ancho:'320px',
          place:'coef índex radicand; coef índex radicand'},
        {type:'presets', list:[
          {label:'√18+√50+√8', apply:function(c){ c.t.value='1 2 18; 1 2 50; 1 2 8'; }},
          {label:'7√5+15√5-√5', apply:function(c){ c.t.value='7 2 5; 15 2 5; -1 2 5'; }},
          {label:'√4+√9', title:'Compte: no se sumen els radicands', apply:function(c){ c.t.value='1 2 4; 1 2 9'; }},
          {label:'3√12-√27', apply:function(c){ c.t.value='3 2 12; -1 2 27'; }},
          {label:'∛54+∛16', apply:function(c){ c.t.value='1 3 54; 1 3 16'; }}
        ]} ],
      function (v) {
        var L = bloques(v.t, 3, 'la suma', 'Exemple: 3 2 50; -2 2 8; 1 3 54');
        if (L.length > 6) throw Error('Com a màxim 6 sumands perquè la taula es llegeixi bé.');
        var terms = L.map(function (p) {
          if (p[1] < 2 || p[1] > 9) throw Error('Cada índex ha d\'estar entre 2 i 9. Has escrit ' + p[1] + '.');
          if (p[2] === 0) throw Error('Cap radicand no pot ser 0 en aquest applet.');
          return { k: p[0], idx: p[1], n: p[2] };
        });
        var res = S.sumaRadicales(terms);

        var h = '';
        h += '<p class="mx-instr">Primer es simplifica cada radical; després s\'agrupen els que han quedat idèntics sumant només els coeficients, com amb els monomis semblants.</p>';
        h += KD('p\\sqrt[n]{a} + q\\sqrt[n]{a} = (p+q)\\sqrt[n]{a}');

        var filas = terms.map(function (t) {
          var s = S.simplificaRadical(t.n, t.idx, t.k);
          return [K(S.radTex(t.k, t.idx, t.n)), K(S.radTex(s.fuera, s.idx, s.dentro)),
            'índex ' + s.idx + ', radicand ' + s.dentro, nc(s.fuera * Math.pow(s.dentro, 1 / s.idx), 5)];
        });
        h += S.tabla(['Sumand', 'Simplificat', 'Classe de semblança', 'Valor'], filas, {thPrimera:false});

        var grupos = res.grupos.map(function (g) {
          return [K((g.idx === 2 ? '\\sqrt{' : '\\sqrt[' + g.idx + ']{') + g.dentro + '}'),
            String(g.partes.length) + (g.partes.length > 1 ? ' sumands' : ' sumand'),
            K(String(g.k)), K(S.radTex(g.k, g.idx, g.dentro))];
        });
        h += S.tabla(['Radical comú', 'Quants', 'Coeficient total', 'Aportació'], grupos, {thPrimera:false});

        h += S.resultado(K(res.tex), 'suma simplificada');
        h += S.kvs([
          'Valor aproximat: <b>' + nc(res.val, 6) + '</b>',
          'Grups de semblança: <b>' + res.grupos.length + '</b>',
          res.grupos.length === 1 ? S.badge('tots semblants: la suma es redueix a un sol radical', 'si')
            : S.badge('hi ha ' + res.grupos.length + ' classes diferents: no es poden ajuntar més', 'avi')
        ]);
        h += '<div class="mx-info"><b>Error clàssic:</b> $\\sqrt{4}+\\sqrt{9} = 2+3 = 5$, mentre que $\\sqrt{4+9} = \\sqrt{13} \\approx 3{,}61$. ' +
          'L\'arrel <b>no</b> es reparteix sobre la suma.</div>';
        return h;
      });
  };

  /* ==================================================================
     5 · RACIONALIZACIÓN  (clave racionalizar)
     ================================================================== */
  R.racionalizar = function (node) {
    S.shell(node, 'Racionalització de denominadors',
      'Racionalitzar és escriure una fracció equivalent <b>sense radicals en el denominador</b>. ' +
      'Tria el tipus de denominador i escriu els enters que el descriuen. Exemple per defecte: tipus «monomi», numerador <code>6</code>, ' +
      'coeficient <code>1</code>, índex <code>4</code> i radicand <code>8</code>, és a dir $\\dfrac{6}{\\sqrt[4]{8}}$. ' +
      'Amb el tipus «binomi» es fa servir $\\dfrac{N}{a\\sqrt{r_a} + b\\sqrt{r_b}}$ i el seu conjugat.',
      [ {id:'tipo', label:'Tipus de denominador', type:'select', value:'mono',
          options:[{value:'mono', label:'monomi: arrel d\'índex n'}, {value:'bino', label:'binomi amb arrels quadrades'}]},
        {id:'N', label:'Numerador N', type:'number', value:6, min:-99, max:99},
        {id:'k', label:'Coef. del monomi', type:'number', value:1, min:1, max:20},
        {id:'idx', label:'Índex n (monomi)', type:'number', value:4, min:2, max:6},
        {id:'n', label:'Radicand (monomi)', type:'number', value:8, min:2, max:200},
        {id:'a', label:'a (binomi)', type:'number', value:1, min:-20, max:20},
        {id:'ra', label:'radicand de a', type:'number', value:3, min:1, max:200},
        {id:'b', label:'b (binomi)', type:'number', value:1, min:-20, max:20},
        {id:'rb', label:'radicand de b', type:'number', value:5, min:1, max:200},
        {type:'presets', list:[
          {label:'6/⁴√8', apply:function(c){ c.tipo.value='mono'; c.N.value=6; c.k.value=1; c.idx.value=4; c.n.value=8; }},
          {label:'1/√2', apply:function(c){ c.tipo.value='mono'; c.N.value=1; c.k.value=1; c.idx.value=2; c.n.value=2; }},
          {label:'5/(2∛3)', apply:function(c){ c.tipo.value='mono'; c.N.value=5; c.k.value=2; c.idx.value=3; c.n.value=3; }},
          {label:'2√3/(3+√5)', apply:function(c){ c.tipo.value='bino'; c.N.value=6; c.a.value=3; c.ra.value=1; c.b.value=1; c.rb.value=5; }},
          {label:'1/(√7-√3)', apply:function(c){ c.tipo.value='bino'; c.N.value=1; c.a.value=1; c.ra.value=7; c.b.value=-1; c.rb.value=3; }}
        ]} ],
      function (v) {
        var tipo = String(v.tipo) === 'bino' ? 'bino' : 'mono';
        var N = S.entero(v.N, -99, 99, 'El numerador');
        if (N === 0) throw Error('Amb numerador 0 la fracció val 0: escriu un altre numerador, per exemple 6.');
        var res, iniTex, valIni;

        if (tipo === 'mono') {
          var k = S.entero(v.k, 1, 20, 'El coeficient del denominador');
          var idx = S.entero(v.idx, 2, 6, 'L\'índex');
          var n = S.entero(v.n, 2, 200, 'El radicand');
          res = S.racionaliza(N, { tipo:'mono', k:k, idx:idx, n:n });
          iniTex = '\\dfrac{' + N + '}{' + (k === 1 ? '' : k) + (idx === 2 ? '\\sqrt{' + n + '}' : '\\sqrt[' + idx + ']{' + n + '}') + '}';
          valIni = N / (k * Math.pow(n, 1 / idx));
        } else {
          var a = S.entero(v.a, -20, 20, 'El coeficient a');
          var b = S.entero(v.b, -20, 20, 'El coeficient b');
          var ra = S.entero(v.ra, 1, 200, 'El radicand de a');
          var rb = S.entero(v.rb, 1, 200, 'El radicand de b');
          if (a === 0 || b === 0) throw Error('Perquè el denominador sigui un binomi, ni $a$ ni $b$ poden ser 0.');
          var denVal = a * Math.sqrt(ra) + b * Math.sqrt(rb);
          if (Math.abs(denVal) < 1e-9) throw Error('Aquest denominador val 0: canvia els coeficients.');
          res = S.racionaliza(N, { tipo:'bino', a:a, b:b, ra:ra, rb:rb });
          iniTex = '\\dfrac{' + N + '}{' + S.radTex(a, 2, ra) + (b < 0 ? ' - ' + S.radTex(-b, 2, rb) : ' + ' + S.radTex(b, 2, rb)) + '}';
          valIni = N / denVal;
        }

        var h = '';
        h += '<p class="mx-instr">La idea és sempre la mateixa: multiplicar numerador i denominador per l\'expressió que <b>completa una potència exacta</b> al denominador. ' +
          'Amb un sol radical es completa l\'exponent fins a l\'índex; amb un binomi es fa servir el <b>conjugat</b> i la identitat $(x+y)(x-y) = x^2-y^2$.</p>';
        h += KD('\\dfrac{1}{\\sqrt[n]{a^{m}}} = \\dfrac{\\sqrt[n]{a^{\\,n-m}}}{a}\\qquad \\dfrac{1}{\\sqrt{p}+\\sqrt{q}} = \\dfrac{\\sqrt{p}-\\sqrt{q}}{p-q}');

        res.pasos.forEach(function (p, i) { h += S.paso(i + 1, p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')); });
        h += S.paso(res.pasos.length + 1, 'Resultat racionalitzat: $' + iniTex + ' = ' + res.tex + '$.', 'ap-paso-clave');

        h += S.resultado(K(res.tex), 'expressió sense radicals en el denominador');
        h += S.kvs([
          'Valor de l\'expressió inicial: <b>' + nc(valIni, 8) + '</b>',
          'Valor de l\'expressió racionalitzada: <b>' + nc(res.val, 8) + '</b>',
          casiIgual(valIni, res.val, 1e-8) ? S.badge('les dues expressions són equivalents', 'si')
            : S.badge('revisa les dades', 'no')
        ]);
        h += '<div class="mx-info">Racionalitzar no canvia el valor de la fracció, només el seu aspecte: és una fracció <b>equivalent</b>. ' +
          'Serveix per comparar expressions, per sumar fraccions amb radicals i per calcular a mà sense dividir entre un decimal infinit.</div>';
        return h;
      });
  };

  /* ==================================================================
     6 · COMPARAR RADICALES CON ÍNDICE COMÚN  (clave comparaRad)
     ================================================================== */
  R.comparaRad = function (node) {
    S.shell(node, 'Comparar radicals reduint a índex comú',
      'Per a ordenar radicals d\'índex diferent es redueixen tots a l\'<b>índex comú</b> (el m.c.m. dels índexs) i es comparen els radicands. ' +
      'Escriu cada radical amb dos nombres —índex i radicand— separant els radicals amb punt i coma. ' +
      'Exemple: <code>2 5; 3 11; 4 30</code> compara $\\sqrt{5}$, $\\sqrt[3]{11}$ i $\\sqrt[4]{30}$.',
      [ {id:'t', label:'Radicals', type:'text', value:'2 5; 3 11; 4 30', ancho:'300px', place:'índex radicand; índex radicand'},
        {type:'presets', list:[
          {label:'√5, ∛11, ⁴√30', apply:function(c){ c.t.value='2 5; 3 11; 4 30'; }},
          {label:'√2, ∛3', apply:function(c){ c.t.value='2 2; 3 3'; }},
          {label:'∛2, ⁶√5', apply:function(c){ c.t.value='3 2; 6 5'; }},
          {label:'√3, ⁴√9', title:'Són iguals: radicals equivalents', apply:function(c){ c.t.value='2 3; 4 9'; }},
          {label:'√7, ∛20, ⁵√100', apply:function(c){ c.t.value='2 7; 3 20; 5 100'; }}
        ]} ],
      function (v) {
        var L = bloques(v.t, 2, 'la comparació', 'Exemple: 2 5; 3 11; 4 30');
        if (L.length < 2) throw Error('Escriu almenys dos radicals separats per punt i coma. Exemple: 2 5; 3 11');
        if (L.length > 5) throw Error('Com a màxim 5 radicals perquè la recta real es llegeixi bé.');
        var datos = L.map(function (p) {
          if (p[0] < 2 || p[0] > 6) throw Error('Els índexs han d\'estar entre 2 i 6. Has escrit ' + p[0] + '.');
          if (p[1] < 1 || p[1] > 999) throw Error('Els radicands han d\'estar entre 1 i 999 en aquest applet.');
          return { idx: p[0], n: p[1], val: S.casi(Math.pow(p[1], 1 / p[0])) };
        });
        var c = S.mcm.apply(null, datos.map(function (d) { return d.idx; }));

        datos.forEach(function (d) {
          d.p = c / d.idx;
          d.grande = bpow(d.n, d.p);
          d.tex = S.radTex(1, d.idx, d.n);
        });

        var h = '';
        h += KD('\\sqrt[n]{a} = \\sqrt[np]{a^{p}}\\quad\\text{(radicals equivalents)}');
        h += S.paso(1, 'Índex comú: $\\text{m.c.m.}(' + datos.map(function (d) { return d.idx; }).join(',') + ') = ' + c + '$.');
        h += S.paso(2, 'Cada radical es transforma en un equivalent d\'índex $' + c + '$ elevant el radicand al quocient $' + c + ' : n$.');

        var filas = datos.map(function (d) {
          return [K(d.tex), String(d.idx), String(d.p),
            K('\\sqrt[' + c + ']{' + d.grande + '}'), nc(d.val, 8)];
        });
        h += S.tabla(['Radical', 'Índex', 'Exponent nou', 'Amb índex ' + c, 'Valor'], filas, {thPrimera:false});

        var orden = datos.slice().sort(function (x, y) { return x.val - y.val; });
        var cadena = orden.map(function (d) { return d.tex; }).join(' < ');
        /* si hay empates (radicales equivalentes) se escribe el signo igual */
        cadena = '';
        for (var i = 0; i < orden.length; i++) {
          if (i) cadena += casiIgual(orden[i].val, orden[i - 1].val, 1e-12) ? ' = ' : ' < ';
          cadena += orden[i].tex;
        }
        h += S.paso(3, 'Ja amb el mateix índex, mana el radicand: ordenant de més petit a més gran queda $' + cadena + '$.', 'ap-paso-clave');
        h += S.resultado(K(cadena), 'ordre de més petit a més gran');

        var vals = datos.map(function (d) { return d.val; });
        var mn = Math.floor(Math.min.apply(null, vals) * 2) / 2 - 0.5;
        var mx = Math.ceil(Math.max.apply(null, vals) * 2) / 2 + 0.5;
        h += S.rectaReal({
          min: mn, max: mx, W: 1020, H: 240, paso: 0.5, dec: 1,
          puntos: datos.map(function (d, j) {
            return { x: d.val, tex: d.tex, col: [COL.azul, COL.rojo, COL.verde, COL.morado, COL.naranja][j % 5], arriba: j % 2 === 0 };
          }),
          titulo: 'Els radicals sobre la recta real',
          cap: 'Cada punt és un nombre irracional (llevat que l\'arrel sigui exacta). La recta mostra d\'un cop d\'ull l\'ordre que la taula justifica.'
        });
        return h;
      });
  };

  /* ==================================================================
     7 · DEFINICIÓN DE LOGARITMO  (clave logaritmo)
     ================================================================== */
  R.logaritmo = function (node) {
    S.shell(node, 'Definició de logaritme',
      'El logaritme és un <b>exponent</b>: $\\log_a x = z$ significa exactament $a^{z} = x$. ' +
      'Escriu la base i l\'argument amb nombres (la part decimal, amb coma o amb punt). ' +
      'Exemple: base <code>2</code> i argument <code>32</code> per a calcular $\\log_2 32$.',
      [ {id:'b', label:'Base a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'Argument x', type:'number', value:32, min:0.0001, max:1000000, step:0.0001},
        {type:'presets', list:[
          {label:'log₂32', apply:function(c){ c.b.value=2; c.x.value=32; }},
          {label:'log₃81', apply:function(c){ c.b.value=3; c.x.value=81; }},
          {label:'log 1000', apply:function(c){ c.b.value=10; c.x.value=1000; }},
          {label:'log 0,001', apply:function(c){ c.b.value=10; c.x.value=0.001; }},
          {label:'log₅1', apply:function(c){ c.b.value=5; c.x.value=1; }},
          {label:'log₄8', apply:function(c){ c.b.value=4; c.x.value=8; }},
          {label:'log₂10', title:'Aquí el logaritme no és una fracció: és irracional', apply:function(c){ c.b.value=2; c.x.value=10; }}
        ]} ],
      function (v) {
        var b = S.real(v.b, 0.0001, 100000, 'La base');
        var x = S.real(v.x, -1e12, 1e12, 'L\'argument');
        if (x <= 0) throw Error('No existeix el logaritme d\'un nombre negatiu ni de 0: l\'argument ha de ser més gran que 0, perquè una potència de base positiva mai no dona 0 ni un negatiu.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('La base ha de ser positiva i diferent de 1: amb base 1 totes les potències valen 1 i el logaritme no estaria definit.');
        var z = S.logb(x, b);
        var exacto = Number.isInteger(z);
        /* también es exacto si el exponente es una fracción sencilla: log₄8 = 3/2 */
        var den = 2;
        while (!exacto && den <= 12 && !(Math.abs(z * den - Math.round(z * den)) < 1e-9 &&
          Math.abs(Math.pow(b, Math.round(z * den) / den) - x) <= 1e-9 * Math.max(1, x))) den++;
        var frac = !exacto && den <= 12;
        var num = Math.round(z * den);
        var fracTex = (num < 0 ? '-' : '') + '\\dfrac{' + Math.abs(num) + '}{' + den + '}';
        var zTex = exacto ? String(z) : frac ? fracTex + ' = ' + kf(z, 6) : kf(z, 6) + '\\ldots';

        var h = '';
        h += KD('\\log_{a} x = z \\iff a^{z} = x\\qquad (a>0,\\; a\\neq 1,\\; x>0)');
        h += S.paso(1, 'Pregunta que cal respondre: a quin exponent cal elevar $' + kf(b) + '$ per a obtenir $' + kf(x) + '$?');
        h += S.paso(2, 'Resposta: $\\log_{' + kf(b) + '} ' + kf(x) + ' = ' + zTex + '$.', 'ap-paso-clave');
        h += S.paso(3, 'Comprovació amb l\'exponencial: $' + kf(b) + '^{' + (frac ? fracTex : kf(z, 6)) + '}' + (exacto || frac ? ' = ' : ' \\approx ') + kf(Math.pow(b, z), 6) + '$.');
        h += S.resultado(K(exacto ? String(z) : frac ? fracTex : '\\approx ' + kf(z, 6)), 'valor de $\\log_{' + kf(b) + '} ' + kf(x) + '$');

        /* entre qué potencias enteras de la base está el argumento */
        var pi = Math.floor(z), ps = pi + 1;
        h += S.tabla(['Comprovació', 'Càlcul', 'Resultat'], [
          [b > 1 ? 'Potència inferior' : 'Potència superior', K(kf(b) + '^{' + pi + '}'), K(kf(Math.pow(b, pi), 6))],
          ['Argument', K('x'), K(kf(x, 6))],
          [b > 1 ? 'Potència superior' : 'Potència inferior', K(kf(b) + '^{' + ps + '}'), K(kf(Math.pow(b, ps), 6))]
        ], {thPrimera:true});
        h += exacto
          ? '<div class="mx-info">Com que $' + kf(b) + '^{' + z + '} = ' + kf(x) + '$ exactament, el logaritme és l\'exponent $' + z + '$.</div>'
          : '<div class="mx-info">Per això el logaritme està entre $' + pi + '$ i $' + ps + '$: la funció exponencial de base ' +
            (b > 1 ? 'més gran que 1 és creixent' : 'més petita que 1 és decreixent') +
            ', així que si $x$ està entre dues potències consecutives, el seu logaritme està entre els dos exponents.</div>';

        h += S.kvs([
          '$\\log_{' + kf(b) + '} 1 = 0$ (perquè $' + kf(b) + '^{0} = 1$)',
          '$\\log_{' + kf(b) + '} ' + kf(b) + ' = 1$ (perquè $' + kf(b) + '^{1} = ' + kf(b) + '$)',
          exacto ? S.badge('logaritme exacte: és un nombre enter', 'si')
            : frac ? S.badge('logaritme exacte: és una fracció', 'si')
            : S.badge('logaritme aproximat: cal la calculadora', 'info'),
          'Domini: només els $x>0$ tenen logaritme'
        ]);
        return h;
      });
  };

  /* ==================================================================
     8 · PROPIEDADES DE LOS LOGARITMOS  (clave propLog)
     ================================================================== */
  R.propLog = function (node) {
    S.shell(node, 'Propietats dels logaritmes',
      'Les quatre propietats converteixen productes en sumes, quocients en restes i potències en productes. ' +
      'Escriu la base, dos nombres positius i un exponent enter. Exemple: base <code>2</code>, $x=8$, $y=4$, exponent <code>3</code>.',
      [ {id:'b', label:'Base a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'x', type:'number', value:8, min:0.0001, max:1000000, step:0.0001},
        {id:'y', label:'y', type:'number', value:4, min:0.0001, max:1000000, step:0.0001},
        {id:'p', label:'Exponent / índex p', type:'number', value:3, min:-10, max:10},
        {type:'presets', list:[
          {label:'base 2 · 8 i 4', apply:function(c){ c.b.value=2; c.x.value=8; c.y.value=4; c.p.value=3; }},
          {label:'base 10 · 100 i 5', apply:function(c){ c.b.value=10; c.x.value=100; c.y.value=5; c.p.value=2; }},
          {label:'base 3 · 81 i 27', apply:function(c){ c.b.value=3; c.x.value=81; c.y.value=27; c.p.value=4; }},
          {label:'base e · 20 i 4', apply:function(c){ c.b.value=2.718282; c.x.value=20; c.y.value=4; c.p.value=2; }}
        ]} ],
      function (v) {
        var b = S.real(v.b, 0.0001, 100000, 'La base');
        var x = S.real(v.x, -1e12, 1e12, 'El nombre x');
        var y = S.real(v.y, -1e12, 1e12, 'El nombre y');
        var p = S.entero(v.p, -10, 10, 'L\'exponent');
        if (x <= 0 || y <= 0) throw Error('Els dos nombres han de ser positius: només els nombres més grans que 0 tenen logaritme.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('La base ha de ser positiva i diferent de 1.');
        if (p === 0) throw Error('Usa un exponent diferent de 0 perquè les propietats de la potència i de l\'arrel es vegin.');
        var P = S.logProp(b, x, y);
        var pot = P.potencia(p);
        var idxR = Math.abs(p);
        var raizIzq = S.logb(Math.pow(x, 1 / idxR), b), raizDer = P.lx / idxR;

        var h = '';
        h += S.tabla(['Propietat', 'Enunciat', 'Costat esquerre', 'Costat dret', ''], [
          ['Producte', K('\\log_a(xy) = \\log_a x + \\log_a y'), K(kf(P.producto.izq, 6)), K(kf(P.producto.der, 6)), coincide(P.producto.izq, P.producto.der)],
          ['Quocient', K('\\log_a\\dfrac{x}{y} = \\log_a x - \\log_a y'), K(kf(P.cociente.izq, 6)), K(kf(P.cociente.der, 6)), coincide(P.cociente.izq, P.cociente.der)],
          ['Potència', K('\\log_a x^{p} = p\\log_a x'), K(kf(pot.izq, 6)), K(kf(pot.der, 6)), coincide(pot.izq, pot.der)],
          ['Arrel', K('\\log_a\\sqrt[p]{x} = \\dfrac{1}{p}\\log_a x'), K(kf(raizIzq, 6)), K(kf(raizDer, 6)), coincide(raizIzq, raizDer)]
        ], {thPrimera:true});

        h += '<h5 class="mx-title">Demostració de la propietat del producte</h5>';
        h += S.paso(1, 'Anomenem $A = \\log_a x$ i $B = \\log_a y$. Per definició, $a^{A} = x$ i $a^{B} = y$.');
        h += S.paso(2, 'Es multipliquen les dues igualtats: $x\\,y = a^{A}\\cdot a^{B} = a^{A+B}$, usant que en multiplicar potències de la mateixa base se sumen els exponents.');
        h += S.paso(3, 'Tornant a la definició de logaritme: $\\log_a(x\\,y) = A + B = \\log_a x + \\log_a y$.', 'ap-paso-clave');
        h += '<div class="mx-info">Amb la divisió en el pas 2 surt la propietat del quocient; elevant a $p$ surt la de la potència, i com una arrel és una potència d\'exponent $1/p$, la de l\'arrel és un cas particular de l\'anterior.</div>';

        h += S.kvs([
          '$\\log_{' + kf(b) + '} ' + kf(x) + ' = ' + kf(P.lx, 6) + '$',
          '$\\log_{' + kf(b) + '} ' + kf(y) + ' = ' + kf(P.ly, 6) + '$',
          '$\\log_{' + kf(b) + '}(' + kf(x) + '\\cdot ' + kf(y) + ') = ' + kf(P.producto.izq, 6) + '$'
        ]);
        h += '<div class="mx-info"><b>Compte:</b> no existeix cap propietat per al logaritme d\'una suma. ' +
          '$\\log_a(x+y)$ <b>no</b> és $\\log_a x + \\log_a y$: aquí valdrien $' + kf(S.logb(x + y, b), 6) + '$ i $' + kf(P.lx + P.ly, 6) + '$, que són diferents.</div>';
        return h;
      });
  };

  /* ==================================================================
     9 · CAMBIO DE BASE  (clave cambioBase)
     ================================================================== */
  R.cambioBase = function (node) {
    S.shell(node, 'Canvi de base',
      'La calculadora només porta $\\log$ (base 10) i $\\ln$ (base $e$). Per a qualsevol altra base es fa servir ' +
      '$\\log_a x = \\dfrac{\\log_c x}{\\log_c a}$. Escriu la base original, l\'argument i la base intermèdia. ' +
      'Exemple: base <code>2</code>, argument <code>11</code> i base intermèdia <code>10</code>.',
      [ {id:'a', label:'Base original a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'Argument x', type:'number', value:11, min:0.0001, max:1000000, step:0.0001},
        {id:'c', label:'Base intermèdia c', type:'number', value:10, min:0.02, max:1000, step:0.01},
        {type:'presets', list:[
          {label:'log₂11 amb log', apply:function(c){ c.a.value=2; c.x.value=11; c.c.value=10; }},
          {label:'log₂11 amb ln', apply:function(c){ c.a.value=2; c.x.value=11; c.c.value=2.718282; }},
          {label:'log₅200', apply:function(c){ c.a.value=5; c.x.value=200; c.c.value=10; }},
          {label:'log₇343', title:'Surt exacte', apply:function(c){ c.a.value=7; c.x.value=343; c.c.value=10; }}
        ]} ],
      function (v) {
        var a = S.real(v.a, 0.0001, 100000, 'La base original');
        var x = S.real(v.x, -1e12, 1e12, 'L\'argument');
        var c = S.real(v.c, 0.0001, 100000, 'La base intermèdia');
        if (x <= 0) throw Error('L\'argument ha de ser més gran que 0.');
        if (a <= 0 || Math.abs(a - 1) < 1e-12) throw Error('La base original ha de ser positiva i diferent de 1.');
        if (c <= 0 || Math.abs(c - 1) < 1e-12) throw Error('La base intermèdia ha de ser positiva i diferent de 1.');

        var res = S.logb(x, a);
        var lcx = S.logb(x, c), lca = S.logb(a, c);
        var nombre = Math.abs(c - 10) < 1e-9 ? '\\log' : (Math.abs(c - Math.E) < 1e-4 ? '\\ln' : '\\log_{' + kf(c) + '}');

        var h = '';
        h += KD('\\log_{a} x = \\dfrac{\\log_{c} x}{\\log_{c} a}');
        h += '<h5 class="mx-title">D\'on surt la fórmula</h5>';
        h += S.paso(1, 'Anomenem $z = \\log_a x$, que per definició vol dir $a^{z} = x$.');
        h += S.paso(2, 'Es prenen logaritmes en base $c$ en els dos costats: $\\log_c(a^{z}) = \\log_c x$.');
        h += S.paso(3, 'Per la propietat de la potència, $z\\,\\log_c a = \\log_c x$, i, aïllant, $z = \\dfrac{\\log_c x}{\\log_c a}$.', 'ap-paso-clave');

        h += S.paso(4, 'En aquest cas: $\\log_{' + kf(a) + '} ' + kf(x) + ' = \\dfrac{' + nombre + ' ' + kf(x) + '}{' + nombre + ' ' + kf(a) + '} = ' +
          '\\dfrac{' + kf(lcx, 6) + '}{' + kf(lca, 6) + '} = ' + kf(res, 6) + '$.', 'ap-paso-clave');
        h += S.resultado(K(kf(res, 6)), 'valor de $\\log_{' + kf(a) + '} ' + kf(x) + '$');

        h += S.tabla(['Base intermèdia', 'Numerador', 'Denominador', 'Quocient'], [
          ['decimal (10)', K(kf(Math.log10(x), 6)), K(kf(Math.log10(a), 6)), K(kf(Math.log10(x) / Math.log10(a), 6))],
          ['neperiana ($e$)', K(kf(Math.log(x), 6)), K(kf(Math.log(a), 6)), K(kf(Math.log(x) / Math.log(a), 6))],
          ['la que has triat (' + nc(c, 4) + ')', K(kf(lcx, 6)), K(kf(lca, 6)), K(kf(lcx / lca, 6))]
        ], {thPrimera:true});
        h += '<div class="mx-info">És igual la base intermèdia que triïs: el quocient surt sempre igual. Aquesta és la gràcia de la fórmula. ' +
          'Comprovació amb l\'exponencial: $' + kf(a) + '^{' + kf(res, 6) + '} = ' + kf(Math.pow(a, res), 6) + '$.</div>';
        return h;
      });
  };

  /* ==================================================================
     10 · ECUACIONES EXPONENCIALES  (clave expLog)
     ================================================================== */
  R.expLog = function (node) {
    S.shell(node, 'Equacions exponencials resoltes amb logaritmes',
      'Quan la incògnita està en l\'exponent cal «baixar-la» prenent logaritmes. Es resol $A\\cdot b^{x} = C$. ' +
      'Escriu els tres nombres amb la coma decimal si cal. Exemple: $A=1$, $b=2$ i $C=50$, és a dir $2^{x} = 50$.',
      [ {id:'A', label:'Coeficient A', type:'number', value:1, min:0.01, max:100000, step:0.01},
        {id:'b', label:'Base b', type:'number', value:2, min:0.02, max:100, step:0.01},
        {id:'C', label:'Resultat C', type:'number', value:50, min:0.0001, max:1000000, step:0.01},
        {type:'presets', list:[
          {label:'2^x = 50', apply:function(c){ c.A.value=1; c.b.value=2; c.C.value=50; }},
          {label:'3^x = 81', title:'Surt exacte', apply:function(c){ c.A.value=1; c.b.value=3; c.C.value=81; }},
          {label:'1000·1,02^x = 1500', title:'Interès compost', apply:function(c){ c.A.value=1000; c.b.value=1.02; c.C.value=1500; }},
          {label:'5·2^x = 320', apply:function(c){ c.A.value=5; c.b.value=2; c.C.value=320; }},
          {label:'0,5^x = 0,125', apply:function(c){ c.A.value=1; c.b.value=0.5; c.C.value=0.125; }}
        ]} ],
      function (v) {
        var A = S.real(v.A, 0.01, 1e9, 'El coeficient A');
        var b = S.real(v.b, 0.0001, 1000, 'La base');
        var C = S.real(v.C, -1e12, 1e12, 'El resultat C');
        if (A === 0) throw Error('Amb $A = 0$ el membre esquerre val sempre 0: l\'equació no té incògnita.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('La base ha de ser positiva i diferent de 1.');
        if (C / A <= 0) throw Error('Una potència de base positiva és sempre positiva, així que $C/A$ ha de ser més gran que 0. Amb aquestes dades l\'equació no té solució real.');

        var razon = C / A;
        var x0 = S.logb(razon, b);
        var exacto = Number.isInteger(S.casi(x0));

        var h = '';
        h += S.paso(1, 'S\'aïlla la potència: $' + kf(A) + '\\cdot ' + kf(b) + '^{x} = ' + kf(C) + ' \\Rightarrow ' + kf(b) + '^{x} = \\dfrac{' + kf(C) + '}{' + kf(A) + '} = ' + kf(razon, 6) + '$.');
        h += S.paso(2, 'Es prenen logaritmes en els dos membres (serveix qualsevol base; se sol fer servir la decimal): $\\log\\left(' + kf(b) + '^{x}\\right) = \\log ' + kf(razon, 6) + '$.');
        h += S.paso(3, 'La propietat de la potència baixa la incògnita: $x\\,\\log ' + kf(b) + ' = \\log ' + kf(razon, 6) + '$.');
        h += S.paso(4, 'S\'aïlla: $x = \\dfrac{\\log ' + kf(razon, 6) + '}{\\log ' + kf(b) + '} = \\log_{' + kf(b) + '} ' + kf(razon, 6) + ' = ' + kf(x0, 6) + '$.', 'ap-paso-clave');
        h += S.paso(5, 'Comprovació: $' + kf(A) + '\\cdot ' + kf(b) + '^{' + kf(x0, 6) + '} = ' + kf(A * Math.pow(b, x0), 6) + '$, que és $C$.');

        h += S.resultado(K((exacto ? String(S.casi(x0)) : kf(x0, 6))), 'solució de $' + kf(A) + '\\cdot ' + kf(b) + '^{x} = ' + kf(C) + '$');

        /* Gráfica: la exponencial cortando a la recta horizontal y = C */
        var xr = Math.max(2, Math.abs(x0));
        var xmin = Math.floor(Math.min(-1, x0 - xr * 0.6));
        var xmax = Math.ceil(Math.max(1, x0 + xr * 0.6));
        var ymax = Math.max(C * 1.6, A * Math.pow(b, xmax));
        if (!Number.isFinite(ymax) || ymax > 1e7) ymax = C * 2;
        h += S.ejes({
          xmin: xmin, xmax: xmax, ymin: 0, ymax: ymax, W: 1000, H: 560,
          paso: Math.max(1, Math.round((xmax - xmin) / 10)),
          pasoY: Math.max(1, Math.round(ymax / 8)),
          curvas: [
            { f: function (t) { return A * Math.pow(b, t); }, col: COL.azul, label: 'y = ' + kf(A) + '\\cdot ' + kf(b) + '^{x}', lx: 90, ly: 80 },
            { f: function () { return C; }, col: COL.rojo, dash: '8 6', label: 'y = ' + kf(C), lx: 90, ly: 130 }
          ],
          puntos: [{ x: x0, y: C, tex: 'x = ' + kf(x0, 4), col: COL.verde }],
          cap: 'Resoldre l\'equació exponencial és buscar l\'abscissa del punt en què la corba assoleix l\'altura $C$. La corba és creixent si la base és més gran que 1 i decreixent si és entre 0 i 1, així que la solució és única.'
        });

        h += '<div class="mx-info"><b>Aplicació.</b> Amb $A$ igual al capital inicial, $b = 1+r$ i $C$ el muntant, el mateix càlcul respon a ' +
          '«Quants anys triga un capital a arribar a certa quantitat al $r$ per u d\'interès compost?»: $t = \\dfrac{\\log(C/A)}{\\log(1+r)}$.</div>';
        return h;
      });
  };

  /* ==================================================================
     11 · LOGARITMOS NEPERIANOS Y CRECIMIENTO  (clave neperiano)
     ================================================================== */
  R.neperiano = function (node) {
    S.shell(node, 'Logaritmes neperians i el número e',
      'El nombre $e = 2{,}718281828\\ldots$ és irracional i és la base dels logaritmes neperians, que s\'escriuen $\\ln$. ' +
      'Escriu un nombre positiu per a calcular el logaritme neperià i les dades d\'un creixement continu $P = P_0e^{rt}$. ' +
      'Exemple: $x = 20$, població inicial <code>30</code> milions, taxa <code>2</code> % i <code>20</code> anys.',
      [ {id:'x', label:'Número x', type:'number', value:20, min:0.0001, max:1000000, step:0.0001},
        {id:'P0', label:'Valor inicial P₀', type:'number', value:30, min:0.01, max:1000000, step:0.01},
        {id:'r', label:'Taxa anual r (%)', type:'number', value:2, min:-50, max:200, step:0.1},
        {id:'t', label:'Temps t (anys)', type:'number', value:20, min:0, max:500, step:0.5},
        {type:'presets', list:[
          {label:'ln 20', apply:function(c){ c.x.value=20; }},
          {label:'ln e', apply:function(c){ c.x.value=2.718282; }},
          {label:'ln 1', apply:function(c){ c.x.value=1; }},
          {label:'població 2%', apply:function(c){ c.P0.value=30; c.r.value=2; c.t.value=20; }},
          {label:'bacteris 35 %', apply:function(c){ c.P0.value=1; c.r.value=35; c.t.value=10; }}
        ]} ],
      function (v) {
        var x = S.real(v.x, -1e12, 1e12, 'El nombre x');
        var P0 = S.real(v.P0, 0.0001, 1e9, 'El valor inicial');
        var r = S.real(v.r, -99, 500, 'La taxa') / 100;
        var t = S.real(v.t, 0, 1000, 'El temps');
        if (x <= 0) throw Error('El logaritme neperià només existeix per a nombres més grans que 0.');

        var ln = S.casi(Math.log(x)), ex = Math.exp(x > 30 ? 30 : x);
        var P = P0 * Math.exp(r * t);
        var dobla = r > 0 ? Math.log(2) / r : NaN;

        var h = '';
        h += KD('\\ln x = \\log_{e} x \\iff e^{\\ln x} = x, \\qquad e = 2{,}718281828\\ldots');
        h += S.kvs([
          '$\\ln ' + kf(x) + ' = ' + kf(ln, 6) + '$',
          '$\\log ' + kf(x) + ' = ' + kf(Math.log10(x), 6) + '$',
          '$\\dfrac{\\ln ' + kf(x) + '}{\\ln 10} = ' + kf(Math.log(x) / Math.log(10), 6) + '$ (canvi de base)',
          '$e^{' + kf(Math.min(x, 30)) + '} = ' + kf(ex, 4) + '$'
        ]);

        h += S.ejes({
          xmin: -2, xmax: 6, ymin: -3, ymax: 6, W: 1000, H: 600, paso: 1, pasoY: 1,
          curvas: [
            { f: function (u) { return Math.exp(u); }, col: COL.azul, label: 'y = e^{x}', lx: 620, ly: 90 },
            { f: function (u) { return u > 0 ? Math.log(u) : NaN; }, col: COL.rojo, label: 'y = \\ln x', lx: 700, ly: 330 },
            { f: function (u) { return u; }, col: COL.gris, dash: '6 6', label: 'y = x', lx: 500, ly: 150 }
          ],
          puntos: [{ x: 1, y: 0, tex: '(1,0)', col: COL.rojo }, { x: 0, y: 1, tex: '(0,1)', col: COL.azul }],
          cap: 'L\'exponencial i el logaritme neperià són funcions inverses: les gràfiques són simètriques respecte de la recta $y = x$. L\'exponencial passa per $(0,1)$ i el logaritme per $(1,0)$; el logaritme només existeix per a $x>0$ i baixa cap a $-\\infty$ quan $x$ s\'apropa a 0.'
        });

        h += '<h5 class="mx-title">Creixement continu</h5>';
        h += KD('P = P_{0}\\,e^{r t}\\qquad\\Longrightarrow\\qquad t = \\dfrac{1}{r}\\ln\\dfrac{P}{P_{0}}');
        h += S.paso(1, 'Amb $P_0 = ' + kf(P0) + '$, $r = ' + kf(r, 4) + '$ i $t = ' + kf(t) + '$ anys: $P = ' + kf(P0) + '\\cdot e^{' + kf(r, 4) + '\\cdot ' + kf(t) + '} = ' + kf(P, 4) + '$.', 'ap-paso-clave');
        h += S.paso(2, 'Per a saber quant triga a duplicar-se s\'aïlla el temps: $t = \\dfrac{\\ln 2}{r}' +
          (r > 0 ? ' = \\dfrac{0{,}6931}{' + kf(r, 4) + '} = ' + kf(dobla, 3) + '$ anys' : '$, que només té sentit si la taxa és positiva') + '.');
        h += S.resultado(K(kf(P, 4)), 'valor al cap de $' + kf(t) + '$ anys');
        h += '<div class="mx-info">Aquest model descriu poblacions sense límits d\'aliment o espai, la reproducció de bacteris per fissió binària o un capital amb capitalització contínua. ' +
          'Quan apareixen limitacions el creixement deixa de ser exponencial i s\'estabilitza.</div>';
        return h;
      });
  };

  /* ==================================================================
     12 · ECUACIONES LOGARÍTMICAS  (clave ecuacionesLog)
     ================================================================== */
  R.ecuacionesLog = function (node) {
    S.shell(node, 'Equacions logarítmiques',
      'Es resolen dos tipus. Tipus A: $\\log_b(ax+c) = m$, que es passa a forma exponencial. ' +
      'Tipus B: $\\log_b x + \\log_b(x+k) = m$, on primer s\'ajunta la suma en un sol logaritme. ' +
      'Escriu les dades amb enters. Exemple del tipus A: base <code>2</code>, $a=1$, $c=6$, $m=3$, és a dir $\\log_2(x+6) = 3$.',
      [ {id:'tipo', label:'Tipus d\'equació', type:'select', value:'A',
          options:[{value:'A', label:'A · log_b(ax+c) = m'}, {value:'B', label:'B · log_b x + log_b(x+k) = m'}]},
        {id:'b', label:'Base b', type:'number', value:2, min:2, max:100},
        {id:'a', label:'a (tipus A)', type:'number', value:1, min:-50, max:50},
        {id:'c', label:'c (tipus A)', type:'number', value:6, min:-500, max:500},
        {id:'k', label:'k (tipus B)', type:'number', value:6, min:-500, max:500},
        {id:'m', label:'m (valor del logaritme)', type:'number', value:3, min:-10, max:10},
        {type:'presets', list:[
          {label:'log₂(x+6)=3', apply:function(c){ c.tipo.value='A'; c.b.value=2; c.a.value=1; c.c.value=6; c.m.value=3; }},
          {label:'log(2x-1)=2', apply:function(c){ c.tipo.value='A'; c.b.value=10; c.a.value=2; c.c.value=-1; c.m.value=2; }},
          {label:'log₂x+log₂(x+6)=4', apply:function(c){ c.tipo.value='B'; c.b.value=2; c.k.value=6; c.m.value=4; }},
          {label:'log x+log(x+3)=1', apply:function(c){ c.tipo.value='B'; c.b.value=10; c.k.value=3; c.m.value=1; }}
        ]} ],
      function (v) {
        var tipo = String(v.tipo) === 'B' ? 'B' : 'A';
        var b = S.entero(v.b, 2, 100, 'La base');
        var m = S.entero(v.m, -10, 10, 'El valor m del logaritme');
        var pot = Math.pow(b, m);
        function mas(n) { return n === 0 ? '' : (n < 0 ? ' - ' + (-n) : ' + ' + n); }
        var h = '';
        h += '<p class="mx-instr">Regla d’or: tota equació logarítmica es resol deixant <b>un sol logaritme</b> a cada membre i aplicant després la definició (o, si hi ha un logaritme a cada costat, igualant els arguments). ' +
          'I al final cal <b>comprovar el domini</b>: els arguments han de quedar positius.</p>';

        if (tipo === 'A') {
          var a = S.entero(v.a, -50, 50, 'El coeficient a');
          var c = S.entero(v.c, -500, 500, 'El terme c');
          if (a === 0) throw Error('Amb $a = 0$ desapareix la incògnita: escriu un altre coeficient, per exemple 1.');
          var x = (pot - c) / a;
          var arg = a * x + c;
          h += S.paso(1, 'Equació: $\\log_{' + b + '}(' + (a === 1 ? '' : a) + 'x' + mas(c) + ') = ' + m + '$.');
          h += S.paso(2, 'S\'aplica la definició de logaritme: $' + (a === 1 ? '' : a) + 'x' + mas(c) + ' = ' + b + '^{' + m + '} = ' + kf(pot, 6) + '$.');
          h += S.paso(3, 'S’aïlla la incògnita: $x = ' + (a === 1 ? kf(pot, 6) + mas(-c) : '\\dfrac{' + kf(pot, 6) + mas(-c) + '}{' + a + '}') + (a === 1 && c === 0 ? '' : ' = ' + kf(x, 6)) + '$.', 'ap-paso-clave');
          h += S.paso(4, 'Comprovació del domini: l\'argument val $' + kf(arg, 6) + '$, que és ' +
            (arg > 0 ? 'positiu, per tant la solució és vàlida' : 'nul o negatiu, per tant cal rebutjar la solució') + '.',
            arg > 0 ? 'ap-paso-clave' : 'ap-paso-avi');
          h += S.resultado(arg > 0 ? K('x = ' + kf(x, 6)) : K('\\text{sense solució}'), 'solució de l\'equació');
          h += S.kvs([
            'Argument en la solució: $' + kf(arg, 6) + '$',
            arg > 0 ? S.badge('solució vàlida', 'si') : S.badge('solució rebutjada pel domini', 'no'),
            'Verificació: $\\log_{' + b + '} ' + kf(arg, 6) + ' = ' + (arg > 0 ? kf(S.logb(arg, b), 6) : '\\text{no existeix}') + '$'
          ]);
        } else {
          var k = S.entero(v.k, -500, 500, 'El desplaçament k');
          h += S.paso(1, 'Equació: $\\log_{' + b + '} x + \\log_{' + b + '}' + (k === 0 ? ' x' : '(x' + mas(k) + ')') + ' = ' + m + '$.');
          h += S.paso(2, 'La suma de logaritmes és el logaritme del producte: $\\log_{' + b + '}\\left[x\\,' + (k === 0 ? 'x' : '(x' + mas(k) + ')') + '\\right] = ' + m + '$.');
          h += S.paso(3, 'Definició de logaritme: $x^{2} ' + (k === 0 ? '' : (k < 0 ? '- ' : '+ ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x') + ' = ' + b + '^{' + m + '} = ' + kf(pot, 6) + '$, és a dir l\'equació de segon grau $x^{2} ' +
            (k === 0 ? '' : (k < 0 ? '- ' : '+ ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x') + ' - ' + kf(pot, 6) + ' = 0$.');
          var disc = k * k + 4 * pot;
          if (disc < 0) throw Error('El discriminant és negatiu: amb aquestes dades l\'equació no té solucions reals.');
          var r1 = (-k + Math.sqrt(disc)) / 2, r2 = (-k - Math.sqrt(disc)) / 2;
          h += S.paso(4, 'Fórmula de l’equació de segon grau: $x = ' + (k === 0 ? '\\pm \\sqrt{' + kf(pot, 6) + '}' : 'rebutjada' + (-k) + ' \\pm \\sqrt{' + kf(disc, 6) + '}}{2}') + '$, que dona $x_1 = ' + kf(r1, 6) + '$ i $x_2 = ' + kf(r2, 6) + '$.');
          function valida(x) { return x > 0 && x + k > 0; }
          var buenas = [r1, r2].filter(valida);
          h += S.paso(5, 'Comprovació del domini: ' + (k === 0 ? 'cal' : 'calen') + ' $x>0$' + (k === 0 ? '' : ' i $x' + mas(k) + '>0$') + '. ' +
            (buenas.length === 1 ? 'Només una de les dues arrels el compleix: l\'altra és una <b>solució falsa</b> que cal rebutjar.'
              : (buenas.length ? 'Les dues arrels són vàlides.' : 'Cap arrel no compleix el domini: l\'equació no té solució.')),
            buenas.length ? 'ap-paso-clave' : 'ap-paso-avi');
          var col = function (L) { return k === 0 ? L.filter(function (_, z) { return z !== 2; }) : L; };
          h += S.tabla(col(['Arrel', 'Valor de $x$', 'Valor de $x' + mas(k) + '$', 'Domini']), [
            col([K('x_1'), K(kf(r1, 6)), K(kf(r1 + k, 6)), valida(r1) ? S.badge('vàlida', 'si') : S.badge('rechazada', 'no')]),
            col([K('x_2'), K(kf(r2, 6)), K(kf(r2 + k, 6)), valida(r2) ? S.badge('vàlida', 'si') : S.badge('rechazada', 'no')])
          ], {thPrimera:false});
          h += S.resultado(buenas.length ? K(buenas.map(function (x) { return 'x = ' + kf(x, 6); }).join(',\\; ')) : K('\\text{sense solució}'),
            'solució de l\'equació');
          if (buenas.length) {
            var xb = buenas[0];
            h += '<div class="mx-info">Verificació amb la solució vàlida: $\\log_{' + b + '} ' + kf(xb, 6) + ' + \\log_{' + b + '} ' + kf(xb + k, 6) + ' = ' +
              kf(S.logb(xb, b) + S.logb(xb + k, b), 6) + '$, que és $m = ' + m + '$.</div>';
          }
        }
        h += '<div class="mx-info"><b>Error freqüent:</b> donar per bona una arrel negativa. En una equació logarítmica la comprovació no és opcional: forma part de la resolució, perquè en ajuntar logaritmes s\'amplia el domini.</div>';
        return h;
      });
  };

  /* ==================================================================
     13 · ENTRENADOR DE LA PRÁCTICA FINAL  (clave entrenaReales)
     ================================================================== */
  R.entrenaReales = function (node) {
    var est = { ej: null, bloque: null };

    function ale(n) { return Math.floor(Math.random() * n); }
    function elige(L) { return L[ale(L.length)]; }

    function nuevo(bloque) {
      var e = { bloque: bloque };
      if (bloque === 'racionales') {
        var a = 1 + ale(9), b = 2 + ale(9), c = 1 + ale(9), d = 2 + ale(9);
        var f = new S.Frac(a, b).mas(new S.Frac(c, d));
        e.enun = 'Calcula i simplifica $\\dfrac{' + a + '}{' + b + '} + \\dfrac{' + c + '}{' + d + '}$.';
        e.pista = 'Redueix a comú denominador amb el m.c.m. de ' + b + ' i ' + d + ', suma els numeradors i simplifica.';
        e.solTex = f.tex();
        e.val = f.val();
        e.formato = 'Escriu la fracció amb barra, per exemple <code>7/12</code>, o el seu valor decimal.';
      } else if (bloque === 'notacion') {
        var m1 = 1 + ale(9), e1 = 3 + ale(9), m2 = 1 + ale(9), e2 = 2 + ale(7);
        var x = (m1 * m2) * Math.pow(10, e1 + e2);
        var nc1 = S.notCient(x, 4);
        e.enun = 'Escriu en notació científica el resultat de $(' + m1 + '\\cdot 10^{' + e1 + '}) \\cdot (' + m2 + '\\cdot 10^{' + e2 + '})$.';
        e.pista = 'Multiplica les mantisses, suma els exponents i ajusta la mantissa a l\'interval $[1,10)$.';
        e.solTex = nc1.tex;
        e.val = x;
        e.formato = 'Escriu el nombre amb la lletra e per a l\'exponent, per exemple <code>3,5e8</code>.';
      } else if (bloque === 'radicales') {
        var p = elige([2, 3, 5, 7]), q = 2 + ale(4), idx = elige([2, 2, 3]);
        var N = Math.pow(q, idx) * p;
        var s = S.simplificaRadical(N, idx, 1);
        e.enun = 'Simplifica $' + (idx === 2 ? '\\sqrt{' + N + '}' : '\\sqrt[' + idx + ']{' + N + '}') + '$ extraient tots els factors possibles.';
        e.pista = 'Factoritza ' + N + ' i divideix cada exponent entre l\'índex ' + idx + '.';
        e.solTex = S.radTex(s.fuera, idx, s.dentro);
        e.val = Math.pow(N, 1 / idx);
        e.formato = 'Escriu el valor decimal aproximat amb quatre xifres decimals, per exemple <code>8,4853</code>.';
      } else if (bloque === 'logaritmos') {
        var bb = elige([2, 3, 5, 10]), kk = 1 + ale(5);
        var arg = Math.pow(bb, kk);
        e.enun = 'Calcula $\\log_{' + bb + '} ' + arg + '$ usant la definició de logaritme.';
        e.pista = 'Pregunta\'t a quin exponent cal elevar ' + bb + ' per a obtenir ' + arg + '.';
        e.solTex = String(kk);
        e.val = kk;
        e.formato = 'Escriu un nombre enter, per exemple <code>4</code>.';
      } else {
        var z = (1 + ale(900)) / 1000 + ale(9);          /* número con 4 decimales */
        var red = S.redondea(z, 2);
        e.enun = 'El valor exacte és $' + kf(z, 4) + '$. S\'aproxima arrodonint a dos decimals. Quin és l\'error absolut comès?';
        e.pista = 'Arrodoneix primer (' + nc(red, 2) + ') i després calcula la diferència en valor absolut.';
        e.solTex = kf(S.errAbs(z, red), 6);
        e.val = S.errAbs(z, red);
        e.formato = 'Escriu l\'error amb coma decimal, per exemple <code>0,0023</code>.';
      }
      return e;
    }

    S.shell(node, 'Entrenador de nombres reals',
      'Tria un bloc, resol l\'exercici que apareix i escriu el teu resultat perquè l\'applet el corregeixi. ' +
      'El botó «Un altre exercici» en genera un de nou. Les respostes s\'admeten com a nombre decimal amb coma o com a fracció amb barra: ' +
      '<code>0,75</code> o <code>3/4</code>.',
      [ {id:'bloque', label:'Bloc', type:'select', value:'radicales',
          options:[
            {value:'racionales', label:'racionals i fraccions'},
            {value:'notacion', label:'notació científica'},
            {value:'radicales', label:'radicales'},
            {value:'logaritmos', label:'logaritmos'},
            {value:'errores', label:'aproximacions i errors'}
          ]},
        {id:'resp', label:'La teva resposta', type:'text', value:'', ancho:'200px', place:'per exemple 3/4 o 0,75'},
        {id:'ver', label:'Mostra la solució', type:'check', value:false},
        {type:'button', id:'otro', label:'Un altre exercici', click:function (ctl) {
          est.ej = null;
          if (ctl.resp) ctl.resp.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }} ],
      function (v, ctl) {
        var bloque = String(v.bloque);
        if (!est.ej || est.bloque !== bloque) { est.ej = nuevo(bloque); est.bloque = bloque; }
        var e = est.ej;

        var h = '<div class="ap-enun">' + e.enun + '</div>';
        h += '<div class="mx-info">Format de la resposta: ' + e.formato + '</div>';

        var txt = String(v.resp || '').trim();
        if (txt) {
          var dado = null, msg = '';
          try { dado = S.valorSimbolico(txt).v; }
          catch (x) { msg = x.message; }
          if (dado === null) h += '<div class="ap-ko">No entenc la resposta: ' + S.esc(msg) + '</div>';
          else if (casiIgual(dado, e.val, 1e-3)) h += '<div class="ap-ok">' + S.badge('correcto', 'si') + ' La teva resposta coincideix amb el resultat esperat.</div>';
          else h += '<div class="ap-ko">' + S.badge('encara no', 'no') + ' Revisa el càlcul. Pista: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Pista disponible: ' + e.pista + '</div>';
        }

        if (v.ver === true || v.ver === 'true') {
          h += S.resultado(K(e.solTex), 'solució de l\'exercici');
        } else {
          h += '<div class="mx-info">Marca «Mostra la solució» només després d\'intentar-ho: l\'aprenentatge és en l\'intent, no en la resposta.</div>';
        }
        return h;
      });
  };

  S.extraC = true;
})();
