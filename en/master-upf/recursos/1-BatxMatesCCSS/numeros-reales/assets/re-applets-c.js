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
  if (!S) { console.error('[reals] re-applets.js not loaded'); return; }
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
    return casiIgual(a, b, 1e-9) ? S.badge('matches', 'si') : S.badge('does not match', 'no');
  }

  /* Lista de enteros escrita por el alumno: "3 2 50; -2 2 8" */
  function bloques(txt, porBloque, nombre, ejemplo) {
    var bruto = String(txt || '').split(/[;\n]+/).map(function (t) { return t.trim(); })
      .filter(function (t) { return t.length; });
    if (!bruto.length) throw Error('Enter at least one block. ' + ejemplo);
    return bruto.map(function (t) {
      var p = t.split(/[\s,]+/).filter(Boolean);
      if (p.length !== porBloque)
        throw Error('Each block of ' + nombre + ' needs ' + porBloque + ' integers separated by spaces. ' + ejemplo);
      return p.map(function (q, i) { return S.entero(q, -9999, 9999, 'The number ' + (i + 1) + ' of block “' + t + '”'); });
    });
  }

  /* ==================================================================
     1 · POTENCIAS DE EXPONENTE FRACCIONARIO  (clave potenciaFraccionaria)
     ================================================================== */
  R.potenciaFraccionaria = function (node) {
    S.shell(node, 'Powers with fractional exponents',
      'A fractional exponent is nothing more than a radical written in another way: $a^{m/n} = \\sqrt[n]{a^{m}}$. ' +
      'Enter the base and the two parts of the exponent as integers. Example: base <code>8</code>, ' +
      'numerator <code>2</code> and denominator <code>3</code> to study $8^{2/3} = \\sqrt[3]{8^{2}}$.',
      [ {id:'a', label:'Base a', type:'number', value:8, min:-999, max:999},
        {id:'m', label:'Numerator m of the exponent', type:'number', value:2, min:-30, max:30},
        {id:'n', label:'Denominator n (index)', type:'number', value:3, min:2, max:12},
        {type:'presets', list:[
          {label:'8^(2/3)', title:'Exact cube root', apply:function(c){ c.a.value=8; c.m.value=2; c.n.value=3; }},
          {label:'16^(3/4)', title:'The exponent can be simplified', apply:function(c){ c.a.value=16; c.m.value=3; c.n.value=4; }},
          {label:'5^(-1/2)', title:'Negative exponent: goes to the denominator', apply:function(c){ c.a.value=5; c.m.value=-1; c.n.value=2; }},
          {label:'32^(4/10)', title:'Reducible fraction in the exponent', apply:function(c){ c.a.value=32; c.m.value=4; c.n.value=10; }},
          {label:'-27^(1/3)', title:'Odd index: it does exist', apply:function(c){ c.a.value=-27; c.m.value=1; c.n.value=3; }}
        ]} ],
      function (v) {
        var a = S.entero(v.a, -999, 999, 'The base');
        var m = S.entero(v.m, -30, 30, 'The numerator of the exponent');
        var n = S.entero(v.n, 2, 12, 'The denominator of the exponent (the index)');
        var idx = n === 2 ? '' : '[' + n + ']';
        var A = a < 0 ? '\\left(' + a + '\\right)' : String(a);
        if (a === 0 && m <= 0) throw Error('Base 0 only allows positive exponents: $0^{-1/2}$ does not exist.');
        if (a < 0 && n % 2 === 0)
          throw Error('With a negative base and an even denominator the power is not defined in the real numbers, because $\\sqrt' + idx + '{' + a + '}$ does not exist. Use a positive base or an odd denominator.');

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
        h += '<p class="mx-info">Both readings give the same number: you can raise to the power first and then take the root, or take the root first and then raise. The second way is usually easier.</p>';

        var expTex = (m < 0 ? '-\\dfrac{' + (-m) + '}{' + n + '}' : '\\dfrac{' + m + '}{' + n + '}');
        var pasos = '';
        pasos += S.paso(1, 'Written with a fractional exponent: $' + A + '^{' + expTex + '}$.');
        pasos += S.paso(2, 'As a radical: $' + A + '^{' + expTex + '} = ' +
          (m < 0 ? '\\dfrac{1}{\\sqrt' + idx + '{' + A + '^{' + (-m) + '}}}' : '\\sqrt' + idx + '{' + A + '^{' + m + '}}') + '$.');
        if (reducido) {
          pasos += S.paso(3, 'The exponent fraction can be simplified: $\\dfrac{' + m + '}{' + n + '} = ' + fr.tex() +
            '$, so the index of the radical goes down from $' + n + '$ a $' + Math.abs(nR) + '$.', 'ap-paso-clave');
        } else {
          pasos += S.paso(3, 'The fraction $\\dfrac{' + m + '}{' + n + '}$ is already irreducible: the index cannot be lowered.');
        }
        var esEntera = Number.isInteger(val);
        pasos += S.paso(4, 'Value: $' + A + '^{' + expTex + '} = ' + (esEntera ? String(val) : kf(val, 6) + '\\ldots') + '$ ' +
          (esEntera ? '(exact radical)' : '(irrational number, written as an approximation)'), 'ap-paso-clave');
        h += pasos;

        h += S.resultado(K((esEntera ? String(val) : kf(val, 6))),
          'value of $' + A + '^{' + expTex + '}$');

        /* Tabla de propiedades reutilizadas */
        var f2 = new S.Frac(m, n), f3 = new S.Frac(1, n);
        h += S.tabla(['Property of powers', 'Rewritten with radicals', 'In this case'], [
          ['$a^{p}\\cdot a^{q} = a^{p+q}$', '$\\sqrt[n]{a^{m}}\\cdot\\sqrt[n]{a} = \\sqrt[n]{a^{m+1}}$',
            '$' + A + '^{' + expTex + '}\\cdot ' + A + '^{' + f3.tex() + '} = ' + A + '^{' + f2.mas(f3).tex() + '}$'],
          ['$(a^{p})^{q} = a^{pq}$', '$\\sqrt[n]{\\sqrt[k]{a}} = \\sqrt[nk]{a}$',
            '$\\left(' + A + '^{' + expTex + '}\\right)^{' + n + '} = ' + A + '^{' + m + '}$'],
          ['$a^{-p} = \\dfrac{1}{a^{p}}$', '$a^{-m/n} = \\dfrac{1}{\\sqrt[n]{a^{m}}}$',
            '$' + A + '^{-' + (m < 0 ? (-m) + '/' + n : m + '/' + n) + '} = \\dfrac{1}{' + A + '^{' + (m < 0 ? (-m) + '/' + n : m + '/' + n) + '}}$'],
          ['$a^{0} = 1$', '$\\sqrt[n]{a^{0}} = 1$', '$' + A + '^{0} = 1$']
        ], {thPrimera:false});

        h += '<div class="mx-info">Condition of existence: if the index $n$ is <b>even</b>, the radicand must be greater than or equal to zero; if it is <b>odd</b>, any real number is valid. ' +
          'Here the index is $' + n + '$ (' + (n % 2 === 0 ? 'even' : 'odd') + ') and the radicand $' + A + '^{' + m + '}$ is ' +
          (a === 0 ? 'zero' : (a < 0 && m % 2 !== 0) ? 'negative' : 'positive') + '.</div>';
        return h;
      });
  };

  /* ==================================================================
     2 · SIMPLIFICAR, EXTRAER E INTRODUCIR FACTORES  (clave simplificaRad)
     ================================================================== */
  R.simplificaRad = function (node) {
    S.shell(node, 'Simplifying radicals: taking factors out of the root and putting them back in',
      'Enter the coefficient, index and radicand as integers. Example: coefficient <code>3</code>, ' +
      'index <code>2</code> and radicand <code>72</code> to simplify $3\\sqrt{72}$. ' +
      'The applet factors the radicand, takes out everything possible and also does the reverse (putting factors back inside).',
      [ {id:'k', label:'Coefficient in front', type:'number', value:3, min:-99, max:99},
        {id:'idx', label:'Index n', type:'number', value:2, min:2, max:9},
        {id:'n', label:'Radicand', type:'number', value:72, min:-99999, max:99999},
        {type:'presets', list:[
          {label:'√72', apply:function(c){ c.k.value=1; c.idx.value=2; c.n.value=72; }},
          {label:'√108', apply:function(c){ c.k.value=1; c.idx.value=2; c.n.value=108; }},
          {label:'∛54', apply:function(c){ c.k.value=1; c.idx.value=3; c.n.value=54; }},
          {label:'5·⁴√(1250)', apply:function(c){ c.k.value=5; c.idx.value=4; c.n.value=1250; }},
          {label:'∛(-40)', apply:function(c){ c.k.value=1; c.idx.value=3; c.n.value=-40; }}
        ]} ],
      function (v) {
        var k = S.entero(v.k, -99, 99, 'The coefficient');
        var idx = S.entero(v.idx, 2, 9, 'The index');
        var n = S.entero(v.n, -99999, 99999, 'The radicand');
        if (k === 0) throw Error('With coefficient 0 the whole expression is 0: try another coefficient, for example 3.');
        if (n === 0) throw Error('With radicand 0 the root is 0: try a different radicand, for example 72.');
        var s = S.simplificaRadical(n, idx, k);

        var h = '';
        h += '<p class="mx-instr">Rule: The radicand is factored and, for each prime, its exponent is divided by the index. ' +
          'The <b>quotient</b> tells how many factors come out and the <b>remainder</b> how many stay inside.</p>';
        h += KD('\\sqrt[n]{a^{\\,qn+r}} = a^{q}\\sqrt[n]{a^{\\,r}}');

        h += S.paso(1, 'Factorization of the radicand: $' + Math.abs(n) + ' = ' + s.factTex + '$' +
          (n < 0 ? ', with the minus sign in front (the index is odd, so the root exists)' : '') + '.');

        var filas = s.detalle.map(function (d) {
          return [K(String(d.p)), String(d.e),
            String(d.sale) + (d.sale ? ' (giving $' + potTex(d.p, d.sale) + '$ outside)' : ' (nothing comes out)'),
            String(d.queda) + (d.queda ? ' (leaving $' + potTex(d.p, d.queda) + '$ inside)' : ' (nothing inside)')];
        });
        h += S.tabla(['Prime', 'Exponent', 'Quotient by the index ' + idx, 'Remainder'], filas, {thPrimera:false});

        var texIni = (k === 1 ? '' : (k === -1 ? '-' : String(k))) + (idx === 2 ? '\\sqrt{' + n + '}' : '\\sqrt[' + idx + ']{' + n + '}');
        var texFin = S.radTex(s.fuera, idx, s.dentro);
        h += S.paso(2, 'Comes out: $' + (s.fuera / (k || 1)) + '$, left inside: $' + s.dentro + '$; the coefficient $' + k + '$ multiplies what came out.', 'ap-paso-clave');
        h += S.paso(3, 'Simplified result: $' + texIni + ' = ' + texFin + '$.', 'ap-paso-clave');

        h += S.resultado(K(texFin), 'simplified form of $' + texIni + '$');

        /* Camino inverso: introducir factores dentro del radical */
        var dentroTodo = Math.pow(Math.abs(s.fuera), idx) * s.dentro;
        var signoFuera = s.fuera < 0 ? '-' : '';
        h += '<h5 class="mx-title">Reverse path: putting factors back inside</h5>';
        h += '<p class="mx-info">To put a factor inside a root of index $' + idx + '$ you must raise it to the power $' + idx + '$: ' +
          '$' + texFin + ' = ' + signoFuera + (idx === 2 ? '\\sqrt{' : '\\sqrt[' + idx + ']{') + Math.abs(s.fuera) + '^{' + idx + '}\\cdot ' + s.dentro + '} = ' +
          signoFuera + (idx === 2 ? '\\sqrt{' : '\\sqrt[' + idx + ']{') + dentroTodo + '}$.</p>';

        h += S.kvs([
          'Approximate value: <b>' + nc(k * (n < 0 && idx % 2 === 1 ? -1 : 1) * Math.pow(Math.abs(n), 1 / idx), 6) + '</b>',
          'Exact root: ' + (s.exacta ? S.badge('yes, it is a rational number', 'si') : S.badge('no, it is irrational', 'avi')),
          'Existence condition: ' + (idx % 2 === 0 ? 'even index, radicand $\\ge 0$' : 'odd index, any radicand')
        ]);
        return h;
      });
  };

  /* ==================================================================
     3 · PRODUCTO Y COCIENTE CON DISTINTO ÍNDICE  (clave operaRad)
     ================================================================== */
  R.operaRad = function (node) {
    S.shell(node, 'Product and quotient of radicals with different indices',
      'To multiply or divide radicals, first rewrite them with a <b>common index</b>: the common index is the lcm of the indices. ' +
      'Enter the two radicands and the two indices as integers. Example: <code>8</code> with index <code>2</code> ' +
      'times <code>7</code> with index <code>3</code>, that is, $\\sqrt{8}\\cdot\\sqrt[3]{7}$.',
      [ {id:'a', label:'First radicand', type:'number', value:8, min:1, max:999},
        {id:'i1', label:'Index of the first', type:'number', value:2, min:2, max:6},
        {id:'op', label:'Operation', type:'select', value:'*',
          options:[{value:'*', label:'product ·'}, {value:'/', label:'quotient :'}]},
        {id:'b', label:'Second radicand', type:'number', value:7, min:1, max:999},
        {id:'i2', label:'Index of the second', type:'number', value:3, min:2, max:6},
        {type:'presets', list:[
          {label:'√8 · ∛7', apply:function(c){ c.a.value=8; c.i1.value=2; c.b.value=7; c.i2.value=3; c.op.value='*'; }},
          {label:'∛5 · √3', apply:function(c){ c.a.value=5; c.i1.value=3; c.b.value=3; c.i2.value=2; c.op.value='*'; }},
          {label:'√12 : ∛2', apply:function(c){ c.a.value=12; c.i1.value=2; c.b.value=2; c.i2.value=3; c.op.value='/'; }},
          {label:'⁴√9 · √3', apply:function(c){ c.a.value=9; c.i1.value=4; c.b.value=3; c.i2.value=2; c.op.value='*'; }},
          {label:'√18 : √2', apply:function(c){ c.a.value=18; c.i1.value=2; c.b.value=2; c.i2.value=2; c.op.value='/'; }}
        ]} ],
      function (v) {
        var a = S.entero(v.a, 1, 999, 'The first radicand');
        var b = S.entero(v.b, 1, 999, 'The second radicand');
        var i1 = S.entero(v.i1, 2, 6, 'The first index');
        var i2 = S.entero(v.i2, 2, 6, 'The second index');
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
        h += S.paso(1, 'The indices are $' + i1 + '$ and $' + i2 + '$. The common index is their LCM: $\\text{LCM}(' + i1 + ',' + i2 + ') = ' + c + '$.');
        h += S.paso(2, i1 === i2
          ? 'The two indices are already equal, so there is nothing to reduce: you can operate directly with index $' + c + '$.'
          : 'The common index is divided by each index and the radicand is raised to that quotient: ' +
            '$' + rad(i1, a) + ' = ' + rad(c, pot(a, p1)) + '$ and ' +
            '$' + rad(i2, b) + ' = ' + rad(c, pot(b, p2)) + '$.');
        h += S.paso(3, 'Now that the index is the same, we ' + (op === '*' ? 'multiply' : 'divide') + ' the radicands: ' +
          '$' + rad(c, pot(a, p1)) + (op === '*' ? '\\cdot' : ':') + rad(c, pot(b, p2)) + ' = ' +
          rad(c, (op === '*' ? pot(a, p1) + '\\cdot ' + pot(b, p2) : '\\dfrac{' + pot(a, p1) + '}{' + pot(b, p2) + '}')) + '$.');
        h += S.paso(4, 'We factor and simplify as far as possible: ' +
          '$' + iniTex + ' = ' + finTex + '$.', 'ap-paso-clave');
        h += S.resultado(K(finTex), 'result of $' + iniTex + '$');

        h += S.tabla(['Step', 'Expression'], [
          ['Question', K(iniTex)],
          ['Common index ' + c, K(rad(c, pot(a, p1)) + (op === '*' ? '\\cdot' : ':') + rad(c, pot(b, p2)))],
          ['Factored', dentroTex.length
            ? K(fuera.tex(true) + '\\,' + rad(c, dentroTex.join('\\cdot ')))
            : K(fuera.tex(true)) + ' <span class="ap-key">no radical is left</span>'],
          ['Simplified', K(finTex)],
          ['Approximate value', K(kf(valor, 6))]
        ], {thPrimera:true});

        if (fuera.d !== 1n)
          h += '<div class="mx-info">The result has an integer denominator with no roots: the expression is already <b>rationalized</b> (this technique is studied in the next section).</div>';
        h += '<div class="mx-info">Numerical check: $' + kf(valA, 6) + (op === '*' ? '\\cdot' : ':') + kf(valB, 6) + ' = ' + kf(valor, 6) + '$, and the simplified expression is ' +
          nc(fuera.val() * valRaiz(dentro, c), 6) + '.</div>';
        return h;
      });
  };

  /* ==================================================================
     4 · SUMA Y RESTA DE RADICALES SEMEJANTES  (clave sumaRad)
     ================================================================== */
  R.sumaRad = function (node) {
    S.shell(node, 'Adding and subtracting like radicals',
      'Two radicals are <b>like radicals</b> when, once simplified, they have the same index and the same radicand; only then can they be added. ' +
      'Write each term with three integers (coefficient, index and radicand) and separate the terms with semicolons. ' +
      'Example: <code>3 2 50; -2 2 8; 1 3 54</code> means $3\\sqrt{50} - 2\\sqrt{8} + \\sqrt[3]{54}$.',
      [ {id:'t', label:'Terms', type:'text', value:'3 2 50; -2 2 8; 1 3 54', ancho:'320px',
          place:'coef index radicand; coef index radicand'},
        {type:'presets', list:[
          {label:'√18+√50+√8', apply:function(c){ c.t.value='1 2 18; 1 2 50; 1 2 8'; }},
          {label:'7√5+15√5-√5', apply:function(c){ c.t.value='7 2 5; 15 2 5; -1 2 5'; }},
          {label:'√4+√9', title:'Careful: radicands are not added', apply:function(c){ c.t.value='1 2 4; 1 2 9'; }},
          {label:'3√12-√27', apply:function(c){ c.t.value='3 2 12; -1 2 27'; }},
          {label:'∛54+∛16', apply:function(c){ c.t.value='1 3 54; 1 3 16'; }}
        ]} ],
      function (v) {
        var L = bloques(v.t, 3, 'the sum', 'Example: 3 2 50; -2 2 8; 1 3 54');
        if (L.length > 6) throw Error('At most 6 terms so that the table is easy to read.');
        var terms = L.map(function (p) {
          if (p[1] < 2 || p[1] > 9) throw Error('Each index must be between 2 and 9. You have entered ' + p[1] + '.');
          if (p[2] === 0) throw Error('No radicand can be 0 in this applet.');
          return { k: p[0], idx: p[1], n: p[2] };
        });
        var res = S.sumaRadicales(terms);

        var h = '';
        h += '<p class="mx-instr">First each radical is simplified; then the ones that have become identical are grouped, adding only the coefficients, just as with like monomials.</p>';
        h += KD('p\\sqrt[n]{a} + q\\sqrt[n]{a} = (p+q)\\sqrt[n]{a}');

        var filas = terms.map(function (t) {
          var s = S.simplificaRadical(t.n, t.idx, t.k);
          return [K(S.radTex(t.k, t.idx, t.n)), K(S.radTex(s.fuera, s.idx, s.dentro)),
            'index ' + s.idx + ', radicand ' + s.dentro, nc(s.fuera * Math.pow(s.dentro, 1 / s.idx), 5)];
        });
        h += S.tabla(['Term', 'Simplified', 'Like-radical group', 'Value'], filas, {thPrimera:false});

        var grupos = res.grupos.map(function (g) {
          return [K((g.idx === 2 ? '\\sqrt{' : '\\sqrt[' + g.idx + ']{') + g.dentro + '}'),
            String(g.partes.length) + (g.partes.length > 1 ? ' terms' : ' term'),
            K(String(g.k)), K(S.radTex(g.k, g.idx, g.dentro))];
        });
        h += S.tabla(['Common Radical', 'How many', 'Total coefficient', 'Contribution'], grupos, {thPrimera:false});

        h += S.resultado(K(res.tex), 'simplified sum');
        h += S.kvs([
          'Approximate value: <b>' + nc(res.val, 6) + '</b>',
          'Groups of like radicals: <b>' + res.grupos.length + '</b>',
          res.grupos.length === 1 ? S.badge('all like radicals: the sum reduces to a single radical', 'si')
            : S.badge('there are ' + res.grupos.length + ' different groups: they cannot be combined any further', 'avi')
        ]);
        h += '<div class="mx-info"><b>Classic error:</b> $\\sqrt{4}+\\sqrt{9} = 2+3 = 5$, while $\\sqrt{4+9} = \\sqrt{13} \\approx 3.61$. ' +
          'A root does <b>not</b> distribute over a sum.</div>';
        return h;
      });
  };

  /* ==================================================================
     5 · RACIONALIZACIÓN  (clave racionalizar)
     ================================================================== */
  R.racionalizar = function (node) {
    S.shell(node, 'Rationalization of denominators',
      'Rationalizing means writing an equivalent fraction <b>without radicals in the denominator</b>. ' +
      'Choose the type of denominator and enter the integers that describe it. Default example: “monomial” type, numerator <code>6</code>, ' +
      'coefficient <code>1</code>, index <code>4</code> and radicand <code>8</code>, that is, $\\dfrac{6}{\\sqrt[4]{8}}$. ' +
      'With the “binomial” type we use $\\dfrac{N}{a\\sqrt{r_a} + b\\sqrt{r_b}}$ and its conjugate.',
      [ {id:'tipo', label:'Type of denominator', type:'select', value:'mono',
          options:[{value:'mono', label:'monomial: root of index n'}, {value:'bino', label:'binomial with square roots'}]},
        {id:'N', label:'Numerator N', type:'number', value:6, min:-99, max:99},
        {id:'k', label:'Monomial coef.', type:'number', value:1, min:1, max:20},
        {id:'idx', label:'Index n (monomial)', type:'number', value:4, min:2, max:6},
        {id:'n', label:'Radicand (monomial)', type:'number', value:8, min:2, max:200},
        {id:'a', label:'a (binomial)', type:'number', value:1, min:-20, max:20},
        {id:'ra', label:'radicand of a', type:'number', value:3, min:1, max:200},
        {id:'b', label:'b (binomial)', type:'number', value:1, min:-20, max:20},
        {id:'rb', label:'radicand of b', type:'number', value:5, min:1, max:200},
        {type:'presets', list:[
          {label:'6/⁴√8', apply:function(c){ c.tipo.value='mono'; c.N.value=6; c.k.value=1; c.idx.value=4; c.n.value=8; }},
          {label:'1/√2', apply:function(c){ c.tipo.value='mono'; c.N.value=1; c.k.value=1; c.idx.value=2; c.n.value=2; }},
          {label:'5/(2∛3)', apply:function(c){ c.tipo.value='mono'; c.N.value=5; c.k.value=2; c.idx.value=3; c.n.value=3; }},
          {label:'2√3/(3+√5)', apply:function(c){ c.tipo.value='bino'; c.N.value=6; c.a.value=3; c.ra.value=1; c.b.value=1; c.rb.value=5; }},
          {label:'1/(√7-√3)', apply:function(c){ c.tipo.value='bino'; c.N.value=1; c.a.value=1; c.ra.value=7; c.b.value=-1; c.rb.value=3; }}
        ]} ],
      function (v) {
        var tipo = String(v.tipo) === 'bino' ? 'bino' : 'mono';
        var N = S.entero(v.N, -99, 99, 'The numerator');
        if (N === 0) throw Error('With numerator 0 the fraction is 0: enter another numerator, for example 6.');
        var res, iniTex, valIni;

        if (tipo === 'mono') {
          var k = S.entero(v.k, 1, 20, 'The coefficient of the denominator');
          var idx = S.entero(v.idx, 2, 6, 'The index');
          var n = S.entero(v.n, 2, 200, 'The radicand');
          res = S.racionaliza(N, { tipo:'mono', k:k, idx:idx, n:n });
          iniTex = '\\dfrac{' + N + '}{' + (k === 1 ? '' : k) + (idx === 2 ? '\\sqrt{' + n + '}' : '\\sqrt[' + idx + ']{' + n + '}') + '}';
          valIni = N / (k * Math.pow(n, 1 / idx));
        } else {
          var a = S.entero(v.a, -20, 20, 'The coefficient a');
          var b = S.entero(v.b, -20, 20, 'The coefficient b');
          var ra = S.entero(v.ra, 1, 200, 'The radicand of a');
          var rb = S.entero(v.rb, 1, 200, 'The radicand of b');
          if (a === 0 || b === 0) throw Error('For the denominator to be a binomial, neither $a$ nor $b$ can be 0.');
          var denVal = a * Math.sqrt(ra) + b * Math.sqrt(rb);
          if (Math.abs(denVal) < 1e-9) throw Error('That denominator is 0: change the coefficients.');
          res = S.racionaliza(N, { tipo:'bino', a:a, b:b, ra:ra, rb:rb });
          iniTex = '\\dfrac{' + N + '}{' + S.radTex(a, 2, ra) + (b < 0 ? ' - ' + S.radTex(-b, 2, rb) : ' + ' + S.radTex(b, 2, rb)) + '}';
          valIni = N / denVal;
        }

        var h = '';
        h += '<p class="mx-instr">The idea is always the same: multiply the numerator and denominator by the expression that <b>completes an exact power</b> in the denominator. ' +
          'With a single radical we complete the exponent up to the index; with a binomial we use the <b>conjugate</b> and the identity $(x+y)(x-y) = x^2-y^2$.</p>';
        h += KD('\\dfrac{1}{\\sqrt[n]{a^{m}}} = \\dfrac{\\sqrt[n]{a^{\\,n-m}}}{a}\\qquad \\dfrac{1}{\\sqrt{p}+\\sqrt{q}} = \\dfrac{\\sqrt{p}-\\sqrt{q}}{p-q}');

        res.pasos.forEach(function (p, i) { h += S.paso(i + 1, p.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')); });
        h += S.paso(res.pasos.length + 1, 'Rationalized result: $' + iniTex + ' = ' + res.tex + '$.', 'ap-paso-clave');

        h += S.resultado(K(res.tex), 'expression without radicals in the denominator');
        h += S.kvs([
          'Value of the initial expression: <b>' + nc(valIni, 8) + '</b>',
          'Value of the rationalized expression: <b>' + nc(res.val, 8) + '</b>',
          casiIgual(valIni, res.val, 1e-8) ? S.badge('the two expressions are equivalent', 'si')
            : S.badge('check your data', 'no')
        ]);
        h += '<div class="mx-info">Rationalizing does not change the value of the fraction, only its appearance: it is an <b>equivalent</b> fraction. ' +
          'It is used to compare expressions, to add fractions with radicals and to calculate by hand without dividing by an infinite decimal.</div>';
        return h;
      });
  };

  /* ==================================================================
     6 · COMPARAR RADICALES CON ÍNDICE COMÚN  (clave comparaRad)
     ================================================================== */
  R.comparaRad = function (node) {
    S.shell(node, 'Comparing radicals by reducing to a common index',
      'To order radicals with different indices, reduce them all to a <b>common index</b> (the LCM of the indices) and compare the radicands. ' +
      'Enter each radical with two numbers (index and radicand), separating the radicals with semicolons. ' +
      'Example: <code>2 5; 3 11; 4 30</code> compares $\\sqrt{5}$, $\\sqrt[3]{11}$ and $\\sqrt[4]{30}$.',
      [ {id:'t', label:'Radicals', type:'text', value:'2 5; 3 11; 4 30', ancho:'300px', place:'index radicand; index radicand'},
        {type:'presets', list:[
          {label:'√5, ∛11, ⁴√30', apply:function(c){ c.t.value='2 5; 3 11; 4 30'; }},
          {label:'√2, ∛3', apply:function(c){ c.t.value='2 2; 3 3'; }},
          {label:'∛2, ⁶√5', apply:function(c){ c.t.value='3 2; 6 5'; }},
          {label:'√3, ⁴√9', title:'They are equal: equivalent radicals', apply:function(c){ c.t.value='2 3; 4 9'; }},
          {label:'√7, ∛20, ⁵√100', apply:function(c){ c.t.value='2 7; 3 20; 5 100'; }}
        ]} ],
      function (v) {
        var L = bloques(v.t, 2, 'the comparison', 'Example: 2 5; 3 11; 4 30');
        if (L.length < 2) throw Error('Enter at least two radicals separated by a semicolon. Example: 2 5; 3 11');
        if (L.length > 5) throw Error('At most 5 radicals so that the real line is easy to read.');
        var datos = L.map(function (p) {
          if (p[0] < 2 || p[0] > 6) throw Error('The indices must be between 2 and 6. You have entered ' + p[0] + '.');
          if (p[1] < 1 || p[1] > 999) throw Error('The radicands must be between 1 and 999 in this applet.');
          return { idx: p[0], n: p[1], val: S.casi(Math.pow(p[1], 1 / p[0])) };
        });
        var c = S.mcm.apply(null, datos.map(function (d) { return d.idx; }));

        datos.forEach(function (d) {
          d.p = c / d.idx;
          d.grande = bpow(d.n, d.p);
          d.tex = S.radTex(1, d.idx, d.n);
        });

        var h = '';
        h += KD('\\sqrt[n]{a} = \\sqrt[np]{a^{p}}\\quad\\text{(equivalent radicals)}');
        h += S.paso(1, 'Common index: $\\text{LCM}(' + datos.map(function (d) { return d.idx; }).join(',') + ') = ' + c + '$.');
        h += S.paso(2, 'Each radical is turned into an equivalent one with index $' + c + '$ raising the radicand to the quotient $' + c + ' : n$.');

        var filas = datos.map(function (d) {
          return [K(d.tex), String(d.idx), String(d.p),
            K('\\sqrt[' + c + ']{' + d.grande + '}'), nc(d.val, 8)];
        });
        h += S.tabla(['Radical', 'Index', 'New exponent', 'With index ' + c, 'Value'], filas, {thPrimera:false});

        var orden = datos.slice().sort(function (x, y) { return x.val - y.val; });
        var cadena = orden.map(function (d) { return d.tex; }).join(' < ');
        /* si hay empates (radicales equivalentes) se escribe el signo igual */
        cadena = '';
        for (var i = 0; i < orden.length; i++) {
          if (i) cadena += casiIgual(orden[i].val, orden[i - 1].val, 1e-12) ? ' = ' : ' < ';
          cadena += orden[i].tex;
        }
        h += S.paso(3, 'With the same index, the radicand decides: ordering from smallest to largest gives $' + cadena + '$.', 'ap-paso-clave');
        h += S.resultado(K(cadena), 'order from smallest to largest');

        var vals = datos.map(function (d) { return d.val; });
        var mn = Math.floor(Math.min.apply(null, vals) * 2) / 2 - 0.5;
        var mx = Math.ceil(Math.max.apply(null, vals) * 2) / 2 + 0.5;
        h += S.rectaReal({
          min: mn, max: mx, W: 1020, H: 240, paso: 0.5, dec: 1,
          puntos: datos.map(function (d, j) {
            return { x: d.val, tex: d.tex, col: [COL.azul, COL.rojo, COL.verde, COL.morado, COL.naranja][j % 5], arriba: j % 2 === 0 };
          }),
          titulo: 'Radicals on the real line',
          cap: 'Each point is an irrational number (unless the root is exact). The line shows at a glance the order that the table justifies.'
        });
        return h;
      });
  };

  /* ==================================================================
     7 · DEFINICIÓN DE LOGARITMO  (clave logaritmo)
     ================================================================== */
  R.logaritmo = function (node) {
    S.shell(node, 'Definition of logarithm',
      'The logarithm is an <b>exponent</b>: $\\log_a x = z$ means exactly $a^{z} = x$. ' +
      'Enter the base and the argument as numbers (the decimal part, with a point or a comma). ' +
      'Example: base <code>2</code> and argument <code>32</code> to calculate $\\log_2 32$.',
      [ {id:'b', label:'Base a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'Argument x', type:'number', value:32, min:0.0001, max:1000000, step:0.0001},
        {type:'presets', list:[
          {label:'log₂32', apply:function(c){ c.b.value=2; c.x.value=32; }},
          {label:'log₃81', apply:function(c){ c.b.value=3; c.x.value=81; }},
          {label:'log 1000', apply:function(c){ c.b.value=10; c.x.value=1000; }},
          {label:'log 0.001', apply:function(c){ c.b.value=10; c.x.value=0.001; }},
          {label:'log₅1', apply:function(c){ c.b.value=5; c.x.value=1; }},
          {label:'log₄8', apply:function(c){ c.b.value=4; c.x.value=8; }},
          {label:'log₂10', title:'Here the logarithm is not a fraction: it is irrational', apply:function(c){ c.b.value=2; c.x.value=10; }}
        ]} ],
      function (v) {
        var b = S.real(v.b, 0.0001, 100000, 'The base');
        var x = S.real(v.x, -1e12, 1e12, 'The argument');
        if (x <= 0) throw Error('There is no logarithm of a negative number or of 0: the argument must be greater than 0, because a power with a positive base is never 0 or negative.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('The base must be positive and different from 1: with base 1 all the powers equal 1 and the logarithm would not be defined.');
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
        h += S.paso(1, 'Question to answer: to what exponent must we raise $' + kf(b) + '$ to obtain $' + kf(x) + '$?');
        h += S.paso(2, 'Answer: $\\log_{' + kf(b) + '} ' + kf(x) + ' = ' + zTex + '$.', 'ap-paso-clave');
        h += S.paso(3, 'Check with the exponential: $' + kf(b) + '^{' + (frac ? fracTex : kf(z, 6)) + '}' + (exacto || frac ? ' = ' : ' \\approx ') + kf(Math.pow(b, z), 6) + '$.');
        h += S.resultado(K(exacto ? String(z) : frac ? fracTex : '\\approx ' + kf(z, 6)), 'value of $\\log_{' + kf(b) + '} ' + kf(x) + '$');

        /* entre qué potencias enteras de la base está el argumento */
        var pi = Math.floor(z), ps = pi + 1;
        h += S.tabla(['Check', 'Calculation', 'Result'], [
          [b > 1 ? 'Lower power' : 'Upper power', K(kf(b) + '^{' + pi + '}'), K(kf(Math.pow(b, pi), 6))],
          ['Argument', K('x'), K(kf(x, 6))],
          [b > 1 ? 'Upper power' : 'Lower power', K(kf(b) + '^{' + ps + '}'), K(kf(Math.pow(b, ps), 6))]
        ], {thPrimera:true});
        h += exacto
          ? '<div class="mx-info">Since $' + kf(b) + '^{' + z + '} = ' + kf(x) + '$ exactly, the logarithm is the exponent $' + z + '$.</div>'
          : '<div class="mx-info">That is why the logarithm lies between $' + pi + '$ and $' + ps + '$: an exponential function with base ' +
            (b > 1 ? 'greater than 1 is increasing' : 'less than 1 is decreasing') +
            ', so if $x$ lies between two consecutive powers, its logarithm lies between the two exponents.</div>';

        h += S.kvs([
          '$\\log_{' + kf(b) + '} 1 = 0$ (because $' + kf(b) + '^{0} = 1$)',
          '$\\log_{' + kf(b) + '} ' + kf(b) + ' = 1$ (because $' + kf(b) + '^{1} = ' + kf(b) + '$)',
          exacto ? S.badge('exact logarithm: it is an integer', 'si')
            : frac ? S.badge('exact logarithm: it is a fraction', 'si')
            : S.badge('approximate logarithm: you need a calculator', 'info'),
          'Domain: only $x>0$ have logarithms'
        ]);
        return h;
      });
  };

  /* ==================================================================
     8 · PROPIEDADES DE LOS LOGARITMOS  (clave propLog)
     ================================================================== */
  R.propLog = function (node) {
    S.shell(node, 'Properties of logarithms',
      'The four properties turn products into sums, quotients into differences and powers into products. ' +
      'Write the base, two positive numbers, and an integer exponent. Example: base <code>2</code>, $x=8$, $y=4$, exponent <code>3</code>.',
      [ {id:'b', label:'Base a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'x', type:'number', value:8, min:0.0001, max:1000000, step:0.0001},
        {id:'y', label:'y', type:'number', value:4, min:0.0001, max:1000000, step:0.0001},
        {id:'p', label:'Exponent/index p', type:'number', value:3, min:-10, max:10},
        {type:'presets', list:[
          {label:'base 2 · 8 and 4', apply:function(c){ c.b.value=2; c.x.value=8; c.y.value=4; c.p.value=3; }},
          {label:'base 10 · 100 and 5', apply:function(c){ c.b.value=10; c.x.value=100; c.y.value=5; c.p.value=2; }},
          {label:'base 3 · 81 and 27', apply:function(c){ c.b.value=3; c.x.value=81; c.y.value=27; c.p.value=4; }},
          {label:'base e · 20 and 4', apply:function(c){ c.b.value=2.718282; c.x.value=20; c.y.value=4; c.p.value=2; }}
        ]} ],
      function (v) {
        var b = S.real(v.b, 0.0001, 100000, 'The base');
        var x = S.real(v.x, -1e12, 1e12, 'The number x');
        var y = S.real(v.y, -1e12, 1e12, 'The number y');
        var p = S.entero(v.p, -10, 10, 'The exponent');
        if (x <= 0 || y <= 0) throw Error('The two numbers must be positive: only numbers greater than 0 have a logarithm.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('The base must be positive and different from 1.');
        if (p === 0) throw Error('Use an exponent other than 0 so that the power and root properties can be seen.');
        var P = S.logProp(b, x, y);
        var pot = P.potencia(p);
        var idxR = Math.abs(p);
        var raizIzq = S.logb(Math.pow(x, 1 / idxR), b), raizDer = P.lx / idxR;

        var h = '';
        h += S.tabla(['Property', 'Question', 'Left side', 'Right side', ''], [
          ['Product', K('\\log_a(xy) = \\log_a x + \\log_a y'), K(kf(P.producto.izq, 6)), K(kf(P.producto.der, 6)), coincide(P.producto.izq, P.producto.der)],
          ['Quotient', K('\\log_a\\dfrac{x}{y} = \\log_a x - \\log_a y'), K(kf(P.cociente.izq, 6)), K(kf(P.cociente.der, 6)), coincide(P.cociente.izq, P.cociente.der)],
          ['Power', K('\\log_a x^{p} = p\\log_a x'), K(kf(pot.izq, 6)), K(kf(pot.der, 6)), coincide(pot.izq, pot.der)],
          ['Root', K('\\log_a\\sqrt[p]{x} = \\dfrac{1}{p}\\log_a x'), K(kf(raizIzq, 6)), K(kf(raizDer, 6)), coincide(raizIzq, raizDer)]
        ], {thPrimera:true});

        h += '<h5 class="mx-title">Proof of the product property</h5>';
        h += S.paso(1, 'Let $A = \\log_a x$ and $B = \\log_a y$. By definition, $a^{A} = x$ and $a^{B} = y$.');
        h += S.paso(2, 'We multiply the two equalities: $x\\,y = a^{A}\\cdot a^{B} = a^{A+B}$, using the fact that when multiplying powers with the same base the exponents are added.');
        h += S.paso(3, 'Returning to the definition of logarithm: $\\log_a(x\\,y) = A + B = \\log_a x + \\log_a y$.', 'ap-paso-clave');
        h += '<div class="mx-info">If we divide in step 2 we get the quotient property; raising to the power $p$ gives the power property, and since a root is a power with exponent $1/p$, the root property is a special case of the previous one.</div>';

        h += S.kvs([
          '$\\log_{' + kf(b) + '} ' + kf(x) + ' = ' + kf(P.lx, 6) + '$',
          '$\\log_{' + kf(b) + '} ' + kf(y) + ' = ' + kf(P.ly, 6) + '$',
          '$\\log_{' + kf(b) + '}(' + kf(x) + '\\cdot ' + kf(y) + ') = ' + kf(P.producto.izq, 6) + '$'
        ]);
        h += '<div class="mx-info"><b>Careful:</b> there is no property for the logarithm of a sum. ' +
          '$\\log_a(x+y)$ is <b>not</b> $\\log_a x + \\log_a y$: here they would be $' + kf(S.logb(x + y, b), 6) + '$ and $' + kf(P.lx + P.ly, 6) + '$, which are different.</div>';
        return h;
      });
  };

  /* ==================================================================
     9 · CAMBIO DE BASE  (clave cambioBase)
     ================================================================== */
  R.cambioBase = function (node) {
    S.shell(node, 'Change of base',
      'The calculator only has $\\log$ (base 10) and $\\ln$ (base $e$). For any other base we use ' +
      '$\\log_a x = \\dfrac{\\log_c x}{\\log_c a}$. Enter the original base, the argument and the intermediate base. ' +
      'Example: base <code>2</code>, argument <code>11</code> and intermediate base <code>10</code>.',
      [ {id:'a', label:'Original base a', type:'number', value:2, min:0.02, max:1000, step:0.01},
        {id:'x', label:'Argument x', type:'number', value:11, min:0.0001, max:1000000, step:0.0001},
        {id:'c', label:'Intermediate base c', type:'number', value:10, min:0.02, max:1000, step:0.01},
        {type:'presets', list:[
          {label:'log₂11 with log', apply:function(c){ c.a.value=2; c.x.value=11; c.c.value=10; }},
          {label:'log₂11 with ln', apply:function(c){ c.a.value=2; c.x.value=11; c.c.value=2.718282; }},
          {label:'log₅200', apply:function(c){ c.a.value=5; c.x.value=200; c.c.value=10; }},
          {label:'log₇343', title:'Exact result', apply:function(c){ c.a.value=7; c.x.value=343; c.c.value=10; }}
        ]} ],
      function (v) {
        var a = S.real(v.a, 0.0001, 100000, 'The original base');
        var x = S.real(v.x, -1e12, 1e12, 'The argument');
        var c = S.real(v.c, 0.0001, 100000, 'The intermediate base');
        if (x <= 0) throw Error('The argument must be greater than 0.');
        if (a <= 0 || Math.abs(a - 1) < 1e-12) throw Error('The original base must be positive and different from 1.');
        if (c <= 0 || Math.abs(c - 1) < 1e-12) throw Error('The intermediate base must be positive and different from 1.');

        var res = S.logb(x, a);
        var lcx = S.logb(x, c), lca = S.logb(a, c);
        var nombre = Math.abs(c - 10) < 1e-9 ? '\\log' : (Math.abs(c - Math.E) < 1e-4 ? '\\ln' : '\\log_{' + kf(c) + '}');

        var h = '';
        h += KD('\\log_{a} x = \\dfrac{\\log_{c} x}{\\log_{c} a}');
        h += '<h5 class="mx-title">Where the formula comes from</h5>';
        h += S.paso(1, 'Let $z = \\log_a x$, which by definition means $a^{z} = x$.');
        h += S.paso(2, 'Take logarithms in base $c$ on both sides: $\\log_c(a^{z}) = \\log_c x$.');
        h += S.paso(3, 'By the power property, $z\\,\\log_c a = \\log_c x$, and solving for $z$: $z = \\dfrac{\\log_c x}{\\log_c a}$.', 'ap-paso-clave');

        h += S.paso(4, 'In this case: $\\log_{' + kf(a) + '} ' + kf(x) + ' = \\dfrac{' + nombre + ' ' + kf(x) + '}{' + nombre + ' ' + kf(a) + '} = ' +
          '\\dfrac{' + kf(lcx, 6) + '}{' + kf(lca, 6) + '} = ' + kf(res, 6) + '$.', 'ap-paso-clave');
        h += S.resultado(K(kf(res, 6)), 'value of $\\log_{' + kf(a) + '} ' + kf(x) + '$');

        h += S.tabla(['Intermediate base', 'Numerator', 'Denominator', 'Quotient'], [
          ['common (10)', K(kf(Math.log10(x), 6)), K(kf(Math.log10(a), 6)), K(kf(Math.log10(x) / Math.log10(a), 6))],
          ['natural ($e$)', K(kf(Math.log(x), 6)), K(kf(Math.log(a), 6)), K(kf(Math.log(x) / Math.log(a), 6))],
          ['the one you have chosen (' + nc(c, 4) + ')', K(kf(lcx, 6)), K(kf(lca, 6)), K(kf(lcx / lca, 6))]
        ], {thPrimera:true});
        h += '<div class="mx-info">It does not matter which intermediate base you choose: the quotient is always the same. That is the beauty of the formula. ' +
          'Check with the exponential: $' + kf(a) + '^{' + kf(res, 6) + '} = ' + kf(Math.pow(a, res), 6) + '$.</div>';
        return h;
      });
  };

  /* ==================================================================
     10 · ECUACIONES EXPONENCIALES  (clave expLog)
     ================================================================== */
  R.expLog = function (node) {
    S.shell(node, 'Exponential equations solved with logarithms',
      'When the unknown is in the exponent we have to “bring it down” by taking logarithms. We solve $A\\cdot b^{x} = C$. ' +
      'Enter the three numbers, with a decimal point if necessary. Example: $A=1$, $b=2$ and $C=50$, that is, $2^{x} = 50$.',
      [ {id:'A', label:'Coefficient A', type:'number', value:1, min:0.01, max:100000, step:0.01},
        {id:'b', label:'Base b', type:'number', value:2, min:0.02, max:100, step:0.01},
        {id:'C', label:'Result C', type:'number', value:50, min:0.0001, max:1000000, step:0.01},
        {type:'presets', list:[
          {label:'2^x = 50', apply:function(c){ c.A.value=1; c.b.value=2; c.C.value=50; }},
          {label:'3^x = 81', title:'Exact result', apply:function(c){ c.A.value=1; c.b.value=3; c.C.value=81; }},
          {label:'1000·1.02^x = 1500', title:'Compound interest', apply:function(c){ c.A.value=1000; c.b.value=1.02; c.C.value=1500; }},
          {label:'5·2^x = 320', apply:function(c){ c.A.value=5; c.b.value=2; c.C.value=320; }},
          {label:'0.5^x = 0.125', apply:function(c){ c.A.value=1; c.b.value=0.5; c.C.value=0.125; }}
        ]} ],
      function (v) {
        var A = S.real(v.A, 0.01, 1e9, 'The coefficient A');
        var b = S.real(v.b, 0.0001, 1000, 'The base');
        var C = S.real(v.C, -1e12, 1e12, 'The result C');
        if (A === 0) throw Error('With $A = 0$ the left-hand side is always 0: the equation has no unknown.');
        if (b <= 0 || Math.abs(b - 1) < 1e-12) throw Error('The base must be positive and different from 1.');
        if (C / A <= 0) throw Error('A power with a positive base is always positive, so $C/A$ must be greater than 0. With these data the equation has no real solution.');

        var razon = C / A;
        var x0 = S.logb(razon, b);
        var exacto = Number.isInteger(S.casi(x0));

        var h = '';
        h += S.paso(1, 'Isolate the power: $' + kf(A) + '\\cdot ' + kf(b) + '^{x} = ' + kf(C) + ' \\Rightarrow ' + kf(b) + '^{x} = \\dfrac{' + kf(C) + '}{' + kf(A) + '} = ' + kf(razon, 6) + '$.');
        h += S.paso(2, 'Take logarithms on both sides (any base works; base 10 is usually used): $\\log\\left(' + kf(b) + '^{x}\\right) = \\log ' + kf(razon, 6) + '$.');
        h += S.paso(3, 'The power property brings the unknown down: $x\\,\\log ' + kf(b) + ' = \\log ' + kf(razon, 6) + '$.');
        h += S.paso(4, 'Solve for $x$: $x = \\dfrac{\\log ' + kf(razon, 6) + '}{\\log ' + kf(b) + '} = \\log_{' + kf(b) + '} ' + kf(razon, 6) + ' = ' + kf(x0, 6) + '$.', 'ap-paso-clave');
        h += S.paso(5, 'Check: $' + kf(A) + '\\cdot ' + kf(b) + '^{' + kf(x0, 6) + '} = ' + kf(A * Math.pow(b, x0), 6) + '$, which is $C$.');

        h += S.resultado(K((exacto ? String(S.casi(x0)) : kf(x0, 6))), 'solution of $' + kf(A) + '\\cdot ' + kf(b) + '^{x} = ' + kf(C) + '$');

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
          cap: 'Solving the exponential equation means finding the x-coordinate of the point where the curve reaches height $C$. The curve is increasing if the base is greater than 1 and decreasing if it is between 0 and 1, so the solution is unique.'
        });

        h += '<div class="mx-info"><b>Application.</b> With $A$ as the initial capital, $b = 1+r$ and $C$ the final amount, the same calculation answers ' +
          '“how many years does it take a capital to reach a certain amount at a compound interest rate $r$ (as a decimal)?”: $t = \\dfrac{\\log(C/A)}{\\log(1+r)}$.</div>';
        return h;
      });
  };

  /* ==================================================================
     11 · LOGARITMOS NEPERIANOS Y CRECIMIENTO  (clave neperiano)
     ================================================================== */
  R.neperiano = function (node) {
    S.shell(node, 'Natural logarithms and the number e',
      'The number $e = 2.718281828\\ldots$ is irrational and is the base of natural logarithms, written $\\ln$. ' +
      'Enter a positive number to calculate its natural logarithm, and the data for a continuous growth $P = P_0e^{rt}$. ' +
      'Example: $x = 20$, initial population <code>30</code> million, rate <code>2</code> % and <code>20</code> years.',
      [ {id:'x', label:'Number x', type:'number', value:20, min:0.0001, max:1000000, step:0.0001},
        {id:'P0', label:'Initial value P₀', type:'number', value:30, min:0.01, max:1000000, step:0.01},
        {id:'r', label:'Annual rate r (%)', type:'number', value:2, min:-50, max:200, step:0.1},
        {id:'t', label:'Time t (years)', type:'number', value:20, min:0, max:500, step:0.5},
        {type:'presets', list:[
          {label:'ln 20', apply:function(c){ c.x.value=20; }},
          {label:'ln e', apply:function(c){ c.x.value=2.718282; }},
          {label:'ln 1', apply:function(c){ c.x.value=1; }},
          {label:'population 2%', apply:function(c){ c.P0.value=30; c.r.value=2; c.t.value=20; }},
          {label:'bacteria 35 %', apply:function(c){ c.P0.value=1; c.r.value=35; c.t.value=10; }}
        ]} ],
      function (v) {
        var x = S.real(v.x, -1e12, 1e12, 'The number x');
        var P0 = S.real(v.P0, 0.0001, 1e9, 'The initial value');
        var r = S.real(v.r, -99, 500, 'The rate') / 100;
        var t = S.real(v.t, 0, 1000, 'The time');
        if (x <= 0) throw Error('The natural logarithm only exists for numbers greater than 0.');

        var ln = S.casi(Math.log(x)), ex = Math.exp(x > 30 ? 30 : x);
        var P = P0 * Math.exp(r * t);
        var dobla = r > 0 ? Math.log(2) / r : NaN;

        var h = '';
        h += KD('\\ln x = \\log_{e} x \\iff e^{\\ln x} = x, \\qquad e = 2.718281828\\ldots');
        h += S.kvs([
          '$\\ln ' + kf(x) + ' = ' + kf(ln, 6) + '$',
          '$\\log ' + kf(x) + ' = ' + kf(Math.log10(x), 6) + '$',
          '$\\dfrac{\\ln ' + kf(x) + '}{\\ln 10} = ' + kf(Math.log(x) / Math.log(10), 6) + '$ (change of base)',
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
          cap: 'The exponential and the natural logarithm are inverse functions: their graphs are symmetric about the line $y = x$. The exponential goes through $(0,1)$ and the logarithm through $(1,0)$; the logarithm only exists for $x>0$ and goes down to $-\\infty$ as $x$ approaches 0.'
        });

        h += '<h5 class="mx-title">Continuous growth</h5>';
        h += KD('P = P_{0}\\,e^{r t}\\qquad\\Longrightarrow\\qquad t = \\dfrac{1}{r}\\ln\\dfrac{P}{P_{0}}');
        h += S.paso(1, 'With $P_0 = ' + kf(P0) + '$, $r = ' + kf(r, 4) + '$ and $t = ' + kf(t) + '$ years: $P = ' + kf(P0) + '\\cdot e^{' + kf(r, 4) + '\\cdot ' + kf(t) + '} = ' + kf(P, 4) + '$.', 'ap-paso-clave');
        h += S.paso(2, 'To find how long it takes to double, solve for time: $t = \\dfrac{\\ln 2}{r}' +
          (r > 0 ? ' = \\dfrac{0.6931}{' + kf(r, 4) + '} = ' + kf(dobla, 3) + '$ years' : '$, which only makes sense if the rate is positive') + '.');
        h += S.resultado(K(kf(P, 4)), 'value after $' + kf(t) + '$ years');
        h += '<div class="mx-info">This model describes populations with no limits on food or space, bacteria reproducing by binary fission or capital with continuous compounding. ' +
          'As soon as limitations appear, growth stops being exponential and levels off.</div>';
        return h;
      });
  };

  /* ==================================================================
     12 · ECUACIONES LOGARÍTMICAS  (clave ecuacionesLog)
     ================================================================== */
  R.ecuacionesLog = function (node) {
    S.shell(node, 'Logarithmic Equations',
      'Two types are solved. Type A: $\\log_b(ax+c) = m$, which is rewritten in exponential form. ' +
      'Type B: $\\log_b x + \\log_b(x+k) = m$, where the sum is first gathered into a single logarithm. ' +
      'Enter the data as integers. Example of type A: base <code>2</code>, $a=1$, $c=6$, $m=3$, that is, $\\log_2(x+6) = 3$.',
      [ {id:'tipo', label:'Type of equation', type:'select', value:'A',
          options:[{value:'A', label:'A · log_b(ax+c) = m'}, {value:'B', label:'B · log_b x + log_b(x+k) = m'}]},
        {id:'b', label:'Base b', type:'number', value:2, min:2, max:100},
        {id:'a', label:'a (type A)', type:'number', value:1, min:-50, max:50},
        {id:'c', label:'c (type A)', type:'number', value:6, min:-500, max:500},
        {id:'k', label:'k (type B)', type:'number', value:6, min:-500, max:500},
        {id:'m', label:'m (logarithm value)', type:'number', value:3, min:-10, max:10},
        {type:'presets', list:[
          {label:'log₂(x+6)=3', apply:function(c){ c.tipo.value='A'; c.b.value=2; c.a.value=1; c.c.value=6; c.m.value=3; }},
          {label:'log(2x-1)=2', apply:function(c){ c.tipo.value='A'; c.b.value=10; c.a.value=2; c.c.value=-1; c.m.value=2; }},
          {label:'log₂x+log₂(x+6)=4', apply:function(c){ c.tipo.value='B'; c.b.value=2; c.k.value=6; c.m.value=4; }},
          {label:'log x+log(x+3)=1', apply:function(c){ c.tipo.value='B'; c.b.value=10; c.k.value=3; c.m.value=1; }}
        ]} ],
      function (v) {
        var tipo = String(v.tipo) === 'B' ? 'B' : 'A';
        var b = S.entero(v.b, 2, 100, 'The base');
        var m = S.entero(v.m, -10, 10, 'The value m of the logarithm');
        var pot = Math.pow(b, m);
        function mas(n) { return n === 0 ? '' : (n < 0 ? ' - ' + (-n) : ' + ' + n); }
        var h = '';
        h += '<p class="mx-instr">Golden rule: every logarithmic equation is solved by leaving <b>a single logarithm</b> on each side and then applying the definition (or, if there is a logarithm on each side, equating the arguments). ' +
          'And in the end we have to <b>check the domain</b>: the arguments must be positive.</p>';

        if (tipo === 'A') {
          var a = S.entero(v.a, -50, 50, 'The coefficient a');
          var c = S.entero(v.c, -500, 500, 'The term c');
          if (a === 0) throw Error('With $a = 0$ the unknown disappears: enter another coefficient, for example 1.');
          var x = (pot - c) / a;
          var arg = a * x + c;
          h += S.paso(1, 'Equation: $\\log_{' + b + '}(' + (a === 1 ? '' : a) + 'x' + mas(c) + ') = ' + m + '$.');
          h += S.paso(2, 'Apply the definition of logarithm: $' + (a === 1 ? '' : a) + 'x' + mas(c) + ' = ' + b + '^{' + m + '} = ' + kf(pot, 6) + '$.');
          h += S.paso(3, 'Solve for the unknown: $x = ' + (a === 1 ? kf(pot, 6) + mas(-c) : '\\dfrac{' + kf(pot, 6) + mas(-c) + '}{' + a + '}') + (a === 1 && c === 0 ? '' : ' = ' + kf(x, 6)) + '$.', 'ap-paso-clave');
          h += S.paso(4, 'Domain check: the argument equals $' + kf(arg, 6) + '$, which is ' +
            (arg > 0 ? 'positive, so the solution is valid' : 'zero or negative, so the solution must be rejected') + '.',
            arg > 0 ? 'ap-paso-clave' : 'ap-paso-avi');
          h += S.resultado(arg > 0 ? K('x = ' + kf(x, 6)) : K('\\text{no solution}'), 'solution of the equation');
          h += S.kvs([
            'Argument in the solution: $' + kf(arg, 6) + '$',
            arg > 0 ? S.badge('valid solution', 'si') : S.badge('solution rejected by the domain', 'no'),
            'Verification: $\\log_{' + b + '} ' + kf(arg, 6) + ' = ' + (arg > 0 ? kf(S.logb(arg, b), 6) : '\\text{does not exist}') + '$'
          ]);
        } else {
          var k = S.entero(v.k, -500, 500, 'The shift k');
          h += S.paso(1, 'Equation: $\\log_{' + b + '} x + \\log_{' + b + '}' + (k === 0 ? ' x' : '(x' + mas(k) + ')') + ' = ' + m + '$.');
          h += S.paso(2, 'The sum of logarithms is the logarithm of the product: $\\log_{' + b + '}\\left[x\\,' + (k === 0 ? 'x' : '(x' + mas(k) + ')') + '\\right] = ' + m + '$.');
          h += S.paso(3, 'Definition of logarithm: $x^{2} ' + (k === 0 ? '' : (k < 0 ? '- ' : '+ ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x') + ' = ' + b + '^{' + m + '} = ' + kf(pot, 6) + '$, that is, the quadratic equation $x^{2} ' +
            (k === 0 ? '' : (k < 0 ? '- ' : '+ ') + (Math.abs(k) === 1 ? '' : Math.abs(k)) + 'x') + ' - ' + kf(pot, 6) + ' = 0$.');
          var disc = k * k + 4 * pot;
          if (disc < 0) throw Error('The discriminant is negative: with these data the equation has no real solutions.');
          var r1 = (-k + Math.sqrt(disc)) / 2, r2 = (-k - Math.sqrt(disc)) / 2;
          h += S.paso(4, 'Quadratic formula: $x = ' + (k === 0 ? '\\pm \\sqrt{' + kf(pot, 6) + '}' : 'rejected' + (-k) + ' \\pm \\sqrt{' + kf(disc, 6) + '}}{2}') + '$, which gives $x_1 = ' + kf(r1, 6) + '$ and $x_2 = ' + kf(r2, 6) + '$.');
          function valida(x) { return x > 0 && x + k > 0; }
          var buenas = [r1, r2].filter(valida);
          h += S.paso(5, 'Domain check: ' + (k === 0 ? 'we need' : 'we need') + ' $x>0$' + (k === 0 ? '' : ' and $x' + mas(k) + '>0$') + '. ' +
            (buenas.length === 1 ? 'Only one of the two roots satisfies it: the other is an <b>extraneous solution</b> that must be rejected.'
              : (buenas.length ? 'Both roots are valid.' : 'No root satisfies the domain condition: the equation has no solution.')),
            buenas.length ? 'ap-paso-clave' : 'ap-paso-avi');
          var col = function (L) { return k === 0 ? L.filter(function (_, z) { return z !== 2; }) : L; };
          h += S.tabla(col(['Root', 'Value of $x$', 'Value of $x' + mas(k) + '$', 'Domain']), [
            col([K('x_1'), K(kf(r1, 6)), K(kf(r1 + k, 6)), valida(r1) ? S.badge('valid', 'si') : S.badge('rechazada', 'no')]),
            col([K('x_2'), K(kf(r2, 6)), K(kf(r2 + k, 6)), valida(r2) ? S.badge('valid', 'si') : S.badge('rechazada', 'no')])
          ], {thPrimera:false});
          h += S.resultado(buenas.length ? K(buenas.map(function (x) { return 'x = ' + kf(x, 6); }).join(',\\; ')) : K('\\text{no solution}'),
            'solution of the equation');
          if (buenas.length) {
            var xb = buenas[0];
            h += '<div class="mx-info">Verification with the valid solution: $\\log_{' + b + '} ' + kf(xb, 6) + ' + \\log_{' + b + '} ' + kf(xb + k, 6) + ' = ' +
              kf(S.logb(xb, b) + S.logb(xb + k, b), 6) + '$, which is $m = ' + m + '$.</div>';
          }
        }
        h += '<div class="mx-info"><b>Common mistake:</b> accepting a negative root. In a logarithmic equation the check is not optional: it is part of the solution, because combining logarithms enlarges the domain.</div>';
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
        e.enun = 'Calculate and simplify $\\dfrac{' + a + '}{' + b + '} + \\dfrac{' + c + '}{' + d + '}$.';
        e.pista = 'Find a common denominator with the LCM of ' + b + ' and ' + d + ', add the numerators and simplify.';
        e.solTex = f.tex();
        e.val = f.val();
        e.formato = 'Write the fraction with a slash, for example <code>7/12</code>, or its decimal value.';
      } else if (bloque === 'notacion') {
        var m1 = 1 + ale(9), e1 = 3 + ale(9), m2 = 1 + ale(9), e2 = 2 + ale(7);
        var x = (m1 * m2) * Math.pow(10, e1 + e2);
        var nc1 = S.notCient(x, 4);
        e.enun = 'Write in scientific notation the result of $(' + m1 + '\\cdot 10^{' + e1 + '}) \\cdot (' + m2 + '\\cdot 10^{' + e2 + '})$.';
        e.pista = 'Multiply the mantissas, add the exponents and adjust the mantissa to the interval $[1,10)$.';
        e.solTex = nc1.tex;
        e.val = x;
        e.formato = 'Write the number with the letter e for the exponent, for example <code>3.5e8</code>.';
      } else if (bloque === 'radicales') {
        var p = elige([2, 3, 5, 7]), q = 2 + ale(4), idx = elige([2, 2, 3]);
        var N = Math.pow(q, idx) * p;
        var s = S.simplificaRadical(N, idx, 1);
        e.enun = 'Simplify $' + (idx === 2 ? '\\sqrt{' + N + '}' : '\\sqrt[' + idx + ']{' + N + '}') + '$ extract all possible factors.';
        e.pista = 'Factorize ' + N + ' and divide each exponent by the index ' + idx + '.';
        e.solTex = S.radTex(s.fuera, idx, s.dentro);
        e.val = Math.pow(N, 1 / idx);
        e.formato = 'Type the approximate decimal value with four decimal places, for example <code>8.4853</code>.';
      } else if (bloque === 'logaritmos') {
        var bb = elige([2, 3, 5, 10]), kk = 1 + ale(5);
        var arg = Math.pow(bb, kk);
        e.enun = 'Calculate $\\log_{' + bb + '} ' + arg + '$ using the definition of logarithm.';
        e.pista = 'Ask yourself to what exponent you must raise ' + bb + ' to obtain ' + arg + '.';
        e.solTex = String(kk);
        e.val = kk;
        e.formato = 'Write an integer, for example <code>4</code>.';
      } else {
        var z = (1 + ale(900)) / 1000 + ale(9);          /* número con 4 decimales */
        var red = S.redondea(z, 2);
        e.enun = 'The exact value is $' + kf(z, 4) + '$. It is approximated by rounding to two decimal places. What is the absolute error?';
        e.pista = 'Round first (' + nc(red, 2) + ') and then calculate the difference in absolute value.';
        e.solTex = kf(S.errAbs(z, red), 6);
        e.val = S.errAbs(z, red);
        e.formato = 'Write the error as a decimal, for example <code>0.0023</code>.';
      }
      return e;
    }

    S.shell(node, 'Real numbers trainer',
      'Choose a block, solve the exercise shown and enter your result so that the applet can check it. ' +
      'The “Another exercise” button creates a new one. Answers can be entered as decimal numbers or as fractions with a slash: ' +
      '<code>0.75</code> or <code>3/4</code>.',
      [ {id:'bloque', label:'Block', type:'select', value:'radicales',
          options:[
            {value:'racionales', label:'rationals and fractions'},
            {value:'notacion', label:'scientific notation'},
            {value:'radicales', label:'radicales'},
            {value:'logaritmos', label:'logaritmos'},
            {value:'errores', label:'approximations and errors'}
          ]},
        {id:'resp', label:'Your answer', type:'text', value:'', ancho:'200px', place:'for example 3/4 or 0.75'},
        {id:'ver', label:'Show the solution', type:'check', value:false},
        {type:'button', id:'otro', label:'Another exercise', click:function (ctl) {
          est.ej = null;
          if (ctl.resp) ctl.resp.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }} ],
      function (v, ctl) {
        var bloque = String(v.bloque);
        if (!est.ej || est.bloque !== bloque) { est.ej = nuevo(bloque); est.bloque = bloque; }
        var e = est.ej;

        var h = '<div class="ap-enun">' + e.enun + '</div>';
        h += '<div class="mx-info">Response format: ' + e.formato + '</div>';

        var txt = String(v.resp || '').trim();
        if (txt) {
          var dado = null, msg = '';
          try { dado = S.valorSimbolico(txt).v; }
          catch (x) { msg = x.message; }
          if (dado === null) h += '<div class="ap-ko">I don\'t understand the answer: ' + S.esc(msg) + '</div>';
          else if (casiIgual(dado, e.val, 1e-3)) h += '<div class="ap-ok">' + S.badge('correcto', 'si') + ' Your answer matches the expected result.</div>';
          else h += '<div class="ap-ko">' + S.badge('not yet', 'no') + ' Check your calculation. Hint: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Hint available: ' + e.pista + '</div>';
        }

        if (v.ver === true || v.ver === 'true') {
          h += S.resultado(K(e.solTex), 'solution of the exercise');
        } else {
          h += '<div class="mx-info">Tick “Show the solution” only after trying: the learning is in the attempt, not in the answer.</div>';
        }
        return h;
      });
  };

  S.extraC = true;
})();
