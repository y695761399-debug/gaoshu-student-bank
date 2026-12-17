/* 高等数学题库 · 可拖动交互函数图 / 几何图
 * 用法：window.GAOSHU_INTERACTIVE.mount(container, spec)
 * 支持：curves / paramCurves / areas / points / params / vlines / hlines / segments / polygons / circles / texts
 * 纯 SVG，无外部依赖。
 */
(function () {
  'use strict';

  const W = 720, H = 400;
  const PAD = { left: 54, right: 18, top: 20, bottom: 66 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const PALETTE = ['#1e5c58', '#9a3f2d', '#285586', '#b07d2b', '#6b4ca0', '#6b7473'];

  function fmt(v) {
    if (!isFinite(v)) return '—';
    const r = Math.round(v * 1000) / 1000;
    return String(r);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function niceStep(range, target) {
    const raw = range / Math.max(1, target);
    const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const n = raw / p;
    let m;
    if (n < 1.5) m = 1;
    else if (n < 3) m = 2;
    else if (n < 7) m = 5;
    else m = 10;
    return m * p;
  }
  function compileExpr(expr, paramKeys, varName) {
    if (typeof expr === 'number') {
      return function () { return expr; };
    }
    const vn = varName || 'x';
    try {
      const fn = new Function(vn, ...paramKeys, 'pi', 'e',
        'with (Math) { return (' + expr + '); }');
      return function (v, params) {
        try {
          const args = [v];
          for (let i = 0; i < paramKeys.length; i++) args.push(params[paramKeys[i]]);
          args.push(Math.PI, Math.E);
          const r = fn.apply(null, args);
          return (typeof r === 'number' && isFinite(r)) ? r : null;
        } catch (e) { return null; }
      };
    } catch (e) {
      console.error('igraph compile expr failed:', expr, e);
      return function () { return null; };
    }
  }

  function mount(container, spec) {
    if (!container || !spec) return function () {};
    const uid = 'ig' + Math.random().toString(36).slice(2, 8);
    const xMin = spec.xRange[0], xMax = spec.xRange[1];
    const yMin = spec.yRange[0], yMax = spec.yRange[1];
    const xSpan = xMax - xMin, ySpan = yMax - yMin;

    const paramSpecs = spec.params || [];
    const paramKeys = paramSpecs.map(function (p) { return p.key; });
    const defaults = {};
    const params = {};
    paramSpecs.forEach(function (p) { defaults[p.key] = p.value; params[p.key] = p.value; });

    function compileVal(expr, varName) { return compileExpr(expr, paramKeys, varName || 'x'); }

    const curves = (spec.curves || []).map(function (c, i) {
      return {
        spec: c,
        fn: compileExpr(c.expr, paramKeys, 'x'),
        color: c.color || PALETTE[i % PALETTE.length],
        dash: c.dash || false,
        width: c.width || 2.6
      };
    });
    const paramCurves = (spec.paramCurves || []).map(function (c, i) {
      const tr = c.tRange || [0, 1];
      return {
        spec: c,
        fx: compileExpr(c.xExpr, paramKeys, 't'),
        fy: compileExpr(c.yExpr, paramKeys, 't'),
        t0: tr[0],
        t1: tr[1],
        color: c.color || PALETTE[(i + 1) % PALETTE.length],
        dash: c.dash || false,
        width: c.width || 2.4
      };
    });
    const areas = (spec.areas || []).map(function (a) {
      return {
        spec: a,
        upper: compileExpr(a.upper, paramKeys, 'x'),
        lower: compileExpr(a.lower, paramKeys, 'x'),
        color: a.color || '#9a3f2d'
      };
    });
    function compilePair(pair) {
      return [compileVal(pair[0], 'x'), compileVal(pair[1], 'x')];
    }
    const segments = (spec.segments || []).map(function (s) {
      return {
        spec: s,
        from: compilePair(s.from),
        to: compilePair(s.to),
        labelAt: s.labelAt ? compilePair(s.labelAt) : null,
        color: s.color || '#285586',
        arrow: !!s.arrow,
        dash: s.dash || false,
        width: s.width || 1.8
      };
    });
    const polygons = (spec.polygons || []).map(function (p) {
      return {
        spec: p,
        points: (p.points || []).map(compilePair),
        labelAt: p.labelAt ? compilePair(p.labelAt) : null,
        color: p.color || '#285586'
      };
    });
    const circles = (spec.circles || []).map(function (c) {
      return {
        spec: c,
        center: compilePair(c.center),
        r: typeof c.r === 'number' ? function () { return c.r; } : compileVal(c.r, 'x'),
        labelAt: c.labelAt ? compilePair(c.labelAt) : null,
        color: c.color || '#285586'
      };
    });
    const texts = (spec.texts || []).map(function (t) {
      return {
        spec: t,
        at: compilePair(t.at),
        color: t.color || '#3d4a4e'
      };
    });

    function evalEndpoint(v) {
      if (typeof v === 'string') {
        if (Object.prototype.hasOwnProperty.call(params, v)) return params[v];
        const n = parseFloat(v);
        return isFinite(n) ? n : 0;
      }
      return Number(v) || 0;
    }
    const initPoints = (spec.points || []).map(function (p) {
      if (typeof p.paramCurve === 'number' && paramCurves[p.paramCurve]) {
        const c = paramCurves[p.paramCurve];
        let t = typeof p.t === 'number' ? p.t : ((p.tParam && Object.prototype.hasOwnProperty.call(params, p.tParam)) ? params[p.tParam] : (c.t0 + c.t1) / 2);
        return { spec: p, x: 0, t: t };
      }
      return { spec: p, x: (typeof p.x === 'number' ? p.x : 0), t: 0 };
    });
    const points = initPoints.map(function (p) { return { spec: p.spec, x: p.x, t: p.t }; });

    function px(x) { return PAD.left + (x - xMin) / xSpan * plotW; }
    function py(y) { return PAD.top + (yMax - y) / ySpan * plotH; }
    function invX(pxv) { return xMin + (pxv - PAD.left) / plotW * xSpan; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function pcOf(p) {
      if (typeof p.spec.paramCurve === 'number') return paramCurves[p.spec.paramCurve] || null;
      return null;
    }
    function pointT(p) {
      if (p.spec.tParam && Object.prototype.hasOwnProperty.call(params, p.spec.tParam)) return params[p.spec.tParam];
      return p.t;
    }
    function pointX(p) {
      const pc = pcOf(p);
      if (pc) { const t = pointT(p); return pc.fx(t, params); }
      if (p.spec.xParam && Object.prototype.hasOwnProperty.call(params, p.spec.xParam)) {
        return params[p.spec.xParam];
      }
      return p.x;
    }
    function pointY(p) {
      const pc = pcOf(p);
      if (pc) { const t = pointT(p); return pc.fy(t, params); }
      if (typeof p.spec.y === 'number') return p.spec.y;
      const c = curves[p.spec.curve || 0];
      if (!c) return null;
      return c.fn(pointX(p), params);
    }
    function pointColor(p) {
      const pc = pcOf(p);
      if (pc) return p.spec.color || pc.color;
      if (p.spec.color) return p.spec.color;
      const c = curves[p.spec.curve || 0];
      return c ? c.color : '#1e5c58';
    }
    function pointIsDraggable(p) { return p.spec.draggable !== false; }

    // static SVG skeleton
    const clipId = uid + '-clip';
    let staticParts = [];
    staticParts.push('<defs><clipPath id="' + clipId + '"><rect x="' + PAD.left + '" y="' + PAD.top + '" width="' + plotW + '" height="' + plotH + '"/></clipPath></defs>');
    staticParts.push('<rect x="' + PAD.left + '" y="' + PAD.top + '" width="' + plotW + '" height="' + plotH + '" fill="#fffdf8" stroke="#ddd4c4"/>');
    const gx = niceStep(xSpan, 8), gy = niceStep(ySpan, 6);
    let grid = '';
    for (let gxv = Math.ceil(xMin / gx) * gx; gxv <= xMax + 1e-9; gxv += gx) {
      const x = px(gxv);
      grid += '<line x1="' + x.toFixed(1) + '" y1="' + PAD.top + '" x2="' + x.toFixed(1) + '" y2="' + (PAD.top + plotH) + '" stroke="#ece5d8" stroke-width="1"/>';
    }
    for (let gyv = Math.ceil(yMin / gy) * gy; gyv <= yMax + 1e-9; gyv += gy) {
      const y = py(gyv);
      grid += '<line x1="' + PAD.left + '" y1="' + y.toFixed(1) + '" x2="' + (PAD.left + plotW) + '" y2="' + y.toFixed(1) + '" stroke="#ece5d8" stroke-width="1"/>';
    }
    staticParts.push('<g clip-path="url(#' + clipId + ')">' + grid + '</g>');
    let axes = '';
    if (yMin <= 0 && yMax >= 0) {
      const y0 = py(0);
      axes += '<line x1="' + PAD.left + '" y1="' + y0 + '" x2="' + (PAD.left + plotW) + '" y2="' + y0 + '" stroke="#8c908c" stroke-width="1.5"/>';
      axes += '<path d="M ' + (PAD.left + plotW) + ' ' + y0 + ' l -8 -3.5 v 7 z" fill="#8c908c"/>';
      axes += '<text x="' + (PAD.left + plotW - 4) + '" y="' + (y0 + 15) + '" text-anchor="end" font-size="11" fill="#6b7473">x</text>';
    }
    if (xMin <= 0 && xMax >= 0) {
      const x0 = px(0);
      axes += '<line x1="' + x0 + '" y1="' + PAD.top + '" x2="' + x0 + '" y2="' + (PAD.top + plotH) + '" stroke="#8c908c" stroke-width="1.5"/>';
      axes += '<path d="M ' + x0 + ' ' + PAD.top + ' l -3.5 8 h 7 z" fill="#8c908c"/>';
      axes += '<text x="' + (x0 - 10) + '" y="' + (PAD.top + 12) + '" text-anchor="end" font-size="11" fill="#6b7473">y</text>';
    }
    for (let tx = Math.ceil(xMin / gx) * gx; tx <= xMax + 1e-9; tx += gx) {
      if (Math.abs(tx) < 1e-9) continue;
      const x = px(tx);
      axes += '<line x1="' + x + '" y1="' + (PAD.top + plotH) + '" x2="' + x + '" y2="' + (PAD.top + plotH + 4) + '" stroke="#8c908c" stroke-width="1"/>';
      axes += '<text x="' + x + '" y="' + (PAD.top + plotH + 16) + '" text-anchor="middle" font-size="10" fill="#6b7473">' + fmt(tx) + '</text>';
    }
    for (let ty = Math.ceil(yMin / gy) * gy; ty <= yMax + 1e-9; ty += gy) {
      if (Math.abs(ty) < 1e-9) continue;
      const y = py(ty);
      axes += '<line x1="' + (PAD.left - 4) + '" y1="' + y + '" x2="' + PAD.left + '" y2="' + y + '" stroke="#8c908c" stroke-width="1"/>';
      axes += '<text x="' + (PAD.left - 7) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="10" fill="#6b7473">' + fmt(ty) + '</text>';
    }
    staticParts.push('<g>' + axes + '</g>');

    const interactiveHint = paramSpecs.length ? '拖动图中的圆点或下方滑块' : '拖动图中的圆点';
    container.innerHTML =
      '<div class="ig-card">' +
        '<div class="ig-head"><span class="ig-badge">可拖动交互图</span><span class="ig-sub">' + interactiveHint + '</span></div>' +
        '<div class="ig-canvas-wrap"><svg class="ig-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="交互图：' + esc(spec.caption || '') + '" xmlns="http://www.w3.org/2000/svg">' +
          staticParts.join('') +
          '<g class="ig-areas"></g><g class="ig-lines"></g><g class="ig-curves"></g><g class="ig-shapes"></g><g class="ig-points"></g><g class="ig-texts"></g>' +
        '</svg></div>' +
        '<div class="ig-controls"></div>' +
        '<div class="ig-readout"></div>' +
        '<div class="ig-legend"></div>' +
        (spec.caption ? '<p class="ig-caption">' + esc(spec.caption) + '</p>' : '') +
        '<div class="ig-hint">提示：' + (paramSpecs.length ? '拖动圆点或下方滑块' : '拖动图中的圆点') + '即可观察图像变化；本地 Obsidian 版为静态光滑 SVG 图。</div>' +
      '</div>';

    const svg = container.querySelector('.ig-svg');
    const areasG = container.querySelector('.ig-areas');
    const linesG = container.querySelector('.ig-lines');
    const curvesG = container.querySelector('.ig-curves');
    const shapesG = container.querySelector('.ig-shapes');
    const pointsG = container.querySelector('.ig-points');
    const textsG = container.querySelector('.ig-texts');
    const controlsEl = container.querySelector('.ig-controls');
    const readoutEl = container.querySelector('.ig-readout');
    const legendEl = container.querySelector('.ig-legend');

    // controls
    let controlsHtml = '';
    paramSpecs.forEach(function (p) {
      const id = uid + '-p-' + p.key;
      controlsHtml += '<label class="ig-param" for="' + id + '"><span class="ig-param-name">' + esc(p.label) + '</span>' +
        '<input type="range" id="' + id + '" data-param="' + esc(p.key) + '" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 0.1) + '" value="' + p.value + '">' +
        '<output class="ig-param-val" data-out="' + esc(p.key) + '">' + fmt(p.value) + '</output></label>';
    });
    controlsHtml += '<button type="button" class="btn ig-reset">重置</button>';
    controlsEl.innerHTML = controlsHtml;

    // legend
    let legendHtml = '';
    curves.forEach(function (c, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + c.color + '"></i>' + esc(c.spec.label || ('曲线' + (i + 1))) + '</span>';
    });
    paramCurves.forEach(function (c, i) {
      legendHtml += '<span class="ig-legend-item"><i style="background:' + c.color + '"></i>' + esc(c.spec.label || ('曲线' + (i + 1))) + '</span>';
    });
    areas.forEach(function (a) {
      legendHtml += '<span class="ig-legend-item"><i class="area" style="background:' + a.color + '"></i>' + esc((a.spec.label || 'S') + '（阴影面积）') + '</span>';
    });
    legendEl.innerHTML = legendHtml;

    function curvePath(c) {
      const n = 360;
      let d = '', pen = false, prevY = null;
      for (let i = 0; i < n; i++) {
        const x = xMin + xSpan * i / (n - 1);
        const y = c.fn(x, params);
        if (y === null) { pen = false; prevY = null; continue; }
        if (pen && prevY !== null && Math.abs(y - prevY) > ySpan * 1.8) {
          pen = false;
        }
        const X = px(x), Y = py(y);
        if (!pen) { d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1); pen = true; }
        else { d += 'L' + X.toFixed(1) + ' ' + Y.toFixed(1); }
        prevY = y;
      }
      return d;
    }
    function paramCurvePath(c) {
      const n = c.spec.samples || 480;
      let d = '', pen = false, prevX = null, prevY = null;
      for (let i = 0; i <= n; i++) {
        const t = c.t0 + (c.t1 - c.t0) * i / n;
        const x = c.fx(t, params), y = c.fy(t, params);
        if (x === null || y === null) { pen = false; prevX = null; prevY = null; continue; }
        if (pen && prevX !== null && (Math.abs(x - prevX) > xSpan * 2.5 || Math.abs(y - prevY) > ySpan * 2.5)) pen = false;
        const X = px(x), Y = py(y);
        if (!pen) { d += 'M' + X.toFixed(1) + ' ' + Y.toFixed(1); pen = true; }
        else { d += 'L' + X.toFixed(1) + ' ' + Y.toFixed(1); }
        prevX = x; prevY = y;
      }
      return d;
    }
    function areaGeometry(a) {
      let from = evalEndpoint(a.spec.from), to = evalEndpoint(a.spec.to);
      if (to < from) { const tmp = from; from = to; to = tmp; }
      from = clamp(from, xMin, xMax); to = clamp(to, xMin, xMax);
      if (to <= from) return null;
      const n = 480;
      const top = [], bot = [];
      let integral = 0, prevU = null, prevL = null;
      for (let i = 0; i <= n; i++) {
        const x = from + (to - from) * i / n;
        const u = a.upper(x, params), l = a.lower(x, params);
        const u2 = (u === null ? 0 : u), l2 = (l === null ? 0 : l);
        top.push([x, u2]); bot.push([x, l2]);
        if (i > 0) integral += ((u2 - l2) + (prevU - prevL)) * 0.5 * (to - from) / n;
        prevU = u2; prevL = l2;
      }
      let d = '';
      top.forEach(function (pt, i) { d += (i === 0 ? 'M' : 'L') + px(pt[0]).toFixed(1) + ' ' + py(pt[1]).toFixed(1); });
      for (let i = bot.length - 1; i >= 0; i--) d += 'L' + px(bot[i][0]).toFixed(1) + ' ' + py(bot[i][1]).toFixed(1);
      d += 'Z';
      return { d: d, value: integral, from: from, to: to };
    }
    function areaLabelPos(a, from, to) {
      const xm = (from + to) / 2;
      const u = a.upper(xm, params), l = a.lower(xm, params);
      const um = (u === null ? 0 : u), lm = (l === null ? 0 : l);
      return { x: px(xm), y: py((um + lm) / 2) };
    }
    function derivativeAt(c, x) {
      const h = Math.max(1e-4, xSpan * 1e-4);
      const a = c.fn(x - h, params), b = c.fn(x + h, params);
      if (a === null || b === null) return null;
      return (b - a) / (2 * h);
    }
    function evalPair(pair) {
      const x = pair[0](0, params), y = pair[1](0, params);
      if (x === null || y === null) return null;
      return { x: x, y: y };
    }
    function evalCircleR(c) {
      const r = c.r(0, params);
      return (r !== null && isFinite(r) && r > 0) ? r : null;
    }

    let dragging = null;
    let readoutValues = [];

    function update() {
      // areas
      let areaHtml = '';
      readoutValues = [];
      areas.forEach(function (a) {
        const g = areaGeometry(a);
        if (!g) return;
        areaHtml += '<path d="' + g.d + '" fill="' + a.color + '" fill-opacity="0.18" stroke="' + a.color + '" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="4 3"/>';
        const lp = areaLabelPos(a, g.from, g.to);
        areaHtml += '<text x="' + lp.x.toFixed(1) + '" y="' + (lp.y - 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="600" fill="' + a.color + '">' + esc((a.spec.label || 'S') + ' ≈ ' + fmt(g.value)) + '</text>';
        readoutValues.push({ kind: 'area', text: (a.spec.label || 'S') + ' = ' + fmt(g.value) });
      });
      areasG.innerHTML = areaHtml;

      // lines (vlines/hlines + segments)
      let lineHtml = '';
      (spec.vlines || []).forEach(function (l) {
        const x = px(l.x);
        lineHtml += '<line x1="' + x + '" y1="' + PAD.top + '" x2="' + x + '" y2="' + (PAD.top + plotH) + '" stroke="' + (l.color || '#9a3f2d') + '" stroke-width="1.4" stroke-dasharray="5 4"/>';
        lineHtml += '<text x="' + (x + 4) + '" y="' + (PAD.top + 14) + '" font-size="10.5" fill="' + (l.color || '#9a3f2d') + '">' + esc(l.label || ('x = ' + fmt(l.x))) + '</text>';
      });
      (spec.hlines || []).forEach(function (l) {
        const y = py(l.y);
        lineHtml += '<line x1="' + PAD.left + '" y1="' + y + '" x2="' + (PAD.left + plotW) + '" y2="' + y + '" stroke="' + (l.color || '#6b7473') + '" stroke-width="1.2" stroke-dasharray="6 4"/>';
        lineHtml += '<text x="' + (PAD.left + plotW - 6) + '" y="' + (y - 5) + '" text-anchor="end" font-size="10.5" fill="' + (l.color || '#6b7473') + '">' + esc(l.label || ('y = ' + fmt(l.y))) + '</text>';
      });
      segments.forEach(function (seg) {
        const a = evalPair(seg.from), b = evalPair(seg.to);
        if (!a || !b) return;
        const X1 = px(a.x), Y1 = py(a.y), X2 = px(b.x), Y2 = py(b.y);
        lineHtml += '<line x1="' + X1.toFixed(1) + '" y1="' + Y1.toFixed(1) + '" x2="' + X2.toFixed(1) + '" y2="' + Y2.toFixed(1) + '" stroke="' + seg.color + '" stroke-width="' + seg.width + '"' + (seg.dash ? ' stroke-dasharray="6 4"' : '') + ' clip-path="url(#' + clipId + ')" stroke-linecap="round"/>';
        if (seg.arrow) {
          const dx = X2 - X1, dy = Y2 - Y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / len, uy = dy / len, L = 10, Wd = 4.5;
          const ax = X2 - ux * L, ay = Y2 - uy * L;
          lineHtml += '<path d="M' + X2.toFixed(1) + ' ' + Y2.toFixed(1) + ' L' + (ax - uy * Wd).toFixed(1) + ' ' + (ay + ux * Wd).toFixed(1) + ' L' + (ax + uy * Wd).toFixed(1) + ' ' + (ay - ux * Wd).toFixed(1) + ' Z" fill="' + seg.color + '"/>';
        }
        if (seg.spec.label) {
          const lp = seg.labelAt ? evalPair(seg.labelAt) : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          if (lp) lineHtml += '<text x="' + (px(lp.x) + 4).toFixed(1) + '" y="' + (py(lp.y) - 5).toFixed(1) + '" font-size="11" font-weight="600" fill="' + seg.color + '">' + esc(seg.spec.label) + '</text>';
        }
      });
      linesG.innerHTML = lineHtml;

      // curves
      let curveHtml = '';
      curves.forEach(function (c) {
        const d = curvePath(c);
        curveHtml += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="' + c.width + '"' +
          (c.dash ? ' stroke-dasharray="7 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" clip-path="url(#' + clipId + ')"/>';
      });
      paramCurves.forEach(function (c) {
        const d = paramCurvePath(c);
        curveHtml += '<path d="' + d + '" fill="none" stroke="' + c.color + '" stroke-width="' + c.width + '"' +
          (c.dash ? ' stroke-dasharray="7 5"' : '') + ' stroke-linecap="round" stroke-linejoin="round" clip-path="url(#' + clipId + ')"/>';
      });
      curvesG.innerHTML = curveHtml;

      // shapes (polygons + circles)
      let shapeHtml = '';
      polygons.forEach(function (poly) {
        const pts = [];
        for (let i = 0; i < poly.points.length; i++) {
          const q = evalPair(poly.points[i]);
          if (!q) return;
          pts.push(px(q.x).toFixed(1) + ',' + py(q.y).toFixed(1));
        }
        const c = poly.color;
        shapeHtml += '<polygon points="' + pts.join(' ') + '" fill="' + c + '" fill-opacity="' + (poly.spec.fillOpacity !== undefined ? poly.spec.fillOpacity : 0.15) + '" stroke="' + c + '" stroke-opacity="' + (poly.spec.strokeOpacity !== undefined ? poly.spec.strokeOpacity : 0.6) + '" stroke-width="' + (poly.spec.width || 1.5) + '"' + (poly.spec.dash ? ' stroke-dasharray="5 4"' : '') + ' clip-path="url(#' + clipId + ')"/>';
        if (poly.spec.label) {
          let lp = poly.labelAt ? evalPair(poly.labelAt) : null;
          if (!lp) {
            let sx = 0, sy = 0;
            for (let i = 0; i < poly.points.length; i++) { const q = evalPair(poly.points[i]); sx += q.x; sy += q.y; }
            lp = { x: sx / poly.points.length, y: sy / poly.points.length };
          }
          shapeHtml += '<text x="' + px(lp.x).toFixed(1) + '" y="' + py(lp.y).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + c + '">' + esc(poly.spec.label) + '</text>';
        }
      });
      circles.forEach(function (circle) {
        const q = evalPair(circle.center);
        const r = evalCircleR(circle);
        if (!q || r === null) return;
        const rx = Math.abs(r) / xSpan * plotW, ry = Math.abs(r) / ySpan * plotH;
        const c = circle.color;
        shapeHtml += '<ellipse cx="' + px(q.x).toFixed(1) + '" cy="' + py(q.y).toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + (circle.spec.fill ? c : 'none') + '" fill-opacity="' + (circle.spec.fillOpacity !== undefined ? circle.spec.fillOpacity : 0.15) + '" stroke="' + c + '" stroke-width="' + (circle.spec.width || 1.5) + '"' + (circle.spec.dash ? ' stroke-dasharray="5 4"' : '') + ' clip-path="url(#' + clipId + ')"/>';
        if (circle.spec.label) {
          const lp = circle.labelAt ? evalPair(circle.labelAt) : q;
          if (lp) shapeHtml += '<text x="' + px(lp.x).toFixed(1) + '" y="' + py(lp.y).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="600" fill="' + c + '">' + esc(circle.spec.label) + '</text>';
        }
      });
      shapesG.innerHTML = shapeHtml;

      // points
      let pointHtml = '';
      points.forEach(function (p) {
        const x = pointX(p), y = pointY(p);
        if (x === null || y === null || !isFinite(x) || !isFinite(y)) return;
        const X = px(x), Y = py(y);
        const pc = pcOf(p);
        const c = (!pc && typeof p.spec.curve !== 'undefined') ? curves[p.spec.curve] : null;
        const col = pointColor(p);
        const isDrag = pointIsDraggable(p);
        const selected = dragging && dragging.point === p;
        const label = p.spec.label || 'P';
        if (p.spec.tangent && c) {
          const k = derivativeAt(c, x);
          if (k !== null) {
            const xa = xMin, xb = xMax;
            const ya = y + k * (xa - x), yb = y + k * (xb - x);
            pointHtml += '<line x1="' + px(xa).toFixed(1) + '" y1="' + py(ya).toFixed(1) + '" x2="' + px(xb).toFixed(1) + '" y2="' + py(yb).toFixed(1) + '" stroke="#9a3f2d" stroke-width="1.4" stroke-dasharray="5 4" clip-path="url(#' + clipId + ')"/>';
            readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ') 切线斜率 k = ' + fmt(k) });
          } else {
            readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ')' });
          }
        } else {
          readoutValues.push({ kind: 'point', text: label + '(' + fmt(x) + ', ' + fmt(y) + ')' });
        }
        if (isDrag) {
          pointHtml += '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + (selected ? 10 : 8) + '" fill="' + col + '" fill-opacity="0.2" class="ig-hit"/>';
        }
        pointHtml += '<circle cx="' + X.toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="' + (selected ? 6.5 : 5.5) + '" fill="' + (p.spec.hollow ? '#fffdf8' : col) + '" stroke="' + (p.spec.hollow ? col : '#fffdf8') + '" stroke-width="' + (p.spec.hollow ? 2 : 1.5) + '" class="ig-point' + (isDrag ? ' draggable' : '') + '"/>';
        let tx = X + 10, ty = Y - 9;
        if (tx > PAD.left + plotW - 30) tx = X - 10;
        pointHtml += '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="' + (tx > X + 2 ? 'start' : 'end') + '" font-size="11.5" font-weight="600" fill="' + col + '" class="ig-point-label">' + esc(label) + '</text>';
      });
      pointsG.innerHTML = pointHtml;

      // free texts
      let textHtml = '';
      texts.forEach(function (t) {
        const q = evalPair(t.at);
        if (!q) return;
        const anchor = t.spec.anchor || 'middle';
        const size = t.spec.size || 12;
        textHtml += '<text x="' + px(q.x).toFixed(1) + '" y="' + py(q.y).toFixed(1) + '" text-anchor="' + anchor + '" font-size="' + size + '" fill="' + t.color + '" dominant-baseline="middle">' + esc(t.spec.text) + '</text>';
      });
      textsG.innerHTML = textHtml;

      // readout
      let read = '';
      readoutValues.forEach(function (r) {
        read += '<span class="ig-readout-item' + (r.kind === 'area' ? ' area' : '') + '">' + esc(r.text) + '</span>';
      });
      readoutEl.innerHTML = read;

      // sync sliders
      paramSpecs.forEach(function (p) {
        const inp = controlsEl.querySelector('[data-param="' + p.key + '"]');
        const out = controlsEl.querySelector('[data-out="' + p.key + '"]');
        if (inp) inp.value = params[p.key];
        if (out) out.textContent = fmt(params[p.key]);
      });
    }

    // drag handling on SVG
    function eventToSvg(evt) {
      const rect = svg.getBoundingClientRect();
      const sx = W / rect.width, sy = H / rect.height;
      return { vx: (evt.clientX - rect.left) * sx, vy: (evt.clientY - rect.top) * sy };
    }
    function nearestPoint(vx, vy) {
      let best = null, bestD = 24 * 24;
      points.forEach(function (p) {
        if (!pointIsDraggable(p)) return;
        const x = pointX(p), y = pointY(p);
        if (x === null || y === null) return;
        const X = px(x), Y = py(y);
        const d = (X - vx) * (X - vx) + (Y - vy) * (Y - vy);
        if (d <= bestD) { bestD = d; best = p; }
      });
      return best;
    }
    function setDragX(p, worldX) {
      if (p.spec.xParam) {
        const ps = paramSpecs.find(function (q) { return q.key === p.spec.xParam; });
        if (!ps) return;
        let v = clamp(worldX, ps.min, ps.max);
        const step = ps.step || 0.1;
        v = Math.round(v / step) * step;
        v = clamp(v, ps.min, ps.max);
        params[ps.key] = v;
        p.x = v;
      } else {
        let lo = xMin, hi = xMax;
        if (typeof p.spec.min === 'number') lo = Math.max(lo, p.spec.min);
        if (typeof p.spec.max === 'number') hi = Math.min(hi, p.spec.max);
        p.x = clamp(worldX, lo, hi);
      }
    }
    function setDragParamCurve(p, vx, vy) {
      const pc = pcOf(p);
      if (!pc) return;
      const N = 260;
      let bestT = pointT(p), bestD = Infinity;
      for (let i = 0; i <= N; i++) {
        const t = pc.t0 + (pc.t1 - pc.t0) * i / N;
        const x = pc.fx(t, params), y = pc.fy(t, params);
        if (x === null || y === null) continue;
        const dx = px(x) - vx, dy = py(y) - vy;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; bestT = t; }
      }
      let lo = pc.t0, hi = pc.t1;
      if (typeof p.spec.min === 'number') lo = Math.max(lo, p.spec.min);
      if (typeof p.spec.max === 'number') hi = Math.min(hi, p.spec.max);
      let t = clamp(bestT, lo, hi);
      if (p.spec.tParam) {
        const ps = paramSpecs.find(function (q) { return q.key === p.spec.tParam; });
        if (!ps) return;
        let v = clamp(t, ps.min, ps.max);
        const step = ps.step || 0.1;
        v = Math.round(v / step) * step;
        v = clamp(v, ps.min, ps.max);
        params[ps.key] = v;
        p.t = v;
      } else {
        p.t = t;
      }
    }
    function setDrag(p, vx, vy) {
      if (pcOf(p)) setDragParamCurve(p, vx, vy);
      else setDragX(p, invX(vx));
    }
    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      const pt = eventToSvg(e);
      const target = nearestPoint(pt.vx, pt.vy);
      if (!target) return;
      dragging = { point: target, pointerId: e.pointerId };
      setDrag(target, pt.vx, pt.vy);
      update();
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      const pt = eventToSvg(e);
      setDrag(dragging.point, pt.vx, pt.vy);
      update();
      e.preventDefault();
    }
    function onUp(e) {
      if (!dragging) return;
      dragging = null;
      try { svg.releasePointerCapture(e.pointerId); } catch (err) {}
      update();
    }
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);
    svg.addEventListener('pointerleave', function (e) { if (dragging) onUp(e); });
    svg.style.touchAction = 'none';

    controlsEl.addEventListener('input', function (e) {
      const t = e.target;
      if (!t || !t.dataset || !t.dataset.param) return;
      const key = t.dataset.param;
      params[key] = parseFloat(t.value);
      points.forEach(function (p) {
        if (p.spec.xParam === key) p.x = params[key];
        if (p.spec.tParam === key) p.t = params[key];
      });
      update();
    });
    controlsEl.addEventListener('click', function (e) {
      if (e.target.closest('.ig-reset')) {
        paramSpecs.forEach(function (p) { params[p.key] = defaults[p.key]; });
        points.forEach(function (p, i) { p.x = initPoints[i].x; p.t = initPoints[i].t; });
        update();
      }
    });

    update();
    return function cleanup() {
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
      dragging = null;
    };
  }

  window.GAOSHU_INTERACTIVE = { mount: mount };
})();
