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
    if (!s.length) return { err: 'Escriu una inequació.' };
    var m = s.match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
    if (!m) {
      return { err: 'Falta el signe de desigualtat. Escriu els dos coeficients, signe i terme: ' +
        'per exemple <code>2 1 &lt;= 8</code> per a ' + esc('2x + y ≤ 8') + '.' };
    }
    var izq = m[1].trim().split(/[\s,]+/).filter(function (c) { return c.length; });
    if (izq.length !== 2) {
      return { err: 'A l\'esquerra del signe van <b>dos</b> coeficients, el de ' +
        'x i el d\'i, separats per un espai. Si una incògnita no apareix, escriviu <code>0</code>.' };
    }
    var a = parseEntry(izq[0]), b = parseEntry(izq[1]), c = parseEntry(m[3].trim());
    if (!a || !b || !c) return { err: 'Algun número no s\'entén. Usa enters, decimals amb punt o fraccions com 3/4.' };
    var sg = m[2].replace('=<', '<=').replace('=>', '>=');
    if (F.isZero(a) && F.isZero(b)) {
      return { err: 'Els dos coeficients són zero, així que no hi ha inequació lineal: queda ' +
        'una comparació entre números.' };
    }
    return { a: a, b: b, c: c, sg: sg, estricta: (sg === '<' || sg === '>') };
  }

  function parseSis(txt) {
    var lineas = String(txt == null ? '' : txt).trim().split(/[\n;]+/)
      .map(function (r) { return r.trim(); })
      .filter(function (r) { return r.length > 0; });
    if (!lineas.length) return { err: 'Escriu almenys una inequació, una per línia.' };
    var res = [];
    for (var i = 0; i < lineas.length; i++) {
      var p = parseIne(lineas[i]);
      if (p.err) return { err: 'En la inequació ' + (i + 1) + ': ' + p.err };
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
      catch (e) { html = err('Error inesperat a l\'applet: ' + e.message); }
      out.innerHTML = html;
      renderTex(out);
    }
    run();
    return { out: out, ctl: ctl, run: run };
  }

  /* Texto de formato, reutilizado en casi todos los applets */
  var FORMATO = 'Escriu cada inequació com <b>dos coeficients, signe i terme</b>: ' +
    'primer el coeficient de ' + k('x') + ', després el ' + k('y') + ', després <code>&lt;=</code>, ' +
    '<code>&gt;=</code>, <code>&lt;</code> o <code>&gt;</code>, i finalment el número. ' +
    'Si una incògnita no apareix, escriviu <code>0</code>.<br>' +
    'Exemples: ' + k('2x+y \\leq 8') + ' s\'escriu <code>2 1 &lt;= 8</code> · ' +
    k('x \\geq 0') + ' s\'escriu <code>1 0 &gt;= 0</code> · ' +
    k('y < 3') + ' s\'escriu <code>0 1 &lt; 3</code>.';

  var FORMATO_SIS = FORMATO + '<br><b>Una inequació per línia.</b>';

  /* ==================================================================
     PARTE 1 · INECUACIONES
     ================================================================== */

  reg('ine1g', function (node) {
    build(node, 'Applet · Inequació de primer grau',
      'Escriu una inequació amb <b>una sola incògnita</b>: coeficient, signe i terme. ' +
      'Per exemple <code>3 &lt;= 9</code> representa ' + k('3x \\leq 9') + '. ' +
      'Prova amb coeficient <b>negatiu</b>, com <code>-3 &lt;= 9</code>, i observa què passa al signe.',
      [
        { id: 'a', label: 'Coeficient de x', type: 'text', value: '3' },
        { id: 'sg', label: 'Signe', type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] },
        { id: 'c', label: 'Terme independent', type: 'text', value: '9' }
      ],
      function (v) {
        var a = parseEntry(v.a), c = parseEntry(v.c);
        if (!a) return err('El coeficient no val. Usa un enter, un decimal amb punt o una fracció.');
        if (!c) return err('El terme independent no val.');
        var h = '<div class="mx-flex">' + kd(F.tex(a) + 'x \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + '</div>';
        if (F.isZero(a)) {
          var cierto = (v.sg === '<=') ? F.le(R(0), c) : (v.sg === '<') ? F.lt(R(0), c)
            : (v.sg === '>=') ? F.le(c, R(0)) : F.lt(c, R(0));
          return h + (cierto
            ? warn('El coeficient és zero, així que la inequació queda ' +
              k('0 \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + ', que és <b>certa</b>. ' +
              'La compleix qualsevol valor de ' + k('x') + ': la solució és tot ' + k('\\mathbb{R}') + '.')
            : err('El coeficient és zero i la inequació queda ' +
              k('0 \\;' + SG[v.sg] + '\\; ' + F.tex(c)) + ', que és <b>falsa</b>. ' +
              'No hi ha cap valor de ' + k('x') + ' que la compleixi.'));
        }
        var q = F.div(c, a);
        var neg = F.num(a) < 0;
        var sgFinal = v.sg;
        if (neg) {
          sgFinal = (v.sg === '<=') ? '>=' : (v.sg === '>=') ? '<=' : (v.sg === '<') ? '>' : '<';
        }
        h += '<p><b>Pas 1.</b> Acomiadaments ' + k('x') + ' dividint entre ' + k(F.tex(a)) + ':</p>';
        h += kd('x \\;' + SG[sgFinal] + '\\; \\frac{' + F.tex(c) + '}{' + F.tex(a) + '} = ' + F.tex(q));
        if (neg) {
          h += warn('<b>Atenció al signe.</b> Com hem dividit entre un número <b>negatiu</b>, ' +
            'la desigualtat ha <b>canviat de sentit</b>: de ' + k(SG[v.sg]) + ' ha passat a ' + k(SG[sgFinal]) + '.');
        } else {
          h += ok('El coeficient és positiu, així que la desigualtat <b>manté</b> el seu sentit.');
        }
        var abierto = (sgFinal === '<' || sgFinal === '>');
        var sol = (sgFinal === '<=' || sgFinal === '<')
          ? '\\left(-\\infty,\\; ' + F.tex(q) + (abierto ? '\\right)' : '\\right]')
          : (abierto ? '\\left(' : '\\left[') + F.tex(q) + ',\\; +\\infty\\right)';
        h += '<p><b>Solució:</b></p>' + kd(sol);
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
          leyenda([['chip-region', 'Interval solució'],
            ['chip-' + (abierto ? 'vertex' : 'opt'), abierto ? 'Extrem <b>obert</b>: no entra' : 'Extrem <b>tancat</b>: sí que entra']]) + '</div>';
        h += info('Regla que cal tenir sempre present: en multiplicar o dividir els dos membres ' +
          'd\'una inequació per un número <b>negatiu</b>, el signe de la desigualtat s\'inverteix. ' +
          'Amb les equacions això no passava, i és l\'error més freqüent en començar el tema.');
        return h;
      });
  });

  reg('ine2g', function (node) {
    build(node, 'Applet · Inequació de segon grau',
      'Escriu els tres coeficients de ' + k('ax^2+bx+c') + ' i tria el signe. L\'applet resol la ' +
      'equació associada, divideix la recta real en intervals i comprova cadascun. ' +
      'Exemples del llibre: <code>1 -1 -2</code> amb ' + k('\\leq 0') + ' <code>1 -2 1</code> amb ' +
      k('\\geq 0') + ' <code>1 2 3</code> amb ' + k('< 0') + ', que no té solució.',
      [
        { id: 'abc', label: 'Coeficients a b c', type: 'text', value: '1 -1 -2' },
        { id: 'sg', label: 'Signe', type: 'select', value: '<=', options: ['<=', '>=', '<', '>'] }
      ],
      function (v) {
        var p = String(v.abc).trim().split(/[\s,]+/).filter(function (s) { return s.length; });
        if (p.length !== 3) return err('Escriu <b>tres</b> coeficients separats per espais: a, b i c.');
        var a = parseEntry(p[0]), b = parseEntry(p[1]), c = parseEntry(p[2]);
        if (!a || !b || !c) return err('Algun coeficient no s\'entén.');
        if (F.isZero(a)) return err('Si ' + k('a = 0') + ' no és de segon grau. Usa l\'applet anterior.');
        var h = '<div class="mx-flex">' + kd(F.tex(a) + 'x^2 ' + (F.num(b) < 0 ? '-' : '+') + ' ' +
          F.tex(F.num(b) < 0 ? F.neg(b) : b) + 'x ' + (F.num(c) < 0 ? '-' : '+') + ' ' +
          F.tex(F.num(c) < 0 ? F.neg(c) : c) + ' \\;' + SG[v.sg] + '\\; 0') + '</div>';
        var an = F.num(a), bn = F.num(b), cn = F.num(c);
        var disc = bn * bn - 4 * an * cn;
        h += '<p><b>Pas 1.</b> Resolem l\'equació associada. Discriminant:</p>';
        h += kd('\\Delta = b^2-4ac = ' + String(Math.round(disc * 10000) / 10000));
        var raices = [];
        if (disc > 1e-12) {
          var r1 = (-bn - Math.sqrt(disc)) / (2 * an), r2 = (-bn + Math.sqrt(disc)) / (2 * an);
          raices = [Math.min(r1, r2), Math.max(r1, r2)];
          h += ok('Hi ha <b>dos</b> arrels: ' + raices.map(function (r) {
            return k('x = ' + String(Math.round(r * 10000) / 10000));
          }).join(' i ') + '. La recta real està dividida en <b>tres</b> intervals.');
        } else if (Math.abs(disc) < 1e-12) {
          raices = [-bn / (2 * an)];
          h += ok('Hi ha <b>una</b> arrel doble: ' + k('x = ' + String(Math.round(raices[0] * 10000) / 10000)) +
            '. La recta real està dividida en <b>dos</b> intervals.');
        } else {
          h += warn('El discriminant és <b>negatiu</b>: no hi ha arrels reals. La paràbola no curta ' +
            'a l\'eix ' + k('X') + ', així que la recta real és un <b>únic</b> interval i signe ' +
            'de l\'expressió és sempre el mateix.');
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
        h += '<p><b>Pas 2.</b> Probamos un punt de cada interval:</p><div class="mx-steps">';
        var buenos = [];
        for (var t = 0; t < xs.length; t++) {
          var val = fx(xs[t]);
          var bien = testa(val);
          if (bien) buenos.push(t);
          h += '<div class="mx-step"><span class="mx-step-lab">' +
            k('x = ' + String(Math.round(xs[t] * 100) / 100)) + '</span>' +
            k('f(x) = ' + String(Math.round(val * 10000) / 10000)) +
            '<span class="mx-mono" style="color:' + (bien ? '#1b5e20' : '#b71c1c') + '">' +
            (bien ? '✔ l\'interval entra' : '✗ l\'interval no entra') + '</span></div>';
        }
        h += '</div>';
        /* Extremos */
        var incluye = (v.sg === '<=' || v.sg === '>=');
        if (cortes.length && incluye) {
          h += ok('I com la desigualtat <b>inclou l\'igual</b>, les arrels també són solució: ' +
            'en elles l\'expressió val exactament zero.');
        } else if (cortes.length) {
          h += warn('La desigualtat és <b>estricta</b>, així que les arrels <b>no</b> són solució: ' +
            'en elles l\'expressió val zero, i zero no és estrictament major ni menor que zero.');
        }
        if (!buenos.length) {
          h += err('Cap interval compleix la inequació: <b>no té solució</b>.');
        } else if (buenos.length === xs.length && !cortes.length) {
          h += ok('Tots els punts compleixen la inequació: la solució és <b>tot</b> ' + k('\\mathbb{R}') + '.');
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
          ['chip-half', 'La paràbola ' + k('y = ax^2+bx+c')],
          ['chip-' + (incluye ? 'opt' : 'vertex'), 'Arrels, on val zero']
        ]) + '</div>';
        h += info('La lectura gràfica ho aclareix tot: resoldre ' + k('ax^2+bx+c < 0') +
          ' és preguntar <b>on la paràbola queda per sota de l\'eix</b> ' + k('X') +
          '. Y amb ' + k('> 0') + ', per damunt. Si dibuixeu la paràbola, la resposta es veu sense calcular res.');
        return h;
      });
  });

  reg('sisune', function (node) {
    build(node, 'Applet · Sistema amb una incògnita',
      'Un sistema d\'inequacions amb una incògnita demana que es compleixin <b>totes alhora</b>, ' +
      'així que la solució és la <b>intersecció</b> dels intervals. ' +
      'Escriu una per línia, amb el format <code>coeficient signe terme</code>. ' +
      'Exemple: <code>1 &lt;= 5<br>1 &gt;= -2<br>2 &lt; 8</code>.',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '1 <= 5\n1 >= -2\n2 < 8' }],
      function (v) {
        var lineas = String(v.S).trim().split(/[\n;]+/).map(function (r) { return r.trim(); })
          .filter(function (r) { return r.length; });
        if (!lineas.length) return err('Escriu almenys una inequació.');
        var tramos = [], h = '<div class="mx-steps">';
        var lo = -Infinity, hi = Infinity, loAb = false, hiAb = false;
        for (var i = 0; i < lineas.length; i++) {
          var m = lineas[i].match(/^(.+?)\s*(<=|>=|=<|=>|<|>)\s*(.+)$/);
          if (!m) return err('A la línia ' + (i + 1) + ' falta el signe de desigualtat.');
          var a = parseEntry(m[1].trim()), c = parseEntry(m[3].trim());
          if (!a || !c) return err('A la línia ' + (i + 1) + ' hi ha un número que no s\'entén.');
          var sg = m[2].replace('=<', '<=').replace('=>', '>=');
          if (F.isZero(a)) return err('A la línia ' + (i + 1) + ' el coeficient és zero.');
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
            (neg ? '<span class="mx-mono" style="color:#ef6c00">signe invertit</span>' : '') + '</div>';
        }
        h += '</div>';
        var vacio = (lo > hi) || (lo === hi && (loAb || hiAb));
        h += '<p><b>Intersecció de tots els intervals:</b></p>';
        if (vacio) {
          h += err('La intersecció és <b>buida</b>: no hi ha cap valor de ' + k('x') +
            ' que compleixi totes les inequacions alhora. El sistema no té solució.');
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
          leyenda([['chip-region', 'Solució del sistema'], ['chip-vertex', 'Extrem obert'],
            ['chip-opt', 'Extrem tancat']]) + '</div>';
        h += info('En lloc de pintar el que <b>sí</b> és solució de cada ' +
          'inequació i buscar el que s\'ha pintat totes les vegades, pinta el que <b>no</b> és. ' +
          'Així la solució és el que ha quedat <b>sense pintar cap vegada</b>, i amb cinc ' +
          'inequacions això és moltíssim més fàcil de veure.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 2 · INECUACIONES LINEALES CON DOS INCÓGNITAS
     ================================================================== */

  reg('semiplano', function (node) {
    build(node, 'Applet · Semiplà solució',
      FORMATO + '<br>Exemple del llibre: ' + k('2x+y > 3') + ' s\'escriu <code>2 1 &gt; 3</code>. ' +
      'Proveu també <code>1 -1 &lt;= 0</code> i <code>0 1 &gt;= 2</code>.',
      [{ id: 'I', label: 'Inequació', type: 'text', value: '2 1 > 3' }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        /* Dos puntos de la recta */
        var an = F.num(p.a), bn = F.num(p.b), cn = F.num(p.c);
        h += '<p><b>Pas 1.</b> Dibuixem la recta ' + k(texIne(p).replace(SG[p.sg], '=')) + ', ' +
          'que divideix el pla en <b>dos semiplans</b>.</p>';
        var Lz = lienzo({ W: 340, H: 300, xmin: -4, xmax: 8, ymin: -4, ymax: 8 });
        ejes(Lz);
        semiplano(Lz, p);
        recta(Lz, p);
        h += '<p><b>Pas 2.</b> Prenem un punt qualsevol que no estigui en la recta i comprovem ' +
          'si compleix la inequació. Probamos amb l\'origen:</p>';
        var vale = F.add(F.mul(p.a, R(0)), F.mul(p.b, R(0)));
        var origenOk = cumple(p, R(0), R(0));
        var enRecta = F.eq(vale, p.c);
        if (enRecta) {
          h += warn('L\'origen està <b>sobre</b> la recta, de manera que no serveix per a decidir. ' +
            'Probamos amb un altre punt.');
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
            h += '<p>Amb el punt ' + k('(' + probado.x + ',\\;' + probado.y + ')') + ': ' +
              (probado.ok ? 'la <b>compleix</b>' : 'la <b>incompleix</b>') + '.</p>';
            h += ok('Per tant el semiplà solució és el que ' +
              (probado.ok ? 'contiene' : '<b>no</b> conté') + ' a aquest punt, ' +
              'que és l\'ombreig en el dibuix.');
          }
        } else {
          h += kd(F.tex(p.a) + '\\cdot 0 + ' + F.tex(p.b) + '\\cdot 0 = 0 \\;' +
            (origenOk ? SG[p.sg] : (p.sg === '<=' || p.sg === '<' ? '\\not' + SG[p.sg] : '\\not' + SG[p.sg])) +
            '\\; ' + F.tex(p.c));
          h += origenOk
            ? ok('L\'origen <b>sí</b> compleix la inequació, de manera que el semiplà solució és ' +
              'el que <b>conté</b> a l\'origen: l\'ombreig del dibuix.')
            : ok('L\'origen <b>no</b> compleix la inequació, de manera que el semiplà solució és ' +
              '<b>l\'altre</b>: l\'ombreig del dibuix.');
        }
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', 'Semiplà solució'],
          ['chip-region', p.estricta ? 'Recta <b>discontinua</b>: no entra' : 'Recta <b>continua</b>: sí que entra']
        ]) + '</div>';
        h += p.estricta
          ? warn('La desigualtat és <b>estricta</b>, així que la recta <b>no</b> forma part de la ' +
            'solució: el recinte és <b>obert</b>. Per això es dibuixa discontínua.')
          : ok('La desigualtat <b>inclou l\'igual</b>, així que la recta <b>sí</b> forma part de ' +
            'la solució: el recinte és <b>tancat</b>. Per això es dibuixa contínua.');
        h += info('El segon mètode del llibre, més ràpid quan es domina: analitzar el signe ' +
          'dels coeficients. Amb ' + k('a > 0') + ' i la desigualtat apuntant a la dreta, ' +
          'el semiplà és el de la dreta. Heu d\'analitzar <b>un</b> signe, i haureu d\'escollir el positiu.');
        return h;
      });
  });

  reg('metodos', function (node) {
    build(node, 'Applet · Els dos mètodes comparats',
      'El llibre dóna dues formes de decidir quin semiplà és la solució. Aquí s\'apliquen <b>les dues</b> ' +
      'alhora sobre la mateixa inequació, perquè comprovis que coincideixen i triïs la que prefereixis. ' +
      FORMATO,
      [{ id: 'I', label: 'Inequació', type: 'text', value: '3 -2 >= 6' }],
      function (v) {
        var p = parseIne(v.I);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texIne(p)) + '</div>';
        h += '<table class="ap-tbl"><thead><tr><th>Mètode</th><th>Com s\'aplica</th><th>Conclusió</th></tr></thead><tbody>';
        /* Método 1 */
        var origenOk = cumple(p, R(0), R(0));
        var enRecta = F.eq(F.add(F.mul(p.a, R(0)), F.mul(p.b, R(0))), p.c);
        var m1 = enRecta ? 'l\'origen està en la recta, cal provar un altre punt'
          : (origenOk ? 'el semiplà <b>de l\'origen</b>' : 'el semiplà <b>contrari a l\'origen</b>');
        h += '<tr><td><b>1. Prova un punt</b></td><td>Substituïm ' + k('(0,0)') + ' i veiem si compleix</td><td>' + m1 + '</td></tr>';
        /* Método 2 */
        var an = F.num(p.a), bn = F.num(p.b);
        var haciaMenor = (p.sg === '<=' || p.sg === '<');
        var m2 = '';
        if (Math.abs(an) > 1e-12) {
          var derecha = haciaMenor ? (an < 0) : (an > 0);
          m2 = 'amb ' + k('a = ' + F.tex(p.a)) + (an > 0 ? ' positiu' : ' negatiu') +
            ' i desigualtat ' + k(SG[p.sg]) + ', el semiplà és el de la <b>' +
            (derecha ? 'dreta' : 'esquerra') + '</b>';
        } else {
          var arriba = haciaMenor ? (bn < 0) : (bn > 0);
          m2 = 'amb ' + k('b = ' + F.tex(p.b)) + (bn > 0 ? ' positiu' : ' negatiu') +
            ' i desigualtat ' + k(SG[p.sg]) + ', el semiplà és el de <b>' +
            (arriba ? 'amunt' : 'avall') + '</b>';
        }
        h += '<tr><td><b>2. Analitza els signes</b></td><td>Mirem el signe d\'un coeficient i el sentit de la desigualtat</td><td>' + m2 + '</td></tr>';
        h += '</tbody></table>';
        var Lz = lienzo({ W: 340, H: 300, xmin: -4, xmax: 8, ymin: -4, ymax: 8 });
        ejes(Lz); semiplano(Lz, p); recta(Lz, p);
        h += '<div class="plot-wrap">' + svg(Lz) + leyenda([
          ['chip-half', 'Semiplà solució'],
          ['chip-region', p.estricta ? 'Frontera oberta' : 'Frontera tancada']
        ]) + '</div>';
        h += ok('Els dos mètodes han de coincidir <b>sempre</b>. Si en un exercici us donen resultats ' +
          'diferents, has comès un error en un dels dos i val la pena esbrinar en quin.');
        h += info('Recomanació pràctica: usa el <b>mètode 1</b> mentre apreneu, perquè és ' +
          'impossible equivocar-se si se substitueix amb cura. El <b>mètode 2</b> és més ràpid, ' +
          'i convé dominar-lo per als problemes amb moltes restriccions.');
        return h;
      });
  });

  reg('recta', function (node) {
    build(node, 'Applet · Pendent i recta frontera',
      'Abans de dibuixar semiplans cal saber dibuixar la recta. Aquest applet mostra la recta ' +
      k('y = mx + n') + ' juntament amb el seu pendent i el seu angle, i una taula de valors. ' +
      'Prova <code>2</code> i <code>-2</code> com a pendent, i observa el signe de l\'angle.',
      [
        { id: 'm', label: 'Pendent m', type: 'text', value: '2' },
        { id: 'n', label: 'Ordenada n', type: 'text', value: '-2' }
      ],
      function (v) {
        var m = parseEntry(v.m), n = parseEntry(v.n);
        if (!m || !n) return err('Els dos valors han de ser nombres: sencers, decimals amb punt o fraccions.');
        var mn = F.num(m), nn = F.num(n);
        var h = '<div class="mx-flex">' + kd('y = ' + F.tex(m) + 'x ' + (nn < 0 ? '-' : '+') + ' ' +
          F.tex(nn < 0 ? F.neg(n) : n)) + '</div>';
        h += '<p>La recta curta a l\'eix ' + k('Y') + ' en el punt ' + k('(0,\\; ' + F.tex(n) + ')') +
          ', perquè en fer ' + k('x = 0') + ' queda ' + k('y = n') + '.</p>';
        h += '<p><b>Pendent:</b> ' + k('m = ' + F.tex(m)) + '. Significa que per cada unitat que ' +
          'avanza ' + k('x') + ', la ' + k('y') + ' ' + (mn > 0 ? 'puja' : (mn < 0 ? 'baixa' : 'no canvia')) +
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
          ['chip-half', 'La recta ' + k('y = mx+n')],
          ['chip-vertex', 'Punts de la taula']
        ]) + '</div>';
        h += info('Dues formes de dibuixar una recta: amb una <b>taula de valors</b>, que és el més ' +
          'directe, o partint del punt ' + k('(0,n)') + ' i usant la <b>pendent</b> per a avançar. ' +
          'La segona és més ràpida quan el pendent és un enter petit.');
        h += warn('Cura amb els pendents fraccionaris. Si ' + k('m = -\\tfrac{4}{3}') +
          ', conveniu a <b>3</b> unitats a ' + k('x') + ' i baixar <b>4</b> en ' + k('y') +
          ', per caure sempre en punts de coordenades senceres.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 3 · SISTEMAS DE INECUACIONES CON DOS INCÓGNITAS
     ================================================================== */

  reg('region', function (node) {
    build(node, 'Applet · Regió factible',
      FORMATO_SIS + '<br>Exemples del llibre: <code>1 0 &gt;= 0<br>0 1 &gt;= 0<br>1 1 &lt;= 10<br>1 2 &lt;= 8</code> · ' +
      'la de l\'exemple dels avions: <code>1 0 &gt;= 0<br>0 1 &gt;= 0<br>1 1 &lt;= 80<br>30 20 &lt;= 1800</code>.',
      [{ id: 'S', label: 'Sistema d\'inequacions', rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' }],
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
          ['chip-region', 'Regió factible'],
          ['chip-half', 'Reptes frontera'],
          ['chip-vertex', 'Vèrtexs']
        ]) + '</div>';
        if (vac) {
          h += err('<b>No existeix regió factible.</b> Les condicions no poden satisfer-se ' +
            'simultàniament: les inequacions són inconsistents entre si.');
          return h;
        }
        h += aco
          ? ok('<b>Solució acotada.</b> Els punts de la regió factible estan tancats per ' +
            'un polígon convex, amb ' + V.length + ' vèrtex' + (V.length === 1 ? '' : 's') + '.')
          : warn('<b>Solució no acotada.</b> La regió s\'estén fins a l\'infinit. ' +
            'Té ' + V.length + ' vèrtex' + (V.length === 1 ? '' : 's') + ', però no està tancada.');
        if (V.length) {
          h += '<table class="ap-tbl"><thead><tr><th>Vértice</th><th>Coordenades</th></tr></thead><tbody>';
          var letras = 'ABCDEFGH';
          V.forEach(function (vv, i) {
            h += '<tr><td>' + (letras[i] || (i + 1)) + '</td><td>' + k(texPunto(vv)) + '</td></tr>';
          });
          h += '</tbody></table>';
        }
        h += info('Els tres tipus de solució que es poden trobar, segons el llibre: ' +
          '<b>acotada</b>, quan la regió queda tancada per un polígon convex; ' +
          '<b>no fitada</b>, quan s\'estén a l\'infinit; i <b>sense solució</b>, quan les ' +
          'condicions es contradiuen.');
        h += warn('Es podria cridar a la regió factible, afectuosament, <b>corralit</b>. ' +
          'I una dada important: és un conjunt <b>convex</b>, el qual significa que donats dos ' +
          'punts qualssevol de la regió, el segment que els uneix està també dins. ' +
          'Cada punt «veig» a tots els altres.');
        return h;
      });
  });

  reg('tiposregion', function (node) {
    build(node, 'Applet · Els tres tipus de regió',
      'Tria un dels tres sistemes del llibre i observa la diferència. Després modifica els números ' +
      'i cerca tu el punt exacte en el qual una regió fitada es torna no fitada, o desapareix.',
      [
        { id: 'cual', label: 'Exemple', type: 'select', value: 'Acotada',
          options: ['Acotada', 'No acotada', 'Sense solució', 'Un sol punt', 'Una recta'] }
      ],
      function (v) {
        var sistemas = {
          'Acotada': { s: '1 0 >= 0\n0 1 >= 0\n1 1 <= 10\n1 2 <= 8', t: 'Quatre restriccions que es tanquen entre si.' },
          'No acotada': { s: '1 0 >= 0\n0 1 >= 0\n1 1 >= 6\n1 2 >= 3', t: 'Les desigualtats apunten cap a fora: la regió creix sense límit.' },
          'Sense solució': { s: '1 1 <= 2\n1 1 >= 8', t: 'Dues condicions incompatibles: la suma no pot ser alhora menor que 2 i major que 8.' },
          'Un sol punt': { s: '1 0 >= 2\n1 0 <= 2\n0 1 >= 3\n0 1 <= 3', t: 'Quatre restriccions que estrenyen fins a deixar un únic punt.' },
          'Una recta': { s: '1 0 >= 0\n1 0 <= 5\n0 1 >= 2\n0 1 <= 2', t: 'La regió es redueix a un segment: un cas límit entre acotada i degenerada.' }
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
          ['chip-region', 'Regió factible'], ['chip-vertex', 'Vèrtexs']
        ]) + '</div>';
        if (vac) h += err('Sense solució: la intersecció és buida.');
        else if (!aco) h += warn('Regió <b>no acotada</b>, amb ' + V.length + ' vèrtexs.');
        else h += ok('Regió <b>acotada</b>, amb ' + V.length + ' vèrtex' + (V.length === 1 ? '' : 's') + '.');
        h += info('Els casos <b>un sol punt</b> i <b>una recta</b> no solen aparèixer en els llibres, ' +
          'i val la pena veure\'ls: són la frontera entre el normal i el degenerat. ' +
          'En ells la programació lineal continua funcionant, però la resposta és forçada: ' +
          'si hi ha un únic punt factible, aquest és l\'òptim sense necessitat de calcular res.');
        return h;
      });
  });

  reg('vertices', function (node) {
    build(node, 'Applet · Determinar els vèrtexs',
      'Els vèrtexs són els talls entre les rectes frontera, <b>però no tots els talls són ' +
      'vèrtexs</b>: només els que compleixen <b>totes</b> les restriccions. Aquest applet els calcula ' +
      'tots i descarta els que no valen, explicant per què. ' + FORMATO_SIS,
      [{ id: 'S', label: 'Sistema', rows: 6, value: '1 0 >= 0\n0 1 >= 0\n1 1 <= 80\n30 20 <= 1800' }],
      function (v) {
        var p = parseSis(v.S);
        if (p.err) return err(p.err);
        var L = p.L;
        var h = '<div class="mx-flex">' + kd(texSis(L)) + '</div>';
        h += '<p><b>Pas 1.</b> Calculem <b>tots</b> els talls entre parelles de rectes frontera:</p>';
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
        if (!todos.length) return h + err('No hi ha cap tall entre les rectes: són totes paral·leles.');
        h += '<table class="ap-tbl"><thead><tr><th>Punt</th><th>Tall de</th><th>Coordenades</th>' +
          '<th>És vèrtex?</th></tr></thead><tbody>';
        todos.forEach(function (t) {
          var esV = (t.falla < 0);
          h += '<tr' + (esV ? ' class="mx-opt-row"' : '') + '><td>' + t.nom + '</td><td>ecuaciones ' +
            t.de[0] + ' i ' + t.de[1] + '</td><td>' + k(texPunto(t.p)) + '</td><td>' +
            (esV ? '\u2714 s\u00ed' : '✗ no, incompleix la restricció ' + (t.falla + 1)) + '</td></tr>';
        });
        h += '</tbody></table>';
        var buenos = todos.filter(function (t) { return t.falla < 0; });
        var malos = todos.filter(function (t) { return t.falla >= 0; });
        h += ok('Dels <b>' + todos.length + '</b> corts calculades, només <b>' + buenos.length +
          '</b> són vèrtexs de la regió factible.');
        if (malos.length) {
          h += warn('Els <b>' + malos.length + '</b> descartats són corts reals entre dues rectes, ' +
            'però queden <b>fos</b> de la regió perquè incompleixen alguna de les altres restriccions. ' +
            'Aquest és justament l\'avís del llibre: els vèrtexs compleixen <b>totes</b> les restriccions, ' +
            'no sols les dues que els defineixen.');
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
          ['chip-region', 'Regió factible'],
          ['chip-opt', 'Vèrtexs veritables'],
          ['chip-vertex', 'Corts descartades']
        ]) + '</div>';
        h += info('Truc pràctic: si dibuixeu primer la regió, veureu a ull nu quins ' +
          'dels talls són vèrtexs i t\'estalviaràs comprovar d\'un en un. Representa ' +
          'gràficament estalvia temps; avaluar després la funció és més precís. ' +
          'El millor és <b>combinar</b> ambdues coses.');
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
        node.innerHTML = '<div class="mx-bad ap-err">No existeix cap applet amb la clau <code>' +
          esc(key) + '</code>. Claus disponibles: <code>' +
          Object.keys(registry).sort().join('</code>, <code>') + '</code>.</div>';
        window.INE.log.push({ clave: key, error: 'clau inexistent' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">L\'applet <code>' + esc(key) +
          '</code> no ha pogut muntar-se: ' + esc(e.message) + '</div>';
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
