/* =====================================================================
   ine-applets.js — MOTOR DEL TEMA 4 INECUACIONES Y PROGRAMACIÓN LINEAL
   2.º Batx Mates CCSS
   Ubicación: 2-BatxMatesCCSS/inecuaciones/assets/ine-applets.js

   QUÉ ES
     Motor propio en JavaScript plano, sin OJS y sin dependencias de red.
     Expone window.INE con dos bloques:

       a) Aritmética EXACTA de fracciones, igual que en los temas 1, 2
          y 3. Aquí es imprescindible porque los vértices de una región
          factible salen casi siempre fraccionarios.

       b) TRAZADOR SVG propio, novedad de este tema. Genera el dibujo
          como texto SVG y lo inyecta en el applet: rejilla, ejes,
          rectas, semiplanos, región factible, vértices y rectas de
          nivel. Sin librerías externas, así que funciona sin conexión.

   DEPENDENCIAS (vía assets/_scripts.html)
     ../assets/applets.css · assets/ine-applets.css
     ../assets/katex/katex.min.css · ../assets/katex/katex.min.js

   INSERCIÓN EN EL .qmd
     <div data-applet-ine="clave"></div>

   CLAVES DE ESTE ARCHIVO (partes 1, 2 y 3)
     ine1g · ine2g · sisune
     semiplano · metodos · recta
     region · tiposregion · vertices

   ARRANQUE
     DOMContentLoaded + setTimeout(boot, 0), con guarda data-mounted.
   ===================================================================== */

