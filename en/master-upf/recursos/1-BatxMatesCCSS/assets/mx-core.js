/* =====================================================================
   mx-core.js · Núcleo común de los applets · 1.º Batx Mates CCSS
   Ubicación: 1-BatxMatesCCSS/assets/mx-core.js (idéntico en es, ca y en)

   Mismo aspecto y funcionamiento que los applets de 2.º (temas 6 a 8):
     · título «Applet · …», instrucciones breves y ayuda desplegable
     · campos con etiqueta, ejemplos pulsables y resultado que se
       actualiza al escribir
     · números con coma o punto decimal y fracciones (2,5 · 2.5 · 5/2)
     · salida en pasos numerados y gráficas SVG con escala 1-2-5

   Lo usan los motores fn, apl, lim y der. Las ecuaciones demasiado
   anchas de toda la página se ajustan al ancho disponible.
   ===================================================================== */
(function () {
  'use strict';
  if (window.MX) return;

  var LANG = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  function t(es, ca, en) { return LANG === 'ca' ? ca : LANG === 'en' ? en : es; }
  var COMA = LANG !== 'en';

  /* Notación trigonométrica como en 2.º de Bachillerato:
     castellano sen, tg, arcsen, arctg · catalán sin, tg, arctg · inglés sin, tan, arctan. */
  var NOTA = LANG === 'en' ? [] : [[/\\arctan(?![a-zA-Z])/g, '\\operatorname{arctg}'], [/\\tan(?![a-zA-Z])/g, '\\operatorname{tg}']];
  if (LANG === 'es') NOTA.push([/\\arcsin(?![a-zA-Z])/g, '\\operatorname{arcsen}'], [/\\sin(?![a-zA-Z])/g, '\\operatorname{sen}']);
  /* Con coma decimal, los extremos de los intervalos y las coordenadas se separan con «;»,
     como en 2.º de Bachillerato: (2,5; −0,25) y no (2,5, −0,25). Solo cambian las comas
     que están entre paréntesis, corchetes o llaves de un conjunto, y solo si allí hay decimales. */
  var PIEZAS = /\{,\}|\\[a-zA-Z]+|\\[\s\S]|[\s\S]/g;
  function puntoYComa(s) {
    if (s.indexOf('{,}') < 0) return s;
    var tk = s.match(PIEZAS), pila = [], llaves = 0, comas = [], hay = false;
    for (var i = 0; i < tk.length; i++) {
      var c = tk[i], g = pila[pila.length - 1];
      if (c === '(' || c === '[' || c === '\\{') pila.push({ n: llaves, comas: [], dec: false });
      else if ((c === ')' || c === ']' || c === '\\}') && g) {
        pila.pop();
        comas = comas.concat(g.comas);
        if (g.dec) { hay = true; if (pila.length) pila[pila.length - 1].dec = true; }
      }
      else if (c === '{') llaves++;
      else if (c === '}') llaves--;
      else if (c === '{,}' && g) g.dec = true;
      else if (c === ',' && g && g.n === llaves) g.comas.push(i);
    }
    if (!hay) return s;
    comas.forEach(function (j) { tk[j] = ';'; });
    return tk.join('');
  }
  window.mxNota = function (s) {
    s = String(s);
    for (var i = 0; i < NOTA.length; i++) s = s.replace(NOTA[i][0], NOTA[i][1]);
    return COMA ? puntoYComa(s) : s;
  };
  if (window.katex && NOTA.length) {
    ['render', 'renderToString'].forEach(function (k) {
      var f = window.katex[k];
      window.katex[k] = function () {
        var a = Array.prototype.slice.call(arguments);
        a[0] = window.mxNota(a[0]);
        return f.apply(window.katex, a);
      };
    });
  }
  /* Al escribir se admiten las dos notaciones: sen = sin, tg = tan, arctg = atan… */
  window.mxAlias = function (s) {
    return String(s).replace(/arcsen|arcsin/gi, 'asin').replace(/arccos/gi, 'acos')
      .replace(/arctg|arctan/gi, 'atan').replace(/tg/gi, 'tan').replace(/sen/gi, 'sin');
  };
  var ANCHO = 640;
  var CLIP = 0;

  var KATEX_OPTS = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false,
    errorColor: '#c0392b',
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
  };
  /* ---------- limpieza del LaTeX generado ----------
     Los applets componen fórmulas con números del alumno; aquí se corrigen
     los signos (+ −3, − −1), los coeficientes 1 y 0 y la coma decimal. */
  var NUM = '(\\d+(?:\\{,\\}\\d+|\\.\\d+)?)';
  function limpiaTex(s) {
    if (COMA) s = s.replace(/(\d)\.(?=\d)/g, '$1{,}');
    s = s.replace(new RegExp(NUM + 'e\\+(2[1-9]|[3-9]\\d|\\d{3})(?!\\d)', 'g'), '$1 \\cdot 10^{$2}')
      .replace(new RegExp(NUM + 'e-([7-9]|[1-9]\\d{1,2})(?!\\d)', 'g'), '$1 \\cdot 10^{-$2}');
    s = s.replace(/\+\s*-(?![->])/g, '-');
    s = s.replace(new RegExp('([\\w)}\\]|])?(\\s*)-\\s*-\\s*' + NUM, 'g'), function (m, prev, sp, n) {
      if (!prev) return sp + n;
      return /[\d)}\]|]/.test(prev) ? prev + sp + '-\\left(-' + n + '\\right)' : prev + sp + '+' + n;
    });
    /* términos con coeficiente 0 */
    var previo;
    do {
      previo = s;
      s = s.replace(/([0-9a-z)}\]])\s*[+-]\s*0x(?![a-z])(?:\^(?:\{[^{}]*\}|\d))?/g, '$1');
    } while (s !== previo);
    s = s.replace(/(^|[=(\[{,]\s*)-?0x(?![a-z])(?:\^(?:\{[^{}]*\}|\d))?(\s*)([+-]?)/g, function (m, ini, sp, sig) {
      return sig === '+' ? ini : sig === '-' ? ini + '-' : ini + '0' + sp;
    });
    s = s.replace(/([x})])\s*[+-]\s*0(?=\s*(?:$|=|\\right|\)|\]|,(?!\})|;|\\\\|\\quad|\\qquad|\\\}|\}))/g, '$1');
    s = s.replace(/=(\s*)-0(?![\d{.,^])/g, '=$1 0');
    /* coeficiente 1 */
    s = s.replace(/(^|[=+\-(\[{,;&]\s*)1\\,\s*(?=[fx])/g, '$1');
    s = s.replace(/(^|[=+\-(\[{,;&]\s*|\\left\(\s*|\\ |\\quad\s*)1(?=\s*(?:x(?![a-z])|\\left\(|\\sqrt|\\,\s*f|\\,\s*x))/g, '$1');
    return s;
  }
  var MATE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$]+?\$)/g;
  function limpiaNodos(node) {
    var w = document.createTreeWalker(node, 4 /* texto */), n, lista = [];
    while ((n = w.nextNode())) {
      if (!/^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|OPTION)$/.test(n.parentNode.nodeName)) lista.push(n);
    }
    lista.forEach(function (n) {
      var v = n.nodeValue;
      if (v.indexOf('$') < 0 && v.indexOf('\\(') < 0 && v.indexOf('\\[') < 0) return;
      var nuevo = v.replace(MATE, function (m) {
        var k = m.charAt(0) === '$' ? (m.charAt(1) === '$' ? 2 : 1) : 2;
        return m.slice(0, k) + limpiaTex(m.slice(k, -k)) + m.slice(-k);
      });
      if (nuevo !== v) n.nodeValue = nuevo;
    });
  }

  function kt(node) {
    if (node && window.renderMathInElement) {
      try { limpiaNodos(node); } catch (e) { /* se muestra tal cual */ }
      try { window.renderMathInElement(node, KATEX_OPTS); } catch (e) { /* se deja el texto */ }
    }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- números ---------- */
  function red(x, d) {
    var p = Math.pow(10, d);
    var y = Math.round(x * p + (x >= 0 ? 1e-7 : -1e-7)) / p;
    return Object.is(y, -0) ? 0 : y;
  }
  /* número en texto plano (signo menos tipográfico y coma decimal) */
  function nu(x, d) {
    if (x === Infinity) return '+∞';
    if (x === -Infinity) return '−∞';
    if (!Number.isFinite(x)) return '—';
    var s = String(red(x, d === undefined ? 4 : d)).replace('-', '−');
    return COMA ? s.replace('.', ',') : s;
  }
  /* valor de un campo tal como se muestra al alumno */
  function escribe(x) {
    var s = String(x);
    return COMA ? s.replace(/(\d)\.(\d)/g, '$1,$2') : s;
  }
  /* admite 2 · -0,5 · 0.5 · 3/4; si no, avisa con un mensaje claro */
  function num(txt, nombre) {
    var s = String(txt === undefined || txt === null ? '' : txt)
      .trim().replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.').replace(/^\+/, '');
    function fallo() {
      throw new Error((nombre ? nombre + ': ' : '') + t(
        'escribe un número válido (por ejemplo 2, −0,5 o 3/4).',
        'escriu un nombre vàlid (per exemple 2, −0,5 o 3/4).',
        'type a valid number (for example 2, −0.5 or 3/4).'));
    }
    var dec = '-?(?:\\d+\\.?\\d*|\\.\\d+)';
    var m = s.match(new RegExp('^(' + dec + ')/(' + dec + ')$'));
    if (m) {
      if (Number(m[2]) === 0) fallo();
      return Number(m[1]) / Number(m[2]);
    }
    if (!new RegExp('^' + dec + '(?:e[+-]?\\d+)?$', 'i').test(s)) fallo();
    return Number(s);
  }
  /* lee un campo del applet con el nombre de su etiqueta en el aviso */
  function lee(ctl) {
    if (!ctl) return NaN;
    var nombre = ctl.getAttribute('data-nombre');
    return num(ctl.value, nombre ? '«' + nombre + '»' : '');
  }
  function leeEntero(ctl, min, max) {
    var v = lee(ctl);
    var nombre = ctl.getAttribute('data-nombre');
    nombre = nombre ? '«' + nombre + '»: ' : '';
    if (Math.abs(v - Math.round(v)) > 1e-9 || (min !== undefined && v < min) || (max !== undefined && v > max)) {
      throw new Error(nombre + t('escribe un número entero', 'escriu un nombre enter', 'type a whole number') +
        (min !== undefined && max !== undefined
          ? t(' entre ', ' entre ', ' between ') + min + t(' y ', ' i ', ' and ') + max + '.'
          : '.'));
    }
    return Math.round(v);
  }

  /* ---------- expresión del alumno → LaTeX ----------
     Analiza 2x-1, (x^2-1)/(x+2), sqrt(x), |x|, 3(x+1)… y devuelve LaTeX
     con fracciones, raíces y paréntesis correctos. Si no la entiende,
     devuelve null y cada motor usa su propio conversor. */
  var NOMBRES = ['asin', 'acos', 'atan', 'sqrt', 'cbrt', 'log2', 'floor', 'round', 'sign',
    'abs', 'exp', 'sin', 'cos', 'tan', 'sen', 'log', 'ln', 'pi', 'e', 'x', 't', 'n'];
  function analiza(src) {
    var s = window.mxAlias(src).replace(/\s+/g, '').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2'), i = 0;
    function fin() { throw new Error('expr'); }
    function expr() {
      var v = term();
      while (s[i] === '+' || s[i] === '-') {
        var op = s[i++];
        v = { t: op, a: v, b: term() };
      }
      return v;
    }
    function term() {
      var v = unary();
      for (;;) {
        if (s[i] === '*' || s[i] === '·') { i++; v = { t: '*', a: v, b: unary() }; }
        else if (s[i] === '/') { i++; v = { t: '/', a: v, b: unary() }; }
        else if (i < s.length && /[0-9a-zA-Z(√π]/.test(s[i])) { v = { t: 'imp', a: v, b: power() }; }
        else return v;
      }
    }
    function unary() {
      if (s[i] === '-') { i++; return { t: 'neg', a: unary() }; }
      if (s[i] === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      var b = atom();
      if (s[i] === '^') { i++; return { t: '^', a: b, b: unary() }; }
      if (s[i] === '²') { i++; return { t: '^', a: b, b: { t: 'num', v: '2' } }; }
      if (s[i] === '³') { i++; return { t: '^', a: b, b: { t: 'num', v: '3' } }; }
      return b;
    }
    function grupo(cierre) {
      var v = expr();
      if (s[i] !== cierre) fin();
      i++;
      return v;
    }
    function atom() {
      var c = s[i], m, k, nom;
      if (c === '(') { i++; return { t: 'par', a: grupo(')') }; }
      if (c === '|') { i++; return { t: 'fun', n: 'abs', a: grupo('|') }; }
      if (c === 'π') { i++; return { t: 'cte', v: '\\pi' }; }
      if (c === '√') { i++; return { t: 'fun', n: 'sqrt', a: atom() }; }
      m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
      if (m) { i += m[0].length; return { t: 'num', v: m[0] }; }
      for (k = 0; k < NOMBRES.length; k++) {
        nom = NOMBRES[k];
        if (s.substr(i, nom.length) !== nom) continue;
        if (nom === 'x' || nom === 't' || nom === 'n') { i++; return { t: 'var', v: nom }; }
        if (nom === 'pi') { i += 2; return { t: 'cte', v: '\\pi' }; }
        if (nom === 'e') { i++; return { t: 'cte', v: 'e' }; }
        if (s[i + nom.length] !== '(') fin();
        i += nom.length + 1;
        return { t: 'fun', n: nom, a: grupo(')') };
      }
      fin();
    }
    var r = expr();
    if (i < s.length) fin();
    return r;
  }
  function sinPar(n) { while (n.t === 'par') n = n.a; return n; }
  function prec(n) {
    switch (n.t) {
      case '+': case '-': return 1;
      case 'neg': return 1.5;
      case '*': case 'imp': return 2;
      case '/': return 3.5;
      case '^': return 4;
      case 'fun': return (n.n === 'sqrt' || n.n === 'cbrt' || n.n === 'abs' || n.n === 'floor') ? 5 : 4.5;
      default: return 5;
    }
  }
  function aTex(n, min) {
    if (n.t === 'par') return aTex(n.a, min);
    var r;
    switch (n.t) {
      case 'num': r = COMA ? n.v.replace('.', '{,}') : n.v; break;
      case 'var': case 'cte': r = n.v; break;
      case '+':
        var b = sinPar(n.b);
        r = aTex(n.a, 1) + (b.t === 'neg' ? ' - ' + aTex(b.a, 2) : ' + ' + aTex(n.b, b.t === '+' || b.t === '-' ? 1 : 1.6));
        break;
      case '-':
        r = aTex(n.a, 1) + ' - ' + aTex(n.b, 2);
        break;
      case 'neg': r = '-' + aTex(n.a, 2); break;
      case '*': case 'imp':
        var A = aTex(n.a, 2), B = aTex(n.b, 2.5);
        r = A + (n.t === '*' || /^[\d\-]/.test(B) ? ' \\cdot ' : ' ') + B;
        break;
      case '/': r = '\\dfrac{' + aTex(sinPar(n.a), 0) + '}{' + aTex(sinPar(n.b), 0) + '}'; break;
      case '^': r = aTex(n.a, 4.6) + '^{' + aTex(sinPar(n.b), 0).replace(/\\dfrac/g, '\\frac') + '}'; break;
      case 'fun':
        var x = aTex(sinPar(n.a), 0);
        if (n.n === 'sqrt') r = '\\sqrt{' + x + '}';
        else if (n.n === 'cbrt') r = '\\sqrt[3]{' + x + '}';
        else if (n.n === 'abs') r = '\\left|' + x + '\\right|';
        else if (n.n === 'floor') r = '\\left\\lfloor ' + x + ' \\right\\rfloor';
        else if (n.n === 'exp') r = 'e^{' + x + '}';
        else {
          var nom = { sin: LANG === 'es' ? '\\operatorname{sen}' : '\\sin', sen: LANG === 'es' ? '\\operatorname{sen}' : '\\sin',
            cos: '\\cos', tan: '\\tan', asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan',
            ln: '\\ln', log: '\\log', log2: '\\log_{2}', round: '\\operatorname{round}', sign: '\\operatorname{sgn}' }[n.n];
          r = nom + '\\left(' + x + '\\right)';
        }
        break;
      default: r = '';
    }
    return prec(n) < (min || 0) ? '\\left(' + r + '\\right)' : r;
  }
  function texExpr(src) {
    try { return aTex(analiza(src), 0); } catch (e) { return null; }
  }

  /* ---------- armazón ---------- */
  function esControl(e) { return !!e && /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName); }

  function textoPlano(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html || '');
    return d.textContent.replace(/\$/g, '').replace(/\\[a-zA-Z]+/g, '')
      .replace(/[{}\\]/g, '').replace(/\s+/g, ' ').trim().replace(/\s*[=:]$/, '');
  }

  /* envuelve un control en <label class="mx-field"> con su rótulo */
  function campo(rotulo, ctl) {
    var lab = document.createElement('label');
    lab.className = 'mx-field';
    var nombre = textoPlano(rotulo);
    if (rotulo && String(rotulo).trim()) {
      var s = document.createElement('span');
      s.innerHTML = String(rotulo).replace(/\s*[=:]\s*$/, '');
      lab.appendChild(s);
    }
    if (nombre && !ctl.getAttribute('data-nombre')) ctl.setAttribute('data-nombre', nombre);
    ctl.classList.add('mx-in');
    lab.appendChild(ctl);
    if (ctl.type === 'number') {
      ctl.type = 'text';
      ctl.setAttribute('inputmode', 'decimal');
      ctl.removeAttribute('step');
      ctl.value = escribe(ctl.value);
    }
    if (ctl.type === 'text') {
      ctl.setAttribute('autocomplete', 'off');
      ctl.setAttribute('spellcheck', 'false');
    }
    if (ctl.type === 'range') {
      var v = document.createElement('span');
      v.className = 'mx-mono';
      var pinta = function () { v.textContent = nu(Number(ctl.value), 4); };
      ctl.addEventListener('input', pinta);
      ctl.addEventListener('change', pinta);
      ctl._pinta = pinta;
      pinta();
      lab.appendChild(v);
    }
    return lab;
  }

  /* filas .ap-row de los motores → rejilla de campos como en 2.º */
  function normaliza(node) {
    var ctr = node.querySelector('.mx-controls');
    if (!ctr) return;
    var chips = node.querySelector('.mx-presets');
    var filas = Array.prototype.slice.call(ctr.querySelectorAll('.ap-row'));
    if (!filas.length && ctr.children.length) filas = [ctr];
    filas.forEach(function (fila) {
      if (fila !== ctr) fila.classList.add('mx-inputs');
      var hijos = Array.prototype.slice.call(fila.children);
      for (var i = 0; i < hijos.length; i++) {
        var k = hijos[i], sig = hijos[i + 1];
        if (k.classList.contains('ap-lab') && esControl(sig)) {
          var l = campo(k.innerHTML, sig);
          fila.insertBefore(l, k);
          fila.removeChild(k);
          i++;
        } else if (k.tagName === 'BUTTON') {
          k.classList.add('ap-chip', 'ap-chip-accion');
          chips.appendChild(k);
        } else if (esControl(k)) {
          var ref = k.nextSibling;
          fila.insertBefore(campo('', k), ref);
        }
      }
      if (fila !== ctr && !fila.children.length) fila.parentNode.removeChild(fila);
    });
  }

  function clave(node) {
    var a = node.attributes, i, m;
    for (i = 0; i < a.length; i++) {
      m = a[i].name.match(/^data-applet-([a-z0-9]+)$/);
      if (m) return m[1] + ':' + a[i].value;
    }
    return '';
  }

  function controles(node) {
    return node.querySelectorAll('.mx-controls input, .mx-controls select, .mx-controls textarea');
  }

  /* aplica un ejemplo: primero los selectores y después los campos */
  function aplica(node, valores) {
    var todos = controles(node);
    var lista = Object.keys(valores).map(function (k) {
      var el = /^\d+$/.test(k) ? todos[Number(k)] : node.querySelector('.mx-controls [data-role="' + k + '"]');
      return { el: el, v: valores[k] };
    }).filter(function (x) { return x.el; });
    function pon(x) {
      var el = x.el;
      if (el.tagName === 'SELECT' || el.type === 'range') el.value = x.v;
      else el.value = escribe(x.v);
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
    lista.filter(function (x) { return x.el.tagName === 'SELECT'; }).forEach(pon);
    lista.filter(function (x) { return x.el.tagName !== 'SELECT'; }).forEach(pon);
  }

  function ejemplos(node) {
    var P = window.MX_PRESETS && window.MX_PRESETS[clave(node)];
    var caja = node.querySelector('.mx-presets');
    if (!P || !caja) return;
    P.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ap-chip';
      b.textContent = p.l;
      b.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        aplica(node, p.v);
      });
      caja.appendChild(b);
    });
  }

  /* o = {title, bullets, controls}. Devuelve la zona de salida. */
  function shell(node, o) {
    node.classList.add('applet', 'mx-applet');
    var b = (o.bullets || []).filter(function (x) { return !!x; });
    var h = '<h4 class="mx-title">' + o.title + '</h4>';
    if (b.length) h += '<div class="mx-instr">' + b[0] + '</div>';
    if (b.length > 1) {
      h += '<details class="mx-help"><summary>' +
        t('Cómo se usa: formato y ejemplos', 'Com s’usa: format i exemples', 'How to use it: format and examples') +
        '</summary><ul>' + b.slice(1).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></details>';
    }
    h += '<div class="mx-controls">' + (o.controls || '') + '</div>';
    h += '<div class="ap-chips mx-presets"></div>';
    h += '<div class="mx-out ap-out" data-role="out" aria-live="polite"></div>';
    node.innerHTML = h;
    normaliza(node);
    ejemplos(node);
    kt(node.querySelector('.mx-title'));
    kt(node.querySelector('.mx-instr'));
    kt(node.querySelector('.mx-help'));
    kt(node.querySelector('.mx-controls'));
    return node.querySelector('.mx-out');
  }

  /* ---------- presentación de la salida ---------- */
  /* separa en vertical las etiquetas de fórmulas que se pisan dentro de una gráfica */
  function despeja(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal;
    if (!vb || !vb.width) return;
    var fos = Array.prototype.slice.call(svg.querySelectorAll('foreignObject'));
    if (!fos.length) return;
    if (!svg.getAttribute('data-vb')) svg.setAttribute('data-vb', svg.getAttribute('viewBox'));
    else svg.setAttribute('viewBox', svg.getAttribute('data-vb'));
    fos.forEach(function (fo) {
      if (fo.hasAttribute('data-y0')) fo.setAttribute('y', fo.getAttribute('data-y0'));
      else fo.setAttribute('data-y0', fo.getAttribute('y') || 0);
    });
    var R = svg.getBoundingClientRect();
    if (!R.width) return;
    var k = R.width / svg.viewBox.baseVal.width;
    var puestos = [];
    Array.prototype.forEach.call(svg.querySelectorAll('text'), function (t) {
      var r = t.getBoundingClientRect();
      if (r.width && (t.textContent || '').trim()) puestos.push({ l: r.left, r: r.right, t: r.top, b: r.bottom });
    });
    function choca(c) {
      return puestos.some(function (q) {
        var w = Math.min(c.r, q.r) - Math.max(c.l, q.l), h = Math.min(c.b, q.b) - Math.max(c.t, q.t);
        return w > 1 && h > 1 && w * h > 0.12 * Math.min((c.r - c.l) * (c.b - c.t), (q.r - q.l) * (q.b - q.t));
      });
    }
    var arribaMin = R.top, abajoMax = R.bottom;
    fos.forEach(function (fo) {
      var el = fo.querySelector('.katex');
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      var h = r.height + 1, dir = (r.top + r.bottom) / 2 < (R.top + R.bottom) / 2 ? -1 : 1;
      var pasos = [0, dir * h, dir * 2 * h, -dir * h, -dir * 2 * h, dir * 3 * h];
      var caja = null, d = 0;
      for (var i = 0; i < pasos.length; i++) {
        var c = { l: r.left, r: r.right, t: r.top + pasos[i], b: r.bottom + pasos[i] };
        if (!choca(c)) { caja = c; d = pasos[i]; break; }
      }
      if (!caja) caja = { l: r.left, r: r.right, t: r.top, b: r.bottom };
      puestos.push(caja);
      if (d) fo.setAttribute('y', (parseFloat(fo.getAttribute('data-y0')) + d / k).toFixed(1));
      arribaMin = Math.min(arribaMin, caja.t);
      abajoMax = Math.max(abajoMax, caja.b);
    });
    var sobra = (R.top - arribaMin) / k, falta = (abajoMax - R.bottom) / k;
    if (sobra > 0.5 || falta > 0.5) {
      var v = svg.viewBox.baseVal;
      sobra = Math.max(0, sobra + 2); falta = Math.max(0, falta + 2);
      svg.setAttribute('viewBox', v.x + ' ' + (v.y - sobra) + ' ' + v.width + ' ' + (v.height + sobra + falta));
    }
  }

  function autofit(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.katex-display'), function (d) {
      var k = d.querySelector('.katex');
      if (!k) return;
      k.style.fontSize = '';
      k.style.whiteSpace = '';
      d.style.overflowX = d.style.overflowY = d.style.textAlign = k.style.textAlign = '';
      d.classList.remove('mx-salto');
      if (!d.clientWidth || d.scrollWidth <= d.clientWidth + 1) return;
      var base = parseFloat(getComputedStyle(k).fontSize);
      var r = (d.clientWidth - 2) / d.scrollWidth;
      /* una cadena muy larga baja de línea en los signos = ⟹ antes que salirse */
      if (r < 0.78) {
        k.style.whiteSpace = 'normal';
        d.classList.add('mx-salto');
        if (d.scrollWidth <= d.clientWidth + 1) return;
        r = (d.clientWidth - 2) / d.scrollWidth;
      }
      k.style.fontSize = (base * Math.max(0.78, r)).toFixed(2) + 'px';
      /* si aun así no cabe (matrices, dos sistemas en paralelo), se desliza desde la izquierda */
      if (d.scrollWidth > d.clientWidth + 1) {
        d.style.overflowX = 'auto';
        d.style.overflowY = 'hidden';
        d.style.textAlign = 'left';
        k.style.textAlign = 'left';
      }
    });
    /* tablas de los applets que no caben: se compactan antes de recurrir al desplazamiento */
    Array.prototype.forEach.call((root || document).querySelectorAll('.applet table.ap-tbl, .applet table.ap-tabla'), function (t) {
      t.classList.remove('mx-compacta');
      var w = t.parentNode;
      if (w && w.clientWidth && t.scrollWidth > w.clientWidth + 1) t.classList.add('mx-compacta');
    });
    /* cajas de división larga: se reducen un poco y, si no basta, el divisor y el cociente pasan arriba */
    Array.prototype.forEach.call((root || document).querySelectorAll('.applet .pol-caja-scroll'), function (w) {
      var t = w.querySelector('table');
      if (!t) return;
      w.classList.remove('pol-caja-estrecha');
      t.style.fontSize = '';
      if (!w.clientWidth || w.scrollWidth <= w.clientWidth + 1) return;
      var base = parseFloat(getComputedStyle(t).fontSize);
      var ajusta = function (min) { t.style.fontSize = (base * Math.max(min, (w.clientWidth - 2) / w.scrollWidth)).toFixed(2) + 'px'; };
      ajusta(0.82);
      if (w.scrollWidth <= w.clientWidth + 1) return;
      w.classList.add('pol-caja-estrecha');
      t.style.fontSize = '';
      if (w.scrollWidth > w.clientWidth + 1) ajusta(0.7);
    });
    /* figuras propias con lienzo ancho: no dejar que las letras bajen de unos 8 px; si hace falta, se desliza */
    Array.prototype.forEach.call((root || document).querySelectorAll('.ap-fig > svg'), function (svg) {
      var vb = svg.viewBox && svg.viewBox.baseVal, w = svg.parentNode.clientWidth;
      if (!vb || !vb.width || !w) return;
      svg.style.minWidth = '';
      svg.parentNode.style.overflowX = '';
      if (w / vb.width >= 0.45) return;
      svg.style.minWidth = Math.ceil(vb.width * 0.45) + 'px';
      svg.parentNode.style.overflowX = 'auto';
      /* el pie de figura se saca de la zona que se desliza: si no, se movería con el dibujo y se vería cortado */
      var pie = svg.parentNode.querySelector('.ap-figcap');
      if (pie && pie.parentNode === svg.parentNode) {
        pie.classList.add('mx-pie-fuera');
        svg.parentNode.parentNode.insertBefore(pie, svg.parentNode.nextSibling);
      }
      svg.parentNode.scrollLeft = (svg.parentNode.scrollWidth - svg.parentNode.clientWidth) / 2;
    });
    Array.prototype.forEach.call((root || document).querySelectorAll('.ap-fig > svg'), despeja);
  }

  function decora(out) {
    if (!out) return;
    var pasos = Array.prototype.filter.call(out.querySelectorAll('.ap-step'), function (s) {
      return !s.classList.contains('ap-warn');
    });
    var n = 0;
    pasos.forEach(function (s) {
      var hijos = Array.prototype.filter.call(s.childNodes, function (c) {
        return c.nodeType === 1 || (c.nodeType === 3 && c.textContent.trim());
      });
      var soloNota = hijos.length === 1 && hijos[0].nodeType === 1 && hijos[0].classList.contains('ap-note');
      var tabla = hijos.length === 1 && hijos[0].nodeType === 1 && hijos[0].tagName === 'TABLE';
      s.classList.remove('mx-paso', 'mx-nota');
      if (soloNota) s.classList.add('mx-nota');
      else if (!tabla) { s.classList.add('mx-paso'); n++; }
    });
    /* si los pasos ya vienen numerados en el texto, no se duplica */
    var numerados = pasos.some(function (s) { return /^\s*(\d+\.\s|(Paso|Pas|Step)\s*\d)/.test(s.textContent); });
    if (n < 2 || numerados) pasos.forEach(function (s) { s.classList.remove('mx-paso'); });
    Array.prototype.forEach.call(out.querySelectorAll('table.ap-tbl, table.ap-tabla'), function (tb) {
      if (tb.parentNode.classList.contains('ap-tblwrap')) return;
      var w = document.createElement('div');
      w.className = 'ap-tblwrap';
      tb.parentNode.insertBefore(w, tb);
      w.appendChild(tb);
    });
    autofit(out);
  }

  function ancho(el) {
    var w = el ? el.clientWidth : 0;
    /* la zona de salida vacía está oculta: se mide la caja que la contiene */
    if (!w && el && el.parentNode && el.parentNode.clientWidth) w = el.parentNode.clientWidth - 24;
    return w ? Math.max(240, Math.min(720, w - 34)) : 640;
  }

  /* vuelve a dibujar si cambia el ancho (giro del móvil, pestañas) */
  function observa(el, run) {
    if (!window.ResizeObserver || !el) return;
    var ultimo = el.clientWidth;
    new ResizeObserver(function () {
      var w = el.clientWidth;
      if (w && Math.abs(w - ultimo) > 24) { ultimo = w; run(); }
    }).observe(el);
  }

  /* render() devuelve el HTML de la salida; errBox(msg) el aviso */
  function live(root, out, render, errBox) {
    function run() {
      ANCHO = ancho(out);
      Array.prototype.forEach.call(controles(root), function (el) { if (el._pinta) el._pinta(); });
      try {
        var h = render();
        if (h !== undefined) out.innerHTML = h;
      } catch (e) {
        out.innerHTML = errBox ? errBox(e && e.message ? e.message : String(e))
          : '<div class="ap-err">' + esc(e.message || e) + '</div>';
      }
      kt(out);
      decora(out);
    }
    Array.prototype.forEach.call(root.querySelectorAll('input,select,textarea'), function (el) {
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    run();
    observa(out, run);
    return run;
  }

  /* ---------- gráficas ---------- */
  var COL = {
    azul: '#1a6fc4', naranja: '#e07b00', verde: '#2e7d32', rojo: '#c0392b',
    morado: '#7b3fa0', turquesa: '#00897b', eje: '#5b6b7c', texto: '#26313d'
  };
  var PALETA = {
    '#2a76dd': COL.azul, '#1f6feb': COL.azul, '#2563eb': COL.azul, '#2980b9': COL.azul,
    '#e63946': COL.rojo, '#dc2626': COL.rojo, '#1e8449': COL.verde, '#2a9d8f': COL.turquesa,
    '#f4a261': COL.naranja, '#8e44ad': COL.morado
  };
  function color(c, def) {
    if (!c) return def;
    return PALETA[String(c).toLowerCase()] || c;
  }
  function marcas(a, b, n) {
    var paso = (b - a) / (n || 8), base = Math.pow(10, Math.floor(Math.log10(paso))), m = paso / base;
    paso = base * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10);
    var v = [], x = Math.ceil(a / paso - 1e-9) * paso, i = 0;
    for (; x <= b + paso * 1e-6 && i < 200; x += paso, i++) v.push(red(x, 8));
    return v;
  }
  function valor(f, x) {
    try { var y = f(x); return typeof y === 'number' ? y : NaN; } catch (e) { return NaN; }
  }
  /* ¿hay un salto entre a y b? se decide por bisección */
  function salto(f, a, b, fa, fb) {
    var d0 = Math.abs(fb - fa), k, m, fm;
    for (k = 0; k < 24; k++) {
      m = (a + b) / 2;
      fm = valor(f, m);
      if (!Number.isFinite(fm)) return true;
      if (Math.abs(fm - fa) > Math.abs(fb - fm)) { b = m; fb = fm; } else { a = m; fa = fm; }
      if (Math.abs(fb - fa) < d0 * 0.1) return false;
    }
    return Math.abs(fb - fa) > Math.max(d0 * 0.5, 1e-9);
  }
  function texto(x, y, s, o) {
    o = o || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.size || 13) +
      '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || COL.texto) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') +
      (o.halo ? ' paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"' : '') +
      '>' + esc(s) + '</text>';
  }
  function linea(x1, y1, x2, y2, c, w, dash, op) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" stroke="' + c + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') +
      (op !== undefined ? ' stroke-opacity="' + op + '"' : '') + '/>';
  }

  /* s = {x0,x1,y0,y1, H, iguales, curvas:[{f,a,b,color,w,dash}],
          segs:[{x1,y1,x2,y2,color,w,dash,op}], rectas:[{m,n,color,dash}],
          vlines:[{x,color,l}], hlines:[{y,color,l}],
          pts:[{x,y,color,open,label,r}], nx, ny, enteroX, pie, alt} */
  function grafica(s) {
    var W = s.W || ANCHO || 640;
    var H = s.H ? s.H : Math.max(230, Math.min(380, Math.round(W * 0.62)));
    var x0 = s.x0, x1 = s.x1, y0 = s.y0, y1 = s.y1;
    if (![x0, x1, y0, y1].every(Number.isFinite) || !(x1 > x0) || !(y1 > y0)) return '';
    var L = 10, R = 10, T = 10, B = 10;
    if (s.iguales) {
      var ux = (W - L - R) / (x1 - x0), uy = (H - T - B) / (y1 - y0);
      if (ux > uy) { var cx = (x0 + x1) / 2, mw = (W - L - R) / uy / 2; x0 = cx - mw; x1 = cx + mw; }
      else { var cy = (y0 + y1) / 2, mh = (H - T - B) / ux / 2; y0 = cy - mh; y1 = cy + mh; }
    }
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return H - B - (v - y0) / (y1 - y0) * (H - T - B); }
    var alto = y1 - y0;
    function tope(y) { return Math.max(y0 - alto, Math.min(y1 + alto, y)); }

    var id = 'mxclip' + (++CLIP) + '-' + Math.floor(Math.random() * 1e6);
    var b = '<defs><clipPath id="' + id + '"><rect x="' + L + '" y="' + T + '" width="' + (W - L - R) +
      '" height="' + (H - T - B) + '"/></clipPath></defs>';
    var ejeY = x0 <= 0 && x1 >= 0 ? X(0) : X(x0), ejeX = y0 <= 0 && y1 >= 0 ? Y(0) : Y(y0);
    /* cajas de los rótulos ya escritos, para que los siguientes no caigan encima */
    var cajas = [];
    function caja(x, y, str, size, anchor) {
      var w = String(str).length * size * 0.56, x0c = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
      return [x0c, y - size * 0.8, x0c + w, y + size * 0.2];
    }
    function libre(c) {
      return c[0] >= 0 && c[2] <= W && c[1] >= 0 && c[3] <= H && !cajas.some(function (q) {
        return c[0] < q[2] && c[2] > q[0] && c[1] < q[3] && c[3] > q[1];
      });
    }
    function pon(x, y, str, o) {
      cajas.push(caja(x, y, str, o.size || 13, o.anchor || 'middle'));
      return texto(x, y, str, o);
    }
    /* escribe el rótulo en la primera posición libre de la lista [x, y, anclaje] */
    function donde(cands, str, o) {
      var el = cands[0];
      for (var i = 0; i < cands.length; i++) {
        if (libre(caja(cands[i][0], cands[i][1], str, o.size || 13, cands[i][2]))) { el = cands[i]; break; }
      }
      o.anchor = el[2];
      return pon(el[0], el[1], str, o);
    }
    var nombres = texto(W - R - 6, ejeX - 6, s.nx || 'x', { fill: COL.eje, size: 14 }) +
      texto(ejeY + 11, T + 11, s.ny || 'y', { fill: COL.eje, size: 14 });
    cajas.push(caja(W - R - 6, ejeX - 6, s.nx || 'x', 14, 'middle'), caja(ejeY + 11, T + 11, s.ny || 'y', 14, 'middle'));
    var tx = marcas(x0, x1, Math.max(4, Math.floor(W / 60)));
    if (s.enteroX) tx = tx.filter(function (v) { return Math.abs(v - Math.round(v)) < 1e-9; });
    tx.forEach(function (v) {
      b += linea(X(v), T, X(v), H - B, '#eef1f5', 1);
      if (Math.abs(v) > 1e-9 && X(v) > L + 10 && X(v) < W - R - 16) {
        b += pon(X(v), Math.min(H - 3, ejeX + 15), nu(v, 4), { fill: COL.eje, size: 12 });
      }
    });
    var ty = marcas(y0, y1, Math.max(4, Math.floor(H / 45)));
    var izq = ejeY - 5 < L + 24;
    ty.forEach(function (v) {
      b += linea(L, Y(v), W - R, Y(v), '#eef1f5', 1);
      if (Math.abs(v) > 1e-9 && Y(v) > T + (izq ? 22 : 12) && Y(v) < H - B - 6) {
        b += pon(izq ? Math.max(L + 2, ejeY + 5) : ejeY - 5, Y(v) + 4, nu(v, 4),
          { fill: COL.eje, size: 12, anchor: izq ? 'start' : 'end' });
      }
    });
    b += linea(L, ejeX, W - R, ejeX, COL.eje, 1.5) + linea(ejeY, T, ejeY, H - B, COL.eje, 1.5);
    b += nombres;

    var g = '<g clip-path="url(#' + id + ')">';
    (s.hlines || []).forEach(function (h) {
      if (Number.isFinite(h.y)) g += linea(L, Y(h.y), W - R, Y(h.y), color(h.color, COL.naranja), 1.8, '8 5');
    });
    (s.vlines || []).forEach(function (v) {
      if (Number.isFinite(v.x)) g += linea(X(v.x), T, X(v.x), H - B, color(v.color, COL.rojo), 1.8, '8 5');
    });
    (s.rectas || []).forEach(function (r) {
      if (!Number.isFinite(r.m) || !Number.isFinite(r.n)) return;
      g += linea(X(x0), Y(tope(r.m * x0 + r.n)), X(x1), Y(tope(r.m * x1 + r.n)),
        color(r.color, COL.morado), r.w || 1.8, r.dash === undefined ? '8 5' : r.dash);
    });
    (s.curvas || []).forEach(function (c) {
      var lo = Math.max(x0, c.a === undefined ? x0 : c.a), hi = Math.min(x1, c.b === undefined ? x1 : c.b);
      if (!(hi > lo)) return;
      var N = 600, d = '', pen = false, xp = 0, yp = 0, i;
      for (i = 0; i <= N; i++) {
        var x = lo + (hi - lo) * i / N;
        var y = valor(c.f, x);
        if (!Number.isFinite(y)) { pen = false; continue; }
        if (pen && Math.abs(y - yp) > alto * 0.02 && salto(c.f, xp, x, yp, y)) pen = false;
        d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(tope(y)).toFixed(1);
        pen = true; xp = x; yp = y;
      }
      g += '<path d="' + d + '" fill="none" stroke="' + color(c.color, COL.azul) + '" stroke-width="' + (c.w || 2.6) + '"' +
        (c.dash ? ' stroke-dasharray="' + c.dash + '"' : '') + ' stroke-linejoin="round"/>';
    });
    (s.segs || []).forEach(function (q) {
      if (![q.x1, q.y1, q.x2, q.y2].every(Number.isFinite)) return;
      g += linea(X(q.x1), Y(tope(q.y1)), X(q.x2), Y(tope(q.y2)), color(q.color, COL.eje), q.w || 1.6, q.dash, q.op);
    });
    g += '</g>';
    b += g;

    var puntos = (s.pts || []).filter(function (p) {
      return Number.isFinite(p.x) && Number.isFinite(p.y) &&
        p.x >= x0 - 1e-9 && p.x <= x1 + 1e-9 && p.y >= y0 - 1e-9 && p.y <= y1 + 1e-9;
    });
    puntos.forEach(function (p) {
      var c = color(p.color, COL.rojo);
      b += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="' + (p.r || 5) +
        '" fill="' + (p.open ? '#fff' : c) + '" stroke="' + c + '" stroke-width="2.4"/>';
    });
    puntos.forEach(function (p) {
      cajas.push([X(p.x) - 5, Y(p.y) - 5, X(p.x) + 5, Y(p.y) + 5]);
    });
    puntos.forEach(function (p) {
      if (!p.label) return;
      var px = X(p.x), py = Y(p.y), largo = String(p.label).length * 6.8;
      var der = px + 8 + largo < W - R;
      var a = der ? 'start' : 'end', d = der ? 8 : -8, c = der ? 'end' : 'start';
      b += donde([[px + d, py - 9 < T + 12 ? py + 17 : py - 9, a], [px + d, py + 17, a], [px - d, py - 9, c],
        [px - d, py + 17, c], [px + d, py - 24, a], [px + d, py + 32, a], [px, py - 22, 'middle'], [px, py + 30, 'middle'],
        [px - d, py - 24, c], [px - d, py + 32, c], [px, py - 38, 'middle'], [px, py + 45, 'middle']],
        p.label, { size: 13, halo: true });
    });
    (s.hlines || []).forEach(function (h) {
      if (h.l && h.y > y0 && h.y < y1) {
        var yl = Y(h.y);
        b += donde([[W - R - 4, yl - 5, 'end'], [W - R - 18, yl - 5, 'end'], [W - R - 4, yl + 15, 'end'],
          [L + 8, yl - 5, 'start'], [L + 8, yl + 15, 'start'], [W - R - 4, yl - 21, 'end'], [W / 2, yl - 6, 'middle']],
          h.l, { fill: color(h.color, COL.naranja), weight: 700, halo: true });
      }
    });
    (s.vlines || []).forEach(function (v, i) {
      if (v.l && v.x > x0 && v.x < x1) {
        var der = X(v.x) < W - 80, xv = X(v.x) + (der ? 5 : -5), a = der ? 'start' : 'end';
        var xo = X(v.x) + (der ? -5 : 5), c = der ? 'end' : 'start';
        b += donde([[xv, H - B - 20 - (i % 2) * 16, a], [xv, H - B - 36 - (i % 2) * 16, a], [xo, H - B - 20, c],
          [xv, T + 16, a], [xv, H - B - 54, a]], v.l, { fill: color(v.color, COL.rojo), weight: 700, halo: true });
      }
    });

    var pie = s.pie ? '<figcaption class="ap-figcap">' + s.pie + '</figcaption>' : '';
    return '<figure class="ap-fig mx-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      esc(s.alt || t('Gráfica', 'Gràfica', 'Graph')) + '">' + b + '</svg>' + pie + '</figure>';
  }

  /* ---------- signos en el TeX que generan los applets ---------- */
  /* «+ -3» pasa a «- 3», «- -1» a «- (-1)», «· -2» a «· (-2)» y «1x» a «x» */
  var NUM_TEX = '(\\d+(?:\\{,\\}\\d+)?(?:\\\\overline\\{\\d+\\})?|\\\\[dt]?frac\\{(?:[^{}]|\\{[^{}]*\\})*\\}\\{(?:[^{}]|\\{[^{}]*\\})*\\})';
  var RE_RESTA = new RegExp('-\\s*-\\s*' + NUM_TEX, 'g');
  var RE_RESTA_L = /-\s*-\s*(\\sqrt\{[^{}]*\}|\\pi|\\varphi|[a-z](?![a-zA-Z]))/g;
  var RE_POR = new RegExp('(\\\\cdot|\\\\times)\\s*-\\s*' + NUM_TEX, 'g');
  function signos(tex) {
    return String(tex)
      .replace(RE_RESTA, '- (-$1)')
      .replace(RE_RESTA_L, '- (-$1)')
      .replace(/\+(?:\s|\\[,;:])*-(?!\s*\\infty)(?=\s*(?:[\d(a-zA-Z{]|\\(?:[dt]?frac|sqrt|left|pi|varphi|log|ln)))/g, '- ')
      .replace(RE_POR, '$1 (-$2)')
      .replace(/(^|[^\d.,_^}a-zA-Z\\])1(?=[xyzt](?![a-zA-Z]))/g, '$1');
  }

  /* mensaje de error: escapa el texto y deja el $...$ listo para KaTeX */
  function conTex(msg) {
    return String(msg).split(/(\$[^$\n]+\$)/).map(function (p, i) {
      return i % 2 ? '<span data-tex="' + esc(p.slice(1, -1)) + '"></span>' : esc(p);
    }).join('');
  }

  /* ---------- ecuaciones anchas en el texto de la página ---------- */
  var pendiente = null;
  function ajustaPagina() { autofit(document.querySelector('main') || document); }
  window.addEventListener('load', function () { setTimeout(ajustaPagina, 60); });
  /* las fuentes de KaTeX llegan más tarde y ensanchan las fórmulas: se vuelve a ajustar */
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () {
      clearTimeout(pendiente);
      pendiente = setTimeout(ajustaPagina, 80);
    });
  }
  window.addEventListener('resize', function () {
    clearTimeout(pendiente);
    pendiente = setTimeout(ajustaPagina, 150);
  });
  document.addEventListener('toggle', function (e) {
    if (e.target && e.target.open) autofit(e.target);
  }, true);
  document.addEventListener('shown.bs.collapse', function (e) { autofit(e.target); });
  document.addEventListener('shown.bs.tab', ajustaPagina);

  /* Ceros de g en [a, b]: ceros exactos, cambios de signo y raíces dobles. Con ellos se sabe
     dónde se anula un denominador aunque ninguna muestra caiga justo en ese punto. */
  function ceros(g, a, b) {
    var out = [], n = 4000, ys = [], k, j, y, lo, hi, m;
    function X(k) { return a + (b - a) * k / n; }
    function v(x) { try { return g(x); } catch (e) { return NaN; } }
    function mete(r) {
      var c = Math.round(r * 1e6) / 1e6;
      if (Math.abs(c - r) < 1e-9) r = c;
      if (out.length < 200 && !out.some(function (o) { return Math.abs(o - r) < 1e-4; })) out.push(r);
    }
    for (k = 0; k <= n; k++) ys.push(v(X(k)));
    for (k = 0; k <= n; k++) {
      y = ys[k];
      if (y === 0) { mete(X(k)); continue; }
      if (!k || !isFinite(y) || !isFinite(ys[k - 1])) continue;
      if (ys[k - 1] * y < 0) {
        lo = X(k - 1); hi = X(k);
        for (j = 0; j < 60; j++) { m = (lo + hi) / 2; if (v(lo) * v(m) <= 0) hi = m; else lo = m; }
        m = (lo + hi) / 2;
        if (Math.abs(v(m)) <= 1e-6 * (Math.abs(ys[k - 1]) + Math.abs(y))) mete(m);   /* un salto o un polo no es un cero */
      } else if (k < n && ys[k + 1] * y > 0 && Math.abs(y) < Math.abs(ys[k - 1]) && Math.abs(y) <= Math.abs(ys[k + 1])) {
        lo = X(k - 1); hi = X(k + 1);
        for (j = 0; j < 80; j++) {
          var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
          if (Math.abs(v(m1)) < Math.abs(v(m2))) hi = m2; else lo = m1;
        }
        m = (lo + hi) / 2;
        if (Math.abs(v(m)) < 1e-9 * Math.min(Math.abs(ys[k - 1]), Math.abs(ys[k + 1]))) mete(m);
      }
    }
    return out;
  }

  window.MX = {
    ceros: ceros,
    LANG: LANG, COMA: COMA, t: t, kt: kt, esc: esc,
    red: red, nu: nu, escribe: escribe, num: num, lee: lee, leeEntero: leeEntero, texExpr: texExpr, limpiaTex: limpiaTex,
    campo: campo, normaliza: normaliza, ejemplos: ejemplos, aplica: aplica,
    shell: shell, live: live, decora: decora, autofit: autofit, signos: signos, conTex: conTex,
    ancho: ancho, observa: observa, grafica: grafica, marcas: marcas, COL: COL,
    setAncho: function (w) { ANCHO = w; }
  };
})();
