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
    s = String(s).trim();
    if (!s.length) return null;
    if (/^[+-]?\d+$/.test(s)) return R(parseInt(s, 10), 1);
    var fr = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (fr) { var d = parseInt(fr[2], 10); return d === 0 ? null : R(parseInt(fr[1], 10), d); }
    var de = s.match(/^([+-]?)(\d*)\.(\d+)$/);
    if (de) {
      var den = Math.pow(10, de[3].length);
      var num = (de[2] === '' ? 0 : parseInt(de[2], 10)) * den + parseInt(de[3], 10);
      return R(de[1] === '-' ? -num : num, den);
    }
    return null;
  }

  /* ==================================================================
     2. LECTURA DE INECUACIONES
     Formato: a b c signo   →   ax + by (signo) c
     El signo se escribe <=, >=, < o >
     ================================================================== */

  function parseIne(txt) {
    var s = String(txt == null ? '' : txt).trim();
    if (!s.length) return { err: 'Write an inequality.' };
    var m = s.match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
    if (!m) {
      return { err: 'The sign of inequality is missing. Write the two coefficients, the sign and the term: ' +
        'for example <code>2 1 &lt;= 8</code> for ' + esc('2x + y ≤ 8') + '.' };
    }
    var izq = m[1].trim().split(/[\s,]+/).filter(function (c) { return c.length; });
    if (izq.length !== 2) {
      return { err: 'To the left of the sign is <b>two</b> the coefficients of ' +
        'x and y, separated by a space. If an unknown does not appear, type <code>0</code>.' };
    }
    var a = parseEntry(izq[0]), b = parseEntry(izq[1]), c = parseEntry(m[3].trim());
    if (!a || !b || !c) return { err: 'Some number is not understood. Use integers, decimals with periods, or fractions like 3/4.' };
    var sg = m[2].replace('=<', '<=').replace('=>', '>=');
    if (F.isZero(a) && F.isZero(b)) {
      return { err: 'The two coefficients are zero, so there is no linear inequality ' +
        'a comparison between numbers.' };
    }
    return { a: a, b: b, c: c, sg: sg, estricta: (sg === '<' || sg === '>') };
  }

  function parseSis(txt) {
    var lineas = String(txt == null ? '' : txt).trim().split(/[\n;]+/)
      .map(function (r) { return r.trim(); })
      .filter(function (r) { return r.length > 0; });
    if (!lineas.length) return { err: 'Write at least one inequation, one per line.' };
    var res = [];
    for (var i = 0; i < lineas.length; i++) {
      var p = parseIne(lineas[i]);
      if (p.err) return { err: 'In the Inequalities ' + (i + 1) + ': ' + p.err };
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

  /* ¿La región es acotada? Heurística: muestreo en un radio grande */
  function acotada(L, lim) {
    lim = lim || 400;
    var pasos = 72;
    for (var t = 0; t < pasos; t++) {
      var ang = 2 * Math.PI * t / pasos;
      var x = R(Math.round(lim * Math.cos(ang)));
      var y = R(Math.round(lim * Math.sin(ang)));
      if (cumpleTodas(L, x, y)) return false;
    }
    return true;
  }

  /* ¿Existe algún punto que cumpla todas? Muestreo + vértices */
  function noVacia(L, lim) {
    lim = lim || 40;
    var V = vertices(L);
    if (V.length) {
      /* Si hay vértices, comprobamos el centroide o un punto interior cercano */
      if (V.length === 1) return cumpleTodasAmplio(L, V[0].x, V[0].y);
      var cx = 0, cy = 0;
      V.forEach(function (v) { cx += F.num(v.x); cy += F.num(v.y); });
      cx /= V.length; cy /= V.length;
      var p = parseEntry(String(Math.round(cx * 1000) / 1000));
      var q = parseEntry(String(Math.round(cy * 1000) / 1000));
      if (p && q && cumpleTodasAmplio(L, p, q)) return true;
    }
    for (var i = -lim; i <= lim; i++) {
      for (var j = -lim; j <= lim; j++) {
        if (cumpleTodas(L, R(i), R(j))) return true;
      }
    }
    return false;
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

  function ejes(L) {
    var h = '';
    /* Rejilla */
    var paso = (L.xmax - L.xmin > 40) ? 10 : ((L.xmax - L.xmin > 16) ? 5 : 1);
    for (var x = Math.ceil(L.xmin / paso) * paso; x <= L.xmax; x += paso) {
      var cls = (x % (paso * 5) === 0) ? 'plot-grid-5' : 'plot-grid';
      h += '<line class="' + cls + '" x1="' + L.X(x).toFixed(1) + '" y1="' + L.Y(L.ymin).toFixed(1) +
        '" x2="' + L.X(x).toFixed(1) + '" y2="' + L.Y(L.ymax).toFixed(1) + '"/>';
    }
    var pasoY = (L.ymax - L.ymin > 40) ? 10 : ((L.ymax - L.ymin > 16) ? 5 : 1);
    for (var y = Math.ceil(L.ymin / pasoY) * pasoY; y <= L.ymax; y += pasoY) {
      var cls2 = (y % (pasoY * 5) === 0) ? 'plot-grid-5' : 'plot-grid';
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
    var pasoT = paso * ((L.xmax - L.xmin > 16) ? 2 : 2);
    for (var xt = Math.ceil(L.xmin / pasoT) * pasoT; xt <= L.xmax; xt += pasoT) {
      if (xt === 0) continue;
      h += '<text class="plot-lab" text-anchor="middle" x="' + L.X(xt).toFixed(1) + '" y="' +
        (L.Y(y0) + 13) + '">' + xt + '</text>';
    }
    var pasoTY = pasoY * ((L.ymax - L.ymin > 16) ? 2 : 2);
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
      '<div class="mx-inputs"></div><div class="mx-out ap-out"></div>';
    var box = node.querySelector('.mx-inputs');
    var out = node.querySelector('.mx-out');
    var ctl = {};

    fields.forEach(function (f) {
      var wrap = document.createElement('label');
      wrap.className = 'mx-field';
      var cap = document.createElement('span');
      cap.textContent = f.label;
      wrap.appendChild(cap);
      var el;
      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o; op.textContent = o; el.appendChild(op);
        });
        if (f.value) el.value = f.value;
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range'; el.min = f.min; el.max = f.max;
        el.step = f.step || 1; el.value = f.value;
      } else if (f.type === 'text') {
        el = document.createElement('input');
        el.type = 'text'; el.value = f.value || '';
      } else {
        el = document.createElement('textarea');
        el.rows = f.rows || 3; el.value = f.value || ''; el.spellcheck = false;
      }
      el.className = 'mx-in';
      wrap.appendChild(el);
      if (f.type === 'range') {
        var live = document.createElement('span');
        live.className = 'mx-mono';
        live.textContent = f.value;
        el.addEventListener('input', function () { live.textContent = el.value; });
        wrap.appendChild(live);
      }
      box.appendChild(wrap);
      ctl[f.id] = el;
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });

    function run() {
      var v = {};
      for (var key in ctl) v[key] = ctl[key].value;
      var html;
      try { html = compute(v); }
      catch (e) { html = err('Unexpected applet error: ' + e.message); }
      out.innerHTML = html;
      renderTex(out);
    }
    run();
    return { out: out, ctl: ctl, run: run };
  }

  /* Texto de formato, reutilizado en casi todos los applets */
  var FORMATO = 'Write each inequality as <b> two coefficients, the sign and the term </b>: ' +
    'first the coefficient of ' + k('x') + ', then the ' + k('y') + ', after <code>&lt;=</code>, ' +
    '<code>&gt;=</code>, <code>&lt;</code> or <code>&gt;</code>, and finally the number. ' +
    'If an unknown does not appear, type <code>0</code>.<br>' +
    'Examples: ' + k('2x+y \\leq 8') + ' is written <code>2 1 &lt;= 8</code> · ' +
    k('x \\geq 0') + ' is written <code>1 0 &gt;= 0</code> · ' +
    k('y < 3') + ' is written <code>0 1 &lt; 3 </code>.';

  var FORMATO_SIS = FORMATO + '<br><b>Inequalities per line.</b>';

  /* ==================================================================
     PARTE 1 · INECUACIONES
     ================================================================== */

  reg('ine1g', function (node) {
    build(node, 'Applet · Inequalities of first degree',
      'Write an inequation with <b>a single unknown</b>: coefficient, sign and term. ' +
      'For example <code>3 &lt;= 9</code> represents ' + k('3x \\leq 9') + '. ' +
      'Test with coefficient <b>negative</b>, as <code>-3 &lt;= 9</code>, and see what happens to the sign.',
      [
        { id: 'a', label: 'Coefficient of x', type: 'text', value: '3' },
        { id: 'sg', label: 'Sign', type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] },
        { id: 'c', label: 'Constant term', type: 'text', value: '9' }
      ],
      function (v) {
        var a = parseEntry(v.a), c = parseEntry(v.c);
        if (!a) return err('The coefficient is not worth it. Use an integer, decimal point, or fraction.');
        if (!c) return err('The constant term is not valid.');
        var h = '<div class="mx-flex">' + kd(F.tex(a) + 'x \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + '</div>';
        if (F.isZero(a)) {
          var cierto = (v.sg === '<=') ? F.le(R(0), c) : (v.sg === '<') ? F.lt(R(0), c)
            : (v.sg === '>=') ? F.le(c, R(0)) : F.lt(c, R(0));
          return h + (cierto
            ? warn('The coefficient is zero, so the inequation remains ' +
              k('0 \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + ', that is <b>true</b>. ' +
              'It meets any value of ' + k('x') + ': the solution is everything ' + k('\\mathbb{R}') + '.')
            : err('The coefficient is zero and the inequity remains ' +
              k('0 \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + ', that is <b>fake</b>. ' +
              'There is no value of ' + k('x') + ' let him fulfill it.'));
        }
        var q = F.div(c, a);
        var neg = F.num(a) < 0;
        var sgFinal = v.sg;
        if (neg) {
          sgFinal = (v.sg === '<=') ? '>=' : (v.sg === '>=') ? '<=' : (v.sg === '<') ? '>' : '<';
        }
        h += '<p><b>Step 1.</b> Clear ' + k('x') + ' dividing between ' + k(F.tex(a)) + ':</p>';
        h += kd('x \\;' + SG[sgFinal] + '\\; \\frac{' + F.tex(c) + '}{' + F.tex(a) + '} = ' + F.tex(q));
        if (neg) {
          h += warn('<b>Attention to the sign.</b> How we divide by a number <b>negative</b>, ' +
            'inequality has <b>changed sense</b>: of ' + k(SG[v.sg]) + ' has passed to ' + k(SG[sgFinal]) + '.');
        } else {
          h += ok('The coefficient is positive, so the inequality <b> maintains</b> its meaning.');
        }
        var abierto = (sgFinal === '<' || sgFinal === '>');
        var sol = (sgFinal === '<=' || sgFinal === '<')
          ? '\\left(-\\infty,\\; ' + F.tex(q) + (abierto ? '\\right)' : '\\right]')
          : (abierto ? '\\left(' : '\\left[') + F.tex(q) + ',\\; +\\infty\\right)';
        h += '<p><b>Solution:</b></p>' + kd(sol);
        /* Recta real */
        var Lz = lienzo({ W: 340, H: 90, xmin: F.num(q) - 6, xmax: F.num(q) + 6, ymin: -1, ymax: 1 });
        var hh = '';
        var paso = 1;
        for (var xx = Math.ceil(Lz.xmin); xx <= Lz.xmax; xx += paso) {
          hh += '<line class="plot-tick" x1="' + Lz.X(xx).toFixed(1) + '" y1="' + (Lz.Y(0) - 4) +
            '" x2="' + Lz.X(xx).toFixed(1) + '" y2="' + (Lz.Y(0) + 4) + '"/>';
          hh += '<text class="plot-lab" text-anchor="middle" x="' + Lz.X(xx).toFixed(1) + '" y="' +
            (Lz.Y(0) + 17) + '">' + xx + '</text>';
        }
        hh += '<line class="plot-axis" x1="' + Lz.X(Lz.xmin) + '" y1="' + Lz.Y(0) +
          '" x2="' + Lz.X(Lz.xmax) + '" y2="' + Lz.Y(0) + '"/>';
        var qn = F.num(q);
        var x1 = (sgFinal === '<=' || sgFinal === '<') ? Lz.xmin : qn;
        var x2 = (sgFinal === '<=' || sgFinal === '<') ? qn : Lz.xmax;
        hh += '<line style="stroke:#2e7d32;stroke-width:5;opacity:.55" x1="' + Lz.X(x1).toFixed(1) +
          '" y1="' + Lz.Y(0) + '" x2="' + Lz.X(x2).toFixed(1) + '" y2="' + Lz.Y(0) + '"/>';
        hh += '<circle cx="' + Lz.X(qn).toFixed(1) + '" cy="' + Lz.Y(0) + '" r="5" fill="' +
          (abierto ? '#fff' : '#c62828') + '" stroke="#c62828" stroke-width="2"/>';
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) +
          leyenda([['chip-region', 'Solution interval'],
            ['chip-' + (abierto ? 'vertex' : 'opt'), abierto ? '<b>Open end </b>: does not enter' : 'Extreme <b>closed</b>: yes Enter']]) + '</div>';
        h += info('Rule to keep in mind always: when multiplying or dividing the two members ' +
          'of an inequality by a number <b>negative</b>, the sign of inequality is reversed. ' +
          'With the equations that did not happen, and it is the most frequent error at the beginning of the subject.');
        return h;
      });
  });

  reg('ine2g', function (node) {
    build(node, 'Applet · Second degree inequality',
      'Write the three coefficients of ' + k('ax^2+bx+c') + ' and choose the sign. The applet resolves the ' +
      'equation, divide the real line into intervals and check each one. ' +
      'Examples of the book: <code>1 -1 -2</code> with ' + k('\\leq 0') + ' · <code>1 -2 1</code> with ' +
      k('\\geq 0') + ' · <code>1 2 3</code> with ' + k('< 0') + ', which has no solution.',
      [
        { id: 'abc', label: 'Coefficients a b c', type: 'text', value: '1 -1 -2' },
        { id: 'sg', label: 'Sign', type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] }
      ],
      function (v) {
        var p = String(v.abc).trim().split(/[\s,]+/).filter(function (s) { return s.length; });
        if (p.length !== 3) return err('Write <b>three</b> space-separated coefficients: a, b, and c.');
        var a = parseEntry(p[0]), b = parseEntry(p[1]), c = parseEntry(p[2]);
        if (!a || !b || !c) return err('Some coefficient is not understood.');
        if (F.isZero(a)) return err('Si ' + k('a = 0') + ' it\'s not second grade. Use the previous applet.');
        var h = '<div class="mx-flex">' + kd(F.tex(a) + 'x^2 ' + (F.num(b) < 0 ? '-' : '+') + ' ' +
          F.tex(F.num(b) < 0 ? F.neg(b) : b) + 'x ' + (F.num(c) < 0 ? '-' : '+') + ' ' +
          F.tex(F.num(c) < 0 ? F.neg(c) : c) + ' \\;' + SG[v.sg] + '\\; 0') + '</div>';
        var an = F.num(a), bn = F.num(b), cn = F.num(c);
        var disc = bn * bn - 4 * an * cn;
        h += '<p><b>Step 1.</b> Solve the associated equation. Discriminant:</p>';
        h += kd('\\Delta = b^2-4ac = ' + String(Math.round(disc * 10000) / 10000));
        var raices = [];
        if (disc > 1e-12) {
          var r1 = (-bn - Math.sqrt(disc)) / (2 * an), r2 = (-bn + Math.sqrt(disc)) / (2 * an);
          raices = [Math.min(r1, r2), Math.max(r1, r2)];
          h += ok('There are <b>two</b> roots: ' + raices.map(function (r) {
            return k('x = ' + String(Math.round(r * 10000) / 10000));
          }).join(' and ') + '. The real line is divided into <b> three </b> intervals.');
        } else if (Math.abs(disc) < 1e-12) {
          raices = [-bn / (2 * an)];
          h += ok('There is <b>a</b> double root: ' + k('x = ' + String(Math.round(raices[0] * 10000) / 10000)) +
            '. The real line is divided into <b> two </b> intervals.');
        } else {
          h += warn('Discriminant is <b>negative</b>: there are no real roots. The parable does not cut ' +
            'to the shaft ' + k('X') + ', so the real line is a <b>single</b> interval and the sign ' +
            'the expression is always the same.');
        }
        /* Intervalos y comprobación */
        var cortes = raices.slice();
        var tramos = [];
        var xs = [cortes.length ? cortes[0] - 2 : 0];
        for (var i = 0; i < cortes.length; i++) {
          if (i + 1 < cortes.length) xs.push((cortes[i] + cortes[i + 1]) / 2);
        }
        xs.push(cortes.length ? cortes[cortes.length - 1] + 2 : 0);
        function fx(x) { return an * x * x + bn * x + cn; }
        function testa(val) {
          if (v.sg === '<=') return val <= 1e-12;
          if (v.sg === '<') return val < -1e-12;
          if (v.sg === '>=') return val >= -1e-12;
          return val > 1e-12;
        }
        h += '<p><b>Step 2.</b> Let\'s try one point of each interval:</p><div class="mx-steps">';
        var buenos = [];
        for (var t = 0; t < xs.length; t++) {
          var val = fx(xs[t]);
          var bien = testa(val);
          if (bien) buenos.push(t);
          h += '<div class="mx-step"><span class="mx-step-lab">' +
            k('x = ' + String(Math.round(xs[t] * 100) / 100)) + '</span>' +
            k('f(x) = ' + String(Math.round(val * 10000) / 10000)) +
            '<span class="mx-mono" style="color:' + (bien ? '#1b5e20' : '#b71c1c') + '">' +
            (bien ? '✔ the Interval Enter' : '✗ the interval does not enter') + '</span></div>';
        }
        h += '</div>';
        /* Extremos */
        var incluye = (v.sg === '<=' || v.sg === '>=');
        if (cortes.length && incluye) {
          h += ok('And because inequality <b> includes the equal </b>, roots are also a solution: ' +
            'in them, the expression is exactly zero.');
        } else if (cortes.length) {
          h += warn('Inequality is <b>strict</b>, so the roots <b>no</b> are solution: ' +
            'in them the expression is zero, and zero is neither strictly greater nor less than zero.');
        }
        if (!buenos.length) {
          h += err('No interval satisfies the inequity: <b> it has no solution </b>.');
        } else if (buenos.length === xs.length && !cortes.length) {
          h += ok('All points meet the inequity: the solution is <b>all</b> ' + k('\\mathbb{R}') + '.');
        }
        /* Dibujo de la parábola */
        var xc = cortes.length ? (cortes[0] + cortes[cortes.length - 1]) / 2 : -bn / (2 * an);
        var rad = cortes.length > 1 ? Math.max(3, (cortes[1] - cortes[0])) : 4;
        var Lp = lienzo({ W: 340, H: 260, xmin: Math.floor(xc - rad - 2), xmax: Math.ceil(xc + rad + 2),
          ymin: -8, ymax: 8 });
        ejes(Lp);
        var d = '';
        for (var xx = Lp.xmin; xx <= Lp.xmax; xx += (Lp.xmax - Lp.xmin) / 160) {
          var yy = fx(xx);
          if (yy < Lp.ymin - 5 || yy > Lp.ymax + 5) { d += ' M '; continue; }
          d += (d === '' || d.slice(-2) === 'M ' ? 'M ' : 'L ') + Lp.X(xx).toFixed(1) + ' ' + Lp.Y(yy).toFixed(1) + ' ';
        }
        Lp.add('<path class="plot-line" d="' + d + '"/>');
        cortes.forEach(function (r) {
          Lp.add('<circle class="plot-vertex' + (incluye ? '-opt' : '') + '" cx="' + Lp.X(r).toFixed(1) +
            '" cy="' + Lp.Y(0).toFixed(1) + '" r="4.5"/>');
        });
        h += '<div class="plot-wrap">' + svg(Lp) + leyenda([
          ['chip-half', 'The Parable ' + k('y = ax^2+bx+c')],
          ['chip-' + (incluye ? 'opt' : 'vertex'), 'Roots, where it is worth zero']
        ]) + '</div>';
        h += info('The graphic reading clarifies everything: solve ' + k('ax^2+bx+c < 0') +
          ' is to ask <b>where the parabola is below the axis</b> ' + k('X') +
          '. And with ' + k('> 0') + 'On top. If you draw the parable, the answer is seen without calculating anything.');
        return h;
      });
  });

  reg('sisune', function (node) {
    build(node, 'Applet · System with an unknown',
      'A system of inequations with an unknown asks that they be fulfilled <b> all at once</b>, ' +
      'so the solution is the <b>intersection</b> of the intervals. ' +
      'Write one per line, with the format <code> sign term coefficient </code>. ' +
      'Example: <code>1 &lt;= 5<br>1 &gt;= -2<br>2 &lt; 8</code>.',
      [{ id: 'S', label: 'System', rows: 4, value: '1 <= 5\n1 >= -2\n2 < 8' }],
      function (v) {
        var lineas = String(v.S).trim().split(/[\n;]+/).map(function (r) { return r.trim(); })
          .filter(function (r) { return r.length; });
        if (!lineas.length) return err('Write at least one inequality.');
        var tramos = [], h = '<div class="mx-steps">';
        var lo = -Infinity, hi = Infinity, loAb = false, hiAb = false;
        for (var i = 0; i < lineas.length; i++) {
          var m = lineas[i].match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
          if (!m) return err('On the line ' + (i + 1) + ' there is no sign of inequality.');
          var a = parseEntry(m[1].trim()), c = parseEntry(m[3].trim());
          if (!a || !c) return err('On the line ' + (i + 1) + ' there is a number that is not understood.');
          var sg = m[2].replace('=<', '<=').replace('=>', '>=');
          if (F.isZero(a)) return err('On the line ' + (i + 1) + ' the coefficient is zero.');
          var q = F.div(c, a), qn = F.num(q), neg = F.num(a) < 0;
          var sgF = neg ? ((sg === '<=') ? '>=' : (sg === '>=') ? '<=' : (sg === '<') ? '>' : '<') : sg;
          var abierto = (sgF === '<' || sgF === '>');
          if (sgF === '<=' || sgF === '<') {
            if (qn < hi || (qn === hi && abierto)) { hi = qn; hiAb = abierto; }
          } else {
            if (qn > lo || (qn === lo && abierto)) { lo = qn; loAb = abierto; }
          }
          h += '<div class="mx-step"><span class="mx-step-lab">' +
            k(F.tex(a) + 'x \\;' + SG[sg] + '\\; ' + F.tex(c)) + '</span>' +
            k('x \\;' + SG[sgF] + '\\; ' + F.tex(q)) +
            (neg ? '<span class="mx-mono" style="color:#ef6c00">inverted sign</span>' : '') + '</div>';
        }
        h += '</div>';
        var vacio = (lo > hi) || (lo === hi && (loAb || hiAb));
        h += '<p><b>Intersection of all intervals:</b></p>';
        if (vacio) {
          h += err('The intersection is <b>empty</b>: there is no value of ' + k('x') +
            ' that it meets all the inequations at once. The system has no solution.');
          return h;
        }
        var izq = (lo === -Infinity) ? '\\left(-\\infty' : (loAb ? '\\left(' : '\\left[') + String(Math.round(lo * 10000) / 10000);
        var der = (hi === Infinity) ? '+\\infty\\right)' : String(Math.round(hi * 10000) / 10000) + (hiAb ? '\\right)' : '\\right]');
        h += kd(izq + ',\\; ' + der);
        /* Recta real */
        var cLo = (lo === -Infinity) ? (hi === Infinity ? -5 : hi - 6) : lo;
        var cHi = (hi === Infinity) ? cLo + 12 : hi;
        var Lz = lienzo({ W: 340, H: 90, xmin: Math.floor(cLo - 2), xmax: Math.ceil(cHi + 2), ymin: -1, ymax: 1 });
        var hh = '';
        for (var xx = Math.ceil(Lz.xmin); xx <= Lz.xmax; xx++) {
          hh += '<line class="plot-tick" x1="' + Lz.X(xx).toFixed(1) + '" y1="' + (Lz.Y(0) - 4) +
            '" x2="' + Lz.X(xx).toFixed(1) + '" y2="' + (Lz.Y(0) + 4) + '"/>';
          if (xx % 2 === 0) {
            hh += '<text class="plot-lab" text-anchor="middle" x="' + Lz.X(xx).toFixed(1) + '" y="' +
              (Lz.Y(0) + 17) + '">' + xx + '</text>';
          }
        }
        hh += '<line class="plot-axis" x1="' + Lz.X(Lz.xmin) + '" y1="' + Lz.Y(0) +
          '" x2="' + Lz.X(Lz.xmax) + '" y2="' + Lz.Y(0) + '"/>';
        var a1 = (lo === -Infinity) ? Lz.xmin : lo, a2 = (hi === Infinity) ? Lz.xmax : hi;
        hh += '<line style="stroke:#2e7d32;stroke-width:5;opacity:.55" x1="' + Lz.X(a1).toFixed(1) +
          '" y1="' + Lz.Y(0) + '" x2="' + Lz.X(a2).toFixed(1) + '" y2="' + Lz.Y(0) + '"/>';
        if (lo !== -Infinity) hh += '<circle cx="' + Lz.X(lo).toFixed(1) + '" cy="' + Lz.Y(0) +
          '" r="5" fill="' + (loAb ? '#fff' : '#c62828') + '" stroke="#c62828" stroke-width="2"/>';
        if (hi !== Infinity) hh += '<circle cx="' + Lz.X(hi).toFixed(1) + '" cy="' + Lz.Y(0) +
          '" r="5" fill="' + (hiAb ? '#fff' : '#c62828') + '" stroke="#c62828" stroke-width="2"/>';
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) +
          leyenda([['chip-region', 'System Solution'], ['chip-vertex', 'Open End'],
            ['chip-opt', 'Closed end']]) + '</div>';
        h += info('Rather than painting what <b>yes</b> is the solution of each ' +
          'inequity and look for what has been painted every time, paint what <b>no</b> it is. ' +
          'The solution is what remains <b>without painting at all</b>, and with five ' +
          'inequalities are much easier to see.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 2 · INECUACIONES LINEALES CON DOS INCÓGNITAS
     ================================================================== */

  reg('semiplano', function (node) {
    build(node, 'Applet · Semi-plane solution',
      FORMATO + '<br>Example of the book: ' + k('2x+y > 3') + ' is written <code>2 1 &gt; 3 </code>. ' +
      'Test also <code>1 -1 &lt;= 0</code> and <code>0 1 &gt;= 2</code>.',
      [{ id: 'I', label: 'Inequalities', type: 'text', value: '2 1 > 3' }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        /* Dos puntos de la recta */
        var an = F.num(p.a), bn = F.num(p.b), cn = F.num(p.c);
        h += '<p><b>Step 1.</b> Draw the line ' + k(texIne(p).replace(SG[p.sg], '=')) + ', ' +
          'dividing the plane into <b>two semiplanes</b>.</p>';
        var Lz = lienzo({ W: 340, H: 300, xmin: -4, xmax: 8, ymin: -4, ymax: 8 });
        ejes(Lz);
        semiplano(Lz, p);
        recta(Lz, p);
        h += '<p><b>Step 2.</b> We take any point that is not on the line and check ' +
          'if the inequation is met. We test with the origin:</p>';
        var vale = F.add(F.mul(p.a, R(0)), F.mul(p.b, R(0)));
        var origenOk = cumple(p, R(0), R(0));
        var enRecta = F.eq(vale, p.c);
        if (enRecta) {
          h += warn('The origin is <b>over</b> the line line, so it\'s no use deciding. ' +
            'Let\'s try another point.');
          var probado = null;
          var cand = [[1, 0], [0, 1], [1, 1], [2, 0], [0, 2], [-1, 0]];
          for (var t = 0; t < cand.length; t++) {
            var xx = R(cand[t][0]), yy = R(cand[t][1]);
            if (!F.eq(F.add(F.mul(p.a, xx), F.mul(p.b, yy)), p.c)) {
              probado = { x: cand[t][0], y: cand[t][1], ok: cumple(p, xx, yy) };
              break;
            }
          }
          if (probado) {
            h += '<p>with the point ' + k('(' + probado.x + ',\\;' + probado.y + ')') + ': ' +
              (probado.ok ? 'the <b>completion</b>' : 'the <b> breach</b>') + '.</p>';
            h += ok('Therefore, the half-plane solution is the ' +
              (probado.ok ? 'contiene' : '<b>no</b> contains') + ' at that point, ' +
              'which is the shading in the drawing.');
          }
        } else {
          h += kd(F.tex(p.a) + '\\cdot 0 + ' + F.tex(p.b) + '\\cdot 0 = 0 \\;' +
            (origenOk ? SG[p.sg] : (p.sg === '<=' || p.sg === '<' ? '\\not' + SG[p.sg] : '\\not' + SG[p.sg])) +
            '\\; ' + F.tex(p.c));
          h += origenOk
            ? ok('The source <b>yes</b> fulfills the inequation, so the half-plane solution is ' +
              'the one that <b> contains </b> the origin: the shading of the drawing.')
            : ok('The origin <b> does not</b> fulfill the inequation, so the half-plane solution is ' +
              '<b>the other</b>: the shadowing of the drawing.');
        }
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', 'Semiplane solution'],
          ['chip-region', p.estricta ? 'Line <b>Discontinue</b>: does not enter' : 'Line <b>continue</b>: yes enter']
        ]) + '</div>';
        h += p.estricta
          ? warn('Inequality is <b>strict</b>, so the line <b> is not</b> part of the ' +
            'solution: the enclosure is <b>open</b>. That\'s why it\'s drawn discontinuously.')
          : ok('Inequality <b> includes the equal </b>, so the line <b> yes </b> is part of ' +
            'the solution: the enclosure is <b>closed</b>. That\'s why it\'s drawn continuous.');
        h += info('The second method of the book, faster when mastering: analyzing the sign ' +
          'of the coefficients. With ' + k('a > 0') + ' and inequality pointing to the right, ' +
          'the semiplane is the one on the right. Just analyze <b>a</b> sign, and it is convenient to choose the positive.');
        return h;
      });
  });

  reg('metodos', function (node) {
    build(node, 'Applet · The two comparative methods',
      'The book gives two ways to decide which half-plane is the solution. Here they apply <b>the two</b> ' +
      'at the same time on the same inequality, so that you check that they match y choose the one you prefer. ' +
      FORMATO,
      [{ id: 'I', label: 'Inequalities', type: 'text', value: '3 -2 >= 6' }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        h += '<table class="ap-tbl"><thead><tr><th>Method</th><th>How it is applied</th><th>Conclusion</th></tr></thead><tbody>';
        /* Método 1 */
        var origenOk = cumple(p, R(0), R(0));
        var enRecta = F.eq(F.add(F.mul(p.a, R(0)), F.mul(p.b, R(0))), p.c);
        var m1 = enRecta ? 'the origin is on the line, you have to prove another point'
          : (origenOk ? 'the semi-plane <b>of origin</b>' : 'the semi-plane <b> contrary to the origin</b>');
        h += '<tr><td><b>1. Try a point</b></td><td>Substitute ' + k('(0,0)') + ' and see if it meets</td><td>' + m1 + '</td></tr>';
        /* Método 2 */
        var an = F.num(p.a), bn = F.num(p.b);
        var haciaMenor = (p.sg === '<=' || p.sg === '<');
        var m2 = '';
        if (Math.abs(an) > 1e-12) {
          var derecha = haciaMenor ? (an < 0) : (an > 0);
          m2 = 'with ' + k('a = ' + F.tex(p.a)) + (an > 0 ? ' positive' : ' negative') +
            ' and inequality ' + k(SG[p.sg]) + ', the half-plane is that of the <b>' +
            (derecha ? 'right' : 'left') + '</b>';
        } else {
          var arriba = haciaMenor ? (bn < 0) : (bn > 0);
          m2 = 'with ' + k('b = ' + F.tex(p.b)) + (bn > 0 ? ' positive' : ' negative') +
            ' and inequality ' + k(SG[p.sg]) + 'The semi-plane is the <b>' +
            (arriba ? 'up' : 'down') + '</b>';
        }
        h += '<tr><td><b>2. Analyse signs</b></td><td>We look at the sign of a coefficient and the sense of inequality</td><td>' + m2 + '</td></tr>';
        h += '</tbody></table>';
        var Lz = lienzo({ W: 340, H: 300, xmin: -4, xmax: 8, ymin: -4, ymax: 8 });
        ejes(Lz); semiplano(Lz, p); recta(Lz, p);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', 'Semiplane solution'],
          ['chip-region', p.estricta ? 'Open border' : 'Closed border']
        ]) + '</div>';
        h += ok('The two methods must coincide <b>always</b>. If in an exercise they give you results ' +
          'you’ve made a mistake in one of the two and it’s worth finding out which one.');
        h += info('Practical recommendation: use the <b>method 1</b> while you learn, because it is ' +
          'it is impossible to make a mistake if you substitute it with care. <b>Method 2</b> is faster, ' +
          'and it is convenient to master it for problems with many restrictions.');
        return h;
      });
  });

  reg('recta', function (node) {
    build(node, 'Applet · Slope and line border',
      'Before drawing half-planes you have to know how to draw the line. This applet shows the line ' +
      k('y = mx + n') + ' along with its slope and angle, and a table of values. ' +
      'Test <code>2</code> and <code>-2</code> as slope, and observe the sign of the angle.',
      [
        { id: 'm', label: 'Pending m', type: 'text', value: '2' },
        { id: 'n', label: 'Sorted n', type: 'text', value: '-2' }
      ],
      function (v) {
        var m = parseEntry(v.m), n = parseEntry(v.n);
        if (!m || !n) return err('The two values must be numbers: integers, decimals with points or fractions.');
        var mn = F.num(m), nn = F.num(n);
        var h = '<div class="mx-flex">' + kd('y = ' + F.tex(m) + 'x ' + (nn < 0 ? '-' : '+') + ' ' +
          F.tex(nn < 0 ? F.neg(n) : n)) + '</div>';
        h += '<p>The line cuts to the axis ' + k('Y') + ' at the point ' + k('(0,\\; ' + F.tex(n) + ')') +
          ', because by doing ' + k('x = 0') + ' gives ' + k('y = n') + '.</p>';
        h += '<p><b>Pending:</b> ' + k('m = ' + F.tex(m)) + '. It means that for every unit that ' +
          'avanza ' + k('x') + ', the ' + k('y') + ' ' + (mn > 0 ? 'rises' : (mn < 0 ? 'falls' : 'does not change')) +
          ' ' + Math.abs(mn) + ' unidad' + (Math.abs(mn) === 1 ? '' : 'es') + '.</p>';
        var ang = Math.atan(mn) * 180 / Math.PI;
        h += kd('\\alpha = \\arctan(' + F.tex(m) + ') \\approx ' + String(Math.round(ang * 100) / 100) + '^\\circ');
        /* Tabla de valores */
        h += '<table class="ap-tbl"><thead><tr><th>' + k('x') + '</th><th>' + k('y = mx+n') + '</th></tr></thead><tbody>';
        for (var i = -2; i <= 3; i++) {
          var y = F.add(F.mul(m, R(i)), n);
          h += '<tr><td>' + i + '</td><td>' + k(F.tex(y)) + '</td></tr>';
        }
        h += '</tbody></table>';
        var Lz = lienzo({ W: 340, H: 300, xmin: -5, xmax: 7, ymin: -6, ymax: 8 });
        ejes(Lz);
        recta(Lz, { a: R(-mn * 1000, 1000), b: R(1), c: n, estricta: false, sg: '<=' });
        for (var q = -2; q <= 3; q++) {
          var yq = mn * q + nn;
          if (yq >= Lz.ymin && yq <= Lz.ymax) {
            Lz.add('<circle class="plot-vertex" cx="' + Lz.X(q).toFixed(1) + '" cy="' + Lz.Y(yq).toFixed(1) + '" r="3.5"/>');
          }
        }
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', 'The Line Line ' + k('y = mx+n')],
          ['chip-vertex', 'Points in the table']
        ]) + '</div>';
        h += info('Two ways to draw a line: with a <b>table of values</b>, which is the most ' +
          'directly, or starting from the point ' + k('(0,n)') + ' and using the <b> slope</b> to advance. ' +
          'The second is faster when the slope is a small integer.');
        h += warn('Watch out for fractional earrings. If ' + k('m = -\\tfrac{4}{3}') +
          ', it is necessary to advance <b>3</b> units in ' + k('x') + ' and come down <b>4</b> on ' + k('y') +
          ', to always fall at whole coordinate points.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 3 · SISTEMAS DE INECUACIONES CON DOS INCÓGNITAS
     ================================================================== */

  reg('region', function (node) {
    build(node, 'Applet · Feasible region',
      FORMATO_SIS + '<br>Examples of the book: <code>1 0 &gt;= 0<br>0 1 &gt;= 0<br>1 1 &lt;= 10<br>1 2 &lt;= 8</code> · ' +
      'the example of aircraft: <code>1 0 &gt;= 0<br>0 1 &gt;= 0<br>1 1 &lt;= 80<br>30 20 &lt;= 1800</code>.',
      [{ id: 'S', label: 'System of inequalities', rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L;
        var h = '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        var V = vertices(L);
        var vac = !noVacia(L);
        var aco = acotada(L);
        var win = ventana(V, 2);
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
          ['chip-region', 'Feasible region'],
          ['chip-half', 'Line Border'],
          ['chip-vertex', 'Vertices']
        ]) + '</div>';
        if (vac) {
          h += err('<b>There is no feasible region.</b> Conditions cannot be satisfied ' +
            'simultaneously: the inequations are inconsistent with each other.');
          return h;
        }
        h += aco
          ? ok('<b>Bounded solution.</b> The points of the feasible region are enclosed by ' +
            'a convex polygon, with ' + V.length + ' vertex' + (V.length === 1 ? '' : 's') + '.')
          : warn('<b>Unbounded solution.</b> The region extends to infinity. ' +
            'It has ' + V.length + ' vertex' + (V.length === 1 ? '' : 's') + ', but it\'s not closed.');
        if (V.length) {
          h += '<table class="ap-tbl"><thead><tr><th>Vertice</th><th>Coordinates</th></tr></thead><tbody>';
          var letras = 'ABCDEFGH';
          V.forEach(function (vv, i) {
            h += '<tr><td>' + (letras[i] || (i + 1)) + '</td><td>' + k(texPunto(vv)) + '</td></tr>';
          });
          h += '</tbody></table>';
        }
        h += info('The three types of solution that can be found, according to the book: ' +
          '<b>bounded</b>, when the region is enclosed by a convex polygon; ' +
          '<b>not bounded</b>, when it extends to infinity; and <b>without solution</b>, when the ' +
          'conditions contradict.');
        h += warn('One could call the region doable, affectionately, <b>corralito</b>. ' +
          'And one important fact: it is a set <b>convex</b>, which means that given two ' +
          'any points in the region, the segment joining them is also inside. ' +
          'Each point “sees” everyone else.');
        return h;
      });
  });

  reg('tiposregion', function (node) {
    build(node, 'Applet · The three types of region',
      'Choose one of the three systems in the book and see the difference. Then change the numbers ' +
      'and you look for the exact point at which a bounded region becomes unbounded, or disappears.',
      [
        { id: 'cual', label: 'Example', type: 'select', value: 'Acotada',
          options: ['Acotada', 'Not bounded', 'No solution', 'A single point', 'A straight line'] }
      ],
      function (v) {
        var sistemas = {
          'Acotada': { s: '1 0 >= 0\n0 1 >= 0\n1 1 <= 10\n1 2 <= 8', t: 'Four restrictions that close each other.' },
          'Not bounded': { s: '1 0 >= 0\n0 1 >= 0\n1 1 >= 6\n1 2 >= 3', t: 'Inequalities point outward: the region grows without limit.' },
          'No solution': { s: '1 1 <= 2\n1 1 >= 8', t: 'Two incompatible conditions: the sum cannot be both less than 2 and greater than 8.' },
          'A single point': { s: '1 0 >= 2\n1 0 <= 2\n0 1 >= 3\n0 1 <= 3', t: 'Four restrictions that squeeze until leaving a single point.' },
          'A straight line': { s: '1 0 >= 0\n1 0 <= 5\n0 1 >= 2\n0 1 <= 2', t: 'The region is reduced to a segment: a boundary case between bounded and degenerated.' }
        };
        var elegido = sistemas[v.cual];
        var p = parseSis(elegido.s);
        var L = p.L;
        var h = '<p>' + elegido.t + '</p>';
        h += '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        var V = vertices(L);
        var vac = !noVacia(L);
        var aco = acotada(L);
        var win = ventana(V, 3);
        var Lz = lienzo({ W: 360, H: 320, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        if (!vac) { if (aco && V.length >= 3) region(Lz, V); else regionRecorte(Lz, L); }
        var clases = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
        L.forEach(function (ine, i) { recta(Lz, ine, clases[i % clases.length]); });
        if (!vac) puntos(Lz, V);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', 'Feasible region'], ['chip-vertex', 'Vertices']
        ]) + '</div>';
        if (vac) h += err('No solution: the intersection is empty.');
        else if (!aco) h += warn('<b>Unbounded region</b>, with ' + V.length + ' vertices.');
        else h += ok('Region <b> bounded</b>, with ' + V.length + ' vertex' + (V.length === 1 ? '' : 's') + '.');
        h += info('The cases <b>a single point</b> and <b>a Line Line</b> they don’t usually appear in books ' +
          'and it is worth seeing: they are the border between the normal and the degenerate. ' +
          'In them linear programming still works, but the response is forced: ' +
          'if there is only one feasible point, that is the optimum without having to calculate anything.');
        return h;
      });
  });

  reg('vertices', function (node) {
    build(node, 'Applet · Determine vertices',
      'The vertices are the cuts between the boundary lines, <b> but not all cuts are ' +
      'vertices</b>: only those who comply <b>all</b> the restrictions. This applet calculates ' +
      'and discard those that are not worth it, explaining why. ' + FORMATO_SIS,
      [{ id: 'S', label: 'System', rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L;
        var h = '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        h += '<p><b>Step 1.</b> We calculate <b>all</b> the cuts between pairs of boundary lines:</p>';
        var todos = [], letras = 'ABCDEFGHIJKL', idx = 0;
        for (var i = 0; i < L.length; i++) {
          for (var j = i + 1; j < L.length; j++) {
            var pt = corte(L[i], L[j]);
            if (!pt) { continue; }
            var falla = -1;
            for (var q = 0; q < L.length; q++) {
              var val = F.add(F.mul(L[q].a, pt.x), F.mul(L[q].b, pt.y));
              var amplio = (L[q].sg === '<=' || L[q].sg === '<') ? F.le(val, L[q].c) : F.le(L[q].c, val);
              if (!amplio) { falla = q; break; }
            }
            todos.push({ p: pt, de: [i + 1, j + 1], falla: falla, nom: letras[idx++] });
          }
        }
        if (!todos.length) return h + err('There is no cut between the lines: they are all parallel.');
        h += '<table class="ap-tbl"><thead><tr><th>Period</th><th>Cut of</th><th>Coordinates</th>' +
          '<th>Is it vertex?</th></tr></thead><tbody>';
        todos.forEach(function (t) {
          var esV = (t.falla < 0);
          h += '<tr' + (esV ? ' class="mx-opt-row"' : '') + '><td>' + t.nom + '</td><td>ecuaciones ' +
            t.de[0] + ' and ' + t.de[1] + '</td><td>' + k(texPunto(t.p)) + '</td><td>' +
            (esV ? '✔ yes' : '✗ no, it violates the restriction ' + (t.falla + 1)) + '</td></tr>';
        });
        h += '</tbody></table>';
        var buenos = todos.filter(function (t) { return t.falla < 0; });
        var malos = todos.filter(function (t) { return t.falla >= 0; });
        h += ok('From the <b>' + todos.length + '</b> calculated cuts, only <b>' + buenos.length +
          '</b> are vertices of the feasible region.');
        if (malos.length) {
          h += warn('The <b>' + malos.length + '</b> are real cuts between two straight lines, ' +
            'but they remain <b>out</b> the region because they violate some of the other restrictions. ' +
            'This is the book’s warning: the vertices are true <b>all</b> the restrictions, ' +
            'not just the two that define them.');
        }
        var V = vertices(L);
        var win = ventana(V, 3);
        var Lz = lienzo({ W: 360, H: 320, xmin: win.xmin, xmax: win.xmax, ymin: win.ymin, ymax: win.ymax });
        ejes(Lz);
        if (acotada(L) && V.length >= 3) region(Lz, V); else regionRecorte(Lz, L);
        var clases = ['plot-line', 'plot-line-2', 'plot-line-3', 'plot-line-4', 'plot-line-5'];
        L.forEach(function (ine, i) { recta(Lz, ine, clases[i % clases.length]); });
        /* Dibujamos todos los cortes, distinguiendo válidos de descartados */
        var hh = '';
        todos.forEach(function (t) {
          var cx = Lz.X(F.num(t.p.x)), cy = Lz.Y(F.num(t.p.y));
          if (cx < 0 || cx > Lz.W || cy < 0 || cy > Lz.H) return;
          hh += '<circle class="' + (t.falla < 0 ? 'plot-vertex-opt' : 'plot-vertex') + '" cx="' +
            cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5"/>';
          hh += '<text class="plot-vlab" x="' + (cx + 7).toFixed(1) + '" y="' + (cy - 5).toFixed(1) +
            '">' + t.nom + '</text>';
        });
        Lz.add(hh);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-region', 'Feasible region'],
          ['chip-opt', 'True Vertices'],
          ['chip-vertex', 'Cuts discarded']
        ]) + '</div>';
        h += info('Practical tip: if you draw the region first, you will see with the naked eye which ' +
          'of the cuts are vertices and you will save checking one by one. Represent ' +
          'graphically saves time; evaluating the function later is more accurate. ' +
          'The best is <b>combine</b> both.');
        return h;
      });
  });

  /* ==================================================================
     6. API PÚBLICA Y ARRANQUE
     ================================================================== */

  window.INE = {
    F: F, R: R, parseEntry: parseEntry, parseIne: parseIne, parseSis: parseSis,
    normal: normal, cumple: cumple, cumpleTodas: cumpleTodas, cumpleTodasAmplio: cumpleTodasAmplio,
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
        node.innerHTML = '<div class="mx-bad ap-err">There is no applet with the key <code>' +
          esc(key) + '</code>. Available keys: <code>' +
          Object.keys(registry).sort().join('</code>, <code>') + '</code>.</div>';
        window.INE.log.push({ clave: key, error: 'non-existent key' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">The applet <code>' + esc(key) +
          '</code> could not be mounted: ' + esc(e.message) + '</div>';
        window.INE.log.push({ clave: key, error: e.message, stack: e.stack });
      }
    }
  }

  window.INE.boot = boot;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  } else {
    setTimeout(boot, 0);
  }
})();