(function () {
  'use strict';

  /* Idioma de esta copia del motor, y escritura de números (coma decimal en es/ca) */
  var LANG = 'en';
  var COMA = LANG !== 'en';
  function t(es, ca, en) { return LANG === 'es' ? es : (LANG === 'ca' ? ca : en); }
  function dec(x, n) {
    var p = Math.pow(10, n === undefined ? 4 : n), r = Math.round(x * p) / p;
    if (r === 0) r = 0;
    var s = String(r);
    return COMA ? s.replace('.', ',') : s;
  }
  function decT(x, n) { return dec(x, n).replace(',', '{,}'); }

  /* ==================================================================
     1. FRACCIONES EXACTAS
     ================================================================== */

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function R(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return { n: 0, d: 1, bad: true };
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  var F = {
    add: function (a, b) { return R(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub: function (a, b) { return R(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul: function (a, b) { return R(a.n * b.n, a.d * b.d); },
    div: function (a, b) { return b.n === 0 ? R(0, 0) : R(a.n * b.d, a.d * b.n); },
    neg: function (a) { return R(-a.n, a.d); },
    isZero: function (a) { return a.n === 0; },
    eq: function (a, b) { return a.n * b.d === b.n * a.d; },
    lt: function (a, b) { return a.n * b.d < b.n * a.d; },
    le: function (a, b) { return a.n * b.d <= b.n * a.d; },
    num: function (a) { return a.n / a.d; },
    str: function (a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; },
    tex: function (a) {
      if (a.d === 1) return String(a.n);
      return (a.n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(a.n) + '}{' + a.d + '}';
    }
  };

  function parseEntry(s) {
    s = String(s).trim().replace(/\u2212/g, '-');
    if (!s.length) return null;
    if (/^[+-]?\d{1,9}$/.test(s)) return R(parseInt(s, 10), 1);
    var fr = s.match(/^([+-]?\d{1,9})\s*\/\s*([+-]?\d{1,9})$/);
    if (fr) { var d = parseInt(fr[2], 10); return d === 0 ? null : R(parseInt(fr[1], 10), d); }
    var de = s.match(/^([+-]?)(\d{0,9})[.,](\d{1,6})$/);
    if (de) {
      var den = Math.pow(10, de[3].length);
      var num = (de[2] === '' ? 0 : parseInt(de[2], 10)) * den + parseInt(de[3], 10);
      return R(de[1] === '-' ? -num : num, den);
    }
    return null;
  }

  /* «1,5 2» se lee como «1.5 2»: la coma es decimal cuando los números van separados por espacios */
  function comaDec(s) {
    s = String(s).trim();
    return /\s/.test(s) ? s.replace(/(\d),(\d)/g, '$1.$2') : s;
  }

  /* ==================================================================
     2. LECTURA DE INECUACIONES
     Formato: a b c signo   →   ax + by (signo) c
     El signo se escribe <=, >=, < o >
     ================================================================== */

  function parseIne(txt) {
    var s = String(txt == null ? '' : txt).trim();
    if (!s.length) return { err: t('Escribe una inecuación.', 'Escriu una inequació.', 'Write an inequality.') };
    var m = s.match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
    if (!m) {
      return { err: t('Falta el signo de desigualdad. Escribe los dos coeficientes, el signo y el término: por ejemplo, <code>2 1 &lt;= 8</code> para ',
        'Falta el signe de desigualtat. Escriu els dos coeficients, el signe i el terme: per exemple, <code>2 1 &lt;= 8</code> per a ',
        'The inequality sign is missing. Write the two coefficients, the sign and the constant term: for example, <code>2 1 &lt;= 8</code> means ') + esc('2x + y ≤ 8') + '.' };
    }
    var izq = comaDec(m[1]).split(/[\s,]+/).filter(function (c) { return c.length; });
    if (izq.length !== 2) {
      return { err: t('A la izquierda del signo van <b>dos</b> coeficientes, el de x y el de y, separados por un espacio. Si una incógnita no aparece, escribe <code>0</code>.',
        'A l’esquerra del signe hi van <b>dos</b> coeficients, el de x i el de y, separats per un espai. Si una incògnita no apareix, escriu <code>0</code>.',
        'Write <b>two</b> numbers to the left of the sign, the coefficients of x and y, separated by a space. If an unknown does not appear, type <code>0</code>.') };
    }
    var a = parseEntry(izq[0]), b = parseEntry(izq[1]), c = parseEntry(m[3].trim());
    if (!a || !b || !c) return { err: t('Algún número no se entiende. Usa enteros, decimales o fracciones como 3/4.',
      'Hi ha algun nombre que no s’entén. Fes servir enters, decimals o fraccions com 3/4.',
      'One of the numbers cannot be read. Use integers, decimals or fractions such as 3/4.') };
    var sg = m[2].replace('=<', '<=').replace('=>', '>=');
    if (F.isZero(a) && F.isZero(b)) {
      return { err: t('Los dos coeficientes son cero, así que no hay inecuación lineal: queda una comparación entre números.',
        'Els dos coeficients són zero, així que no hi ha inequació lineal: queda una comparació entre nombres.',
        'Both coefficients are zero, so this is not a linear inequality, just a comparison between two numbers.') };
    }
    return { a: a, b: b, c: c, sg: sg, estricta: (sg === '<' || sg === '>') };
  }

  function parseSis(txt) {
    var lineas = String(txt == null ? '' : txt).trim().split(/[\n;]+/)
      .map(function (r) { return r.trim(); })
      .filter(function (r) { return r.length > 0; });
    if (!lineas.length) return { err: t('Escribe al menos una inecuación, una por línea.', 'Escriu almenys una inequació, una per línia.', 'Write at least one inequality, one per line.') };
    var res = [];
    for (var i = 0; i < lineas.length; i++) {
      var p = parseIne(lineas[i]);
      if (p.err) return { err: t('En la inecuación ', 'A la inequació ', 'In inequality ') + (i + 1) + ': ' + p.err };
      res.push(p);
    }
    return { L: res, m: res.length };
  }

  /* Normaliza a la forma ax + by ≤ c, para trabajar siempre igual */
  function normal(ine) {
    if (ine.sg === '<=' || ine.sg === '<') return { a: ine.a, b: ine.b, c: ine.c, estricta: ine.estricta };
    return { a: F.neg(ine.a), b: F.neg(ine.b), c: F.neg(ine.c), estricta: ine.estricta };
  }

  /* ¿Cumple el punto (x,y) la inecuación? */
  function cumple(ine, x, y) {
    var v = F.add(F.mul(ine.a, x), F.mul(ine.b, y));
    if (ine.sg === '<=') return F.le(v, ine.c);
    if (ine.sg === '<') return F.lt(v, ine.c);
    if (ine.sg === '>=') return F.le(ine.c, v);
    return F.lt(ine.c, v);
  }

  function cumpleTodas(L, x, y) {
    for (var i = 0; i < L.length; i++) if (!cumple(L[i], x, y)) return false;
    return true;
  }

  /* Corte de dos rectas ax+by=c. Devuelve null si son paralelas */
  function corte(i1, i2) {
    var det = F.sub(F.mul(i1.a, i2.b), F.mul(i1.b, i2.a));
    if (F.isZero(det)) return null;
    var x = F.div(F.sub(F.mul(i1.c, i2.b), F.mul(i1.b, i2.c)), det);
    var y = F.div(F.sub(F.mul(i1.a, i2.c), F.mul(i1.c, i2.a)), det);
    return { x: x, y: y };
  }

  /* VÉRTICES de la región factible: cortes que cumplen todas las inecuaciones */
  function vertices(L) {
    var V = [];
    for (var i = 0; i < L.length; i++) {
      for (var j = i + 1; j < L.length; j++) {
        var p = corte(L[i], L[j]);
        if (!p) continue;
        /* Comprobamos con desigualdades amplias: el vértice está en la frontera */
        var ok = true;
        for (var k = 0; k < L.length; k++) {
          var v = F.add(F.mul(L[k].a, p.x), F.mul(L[k].b, p.y));
          var amplio = (L[k].sg === '<=' || L[k].sg === '<') ? F.le(v, L[k].c) : F.le(L[k].c, v);
          if (!amplio) { ok = false; break; }
        }
        if (!ok) continue;
        var rep = false;
        for (var q = 0; q < V.length; q++) if (F.eq(V[q].x, p.x) && F.eq(V[q].y, p.y)) { rep = true; break; }
        if (!rep) V.push({ x: p.x, y: p.y, de: [i, j] });
      }
    }
    /* Orden angular respecto del centroide, para poder dibujar el polígono */
    if (V.length > 2) {
      var cx = 0, cy = 0;
      V.forEach(function (v) { cx += F.num(v.x); cy += F.num(v.y); });
      cx /= V.length; cy /= V.length;
      V.sort(function (p, q) {
        return Math.atan2(F.num(p.y) - cy, F.num(p.x) - cx) - Math.atan2(F.num(q.y) - cy, F.num(q.x) - cx);
      });
    }
    return V;
  }

  function acotada(L) { return recesion(L).length === 0; }

  /* Direcciones en las que la región se extiende sin límite (cono de recesión) */
  function recesion(L) {
    var N = L.map(normal), cand = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    N.forEach(function (q) { var a = F.num(q.a), b = F.num(q.b); cand.push([-b, a], [b, -a], [-a, -b]); });
    return cand.filter(function (d) {
      return N.every(function (q) { return F.num(q.a) * d[0] + F.num(q.b) * d[1] <= 1e-12; });
    });
  }

  /* ¿Hay algún punto que las cumpla todas? Se elimina la y (Fourier-Motzkin), con fracciones exactas */
  function noVacia(L) {
    var inf = [], sup = [], enX = [];
    L.map(normal).forEach(function (q) {
      if (q.b.n > 0) sup.push(q);
      else if (q.b.n < 0) inf.push(q);
      else enX.push({ p: q.a, c: q.c, e: q.estricta });
    });
    inf.forEach(function (l) {
      sup.forEach(function (u) {
        enX.push({ p: F.sub(F.div(u.a, u.b), F.div(l.a, l.b)), c: F.sub(F.div(u.c, u.b), F.div(l.c, l.b)),
          e: l.estricta || u.estricta });
      });
    });
    var lo = null, hi = null, loE = false, hiE = false;
    for (var i = 0; i < enX.length; i++) {
      var s = enX[i];
      if (F.isZero(s.p)) {
        if (s.e ? !F.lt(R(0), s.c) : !F.le(R(0), s.c)) return false;
        continue;
      }
      var v = F.div(s.c, s.p);
      if (s.p.n > 0) {
        if (hi === null || F.lt(v, hi)) { hi = v; hiE = s.e; } else if (F.eq(v, hi)) hiE = hiE || s.e;
      } else {
        if (lo === null || F.lt(lo, v)) { lo = v; loE = s.e; } else if (F.eq(v, lo)) loE = loE || s.e;
      }
    }
    if (lo === null || hi === null) return true;
    return F.lt(lo, hi) || (F.eq(lo, hi) && !loE && !hiE);
  }

  function cumpleTodasAmplio(L, x, y) {
    for (var k = 0; k < L.length; k++) {
      var v = F.add(F.mul(L[k].a, x), F.mul(L[k].b, y));
      var amplio = (L[k].sg === '<=' || L[k].sg === '<') ? F.le(v, L[k].c) : F.le(L[k].c, v);
      if (!amplio) return false;
    }
    return true;
  }

  /* ==================================================================
     3. TRAZADOR SVG
     ================================================================== */

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Crea un lienzo con su transformación de coordenadas */
  function lienzo(opts) {
    opts = opts || {};
    var W = opts.W || 340, H = opts.H || 300;
    var xmin = (opts.xmin === undefined) ? -2 : opts.xmin;
    var xmax = (opts.xmax === undefined) ? 10 : opts.xmax;
    var ymin = (opts.ymin === undefined) ? -2 : opts.ymin;
    var ymax = (opts.ymax === undefined) ? 10 : opts.ymax;
    var mL = 30, mR = 12, mT = 12, mB = 24;
    var iw = W - mL - mR, ih = H - mT - mB;
    function X(x) { return mL + (x - xmin) / (xmax - xmin) * iw; }
    function Y(y) { return mT + (ymax - y) / (ymax - ymin) * ih; }
    return {
      W: W, H: H, xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      X: X, Y: Y, partes: [],
      add: function (s) { this.partes.push(s); return this; }
    };
  }

  /* Paso de marcas 1, 2 o 5 por una potencia de 10 */
  function bonito(x) {
    var p = Math.pow(10, Math.floor(Math.log(Math.max(x, 1)) / Math.LN10)), m = Math.max(x, 1) / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
  }

  function ejes(L) {
    var h = '';
    /* Rejilla */
    var labX = bonito((L.xmax - L.xmin) / 7), paso = labX >= 5 ? labX / 5 : 1;
    for (var x = Math.ceil(L.xmin / paso) * paso; x <= L.xmax; x += paso) {
      var cls = (x % labX === 0) ? 'plot-grid-5' : 'plot-grid';
      h += '<line class="' + cls + '" x1="' + L.X(x).toFixed(1) + '" y1="' + L.Y(L.ymin).toFixed(1) +
        '" x2="' + L.X(x).toFixed(1) + '" y2="' + L.Y(L.ymax).toFixed(1) + '"/>';
    }
    var labY = bonito((L.ymax - L.ymin) / 7), pasoY = labY >= 5 ? labY / 5 : 1;
    for (var y = Math.ceil(L.ymin / pasoY) * pasoY; y <= L.ymax; y += pasoY) {
      var cls2 = (y % labY === 0) ? 'plot-grid-5' : 'plot-grid';
      h += '<line class="' + cls2 + '" x1="' + L.X(L.xmin).toFixed(1) + '" y1="' + L.Y(y).toFixed(1) +
        '" x2="' + L.X(L.xmax).toFixed(1) + '" y2="' + L.Y(y).toFixed(1) + '"/>';
    }
    /* Ejes */
    var y0 = Math.max(L.ymin, Math.min(L.ymax, 0));
    var x0 = Math.max(L.xmin, Math.min(L.xmax, 0));
    h += '<line class="plot-axis" x1="' + L.X(L.xmin).toFixed(1) + '" y1="' + L.Y(y0).toFixed(1) +
      '" x2="' + L.X(L.xmax).toFixed(1) + '" y2="' + L.Y(y0).toFixed(1) + '"/>';
    h += '<line class="plot-axis" x1="' + L.X(x0).toFixed(1) + '" y1="' + L.Y(L.ymin).toFixed(1) +
      '" x2="' + L.X(x0).toFixed(1) + '" y2="' + L.Y(L.ymax).toFixed(1) + '"/>';
    /* Etiquetas de los ejes */
    h += '<text class="plot-lab-ax" x="' + (L.X(L.xmax) - 10) + '" y="' + (L.Y(y0) + 15) + '">x</text>';
    h += '<text class="plot-lab-ax" x="' + (L.X(x0) + 6) + '" y="' + (L.Y(L.ymax) + 12) + '">y</text>';
    /* Marcas numéricas, pocas para no saturar */
    var pasoT = labX;
    for (var xt = Math.ceil(L.xmin / pasoT) * pasoT; xt <= L.xmax; xt += pasoT) {
      if (xt === 0) continue;
      h += '<text class="plot-lab" text-anchor="middle" x="' + L.X(xt).toFixed(1) + '" y="' +
        (L.Y(y0) + 13) + '">' + xt + '</text>';
    }
    var pasoTY = labY;
    for (var yt = Math.ceil(L.ymin / pasoTY) * pasoTY; yt <= L.ymax; yt += pasoTY) {
      if (yt === 0) continue;
      h += '<text class="plot-lab" text-anchor="end" x="' + (L.X(x0) - 4) + '" y="' +
        (L.Y(yt) + 3.5).toFixed(1) + '">' + yt + '</text>';
    }
    return L.add(h);
  }

  /* Dibuja la recta ax+by=c recortada al lienzo */
  function recta(L, ine, cls) {
    var a = F.num(ine.a), b = F.num(ine.b), c = F.num(ine.c);
    var pts = [];
    if (Math.abs(b) > 1e-12) {
      pts.push({ x: L.xmin, y: (c - a * L.xmin) / b });
      pts.push({ x: L.xmax, y: (c - a * L.xmax) / b });
    }
    if (Math.abs(a) > 1e-12) {
      pts.push({ x: (c - b * L.ymin) / a, y: L.ymin });
      pts.push({ x: (c - b * L.ymax) / a, y: L.ymax });
    }
    var dentro = pts.filter(function (p) {
      return p.x >= L.xmin - 1e-9 && p.x <= L.xmax + 1e-9 && p.y >= L.ymin - 1e-9 && p.y <= L.ymax + 1e-9;
    });
    if (dentro.length < 2) return L;
    var p1 = dentro[0], p2 = dentro[dentro.length - 1];
    var clase = (cls || 'plot-line') + (ine.estricta ? '-dash' : '');
    if (ine.estricta) clase = 'plot-line-dash' + (cls && cls !== 'plot-line' ? ' ' + cls : '');
    else clase = 'plot-line' + (cls && cls !== 'plot-line' ? ' ' + cls : '');
    return L.add('<line class="' + clase + '" x1="' + L.X(p1.x).toFixed(1) + '" y1="' + L.Y(p1.y).toFixed(1) +
      '" x2="' + L.X(p2.x).toFixed(1) + '" y2="' + L.Y(p2.y).toFixed(1) + '"/>');
  }

  /* Sombrea el semiplano de una inecuación, recortado al lienzo */
  function semiplano(L, ine) {
    /* Recortamos el rectángulo del lienzo contra la inecuación (Sutherland-Hodgman) */
    var poly = [
      { x: L.xmin, y: L.ymin }, { x: L.xmax, y: L.ymin },
      { x: L.xmax, y: L.ymax }, { x: L.xmin, y: L.ymax }
    ];
    var nn = normal(ine);
    var a = F.num(nn.a), b = F.num(nn.b), c = F.num(nn.c);
    function f(p) { return a * p.x + b * p.y - c; }
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var P = poly[i], Q = poly[(i + 1) % poly.length];
      var fp = f(P), fq = f(Q);
      if (fp <= 1e-12) out.push(P);
      if ((fp <= 1e-12) !== (fq <= 1e-12)) {
        var t = fp / (fp - fq);
        out.push({ x: P.x + t * (Q.x - P.x), y: P.y + t * (Q.y - P.y) });
      }
    }
    if (out.length < 3) return L;
    var d = out.map(function (p) { return L.X(p.x).toFixed(1) + ',' + L.Y(p.y).toFixed(1); }).join(' ');
    return L.add('<polygon class="plot-half" points="' + d + '"/>');
  }

  /* Dibuja el polígono de la región factible a partir de sus vértices */
  function region(L, V) {
    if (!V || V.length < 3) return L;
    var d = V.map(function (v) {
      return L.X(F.num(v.x)).toFixed(1) + ',' + L.Y(F.num(v.y)).toFixed(1);
    }).join(' ');
    return L.add('<polygon class="plot-region" points="' + d + '"/>');
  }

  /* Región no acotada: recorta el lienzo contra todas las inecuaciones */
  function regionRecorte(L, Ls) {
    var poly = [
      { x: L.xmin, y: L.ymin }, { x: L.xmax, y: L.ymin },
      { x: L.xmax, y: L.ymax }, { x: L.xmin, y: L.ymax }
    ];
    Ls.forEach(function (ine) {
      var nn = normal(ine);
      var a = F.num(nn.a), b = F.num(nn.b), c = F.num(nn.c);
      function f(p) { return a * p.x + b * p.y - c; }
      var out = [];
      for (var i = 0; i < poly.length; i++) {
        var P = poly[i], Q = poly[(i + 1) % poly.length];
        var fp = f(P), fq = f(Q);
        if (fp <= 1e-9) out.push(P);
        if ((fp <= 1e-9) !== (fq <= 1e-9)) {
          var t = fp / (fp - fq);
          out.push({ x: P.x + t * (Q.x - P.x), y: P.y + t * (Q.y - P.y) });
        }
      }
      poly = out;
    });
    if (poly.length < 3) return L;
    var d = poly.map(function (p) { return L.X(p.x).toFixed(1) + ',' + L.Y(p.y).toFixed(1); }).join(' ');
    return L.add('<polygon class="plot-region" points="' + d + '"/>');
  }

  function puntos(L, V, optIdx) {
    var h = '', letras = 'ABCDEFGH';
    V.forEach(function (v, i) {
      var cx = L.X(F.num(v.x)), cy = L.Y(F.num(v.y));
      if (cx < 0 || cx > L.W || cy < 0 || cy > L.H) return;
      var cls = (optIdx !== undefined && optIdx.indexOf(i) >= 0) ? 'plot-vertex-opt' : 'plot-vertex';
      h += '<circle class="' + cls + '" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5"/>';
      h += '<text class="plot-vlab" x="' + (cx + 7).toFixed(1) + '" y="' + (cy - 5).toFixed(1) + '">' +
        (letras[i] || String(i + 1)) + '</text>';
    });
    return L.add(h);
  }

  /* Recta de nivel px+qy=k */
  function nivel(L, p, q, k, cls) {
    var pts = [];
    if (Math.abs(q) > 1e-12) {
      pts.push({ x: L.xmin, y: (k - p * L.xmin) / q });
      pts.push({ x: L.xmax, y: (k - p * L.xmax) / q });
    }
    if (Math.abs(p) > 1e-12) {
      pts.push({ x: (k - q * L.ymin) / p, y: L.ymin });
      pts.push({ x: (k - q * L.ymax) / p, y: L.ymax });
    }
    var dentro = pts.filter(function (pt) {
      return pt.x >= L.xmin - 1e-9 && pt.x <= L.xmax + 1e-9 && pt.y >= L.ymin - 1e-9 && pt.y <= L.ymax + 1e-9;
    });
    if (dentro.length < 2) return L;
    var A = dentro[0], B = dentro[dentro.length - 1];
    return L.add('<line class="' + (cls || 'plot-level') + '" x1="' + L.X(A.x).toFixed(1) +
      '" y1="' + L.Y(A.y).toFixed(1) + '" x2="' + L.X(B.x).toFixed(1) + '" y2="' + L.Y(B.y).toFixed(1) + '"/>');
  }

  function svg(L) {
    return '<div class="plot-box"><svg width="' + L.W + '" height="' + L.H +
      '" viewBox="0 0 ' + L.W + ' ' + L.H + '" role="img">' + L.partes.join('') + '</svg></div>';
  }

  /* Ventana automática a partir de los vértices */
  function ventana(V, extra) {
    extra = extra || 2;
    if (!V || !V.length) return { xmin: -2, xmax: 10, ymin: -2, ymax: 10 };
    var xs = V.map(function (v) { return F.num(v.x); });
    var ys = V.map(function (v) { return F.num(v.y); });
    var x0 = Math.min.apply(null, xs.concat([0])), x1 = Math.max.apply(null, xs.concat([0]));
    var y0 = Math.min.apply(null, ys.concat([0])), y1 = Math.max.apply(null, ys.concat([0]));
    var dx = Math.max(1, x1 - x0), dy = Math.max(1, y1 - y0);
    var mx = Math.max(dx, dy) * 0.15 + extra;
    return {
      xmin: Math.floor(x0 - mx), xmax: Math.ceil(x1 + mx),
      ymin: Math.floor(y0 - mx), ymax: Math.ceil(y1 + mx)
    };
  }

  function leyenda(items) {
    var h = '<div class="plot-key">';
    items.forEach(function (it) {
      h += '<div><span class="chip ' + it[0] + '"></span>' + it[1] + '</div>';
    });
    return h + '</div>';
  }

  /* ==================================================================
     4. SALIDA CON KaTeX, SIN AUTO-RENDER
     ================================================================== */

  function k(tex) { return '<span data-tex="' + esc(tex) + '"></span>'; }
  function kd(tex) { return '<span data-tex="' + esc(tex) + '" data-display="1"></span>'; }

  function renderTex(root) {
    if (!window.katex) return;
    var nodes = root.querySelectorAll('[data-tex]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-done') === '1') continue;
      try {
        window.katex.render(el.getAttribute('data-tex'), el, {
          throwOnError: false, displayMode: el.hasAttribute('data-display'), output: 'html'
        });
        el.setAttribute('data-done', '1');
      } catch (e) { el.textContent = el.getAttribute('data-tex'); }
    }
  }

  var SG = { '<=': '\\leq', '>=': '\\geq', '<': '<', '>': '>' };

  function texIne(ine) {
    var t = '';
    if (!F.isZero(ine.a)) {
      var ca = ine.a;
      t += (F.eq(ca, R(1)) ? '' : (F.eq(ca, R(-1)) ? '-' : F.tex(ca))) + 'x';
    }
    if (!F.isZero(ine.b)) {
      var cb = ine.b;
      if (t !== '') t += (F.num(cb) < 0 ? ' - ' : ' + ');
      var ab = F.num(cb) < 0 ? F.neg(cb) : cb;
      t += (F.eq(ab, R(1)) ? '' : F.tex(ab)) + 'y';
    }
    if (t === '') t = '0';
    return t + ' ' + SG[ine.sg] + ' ' + F.tex(ine.c);
  }

  function texSis(L) {
    return '\\left\\{\\begin{aligned}' + L.map(function (i) {
      return texIne(i).replace(/(\\leq|\\geq|<|>)/, '&\\;$1\\;');
    }).join(' \\\\ ') + '\\end{aligned}\\right.';
  }

  function texPunto(v) { return '\\left(' + F.tex(v.x) + ',\\; ' + F.tex(v.y) + '\\right)'; }

  function ok(m) { return '<div class="mx-ok">' + m + '</div>'; }
  function info(m) { return '<div class="mx-info">' + m + '</div>'; }
  function warn(m) { return '<div class="mx-warn">' + m + '</div>'; }
  function err(m) { return '<div class="mx-bad ap-err">' + m + '</div>'; }

  /* ==================================================================
     5. CONSTRUCTOR DE APPLETS
     ================================================================== */

  var registry = {};
  function reg(key, fn) { registry[key] = fn; }

  function build(node, title, instr, fields, compute) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">' + title + '</h4>' +
      (instr ? '<div class="mx-instr">' + instr + '</div>' : '') +
      '<div class="mx-inputs"></div><div class="ap-chips"></div><div class="mx-out ap-out" aria-live="polite"></div>';
    var box = node.querySelector('.mx-inputs');
    var chips = node.querySelector('.ap-chips');
    var out = node.querySelector('.mx-out');
    var ctl = {}, extra = {};

    function boton(html, cls, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.innerHTML = html;
      b.addEventListener('click', function () { fn(); run(); });
      chips.appendChild(b);
    }

    fields.forEach(function (f) {
      if (f.type === 'presets') {
        f.list.forEach(function (p) {
          boton(p.l, 'ap-chip', function () {
            Object.keys(p.v).forEach(function (key) { if (ctl[key]) ctl[key].value = p.v[key]; });
          });
        });
        return;
      }
      if (f.type === 'boton') {
        boton(f.label, 'ap-chip ap-chip-accion', function () { if (f.onClick) f.onClick(ctl, extra); });
        return;
      }
      var wrap = document.createElement('label');
      wrap.className = 'mx-field';
      var cap = document.createElement('span');
      cap.innerHTML = f.label;
      wrap.appendChild(cap);
      var el;
      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o.value !== undefined ? o.value : o;
          op.textContent = o.label !== undefined ? o.label : o;
          el.appendChild(op);
        });
        if (f.value) el.value = f.value;
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range'; el.min = f.min; el.max = f.max;
        el.step = f.step || 1; el.value = f.value;
      } else if (f.type === 'text') {
        el = document.createElement('input');
        el.type = 'text'; el.value = f.value || '';
        el.setAttribute('autocomplete', 'off');
      } else {
        el = document.createElement('textarea');
        el.rows = f.rows || 3; el.value = f.value || ''; el.spellcheck = false;
      }
      el.className = 'mx-in';
      wrap.appendChild(el);
      if (f.type === 'range') {
        var live = document.createElement('span');
        live.className = 'mx-mono';
        live.textContent = dec(Number(f.value));
        el.addEventListener('input', function () { live.textContent = dec(Number(el.value)); });
        wrap.appendChild(live);
      }
      box.appendChild(wrap);
      ctl[f.id] = el;
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    if (!chips.children.length) chips.style.display = 'none';
    if (!box.children.length) box.style.display = 'none';
    renderTex(node);

    function run() {
      var v = {};
      for (var key in ctl) v[key] = ctl[key].value;
      var html;
      try { html = compute(v, ctl, extra); }
      catch (e) { html = err(t('Error inesperado en el applet: ', 'Error inesperat a l’applet: ', 'Unexpected error in the applet: ') + e.message); }
      out.innerHTML = html;
      renderTex(out);
    }
    run();
    return { out: out, ctl: ctl, run: run, extra: extra };
  }

  /* Texto de formato, reutilizado en casi todos los applets */
  var FORMATO = t('Escribe cada inecuación como <b>dos coeficientes, el signo y el término</b>: primero el coeficiente de ',
      'Escriu cada inequació com <b>dos coeficients, el signe i el terme</b>: primer el coeficient de ',
      'Write each inequality as <b>two coefficients, the sign and the constant term</b>: first the coefficient of ') + k('x') +
    t(', luego el de ', ', després el de ', ', then that of ') + k('y') + t(', después ', ', després ', ', then ') +
    '<code>&lt;=</code>, <code>&gt;=</code>, <code>&lt;</code> ' + t('o', 'o', 'or') + ' <code>&gt;</code>' +
    t(' y, por último, el número. Si una incógnita no aparece, escribe <code>0</code>.<br>Ejemplos: ',
      ' i, al final, el nombre. Si una incògnita no apareix, escriu <code>0</code>.<br>Exemples: ',
      ' and finally the number. If an unknown does not appear, type <code>0</code>.<br>Examples: ') +
    k('2x+y \\leq 8') + t(' se escribe ', ' s’escriu ', ' is written ') + '<code>2 1 &lt;= 8</code> · ' +
    k('x \\geq 0') + t(' se escribe ', ' s’escriu ', ' is written ') + '<code>1 0 &gt;= 0</code> · ' +
    k('y < 3') + t(' se escribe ', ' s’escriu ', ' is written ') + '<code>0 1 &lt; 3</code>. ' +
    t('Se admiten fracciones (<code>3/4</code>) y decimales (<code>2,5</code>).',
      'S’admeten fraccions (<code>3/4</code>) i decimals (<code>2,5</code>).', 'Fractions (<code>3/4</code>) and decimals (<code>2.5</code>) are accepted.');

  var FORMATO_SIS = FORMATO + '<br><b>' + t('Una inecuación por línea.', 'Una inequació per línia.', 'One inequality per line.') + '</b>';

  /* Ventana que enseña el origen y los cortes de la recta con los ejes */
  function ventanaRecta(p) {
    var a = F.num(p.a), b = F.num(p.b), c = F.num(p.c), xs = [-4, 8], ys = [-4, 8];
    if (a) xs.push(c / a + (c / a < 0 ? -2 : 2));
    if (b) ys.push(c / b + (c / b < 0 ? -2 : 2));
    return { xmin: Math.floor(Math.min.apply(null, xs)), xmax: Math.ceil(Math.max.apply(null, xs)),
      ymin: Math.floor(Math.min.apply(null, ys)), ymax: Math.ceil(Math.max.apply(null, ys)) };
  }

  /* Punto de prueba para decidir el semiplano: el origen o, si está en la recta, otro sencillo */
  function puntoPrueba(p) {
    var cand = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [0, 2], [-1, 0]];
    for (var i = 0; i < cand.length; i++) {
      var x = R(cand[i][0]), y = R(cand[i][1]);
      var val = F.add(F.mul(p.a, x), F.mul(p.b, y));
      if (!F.eq(val, p.c)) return { x: cand[i][0], y: cand[i][1], val: val, ok: cumple(p, x, y) };
    }
    return null;
  }

  /* ==================================================================
     PARTE 1 · INECUACIONES
     ================================================================== */

  reg('ine1g', function (node) {
    var SEP = COMA ? ';\\ ' : ',\\ ';
    build(node, t('Applet · Inecuación de primer grado', 'Applet · Inequació de primer grau', 'Applet · First-degree inequality'),
      t('Escribe una inecuación con <b>una sola incógnita</b>: coeficiente, signo y término. Por ejemplo, <code>3 &lt;= 9</code> representa ',
        'Escriu una inequació amb <b>una sola incògnita</b>: coeficient, signe i terme. Per exemple, <code>3 &lt;= 9</code> representa ',
        'Write an inequality in <b>one unknown</b>: coefficient, sign and constant term. For example, <code>3 &lt;= 9</code> means ') + k('3x \\leq 9') + '. ' +
      t('Prueba con un coeficiente <b>negativo</b>, como <code>-3 &lt;= 9</code>, y observa qué le pasa al signo.',
        'Prova un coeficient <b>negatiu</b>, com <code>-3 &lt;= 9</code>, i observa què li passa al signe.',
        'Try a <b>negative</b> coefficient, such as <code>-3 &lt;= 9</code>, and watch what happens to the sign.'),
      [
        { id: 'a', label: t('Coeficiente de x', 'Coeficient de x', 'Coefficient of x'), type: 'text', value: '3' },
        { id: 'sg', label: t('Signo', 'Signe', 'Sign'), type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] },
        { id: 'c', label: t('Término independiente', 'Terme independent', 'Constant term'), type: 'text', value: '9' },
        { type: 'presets', list: [
          { l: k('3x\\leq 9'), v: { a: '3', sg: '<=', c: '9' } },
          { l: k('-3x\\leq 9'), v: { a: '-3', sg: '<=', c: '9' } },
          { l: k('2x<-5'), v: { a: '2', sg: '<', c: '-5' } },
          { l: k('0x>4'), v: { a: '0', sg: '>', c: '4' } }
        ] }
      ],
      function (v) {
        var a = parseEntry(v.a), c = parseEntry(v.c);
        if (!a) return err(t('El coeficiente no se entiende. Usa un entero, un decimal o una fracción.',
          'El coeficient no s’entén. Fes servir un enter, un decimal o una fracció.', 'The coefficient cannot be read. Use an integer, a decimal or a fraction.'));
        if (!c) return err(t('El término independiente no se entiende.', 'El terme independent no s’entén.', 'The constant term cannot be read.'));
        var coef = F.eq(a, R(1)) ? '' : (F.eq(a, R(-1)) ? '-' : F.tex(a));
        var h = '<div class="mx-flex">' + kd(coef + 'x \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + '</div>';
        if (F.isZero(a)) {
          var cierto = (v.sg === '<=') ? F.le(R(0), c) : (v.sg === '<') ? F.lt(R(0), c)
            : (v.sg === '>=') ? F.le(c, R(0)) : F.lt(c, R(0));
          var queda = t('El coeficiente es cero, así que la inecuación queda ', 'El coeficient és zero, així que la inequació queda ',
            'The coefficient is zero, so the inequality becomes ') + k('0 \\;' + SG[v.sg] + '\\; ' + F.tex(c));
          return h + (cierto
            ? warn(queda + t(', que es <b>verdadera</b>. La cumple cualquier valor de ', ', que és <b>certa</b>. La compleix qualsevol valor de ',
              ', which is <b>true</b>. Every value of ') + k('x') + t(': la solución es todo ', ': la solució és tot ', ' satisfies it: the solution is all of ') + k('\\mathbb{R}') + '.')
            : err(queda + t(', que es <b>falsa</b>. No hay ningún valor de ', ', que és <b>falsa</b>. No hi ha cap valor de ', ', which is <b>false</b>. No value of ') + k('x') +
              t(' que la cumpla: no tiene solución.', ' que la compleixi: no té solució.', ' satisfies it: there is no solution.')));
        }
        var q = F.div(c, a);
        var neg = F.num(a) < 0;
        var sgFinal = v.sg;
        if (neg) sgFinal = (v.sg === '<=') ? '>=' : (v.sg === '>=') ? '<=' : (v.sg === '<') ? '>' : '<';
        if (F.eq(a, R(1))) {
          h += '<p>' + t('La incógnita ya está despejada.', 'La incògnita ja està aïllada.', 'The unknown is already isolated.') + '</p>';
        } else {
          h += '<p><b>' + t('Paso 1.', 'Pas 1.', 'Step 1.') + '</b> ' + t('Despejamos ', 'Aïllem ', 'Isolate ') + k('x') +
            t(' dividiendo entre ', ' dividint entre ', ' by dividing by ') + k(F.tex(a)) + ':</p>';
          h += kd('x \\;' + SG[sgFinal] + '\\; \\frac{' + F.tex(c) + '}{' + F.tex(a) + '} = ' + F.tex(q));
        }
        if (neg) {
          h += warn(t('<b>Atención al signo.</b> Como hemos dividido entre un número <b>negativo</b>, la desigualdad ha <b>cambiado de sentido</b>: ',
            '<b>Atenció al signe.</b> Com que hem dividit entre un nombre <b>negatiu</b>, la desigualtat ha <b>canviat de sentit</b>: ',
            '<b>Watch the sign.</b> We have divided by a <b>negative</b> number, so the inequality has <b>reversed</b>: ') +
            k(SG[v.sg]) + t(' ha pasado a ser ', ' ha passat a ser ', ' has become ') + k(SG[sgFinal]) + '.');
        } else {
          h += ok(t('El coeficiente es positivo, así que la desigualdad <b>mantiene</b> su sentido.',
            'El coeficient és positiu, així que la desigualtat <b>manté</b> el sentit.', 'The coefficient is positive, so the inequality <b>keeps</b> its direction.'));
        }
        var menor = (sgFinal === '<=' || sgFinal === '<');
        var abierto = (sgFinal === '<' || sgFinal === '>');
        var sol = menor ? '\\left(-\\infty' + SEP + F.tex(q) + (abierto ? '\\right)' : '\\right]')
          : (abierto ? '\\left(' : '\\left[') + F.tex(q) + SEP + '+\\infty\\right)';
        h += '<p><b>' + t('Solución:', 'Solució:', 'Solution:') + '</b></p>' + kd('x\\in ' + sol);
        /* Recta real */
        var qn = F.num(q);
        var Lz = lienzo({ W: 340, H: 90, xmin: qn - 6, xmax: qn + 6, ymin: -1, ymax: 1 });
        var hh = '', paso = Math.abs(qn) >= 1000 ? 3 : 1;
        for (var xx = Math.ceil(Lz.xmin); xx <= Lz.xmax; xx += paso) {
          hh += '<line class="plot-tick" x1="' + Lz.X(xx).toFixed(1) + '" y1="' + (Lz.Y(0) - 4) +
            '" x2="' + Lz.X(xx).toFixed(1) + '" y2="' + (Lz.Y(0) + 4) + '"/>';
          hh += '<text class="plot-lab" text-anchor="middle" x="' + Lz.X(xx).toFixed(1) + '" y="' +
            (Lz.Y(0) + 17) + '">' + xx + '</text>';
        }
        hh += '<line class="plot-axis" x1="' + Lz.X(Lz.xmin) + '" y1="' + Lz.Y(0) +
          '" x2="' + Lz.X(Lz.xmax) + '" y2="' + Lz.Y(0) + '"/>';
        hh += '<line style="stroke:#2e7d32;stroke-width:5;opacity:.55" x1="' + Lz.X(menor ? Lz.xmin : qn).toFixed(1) +
          '" y1="' + Lz.Y(0) + '" x2="' + Lz.X(menor ? qn : Lz.xmax).toFixed(1) + '" y2="' + Lz.Y(0) + '"/>';
        hh += '<circle cx="' + Lz.X(qn).toFixed(1) + '" cy="' + Lz.Y(0) + '" r="5" fill="' +
          (abierto ? '#fff' : '#c62828') + '" stroke="#c62828" stroke-width="2"/>';
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) +
          leyenda([['chip-region', t('Intervalo solución', 'Interval solució', 'Solution interval')],
            ['chip-' + (abierto ? 'vertex' : 'opt'), abierto
              ? t('Extremo <b>abierto</b>: no entra', 'Extrem <b>obert</b>: no hi entra', '<b>Open</b> end: not included')
              : t('Extremo <b>cerrado</b>: sí entra', 'Extrem <b>tancat</b>: sí que hi entra', '<b>Closed</b> end: included')]]) + '</div>';
        h += info(t('Regla que hay que tener siempre presente: al multiplicar o dividir los dos miembros de una inecuación por un número <b>negativo</b>, el signo de la desigualdad se invierte. Con las ecuaciones esto no pasaba, y es el error más frecuente al empezar el tema.',
          'Regla que cal tenir sempre present: en multiplicar o dividir els dos membres d’una inequació per un nombre <b>negatiu</b>, el signe de la desigualtat s’inverteix. Amb les equacions això no passava, i és l’error més freqüent quan es comença el tema.',
          'Rule to remember: when you multiply or divide both sides of an inequality by a <b>negative</b> number, the inequality sign reverses. This does not happen with equations, and it is the most common mistake when starting this topic.'));
        return h;
      });
  });

  reg('ine2g', function (node) {
    var SEP = COMA ? ';\\ ' : ',\\ ';
    function mono(c, x) {            /* coeficiente por la parte literal */
      if (!x) return F.tex(c);
      if (F.eq(c, R(1))) return x;
      if (F.eq(c, R(-1))) return '-' + x;
      return F.tex(c) + x;
    }
    function suma(c, x) {
      if (F.isZero(c)) return '';
      var neg = c.n < 0, ab = neg ? F.neg(c) : c;
      return (neg ? ' - ' : ' + ') + mono(ab, x);
    }
    function raizExacta(q) {
      var n = Math.round(Math.sqrt(q.n)), d = Math.round(Math.sqrt(q.d));
      return (q.n >= 0 && n * n === q.n && d * d === q.d) ? R(n, d) : null;
    }
    build(node, t('Applet · Inecuación de segundo grado', 'Applet · Inequació de segon grau', 'Applet · Second-degree inequality'),
      t('Escribe los tres coeficientes de ', 'Escriu els tres coeficients de ', 'Type the three coefficients of ') + k('ax^2+bx+c') +
      t(' y elige el signo. El applet resuelve la ecuación asociada, prueba un punto de cada intervalo y escribe la solución.',
        ' i tria el signe. L’applet resol l’equació associada, prova un punt de cada interval i escriu la solució.',
        ' and choose the sign. The applet solves the associated equation, tests a point in each interval and writes the solution.'),
      [
        { id: 'abc', label: t('Coeficientes a b c', 'Coeficients a b c', 'Coefficients a b c'), type: 'text', value: '1 -1 -2' },
        { id: 'sg', label: t('Signo', 'Signe', 'Sign'), type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] },
        { type: 'presets', list: [
          { l: k('x^2-x-2\\leq 0'), v: { abc: '1 -1 -2', sg: '<=' } },
          { l: k('x^2-2x+1\\geq 0'), v: { abc: '1 -2 1', sg: '>=' } },
          { l: k('x^2+2x+3<0'), v: { abc: '1 2 3', sg: '<' } },
          { l: k('-x^2+4>0'), v: { abc: '-1 0 4', sg: '>' } },
          { l: k('x^2-5>0'), v: { abc: '1 0 -5', sg: '>' } }
        ] }
      ],
      function (v) {
        var p = comaDec(v.abc).split(/[\s,]+/).filter(function (s) { return s.length; });
        if (p.length !== 3) return err(t('Escribe <b>tres</b> coeficientes separados por espacios: a, b y c.',
          'Escriu <b>tres</b> coeficients separats per espais: a, b i c.', 'Type <b>three</b> coefficients separated by spaces: a, b and c.'));
        var a = parseEntry(p[0]), b = parseEntry(p[1]), c = parseEntry(p[2]);
        if (!a || !b || !c) return err(t('Algún coeficiente no se entiende.', 'Algun coeficient no s’entén.', 'One of the coefficients cannot be read.'));
        if (F.isZero(a)) return err(t('Si ', 'Si ', 'If ') + k('a = 0') + t(' no es de segundo grado. Usa el applet anterior.',
          ' no és de segon grau. Fes servir l’applet anterior.', ', it is not second degree. Use the previous applet.'));
        var expr = mono(a, 'x^2') + suma(b, 'x') + suma(c, '');
        var h = '<div class="mx-flex">' + kd(expr + ' \\;' + SG[v.sg] + '\\; 0') + '</div>';
        var an = F.num(a), bn = F.num(b), cn = F.num(c);
        var D = F.sub(F.mul(b, b), F.mul(R(4), F.mul(a, c)));
        h += '<p><b>' + t('Paso 1.', 'Pas 1.', 'Step 1.') + '</b> ' + t('Resolvemos la ecuación asociada ', 'Resolem l’equació associada ', 'Solve the associated equation ') +
          k(expr + ' = 0') + t('. Discriminante:', '. Discriminant:', '. Discriminant:') + '</p>';
        h += kd('\\Delta = b^2-4ac = ' + F.tex(D));
        var raices = [];   /* { n: valor, tex: escritura } */
        if (D.n > 0) {
          var s = raizExacta(D);
          [-1, 1].forEach(function (sg) {
            if (s) {
              var r = F.div(F.add(F.neg(b), F.mul(R(sg), s)), F.mul(R(2), a));
              raices.push({ n: F.num(r), tex: F.tex(r), exacta: true });
            } else {
              var rn = (-bn + sg * Math.sqrt(F.num(D))) / (2 * an);
              raices.push({ n: rn, tex: decT(rn, 3), exacta: false });
            }
          });
          raices.sort(function (x, y) { return x.n - y.n; });
          h += kd('x=\\frac{-b\\pm\\sqrt{\\Delta}}{2a}=\\frac{' + F.tex(F.neg(b)) + '\\pm\\sqrt{' + F.tex(D) + '}}{' + F.tex(F.mul(R(2), a)) + '}');
          h += ok(t('Hay <b>dos</b> raíces: ', 'Hi ha <b>dues</b> arrels: ', 'There are <b>two</b> roots: ') +
            raices.map(function (r) { return k((r.exacta ? 'x = ' : 'x \\approx ') + r.tex); }).join(t(' y ', ' i ', ' and ')) +
            t('. La recta real queda dividida en <b>tres</b> intervalos.', '. La recta real queda dividida en <b>tres</b> intervals.', '. The number line is split into <b>three</b> intervals.'));
        } else if (D.n === 0) {
          var r0 = F.div(F.neg(b), F.mul(R(2), a));
          raices = [{ n: F.num(r0), tex: F.tex(r0), exacta: true }];
          h += ok(t('Hay <b>una</b> raíz doble: ', 'Hi ha <b>una</b> arrel doble: ', 'There is <b>one</b> double root: ') + k('x = ' + raices[0].tex) +
            t('. La recta real queda dividida en <b>dos</b> intervalos.', '. La recta real queda dividida en <b>dos</b> intervals.', '. The number line is split into <b>two</b> intervals.'));
        } else {
          h += warn(t('El discriminante es <b>negativo</b>: no hay raíces reales. La parábola no corta el eje ',
            'El discriminant és <b>negatiu</b>: no hi ha arrels reals. La paràbola no talla l’eix ',
            'The discriminant is <b>negative</b>: there are no real roots. The parabola does not cross the ') + k('X') +
            t(', así que la expresión tiene siempre el mismo signo.', ', de manera que l’expressió té sempre el mateix signe.', '-axis, so the expression always has the same sign.'));
        }
        /* Un punto de prueba por intervalo, con un número entero cuando se puede */
        var pts = [];
        if (!raices.length) pts = [0];
        else {
          pts.push(Math.ceil(raices[0].n) - 1);
          if (raices.length === 2) {
            var m = Math.round((raices[0].n + raices[1].n) / 2);
            pts.push(m > raices[0].n && m < raices[1].n ? m : (raices[0].n + raices[1].n) / 2);
          }
          pts.push(Math.floor(raices[raices.length - 1].n) + 1);
        }
        function fx(x) { return an * x * x + bn * x + cn; }
        function cumpleSg(val) {
          if (v.sg === '<=') return val <= 1e-12;
          if (v.sg === '<') return val < -1e-12;
          if (v.sg === '>=') return val >= -1e-12;
          return val > 1e-12;
        }
        var ext = function (i) {
          var izq = i === 0 ? '-\\infty' : raices[i - 1].tex;
          var der = i === raices.length ? '+\\infty' : raices[i].tex;
          return '(' + izq + SEP + der + ')';
        };
        h += '<p><b>' + t('Paso 2.', 'Pas 2.', 'Step 2.') + '</b> ' + t('Probamos un punto de cada intervalo:', 'Provem un punt de cada interval:', 'Test one point in each interval:') + '</p><div class="mx-steps">';
        var buenos = [];
        pts.forEach(function (x, i) {
          var val = fx(x), bien = cumpleSg(val);
          buenos.push(bien);
          h += '<div class="mx-step"><span class="mx-step-lab">' + k(ext(i)) + '</span>' +
            k('f(' + decT(x, 3) + ') = ' + decT(val, 3)) +
            '<span class="mx-mono" style="color:' + (bien ? '#1b5e20' : '#b71c1c') + '">' +
            (bien ? '✔ ' + t('cumple', 'compleix', 'satisfies it') : '✗ ' + t('no cumple', 'no compleix', 'does not')) + '</span></div>';
        });
        h += '</div>';
        var incluye = (v.sg === '<=' || v.sg === '>=');
        if (raices.length) {
          h += incluye
            ? ok(t('La desigualdad <b>incluye el igual</b>: las raíces también son solución (allí la expresión vale cero).',
              'La desigualtat <b>inclou l’igual</b>: les arrels també són solució (allà l’expressió val zero).',
              'The inequality <b>includes equality</b>: the roots are also solutions (the expression is zero there).'))
            : warn(t('La desigualdad es <b>estricta</b>: las raíces <b>no</b> son solución (allí la expresión vale cero).',
              'La desigualtat és <b>estricta</b>: les arrels <b>no</b> són solució (allà l’expressió val zero).',
              'The inequality is <b>strict</b>: the roots are <b>not</b> solutions (the expression is zero there).'));
        }
        /* Solución final */
        var ab = incluye ? '[' : '(', ce = incluye ? ']' : ')', sol;
        var R_ = '\\mathbb{R}', vacio = '\\varnothing';
        if (raices.length === 2) {
          sol = buenos[1] ? ab + raices[0].tex + SEP + raices[1].tex + ce
            : '(-\\infty' + SEP + raices[0].tex + ce + '\\cup' + ab + raices[1].tex + SEP + '+\\infty)';
        } else if (raices.length === 1) {
          if (buenos[0]) sol = incluye ? R_ : R_ + '\\setminus\\{' + raices[0].tex + '\\}';
          else sol = incluye ? '\\{' + raices[0].tex + '\\}' : vacio;
        } else sol = buenos[0] ? R_ : vacio;
        h += '<p><b>' + t('Solución:', 'Solució:', 'Solution:') + '</b></p>' + kd('x\\in ' + sol);
        if (sol === vacio) h += err(t('Ningún número cumple la inecuación: <b>no tiene solución</b>.', 'Cap nombre compleix la inequació: <b>no té solució</b>.', 'No number satisfies the inequality: <b>there is no solution</b>.'));
        /* Parábola, con la solución marcada sobre el eje X */
        var xc = raices.length ? (raices[0].n + raices[raices.length - 1].n) / 2 : -bn / (2 * an);
        var rad = raices.length > 1 ? Math.max(3, raices[1].n - raices[0].n) : 4;
        var yv = Math.abs(fx(-bn / (2 * an)));
        var ylim = Math.max(6, Math.ceil(1.5 * yv));
        var Lp = lienzo({ W: 340, H: 260, xmin: Math.floor(xc - rad - 1), xmax: Math.ceil(xc + rad + 1), ymin: -ylim, ymax: ylim });
        ejes(Lp);
        var cortes = [Lp.xmin].concat(raices.map(function (r) { return r.n; }), [Lp.xmax]);
        buenos.forEach(function (bien, i) {
          if (bien) Lp.add('<line style="stroke:#2e7d32;stroke-width:5;opacity:.55" x1="' + Lp.X(cortes[i]).toFixed(1) +
            '" y1="' + Lp.Y(0).toFixed(1) + '" x2="' + Lp.X(cortes[i + 1]).toFixed(1) + '" y2="' + Lp.Y(0).toFixed(1) + '"/>');
        });
        var d = '', pluma = false;
        for (var i = 0; i <= 160; i++) {
          var xx = Lp.xmin + (Lp.xmax - Lp.xmin) * i / 160, yy = fx(xx);
          if (yy < Lp.ymin - 0.5 || yy > Lp.ymax + 0.5) { pluma = false; continue; }
          d += (pluma ? 'L ' : 'M ') + Lp.X(xx).toFixed(1) + ' ' + Lp.Y(yy).toFixed(1) + ' ';
          pluma = true;
        }
        Lp.add('<path class="plot-line" d="' + d + '"/>');
        raices.forEach(function (r) {
          Lp.add('<circle cx="' + Lp.X(r.n).toFixed(1) + '" cy="' + Lp.Y(0).toFixed(1) + '" r="4.5" fill="' +
            (incluye ? '#c62828' : '#fff') + '" stroke="#c62828" stroke-width="2"/>');
        });
        h += '<div class="plot-wrap">' + svg(Lp) + leyenda([
          ['chip-half', t('La parábola ', 'La paràbola ', 'The parabola ') + k('y = ax^2+bx+c')],
          ['chip-region', t('Solución sobre el eje X', 'Solució sobre l’eix X', 'Solution on the X-axis')],
          ['chip-' + (incluye ? 'opt' : 'vertex'), incluye ? t('Raíz incluida', 'Arrel inclosa', 'Root included') : t('Raíz excluida', 'Arrel exclosa', 'Root excluded')]
        ]) + '</div>';
        h += info(t('Lectura gráfica: resolver ', 'Lectura gràfica: resoldre ', 'Reading the graph: solving ') + k('ax^2+bx+c < 0') +
          t(' es preguntar <b>dónde la parábola queda por debajo del eje</b> ', ' és preguntar <b>on la paràbola queda per sota de l’eix</b> ', ' means asking <b>where the parabola lies below the</b> ') + k('X') +
          t('; con ', '; amb ', '<b>-axis</b>; with ') + k('> 0') + t(', dónde queda por encima.', ', on queda per sobre.', ', where it lies above.'));
        return h;
      });
  });

  reg('sisune', function (node) {
    var SEP = COMA ? ';\\ ' : ',\\ ';
    function coefX(a) { return F.eq(a, R(1)) ? 'x' : (F.eq(a, R(-1)) ? '-x' : F.tex(a) + 'x'); }
    build(node, t('Applet · Sistema con una incógnita', 'Applet · Sistema amb una incògnita', 'Applet · System in one unknown'),
      t('Un sistema pide que se cumplan <b>todas</b> las inecuaciones a la vez: la solución es la <b>intersección</b> de los intervalos. Escribe una inecuación por línea: coeficiente de ',
        'Un sistema demana que es compleixin <b>totes</b> les inequacions alhora: la solució és la <b>intersecció</b> dels intervals. Escriu una inequació per línia: coeficient de ',
        'A system requires <b>all</b> the inequalities to hold at once: its solution is the <b>intersection</b> of the intervals. Write one inequality per line: coefficient of ') + k('x') +
      t(', signo y término. Por ejemplo, <code>2 &lt; 8</code> significa ', ', signe i terme. Per exemple, <code>2 &lt; 8</code> significa ', ', sign and constant term. For example, <code>2 &lt; 8</code> means ') + k('2x<8') + '.',
      [{ id: 'S', label: t('Sistema', 'Sistema', 'System'), rows: 4, value: '1 <= 5\n1 >= -2\n2 < 8' },
        { type: 'presets', list: [
          { l: t('Se solapan', 'Se solapen', 'Overlapping'), v: { S: '1 <= 5\n1 >= -2\n2 < 8' } },
          { l: t('Sin solución', 'Sense solució', 'No solution'), v: { S: '1 >= 3\n2 < 4' } },
          { l: t('Un solo valor', 'Un sol valor', 'A single value'), v: { S: '1 >= 2\n1 <= 2' } },
          { l: t('Coeficientes negativos', 'Coeficients negatius', 'Negative coefficients'), v: { S: '-2 < 6\n3 <= 9\n-1 >= -5' } }
        ] }],
      function (v) {
        var lineas = String(v.S).trim().split(/[\n;]+/).map(function (r) { return r.trim(); })
          .filter(function (r) { return r.length; });
        if (!lineas.length) return err(t('Escribe al menos una inecuación.', 'Escriu almenys una inequació.', 'Write at least one inequality.'));
        var h = '<div class="mx-steps">', lo = null, hi = null, loAb = false, hiAb = false;
        var enLinea = function (i) { return t('En la línea ', 'A la línia ', 'On line ') + (i + 1); };
        for (var i = 0; i < lineas.length; i++) {
          var m = lineas[i].match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
          if (!m) return err(enLinea(i) + t(' falta el signo de desigualdad.', ' falta el signe de desigualtat.', ' the inequality sign is missing.'));
          var a = parseEntry(m[1]), c = parseEntry(m[3]);
          if (!a || !c) return err(enLinea(i) + t(' hay un número que no se entiende.', ' hi ha un nombre que no s’entén.', ' there is a number that cannot be read.'));
          var sg = m[2].replace('=<', '<=').replace('=>', '>=');
          if (F.isZero(a)) return err(enLinea(i) + t(' el coeficiente es cero.', ' el coeficient és zero.', ' the coefficient is zero.'));
          var q = F.div(c, a), neg = a.n < 0;
          var sgF = neg ? ((sg === '<=') ? '>=' : (sg === '>=') ? '<=' : (sg === '<') ? '>' : '<') : sg;
          var abierto = (sgF === '<' || sgF === '>');
          if (sgF === '<=' || sgF === '<') {
            if (hi === null || F.lt(q, hi)) { hi = q; hiAb = abierto; } else if (F.eq(q, hi)) hiAb = hiAb || abierto;
          } else {
            if (lo === null || F.lt(lo, q)) { lo = q; loAb = abierto; } else if (F.eq(q, lo)) loAb = loAb || abierto;
          }
          h += '<div class="mx-step"><span class="mx-step-lab">' + k(coefX(a) + ' \\;' + SG[sg] + '\\; ' + F.tex(c)) + '</span>' +
            k('x \\;' + SG[sgF] + '\\; ' + F.tex(q)) +
            (neg ? '<span class="mx-mono" style="color:#ef6c00">' + t('se ha invertido el signo', 's’ha invertit el signe', 'sign reversed') + '</span>' : '') + '</div>';
        }
        h += '</div>';
        var vacio = lo !== null && hi !== null && (F.lt(hi, lo) || (F.eq(lo, hi) && (loAb || hiAb)));
        h += '<p><b>' + t('Intersección de todos los intervalos:', 'Intersecció de tots els intervals:', 'Intersection of all the intervals:') + '</b></p>';
        if (vacio) {
          h += kd('x\\in\\varnothing') + err(t('La intersección es <b>vacía</b>: ningún valor de ', 'La intersecció és <b>buida</b>: cap valor de ', 'The intersection is <b>empty</b>: no value of ') + k('x') +
            t(' cumple todas a la vez. El sistema no tiene solución.', ' les compleix totes alhora. El sistema no té solució.', ' satisfies them all at once. The system has no solution.'));
          return h;
        }
        if (lo !== null && hi !== null && F.eq(lo, hi)) h += kd('x\\in\\{' + F.tex(lo) + '\\}');
        else {
          var izq = lo === null ? '(-\\infty' : (loAb ? '(' : '[') + F.tex(lo);
          var der = hi === null ? '+\\infty)' : F.tex(hi) + (hiAb ? ')' : ']');
          h += kd('x\\in ' + izq + SEP + der);
        }
        /* Recta real */
        var ln = lo === null ? null : F.num(lo), hn = hi === null ? null : F.num(hi);
        var cLo = ln === null ? (hn === null ? -5 : hn - 6) : ln;
        var cHi = hn === null ? cLo + 12 : hn;
        var Lz = lienzo({ W: 340, H: 90, xmin: Math.floor(cLo - 2), xmax: Math.ceil(cHi + 2), ymin: -1, ymax: 1 });
        var hh = '', paso = Math.max(1, Math.ceil((Lz.xmax - Lz.xmin) / 10));
        for (var xx = Math.ceil(Lz.xmin / paso) * paso; xx <= Lz.xmax; xx += paso) {
          hh += '<line class="plot-tick" x1="' + Lz.X(xx).toFixed(1) + '" y1="' + (Lz.Y(0) - 4) +
            '" x2="' + Lz.X(xx).toFixed(1) + '" y2="' + (Lz.Y(0) + 4) + '"/>';
          hh += '<text class="plot-lab" text-anchor="middle" x="' + Lz.X(xx).toFixed(1) + '" y="' + (Lz.Y(0) + 17) + '">' + xx + '</text>';
        }
        hh += '<line class="plot-axis" x1="' + Lz.X(Lz.xmin) + '" y1="' + Lz.Y(0) + '" x2="' + Lz.X(Lz.xmax) + '" y2="' + Lz.Y(0) + '"/>';
        hh += '<line style="stroke:#2e7d32;stroke-width:5;opacity:.55" x1="' + Lz.X(ln === null ? Lz.xmin : ln).toFixed(1) +
          '" y1="' + Lz.Y(0) + '" x2="' + Lz.X(hn === null ? Lz.xmax : hn).toFixed(1) + '" y2="' + Lz.Y(0) + '"/>';
        [[ln, loAb], [hn, hiAb]].forEach(function (e) {
          if (e[0] !== null) hh += '<circle cx="' + Lz.X(e[0]).toFixed(1) + '" cy="' + Lz.Y(0) + '" r="5" fill="' +
            (e[1] ? '#fff' : '#c62828') + '" stroke="#c62828" stroke-width="2"/>';
        });
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', t('Solución del sistema', 'Solució del sistema', 'Solution of the system')],
          ['chip-vertex', t('Extremo abierto', 'Extrem obert', 'Open end')],
          ['chip-opt', t('Extremo cerrado', 'Extrem tancat', 'Closed end')]]) + '</div>';
        h += info(t('Truco: en lugar de pintar lo que <b>sí</b> es solución de cada inecuación, pinta lo que <b>no</b> lo es. La solución es lo que queda <b>sin pintar</b>.',
          'Truc: en lloc de pintar el que <b>sí</b> que és solució de cada inequació, pinta el que <b>no</b> ho és. La solució és el que queda <b>sense pintar</b>.',
          'Tip: instead of shading what <b>is</b> a solution of each inequality, shade what is <b>not</b>. The solution is whatever stays <b>unshaded</b>.'));
        return h;
      });
  });

  /* ==================================================================
     PARTE 2 · INECUACIONES LINEALES CON DOS INCÓGNITAS
     ================================================================== */

  reg('semiplano', function (node) {
    build(node, t('Applet · Semiplano solución', 'Applet · Semiplà solució', 'Applet · Solution half-plane'),
      FORMATO + '<br>' + t('Pulsa un ejemplo o escribe la tuya.', 'Prem un exemple o escriu-ne una.', 'Press an example or type your own.'),
      [{ id: 'I', label: t('Inecuación', 'Inequació', 'Inequality'), type: 'text', value: '2 1 > 3' },
        { type: 'presets', list: [
          { l: k('2x+y>3'), v: { I: '2 1 > 3' } },
          { l: k('x-y\\leq 0'), v: { I: '1 -1 <= 0' } },
          { l: k('y\\geq 2'), v: { I: '0 1 >= 2' } },
          { l: k('3x+2y\\leq 12'), v: { I: '3 2 <= 12' } }
        ] }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var par = function (x) { return x.n < 0 ? '(' + F.tex(x) + ')' : F.tex(x); };
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        h += '<p><b>' + t('Paso 1.', 'Pas 1.', 'Step 1.') + '</b> ' + t('Dibujamos la recta ', 'Dibuixem la recta ', 'Draw the line ') +
          k(texIne(p).replace(SG[p.sg], '=')) + t(', que divide el plano en <b>dos semiplanos</b>.', ', que divideix el pla en <b>dos semiplans</b>.',
          ', which divides the plane into <b>two half-planes</b>.') + '</p>';
        h += '<p><b>' + t('Paso 2.', 'Pas 2.', 'Step 2.') + '</b> ' + t('Tomamos un punto que no esté en la recta y comprobamos si cumple la inecuación.',
          'Prenem un punt que no sigui a la recta i comprovem si compleix la inequació.', 'Take a point that is not on the line and check whether it satisfies the inequality.') + '</p>';
        var pr = puntoPrueba(p), pt = k('(' + pr.x + (COMA ? ';\\,' : ',\\,') + pr.y + ')');
        if (pr.x !== 0 || pr.y !== 0) {
          h += warn(t('El origen está <b>sobre</b> la recta, así que no sirve para decidir. Probamos con ',
            'L’origen és <b>sobre</b> la recta, de manera que no serveix per decidir. Provem amb ',
            'The origin lies <b>on</b> the line, so it cannot decide. We test ') + pt + '.');
        } else {
          h += '<p>' + t('Probamos con el origen ', 'Provem amb l’origen ', 'We test the origin ') + pt + ':</p>';
        }
        h += kd(par(p.a) + '\\cdot ' + par(R(pr.x)) + ' + ' + par(p.b) + '\\cdot ' + par(R(pr.y)) + ' = ' + F.tex(pr.val));
        h += '<p>' + t('¿Es cierto que ', 'És cert que ', 'Is it true that ') + k(F.tex(pr.val) + ' ' + SG[p.sg] + ' ' + F.tex(p.c)) + '? ' +
          '<b>' + (pr.ok ? t('Sí', 'Sí', 'Yes') : 'No') + '</b>.</p>';
        h += ok(t('Por tanto, la solución es el semiplano que ', 'Per tant, la solució és el semiplà que ', 'So the solution is the half-plane that ') +
          (pr.ok ? t('<b>contiene</b>', '<b>conté</b>', '<b>contains</b>') : t('<b>no contiene</b>', '<b>no conté</b>', 'does <b>not</b> contain')) +
          t(' el punto ', ' el punt ', ' the point ') + pt + t(': el sombreado del dibujo.', ': el que està ombrejat al dibuix.', ': the shaded one.'));
        var win = ventanaRecta(p);
        var Lz = lienzo({ W: 340, H: 300, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        semiplano(Lz, p);
        recta(Lz, p);
        Lz.add('<circle cx="' + Lz.X(pr.x).toFixed(1) + '" cy="' + Lz.Y(pr.y).toFixed(1) + '" r="5" fill="' +
          (pr.ok ? '#2e7d32' : '#c62828') + '" stroke="#fff" stroke-width="1.5"/>');
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', t('Semiplano solución', 'Semiplà solució', 'Solution half-plane')],
          ['chip-vertex', t('Punto de prueba', 'Punt de prova', 'Test point')],
          ['chip-region', p.estricta ? t('Recta <b>discontinua</b>: no entra', 'Recta <b>discontínua</b>: no hi entra', '<b>Dashed</b> line: not included')
            : t('Recta <b>continua</b>: sí entra', 'Recta <b>contínua</b>: sí que hi entra', '<b>Solid</b> line: included')]
        ]) + '</div>';
        h += p.estricta
          ? warn(t('La desigualdad es <b>estricta</b>, así que la recta <b>no</b> forma parte de la solución: el semiplano es <b>abierto</b>. Por eso se dibuja discontinua.',
            'La desigualtat és <b>estricta</b>, així que la recta <b>no</b> forma part de la solució: el semiplà és <b>obert</b>. Per això es dibuixa discontínua.',
            'The inequality is <b>strict</b>, so the line is <b>not</b> part of the solution: the half-plane is <b>open</b>. That is why the line is dashed.'))
          : ok(t('La desigualdad <b>incluye el igual</b>, así que la recta <b>sí</b> forma parte de la solución: el semiplano es <b>cerrado</b>. Por eso se dibuja continua.',
            'La desigualtat <b>inclou l’igual</b>, així que la recta <b>sí</b> que forma part de la solució: el semiplà és <b>tancat</b>. Per això es dibuixa contínua.',
            'The inequality <b>includes equality</b>, so the line <b>is</b> part of the solution: the half-plane is <b>closed</b>. That is why the line is solid.'));
        var vert = F.isZero(p.a);
        h += info(t('Segundo método, más rápido cuando se domina: ', 'Segon mètode, més ràpid quan el domines: ', 'Second method, faster once mastered: ') +
          (vert ? t('como no aparece ', 'com que no hi apareix ', 'as there is no ') + k('x') + t(', mira el signo del coeficiente de ', ', mira el signe del coeficient de ', ', look at the sign of the coefficient of ') + k('y')
            : t('mira el signo del coeficiente de ', 'mira el signe del coeficient de ', 'look at the sign of the coefficient of ') + k('x')) +
          t('. Si es positivo, ', '. Si és positiu, ', '. If it is positive, ') + k('\\geq') + t(' (o ', ' (o ', ' (or ') + k('>') +
          (vert ? t(') señala el semiplano de <b>arriba</b> y ', ') assenyala el semiplà de <b>dalt</b> i ', ') points to the half-plane <b>above</b> and ') + k('\\leq') + t(' el de <b>abajo</b>', ' el de <b>baix</b>', ' to the one <b>below</b>')
            : t(') señala el semiplano de la <b>derecha</b> y ', ') assenyala el semiplà de la <b>dreta</b> i ', ') points to the half-plane on the <b>right</b> and ') + k('\\leq') + t(' el de la <b>izquierda</b>', ' el de l’<b>esquerra</b>', ' to the one on the <b>left</b>')) +
          t('; si es negativo, al revés.', '; si és negatiu, al revés.', '; if it is negative, the other way round.'));
        return h;
      });
  });

  reg('metodos', function (node) {
    build(node, t('Applet · Los dos métodos comparados', 'Applet · Els dos mètodes comparats', 'Applet · Comparing the two methods'),
      t('El libro da dos formas de decidir qué semiplano es la solución. Aquí se aplican <b>las dos</b> a la vez sobre la misma inecuación, para que compruebes que coinciden y elijas la que prefieras. ',
        'El llibre dona dues formes de decidir quin semiplà és la solució. Aquí s’apliquen <b>les dues</b> alhora sobre la mateixa inequació, perquè comprovis que coincideixen i triïs la que prefereixis. ',
        'The textbook gives two ways of deciding which half-plane is the solution. Here <b>both</b> are applied to the same inequality, so you can check that they agree and choose the one you prefer. ') + FORMATO,
      [{ id: 'I', label: t('Inecuación', 'Inequació', 'Inequality'), type: 'text', value: '3 -2 >= 6' },
        { type: 'presets', list: [
          { l: k('3x-2y\\geq 6'), v: { I: '3 -2 >= 6' } },
          { l: k('-x+2y<4'), v: { I: '-1 2 < 4' } },
          { l: k('x+y\\leq 0'), v: { I: '1 1 <= 0' } },
          { l: k('y>-1'), v: { I: '0 1 > -1' } }
        ] }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        h += '<table class="ap-tbl"><thead><tr><th>' + t('Método', 'Mètode', 'Method') + '</th><th>' + t('Cómo se aplica', 'Com s’aplica', 'How it works') +
          '</th><th>' + t('Conclusión', 'Conclusió', 'Conclusion') + '</th></tr></thead><tbody>';
        /* Método 1: probar un punto */
        var pr = puntoPrueba(p), origen = pr.x === 0 && pr.y === 0;
        var pt = k('(' + pr.x + (COMA ? ';\\,' : ',\\,') + pr.y + ')');
        var m1 = origen
          ? (pr.ok ? t('el semiplano <b>del origen</b>', 'el semiplà <b>de l’origen</b>', 'the half-plane <b>containing the origin</b>')
            : t('el semiplano <b>contrario al origen</b>', 'el semiplà <b>contrari a l’origen</b>', 'the half-plane <b>not containing the origin</b>'))
          : t('el semiplano que ', 'el semiplà que ', 'the half-plane that ') +
            (pr.ok ? t('<b>contiene</b>', '<b>conté</b>', '<b>contains</b>') : t('<b>no contiene</b>', '<b>no conté</b>', 'does <b>not</b> contain')) + ' ' + pt;
        h += '<tr><td><b>' + t('1. Probar un punto', '1. Provar un punt', '1. Test a point') + '</b></td><td>' +
          (origen ? '' : t('El origen está en la recta. ', 'L’origen és a la recta. ', 'The origin is on the line. ')) +
          t('Sustituimos ', 'Substituïm ', 'Substitute ') + pt + t(' y vemos si cumple', ' i mirem si compleix', ' and see whether it holds') + '</td><td>' + m1 + '</td></tr>';
        /* Método 2: mirar los signos */
        var an = F.num(p.a), bn = F.num(p.b);
        var haciaMenor = (p.sg === '<=' || p.sg === '<');
        var m2;
        if (an !== 0) {
          var derecha = haciaMenor ? (an < 0) : (an > 0);
          m2 = t('con ', 'amb ', 'with ') + k('a = ' + F.tex(p.a)) + (an > 0 ? t(' positivo', ' positiu', ' positive') : t(' negativo', ' negatiu', ' negative')) +
            t(' y desigualdad ', ' i desigualtat ', ' and inequality ') + k(SG[p.sg]) +
            (derecha ? t(', el semiplano es el de la <b>derecha</b>', ', el semiplà és el de la <b>dreta</b>', ', it is the half-plane on the <b>right</b>')
              : t(', el semiplano es el de la <b>izquierda</b>', ', el semiplà és el de l’<b>esquerra</b>', ', it is the half-plane on the <b>left</b>'));
        } else {
          var arriba = haciaMenor ? (bn < 0) : (bn > 0);
          m2 = t('con ', 'amb ', 'with ') + k('b = ' + F.tex(p.b)) + (bn > 0 ? t(' positivo', ' positiu', ' positive') : t(' negativo', ' negatiu', ' negative')) +
            t(' y desigualdad ', ' i desigualtat ', ' and inequality ') + k(SG[p.sg]) +
            (arriba ? t(', el semiplano es el de <b>arriba</b>', ', el semiplà és el de <b>dalt</b>', ', it is the half-plane <b>above</b> the line')
              : t(', el semiplano es el de <b>abajo</b>', ', el semiplà és el de <b>baix</b>', ', it is the half-plane <b>below</b> the line'));
        }
        h += '<tr><td><b>' + t('2. Analizar los signos', '2. Analitzar els signes', '2. Read the signs') + '</b></td><td>' +
          t('Miramos el signo de un coeficiente y el sentido de la desigualdad', 'Mirem el signe d’un coeficient i el sentit de la desigualtat',
            'Look at the sign of one coefficient and the direction of the inequality') + '</td><td>' + m2 + '</td></tr>';
        h += '</tbody></table>';
        var win = ventanaRecta(p);
        var Lz = lienzo({ W: 340, H: 300, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz); semiplano(Lz, p); recta(Lz, p);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', t('Semiplano solución', 'Semiplà solució', 'Solution half-plane')],
          ['chip-region', p.estricta ? t('Frontera no incluida', 'Frontera no inclosa', 'Boundary not included') : t('Frontera incluida', 'Frontera inclosa', 'Boundary included')]
        ]) + '</div>';
        h += ok(t('Los dos métodos deben coincidir <b>siempre</b>. Si en un ejercicio te dan resultados distintos, hay un error en uno de los dos y vale la pena averiguar en cuál.',
          'Els dos mètodes han de coincidir <b>sempre</b>. Si en un exercici et donen resultats diferents, hi ha un error en un dels dos i val la pena esbrinar en quin.',
          'The two methods must <b>always</b> agree. If they give different results in an exercise, there is a mistake in one of them, and it is worth finding out which.'));
        h += info(t('Recomendación práctica: usa el <b>método 1</b> mientras aprendes, porque es muy difícil equivocarse si se sustituye con cuidado. El <b>método 2</b> es más rápido y conviene dominarlo para los problemas con muchas restricciones.',
          'Recomanació pràctica: fes servir el <b>mètode 1</b> mentre n’aprens, perquè és molt difícil equivocar-se si se substitueix amb cura. El <b>mètode 2</b> és més ràpid i convé dominar-lo per als problemes amb moltes restriccions.',
          'Practical advice: use <b>method 1</b> while you are learning, because it is very hard to get wrong if you substitute carefully. <b>Method 2</b> is faster and worth mastering for problems with many constraints.'));
        return h;
      });
  });

  reg('recta', function (node) {
    build(node, t('Applet · Pendiente y recta frontera', 'Applet · Pendent i recta frontera', 'Applet · Slope and the boundary line'),
      t('Antes de dibujar semiplanos hay que saber dibujar la recta. Este applet muestra la recta ', 'Abans de dibuixar semiplans cal saber dibuixar la recta. Aquest applet mostra la recta ',
        'Before shading half-planes you need to know how to draw the line. This applet shows the line ') + k('y = mx + n') +
      t(' con su pendiente, su ángulo y una tabla de valores. Prueba las pendientes <code>2</code> y <code>-2</code> y observa el signo del ángulo.',
        ' amb el seu pendent, el seu angle i una taula de valors. Prova els pendents <code>2</code> i <code>-2</code> i observa el signe de l’angle.',
        ' with its slope, its angle and a table of values. Try the slopes <code>2</code> and <code>-2</code> and watch the sign of the angle.'),
      [
        { id: 'm', label: t('Pendiente m', 'Pendent m', 'Slope m'), type: 'text', value: '2' },
        { id: 'n', label: t('Ordenada en el origen n', 'Ordenada a l’origen n', 'y-intercept n'), type: 'text', value: '-2' },
        { type: 'presets', list: [
          { l: k('y=2x-2'), v: { m: '2', n: '-2' } },
          { l: k('y=-\\tfrac{4}{3}x+4'), v: { m: '-4/3', n: '4' } },
          { l: k('y=3'), v: { m: '0', n: '3' } },
          { l: k('y=\\tfrac{1}{2}x'), v: { m: '1/2', n: '0' } }
        ] }
      ],
      function (v) {
        var m = parseEntry(v.m), n = parseEntry(v.n);
        if (!m || !n) return err(t('Los dos valores deben ser números: enteros, decimales o fracciones.',
          'Els dos valors han de ser nombres: enters, decimals o fraccions.', 'Both values must be numbers: integers, decimals or fractions.'));
        var mn = F.num(m), nn = F.num(n);
        var mx = F.isZero(m) ? '' : (F.eq(m, R(1)) ? 'x' : F.eq(m, R(-1)) ? '-x' : F.tex(m) + 'x');
        var cte = F.isZero(n) ? (mx ? '' : '0') : (mx ? (nn < 0 ? ' - ' : ' + ') + F.tex(nn < 0 ? F.neg(n) : n) : F.tex(n));
        var h = '<div class="mx-flex">' + kd('y = ' + mx + cte) + '</div>';
        h += '<p>' + t('La recta corta al eje ', 'La recta talla l’eix ', 'The line crosses the ') + k('Y') + t(' en el punto ', ' al punt ', '-axis at ') +
          k('(0' + (COMA ? ';\\,' : ',\\,') + F.tex(n) + ')') + t(', porque al hacer ', ', perquè en fer ', ', because setting ') + k('x = 0') +
          t(' queda ', ' queda ', ' gives ') + k('y = ' + F.tex(n)) + '.</p>';
        var unidades = Math.abs(mn) <= 1 ? t('unidad', 'unitat', 'unit') : t('unidades', 'unitats', 'units');
        h += '<p><b>' + t('Pendiente:', 'Pendent:', 'Slope:') + '</b> ' + k('m = ' + F.tex(m)) + '. ' +
          (mn === 0
            ? t('La recta es horizontal: ', 'La recta és horitzontal: ', 'The line is horizontal: ') + k('y') + t(' no cambia cuando ', ' no canvia quan ', ' does not change when ') +
              k('x') + t(' aumenta.', ' augmenta.', ' increases.')
            : t('Significa que por cada unidad que avanza ', 'Significa que per cada unitat que avança ', 'It means that for every unit that ') + k('x') +
              t(', la ', ', la ', ' increases, ') + k('y') + ' ' + (mn > 0 ? t('sube', 'puja', 'goes up by') : t('baja', 'baixa', 'goes down by')) + ' ' +
              k(F.tex(mn < 0 ? F.neg(m) : m)) + ' ' + unidades + '.') + '</p>';
        var ang = Math.atan(mn) * 180 / Math.PI;
        h += kd('\\alpha = \\arctan(' + F.tex(m) + ') ' + (Math.abs(ang - Math.round(ang)) < 1e-9 ? '= ' : '\\approx ') + decT(ang, 2) + '^\\circ');
        /* Tabla de valores */
        h += '<table class="ap-tbl"><thead><tr><th>' + k('x') + '</th><th>' + k('y = mx+n') + '</th></tr></thead><tbody>';
        for (var i = -2; i <= 3; i++) {
          var y = F.add(F.mul(m, R(i)), n);
          h += '<tr><td>' + i + '</td><td>' + k(F.tex(y)) + '</td></tr>';
        }
        h += '</tbody></table>';
        var ys = [-6, 8, nn, -2 * mn + nn, 3 * mn + nn];
        var Lz = lienzo({ W: 340, H: 300, xmin: -5, xmax: 7, ymin: Math.floor(Math.min.apply(null, ys)), ymax: Math.ceil(Math.max.apply(null, ys)) });
        ejes(Lz);
        recta(Lz, { a: F.neg(m), b: R(1), c: n, estricta: false, sg: '<=' });
        for (var q = -2; q <= 3; q++) {
          var yq = mn * q + nn;
          Lz.add('<circle class="plot-vertex" cx="' + Lz.X(q).toFixed(1) + '" cy="' + Lz.Y(yq).toFixed(1) + '" r="3.5"/>');
        }
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', t('La recta ', 'La recta ', 'The line ') + k('y = mx+n')],
          ['chip-vertex', t('Puntos de la tabla', 'Punts de la taula', 'Points from the table')]
        ]) + '</div>';
        h += info(t('Dos formas de dibujar una recta: con una <b>tabla de valores</b>, que es lo más directo, o partiendo del punto ',
          'Dues formes de dibuixar una recta: amb una <b>taula de valors</b>, que és el més directe, o partint del punt ',
          'Two ways of drawing a line: with a <b>table of values</b>, which is the most direct, or starting at ') + k('(0' + (COMA ? ';\\,' : ',\\,') + 'n)') +
          t(' y usando la <b>pendiente</b> para avanzar. La segunda es más rápida cuando la pendiente es un entero pequeño.',
            ' i fent servir el <b>pendent</b> per avançar. La segona és més ràpida quan el pendent és un enter petit.',
            ' and using the <b>slope</b> to move. The second is faster when the slope is a small integer.'));
        h += warn(t('Cuidado con las pendientes fraccionarias. Si ', 'Compte amb els pendents fraccionaris. Si ', 'Watch out for fractional slopes. If ') + k('m = -\\tfrac{4}{3}') +
          t(', conviene avanzar <b>3</b> unidades en ', ', convé avançar <b>3</b> unitats en ', ', move <b>3</b> units to the right in ') + k('x') +
          t(' y bajar <b>4</b> en ', ' i baixar-ne <b>4</b> en ', ' and <b>4</b> down in ') + k('y') +
          t(': partiendo de un punto de coordenadas enteras, se llega a otro de coordenadas enteras.',
            ': si parteixes d’un punt de coordenades enteres, arribes a un altre de coordenades enteres.',
            ': starting from a point with integer coordinates, you land on another one.'));
        return h;
      });
  });

  /* ==================================================================
     PARTE 3 · SISTEMAS DE INECUACIONES CON DOS INCÓGNITAS
     ================================================================== */

  reg('region', function (node) {
    build(node, t('Applet · Región factible', 'Applet · Regió factible', 'Applet · Feasible region'),
      FORMATO_SIS,
      [{ id: 'S', label: t('Sistema de inecuaciones', 'Sistema d’inequacions', 'System of inequalities'), rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' },
        { type: 'presets', list: [
          { l: t('Aviones', 'Avions', 'Aircraft'), v: { S: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' } },
          { l: t('Acotada', 'Acotada', 'Bounded'), v: { S: '1 0 >= 0\n0 1 >= 0\n1 1 <= 6\n1 2 <= 8' } },
          { l: t('No acotada', 'No acotada', 'Unbounded'), v: { S: '1 0 >= 0\n0 1 >= 0\n1 1 >= 4\n1 3 >= 6' } },
          { l: t('Sin solución', 'Sense solució', 'No solution'), v: { S: '1 1 <= 2\n1 1 >= 8' } }
        ] }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L;
        var h = '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        var V = vertices(L), vac = !noVacia(L), aco = acotada(L), win = ventana(V, 2);
        var Lz = lienzo({ W: 360, H: 320, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        if (!vac) {
          if (aco && V.length >= 3) region(Lz, V);
          else regionRecorte(Lz, L);
        }
        var clases = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
        L.forEach(function (ine, i) { recta(Lz, ine, clases[i % clases.length]); });
        if (!vac) puntos(Lz, V);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', t('Región factible', 'Regió factible', 'Feasible region')],
          ['chip-half', t('Rectas frontera', 'Rectes frontera', 'Boundary lines')],
          ['chip-vertex', t('Vértices', 'Vèrtexs', 'Vertices')]
        ]) + '</div>';
        if (vac) {
          h += err(t('<b>No existe región factible.</b> Las condiciones no pueden cumplirse a la vez: las inecuaciones son incompatibles.',
            '<b>No existeix regió factible.</b> Les condicions no es poden complir alhora: les inequacions són incompatibles.',
            '<b>There is no feasible region.</b> The conditions cannot all hold at once: the inequalities are incompatible.'));
          return h;
        }
        var nv = V.length, cuantos = nv + ' ' + (nv === 1 ? t('vértice', 'vèrtex', 'vertex') : t('vértices', 'vèrtexs', 'vertices'));
        if (!aco) {
          h += warn(t('<b>Solución no acotada.</b> La región se extiende hasta el infinito. Tiene ', '<b>Solució no acotada.</b> La regió s’estén fins a l’infinit. Té ',
            '<b>Unbounded solution.</b> The region extends to infinity. It has ') + cuantos +
            t(' y sus lados no llegan a cerrar un polígono.', ' i els costats no arriben a tancar cap polígon.', ', and its sides do not close into a polygon.'));
        } else if (nv >= 3) {
          h += ok(t('<b>Solución acotada.</b> La región factible está encerrada por un polígono convexo de ', '<b>Solució acotada.</b> La regió factible està tancada per un polígon convex de ',
            '<b>Bounded solution.</b> The feasible region is enclosed by a convex polygon with ') + cuantos + '.');
        } else {
          h += ok(nv === 1
            ? t('<b>Solución acotada.</b> La región factible es un único punto.', '<b>Solució acotada.</b> La regió factible és un únic punt.', '<b>Bounded solution.</b> The feasible region is a single point.')
            : t('<b>Solución acotada.</b> La región factible es un segmento.', '<b>Solució acotada.</b> La regió factible és un segment.', '<b>Bounded solution.</b> The feasible region is a segment.'));
        }
        if (nv) {
          h += '<table class="ap-tbl"><thead><tr><th>' + t('Vértice', 'Vèrtex', 'Vertex') + '</th><th>' + t('Coordenadas', 'Coordenades', 'Coordinates') + '</th></tr></thead><tbody>';
          var letras = 'ABCDEFGH';
          V.forEach(function (vv, i) {
            h += '<tr><td>' + (letras[i] || (i + 1)) + '</td><td>' + k(texPunto(vv)) + '</td></tr>';
          });
          h += '</tbody></table>';
        }
        h += info(t('Según el libro, hay tres tipos de solución: <b>acotada</b>, cuando la región queda encerrada por un polígono convexo; <b>no acotada</b>, cuando se extiende al infinito; y <b>sin solución</b>, cuando las condiciones se contradicen.',
          'Segons el llibre, hi ha tres tipus de solució: <b>acotada</b>, quan la regió queda tancada per un polígon convex; <b>no acotada</b>, quan s’estén a l’infinit; i <b>sense solució</b>, quan les condicions es contradiuen.',
          'According to the textbook there are three types of solution: <b>bounded</b>, when the region is enclosed by a convex polygon; <b>unbounded</b>, when it extends to infinity; and <b>no solution</b>, when the conditions contradict each other.'));
        h += warn(t('A veces a la región factible se la llama, cariñosamente, el <b>corralito</b>. Y un dato importante: es un conjunto <b>convexo</b>, es decir, dados dos puntos cualesquiera de la región, el segmento que los une está también dentro. Cada punto «ve» a todos los demás.',
          'De vegades la regió factible s’anomena, afectuosament, el <b>corralet</b>. I una dada important: és un conjunt <b>convex</b>, és a dir, donats dos punts qualssevol de la regió, el segment que els uneix també és a dins. Cada punt «veu» tots els altres.',
          'The feasible region is sometimes affectionately called the <b>corral</b>. One important fact: it is a <b>convex</b> set, which means that for any two points in the region, the segment joining them lies inside it too. Every point “sees” all the others.'));
        return h;
      });
  });

  reg('tiposregion', function (node) {
    var EJ = [
      { l: t('Acotada', 'Acotada', 'Bounded'), s: '1 0 >= 0\n0 1 >= 0\n1 1 <= 10\n1 2 <= 8',
        d: t('Cuatro restricciones que se cierran entre sí. Fíjate: ', 'Quatre restriccions que es tanquen entre elles. Fixa’t: ', 'Four constraints that close the region. Notice that ') + k('x+y\\leq 10') +
          t(' no recorta nada, porque las otras tres ya la cumplen (es <b>redundante</b>).', ' no retalla res, perquè les altres tres ja la compleixen (és <b>redundant</b>).', ' cuts nothing off, because the other three already guarantee it (it is <b>redundant</b>).') },
      { l: t('No acotada', 'No acotada', 'Unbounded'), s: '1 0 >= 0\n0 1 >= 0\n1 1 >= 4\n1 3 >= 6',
        d: t('Las desigualdades apuntan hacia fuera: la región se extiende sin límite.', 'Les desigualtats apunten cap enfora: la regió s’estén sense límit.', 'The inequalities point outwards: the region stretches without limit.') },
      { l: t('Sin solución', 'Sense solució', 'No solution'), s: '1 1 <= 2\n1 1 >= 8',
        d: t('Dos condiciones incompatibles: la suma no puede ser a la vez menor o igual que 2 y mayor o igual que 8.', 'Dues condicions incompatibles: la suma no pot ser alhora menor o igual que 2 i major o igual que 8.', 'Two incompatible conditions: the sum cannot be at most 2 and at least 8 at the same time.') },
      { l: t('Un solo punto', 'Un sol punt', 'A single point'), s: '1 0 >= 2\n1 0 <= 2\n0 1 >= 3\n0 1 <= 3',
        d: t('Las restricciones aprietan hasta dejar un único punto.', 'Les restriccions estrenyen fins a deixar un únic punt.', 'The constraints squeeze the region down to a single point.') },
      { l: t('Un segmento', 'Un segment', 'A segment'), s: '1 0 >= 0\n1 0 <= 5\n0 1 >= 2\n0 1 <= 2',
        d: t('La región se reduce a un segmento: un caso límite.', 'La regió es redueix a un segment: un cas límit.', 'The region shrinks to a segment: a limiting case.') }
    ];
    var norm = function (s) { return String(s).replace(/[ \t]+/g, ' ').trim(); };
    build(node, t('Applet · Los tres tipos de región', 'Applet · Els tres tipus de regió', 'Applet · The three types of region'),
      t('Pulsa un ejemplo y observa la diferencia. Después cambia los números del sistema y busca cuándo una región acotada se vuelve no acotada o desaparece.',
        'Prem un exemple i observa la diferència. Després canvia els nombres del sistema i busca quan una regió acotada es torna no acotada o desapareix.',
        'Press an example and see the difference. Then change the numbers in the system and find when a bounded region becomes unbounded or disappears.') +
      '<br>' + FORMATO_SIS,
      [{ id: 'S', label: t('Sistema', 'Sistema', 'System'), rows: 6, value: EJ[0].s },
        { type: 'presets', list: EJ.map(function (e) { return { l: e.l, v: { S: e.s } }; }) }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L, h = '';
        EJ.forEach(function (e) { if (norm(e.s) === norm(v.S)) h += '<p>' + e.d + '</p>'; });
        h += '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        var V = vertices(L), vac = !noVacia(L), aco = acotada(L), win = ventana(V, 3);
        var Lz = lienzo({ W: 360, H: 320, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        if (!vac) { if (aco && V.length >= 3) region(Lz, V); else regionRecorte(Lz, L); }
        var clases = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
        L.forEach(function (ine, i) { recta(Lz, ine, clases[i % clases.length]); });
        if (!vac) puntos(Lz, V);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', t('Región factible', 'Regió factible', 'Feasible region')], ['chip-vertex', t('Vértices', 'Vèrtexs', 'Vertices')]
        ]) + '</div>';
        var nv = !vac ? V.length : 0;
        var txt = nv + ' ' + (nv === 1 ? t('vértice', 'vèrtex', 'vertex') : t('vértices', 'vèrtexs', 'vertices'));
        if (vac) h += err(t('<b>Sin solución</b>: la intersección de los semiplanos es vacía.', '<b>Sense solució</b>: la intersecció dels semiplans és buida.', '<b>No solution</b>: the half-planes have an empty intersection.'));
        else if (!aco) h += warn(t('Región <b>no acotada</b>, con ', 'Regió <b>no acotada</b>, amb ', '<b>Unbounded</b> region, with ') + txt + '.');
        else h += ok(t('Región <b>acotada</b>, con ', 'Regió <b>acotada</b>, amb ', '<b>Bounded</b> region, with ') + txt + '.');
        h += info(t('Los casos <b>un solo punto</b> y <b>un segmento</b> casi no aparecen en los libros, pero conviene verlos: si solo hay un punto factible, ese es el óptimo sin calcular nada.',
          'Els casos <b>un sol punt</b> i <b>un segment</b> gairebé no surten als llibres, però convé veure’ls: si només hi ha un punt factible, aquest és l’òptim sense calcular res.',
          'The <b>single point</b> and <b>segment</b> cases rarely appear in textbooks, but they are worth seeing: if there is only one feasible point, it is the optimum without any calculation.'));
        return h;
      });
  });

  reg('vertices', function (node) {
    build(node, t('Applet · Determinar los vértices', 'Applet · Determinar els vèrtexs', 'Applet · Finding the vertices'),
      t('Los vértices son cortes entre las rectas frontera, <b>pero no todos los cortes son vértices</b>: solo los que cumplen <b>todas</b> las restricciones. Este applet los calcula todos y descarta los que no valen, explicando por qué. ',
        'Els vèrtexs són talls entre les rectes frontera, <b>però no tots els talls són vèrtexs</b>: només els que compleixen <b>totes</b> les restriccions. Aquest applet els calcula tots i descarta els que no valen, explicant per què. ',
        'The vertices are intersections of the boundary lines, <b>but not every intersection is a vertex</b>: only those that satisfy <b>all</b> the constraints. This applet computes them all and discards the invalid ones, explaining why. ') + FORMATO_SIS,
      [{ id: 'S', label: t('Sistema', 'Sistema', 'System'), rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' },
        { type: 'presets', list: [
          { l: t('Aviones', 'Avions', 'Aircraft'), v: { S: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' } },
          { l: t('Lámparas', 'Làmpades', 'Lamps'), v: { S: '2 1 <= 80\n1 2 <= 100\n1 0 >= 0\n0 1 >= 0' } },
          { l: t('Café', 'Cafè', 'Coffee'), v: { S: '2 1 <= 2100\n1 2 <= 2400\n1 0 >= 0\n0 1 >= 0' } }
        ] }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L;
        var h = '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        h += '<p><b>' + t('Paso 1.', 'Pas 1.', 'Step 1.') + '</b> ' + t('Calculamos <b>todos</b> los cortes entre parejas de rectas frontera:',
          'Calculem <b>tots</b> els talls entre parelles de rectes frontera:', 'Compute <b>all</b> the intersections between pairs of boundary lines:') + '</p>';
        var todos = [], letras = 'ABCDEFGHIJKL';
        for (var i = 0; i < L.length; i++) {
          for (var j = i + 1; j < L.length; j++) {
            var pt = corte(L[i], L[j]);
            if (!pt) continue;
            var rep = null;
            for (var s = 0; s < todos.length; s++) if (F.eq(todos[s].p.x, pt.x) && F.eq(todos[s].p.y, pt.y)) rep = todos[s];
            if (rep) {
              if (rep.de.indexOf(j + 1) < 0) rep.de.push(j + 1);
              if (rep.de.indexOf(i + 1) < 0) rep.de.push(i + 1);
              continue;
            }
            var falla = -1, abierto = false;
            for (var q = 0; q < L.length; q++) {
              var val = F.add(F.mul(L[q].a, pt.x), F.mul(L[q].b, pt.y));
              var amplio = (L[q].sg === '<=' || L[q].sg === '<') ? F.le(val, L[q].c) : F.le(L[q].c, val);
              if (!amplio && falla < 0) falla = q;
              if (L[q].estricta && F.eq(val, L[q].c)) abierto = true;
            }
            todos.push({ p: pt, de: [i + 1, j + 1], falla: falla, abierto: abierto, nom: letras[todos.length] || 'P' + (todos.length + 1) });
          }
        }
        if (!todos.length) return h + err(t('No hay ningún corte entre las rectas: son todas paralelas.',
          'No hi ha cap tall entre les rectes: són totes paral·leles.', 'The lines do not intersect: they are all parallel.'));
        var lista = function (a) {
          var n = a.slice().sort(function (x, y) { return x - y; });
          return n.slice(0, -1).join(', ') + t(' y ', ' i ', ' and ') + n[n.length - 1];
        };
        h += '<table class="ap-tbl"><thead><tr><th>' + t('Punto', 'Punt', 'Point') + '</th><th>' + t('Corte de', 'Tall de', 'Intersection of') +
          '</th><th>' + t('Coordenadas', 'Coordenades', 'Coordinates') + '</th><th>' + t('¿Es vértice?', 'És vèrtex?', 'Is it a vertex?') + '</th></tr></thead><tbody>';
        todos.forEach(function (o) {
          var esV = (o.falla < 0);
          h += '<tr' + (esV ? ' class="mx-opt-row"' : '') + '><td>' + o.nom + '</td><td>' + t('rectas ', 'rectes ', 'lines ') +
            lista(o.de) + '</td><td>' + k(texPunto(o.p)) + '</td><td>' +
            (esV ? '✔ ' + t('sí', 'sí', 'yes') + (o.abierto ? ' ' + t('(pero no pertenece a la región: está en una frontera estricta)',
              '(però no pertany a la regió: és en una frontera estricta)', '(but it is not part of the region: it lies on a strict boundary)') : '')
              : '✗ ' + t('no, incumple la restricción ', 'no, incompleix la restricció ', 'no, it violates constraint ') + (o.falla + 1)) + '</td></tr>';
        });
        h += '</tbody></table>';
        var buenos = todos.filter(function (o) { return o.falla < 0; }).length;
        h += ok(t('Cortes calculados: ', 'Talls calculats: ', 'Intersections computed: ') + '<b>' + todos.length + '</b>. ' +
          t('De ellos, son vértices: ', 'D’aquests, són vèrtexs: ', 'Of these, vertices: ') + '<b>' + buenos + '</b>.');
        if (buenos < todos.length) {
          h += warn(t('Un corte descartado es un corte real entre dos rectas, pero queda <b>fuera</b> de la región porque incumple alguna otra restricción. Ese es justamente el aviso del libro: un vértice debe cumplir <b>todas</b> las restricciones, no solo las dos que lo definen.',
            'Un tall descartat és un tall real entre dues rectes, però queda <b>fora</b> de la regió perquè incompleix alguna altra restricció. Aquest és justament l’avís del llibre: un vèrtex ha de complir <b>totes</b> les restriccions, no només les dues que el defineixen.',
            'A discarded point is a genuine intersection of two lines, but it lies <b>outside</b> the region because it violates another constraint. This is the textbook’s warning: a vertex must satisfy <b>all</b> the constraints, not just the two that define it.'));
        }
        var vac = !noVacia(L);
        if (vac) h += err(t('La región factible está <b>vacía</b>: las restricciones son incompatibles.', 'La regió factible és <b>buida</b>: les restriccions són incompatibles.',
          'The feasible region is <b>empty</b>: the constraints are incompatible.'));
        var V = vertices(L);
        var win = ventana(V, 3);
        var Lz = lienzo({ W: 360, H: 320, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        if (!vac) { if (acotada(L) && V.length >= 3) region(Lz, V); else regionRecorte(Lz, L); }
        var clases = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
        L.forEach(function (ine, i) { recta(Lz, ine, clases[i % clases.length]); });
        /* Dibujamos todos los cortes, distinguiendo válidos de descartados */
        var hh = '';
        todos.forEach(function (o) {
          var cx = Lz.X(F.num(o.p.x)), cy = Lz.Y(F.num(o.p.y));
          if (cx < 0 || cx > Lz.W || cy < 0 || cy > Lz.H) return;
          hh += '<circle class="' + (o.falla < 0 ? 'plot-vertex-opt' : 'plot-vertex') + '" cx="' +
            cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5"/>';
          hh += '<text class="plot-vlab" x="' + (cx + 7).toFixed(1) + '" y="' + (cy - 5).toFixed(1) +
            '">' + o.nom + '</text>';
        });
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', t('Región factible', 'Regió factible', 'Feasible region')],
          ['chip-opt', t('Vértices', 'Vèrtexs', 'Vertices')],
          ['chip-vertex', t('Cortes descartados', 'Talls descartats', 'Discarded points')]
        ]) + '</div>';
        h += info(t('Truco práctico: si dibujas primero la región, verás a simple vista cuáles de los cortes son vértices y te ahorrarás comprobarlos uno a uno. El dibujo ahorra tiempo; la comprobación numérica es más precisa. Lo mejor es <b>combinar</b> las dos cosas.',
          'Truc pràctic: si primer dibuixes la regió, veuràs a simple vista quins talls són vèrtexs i t’estalviaràs comprovar-los un per un. El dibuix estalvia temps; la comprovació amb els nombres és més precisa. El millor és <b>combinar</b> totes dues coses.',
          'Practical tip: if you draw the region first, you can see at a glance which intersections are vertices and save yourself checking them one by one. The drawing saves time; checking with the numbers is more precise. The best approach is to <b>combine</b> both.'));
        return h;
      });
  });

  /* ==================================================================
     6. API PÚBLICA Y ARRANQUE
     ================================================================== */

  window.INE = {
    F: F, R: R, parseEntry: parseEntry, parseIne: parseIne, parseSis: parseSis,
    normal: normal, cumple: cumple, recesion: recesion, comaDec: comaDec, dec: dec, decT: decT, t: t, LANG: LANG, COMA: COMA, cumpleTodas: cumpleTodas, cumpleTodasAmplio: cumpleTodasAmplio,
    corte: corte, vertices: vertices, acotada: acotada, noVacia: noVacia,
    lienzo: lienzo, ejes: ejes, recta: recta, semiplano: semiplano,
    region: region, regionRecorte: regionRecorte, puntos: puntos, nivel: nivel,
    svg: svg, ventana: ventana, leyenda: leyenda,
    k: k, kd: kd, SG: SG, texIne: texIne, texSis: texSis, texPunto: texPunto,
    renderTex: renderTex, esc: esc,
    ok: ok, info: info, warn: warn, err: err,
    build: build, FORMATO: FORMATO, FORMATO_SIS: FORMATO_SIS,
    reg: reg, registry: registry, log: []
  };

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var nodes = document.querySelectorAll('[data-applet-ine]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getAttribute('data-mounted') === '1') continue;
      var key = node.getAttribute('data-applet-ine');
      var fn = registry[key];
      node.setAttribute('data-mounted', '1');
      if (!fn) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">' + t('No existe ningún applet con la clave ', 'No hi ha cap applet amb la clau ', 'There is no applet with the key ') +
          '<code>' + esc(key) + '</code>. ' + t('Claves disponibles: ', 'Claus disponibles: ', 'Available keys: ') + '<code>' +
          Object.keys(registry).sort().join('</code>, <code>') + '</code>.</div>';
        window.INE.log.push({ clave: key, error: 'clave inexistente' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">' + t('No se ha podido montar el applet ', 'No s’ha pogut muntar l’applet ', 'Could not mount the applet ') +
          '<code>' + esc(key) + '</code>: ' + esc(e.message) + '</div>';
        window.INE.log.push({ clave: key, error: e.message, stack: e.stack });
      }
    }
  }

  window.INE.boot = boot;
  /* Los scripts se cargan con «defer»: el documento ya está «interactive» y hay que
     esperar a DOMContentLoaded para que ine-applets-extra.js registre sus applets. */
  if (document.readyState === 'complete') {
    setTimeout(boot, 0);
  } else {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
    window.addEventListener('load', boot);
  }
})();
