/* 知识图谱模块（按需加载：进入图谱页才加载） */
'use strict';

// ---------- 知识图谱 ----------
const graphState = {
  filter: 'all',
  hideOrphans: true,
  labelsAll: false,
  search: '',
  selected: null,
  view: { scale: 1, tx: 0, ty: 0, fitted: false }
};
let graphData = null;

function buildGraphData() {
  if (graphData) return graphData;
  const nodes = [], edges = [], nodeById = {}, edgeSeen = {};
  function addNode(node) {
    node.degree = 0;
    node.adj = {};
    nodes.push(node);
    nodeById[node.id] = node;
  }
  notes.forEach(function (n) {
    addNode({ id: n.id, label: n.title, kind: 'note', cat: n.category, ref: n });
  });
  questions.forEach(function (q) {
    addNode({ id: q.id, label: q.title, kind: 'question', cat: '题目', ref: q });
  });
  function addEdge(a, b, kind) {
    if (!a || !b || a === b || !nodeById[a] || !nodeById[b]) return;
    const key = a < b ? (a + '\u0000' + b) : (b + '\u0000' + a);
    if (edgeSeen[key]) return;
    edgeSeen[key] = true;
    edges.push({ a: a, b: b, kind: kind });
    nodeById[a].degree++;
    nodeById[b].degree++;
    nodeById[a].adj[b] = true;
    nodeById[b].adj[a] = true;
  }
  notes.forEach(function (n) {
    (n.related_notes || []).forEach(function (id) { addEdge(n.id, id, 'note'); });
    (n.related_questions || []).forEach(function (id) { addEdge(id, n.id, 'question'); });
  });
  questions.forEach(function (q) {
    (q.kps || []).forEach(function (id) { addEdge(q.id, id, 'question'); });
  });

  let seed = 20261217;
  function rnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  nodes.forEach(function (n, i) {
    const ang = i * 2.399963229728653;
    const rad = Math.sqrt(i + 1) * 24;
    n.x = Math.cos(ang) * rad + (rnd() - 0.5) * 20;
    n.y = Math.sin(ang) * rad + (rnd() - 0.5) * 20;
    n.vx = 0;
    n.vy = 0;
    n.r = 3 + Math.min(7.5, Math.sqrt(n.degree) * 1.9);
    if (n.kind === 'question') n.r = Math.max(2.8, n.r * 0.78);
  });
  const iterations = 240;
  for (let t = 0; t < iterations; t++) {
    const alpha = 0.32 * (1 - t / iterations) + 0.025;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 0.01) {
          dx = (rnd() - 0.5) * 2;
          dy = (rnd() - 0.5) * 2;
          d2 = dx * dx + dy * dy + 0.01;
        }
        if (d2 > 160000) continue;
        const d = Math.sqrt(d2);
        const f = 3600 / d2;
        a.vx -= (dx / d) * f;
        a.vy -= (dy / d) * f;
        b.vx += (dx / d) * f;
        b.vy += (dy / d) * f;
      }
    }
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i], a = nodeById[e.a], b = nodeById[e.b];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
      const target = e.kind === 'question' ? 46 : 66;
      const strength = e.kind === 'question' ? 0.03 : 0.018;
      const f = (d - target) * strength;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      a.vx += fx; a.vy += fy;
      b.vx -= fx; b.vy -= fy;
    }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.vx -= n.x * 0.01;
      n.vy -= n.y * 0.01;
      n.x += n.vx * alpha;
      n.y += n.vy * alpha;
      n.vx *= 0.72;
      n.vy *= 0.72;
    }
  }
  graphData = { nodes: nodes, edges: edges, nodeById: nodeById };
  return graphData;
}

function graphNodeVisible(n) {
  if (graphState.filter !== 'all') {
    if (graphState.filter === 'question') {
      if (n.kind !== 'question') return false;
    } else if (n.kind !== 'note' || n.cat !== graphState.filter) {
      return false;
    }
  }
  if (graphState.hideOrphans && n.kind === 'question' && n.degree === 0) return false;
  return true;
}

function graphFilterChip(value, label, count) {
  return '<button type="button" class="chip' + (graphState.filter === value ? ' active' : '') + '" data-gfilter="' + value + '">' + label + '<span class="count">' + count + '</span></button>';
}

function renderGraphView() {
  graphCleanup && graphCleanup();
  graphCleanup = null;
  graphState.view.fitted = false;
  const g = buildGraphData();
  const countCat = function (c) { return notes.filter(function (n) { return n.category === c; }).length; };
  const linkedQuestions = g.nodes.filter(function (n) { return n.kind === 'question' && n.degree > 0; }).length;
  app.innerHTML =
    hero('知识图谱', '《高等数学》知识图谱', '用节点和连线查看知识点之间、题目与知识点之间的关系；拖动平移、滚轮缩放、单击节点看信息，双击打开笔记或题目。') +
    '<section class="toolbar graph-toolbar">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="g-search" type="search" value="' + escapeHtml(graphState.search) + '" placeholder="搜索知识点或题目…"></div>' +
        '<button class="btn" id="g-reset" type="button">重置视图</button>' +
        '<button class="btn' + (graphState.labelsAll ? ' active' : '') + '" id="g-labels" type="button">显示全部标签</button>' +
        '<label class="graph-check"><input type="checkbox" id="g-orphans"' + (graphState.hideOrphans ? ' checked' : '') + '> 隐藏未关联题目</label>' +
      '</div>' +
      '<div class="chips" id="g-filters">' +
        graphFilterChip('all', '全部', g.nodes.length) +
        graphFilterChip('概念', '概念', countCat('概念')) +
        graphFilterChip('方法', '方法', countCat('方法')) +
        graphFilterChip('案例', '案例', countCat('案例')) +
        graphFilterChip('question', '题目', questions.length) +
      '</div>' +
    '</section>' +
    '<div class="graph-layout">' +
      '<div class="graph-stage"><div class="graph-canvas-wrap">' +
        '<canvas id="graph-canvas" aria-label="知识图谱"></canvas>' +
        '<div class="graph-tip" id="graph-tip"></div>' +
        '<div class="graph-hint">拖动平移 · 滚轮缩放 · 单击节点看信息 · 双击打开</div>' +
      '</div></div>' +
      '<aside class="graph-side">' +
        '<div class="graph-card" id="g-search-card" style="display:none"><h3>搜索结果</h3><div class="graph-search-results" id="g-search-results"></div></div>' +
        '<div class="graph-card"><h3>图例</h3>' +
          '<ul class="graph-legend">' +
            '<li><span class="legend-dot concept"></span>概念<span class="legend-count">' + countCat('概念') + '</span></li>' +
            '<li><span class="legend-dot method"></span>方法<span class="legend-count">' + countCat('方法') + '</span></li>' +
            '<li><span class="legend-dot case"></span>案例<span class="legend-count">' + countCat('案例') + '</span></li>' +
            '<li><span class="legend-dot question"></span>题目<span class="legend-count">' + questions.length + '</span></li>' +
          '</ul>' +
          '<p class="graph-note">共 ' + g.nodes.length + ' 个节点：' + notes.length + ' 篇知识点笔记 + ' + questions.length + ' 道题。<br>已关联题目 ' + linkedQuestions + ' 道，未关联题目默认隐藏。</p>' +
        '</div>' +
        '<div class="graph-card" id="g-info"></div>' +
      '</aside>' +
    '</div>';
  window.scrollTo(0, 0);
  setupGraphCanvas(g);
}

function setupGraphCanvas(g) {
  const canvas = document.getElementById('graph-canvas');
  const wrap = canvas.parentElement;
  const tip = document.getElementById('graph-tip');
  const infoEl = document.getElementById('g-info');
  const resultsEl = document.getElementById('g-search-results');
  const resultsCard = document.getElementById('g-search-card');
  const searchEl = document.getElementById('g-search');
  const filtersEl = document.getElementById('g-filters');
  const view = graphState.view;
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, dpr = 1;
  let drawQueued = false;
  let drag = null;
  let localHover = null;

  const colors = { '概念': '#4e79b0', '方法': '#1e7a6d', '案例': '#b5623f' };
  function nodeColor(n) { return n.kind === 'question' ? '#c49a45' : (colors[n.cat] || '#6b7473'); }
  function searchMatches() {
    const q = graphState.search.trim().toLowerCase();
    if (!q) return null;
    const set = {};
    g.nodes.forEach(function (n) {
      const text = n.label.toLowerCase() +
        (n.kind === 'question' ? (' ' + (n.ref.chapter || '') + ' ' + (n.ref.type || '')).toLowerCase() : (' ' + (n.cat || '')).toLowerCase());
      if (text.indexOf(q) >= 0) set[n.id] = true;
    });
    return set;
  }
  function toScreen(n) { return { x: n.x * view.scale + view.tx, y: n.y * view.scale + view.ty }; }
  function toWorld(sx, sy) { return { x: (sx - view.tx) / view.scale, y: (sy - view.ty) / view.scale }; }
  function pointFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function fitView() {
    const vis = g.nodes.filter(graphNodeVisible);
    if (!vis.length) {
      view.scale = 1; view.tx = width / 2; view.ty = height / 2; view.fitted = true;
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    vis.forEach(function (n) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });
    const pad = 54;
    const sx = (width - pad * 2) / Math.max(1, maxX - minX);
    const sy = (height - pad * 2) / Math.max(1, maxY - minY);
    const s = Math.max(0.15, Math.min(1.6, Math.min(sx, sy)));
    view.scale = s;
    view.tx = width / 2 - ((minX + maxX) / 2) * s;
    view.ty = height / 2 - ((minY + maxY) / 2) * s;
    view.fitted = true;
  }
  function hitNode(sx, sy) {
    const vis = g.nodes.filter(graphNodeVisible);
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i];
      const p = toScreen(n);
      const r = Math.max(6, n.r * Math.sqrt(view.scale)) + 4;
      const dx = sx - p.x, dy = sy - p.y;
      if (dx * dx + dy * dy <= r * r) return n;
    }
    return null;
  }
  function updateInfo() {
    const sel = graphState.selected ? g.nodeById[graphState.selected] : null;
    if (!sel) {
      infoEl.innerHTML = '<h3>节点信息</h3><p class="graph-info-text">点击图中任一节点查看信息；双击节点直接打开对应笔记或题目。</p>';
      return;
    }
    let html = '<h3>节点信息</h3><p class="graph-info-title">' + escapeHtml(sel.label) + '</p><div class="graph-info-meta">';
    if (sel.kind === 'note') {
      html += '<span class="badge cat-' + catClass(sel.ref.category) + '">' + escapeHtml(sel.ref.category) + '</span><span class="badge chapter">知识点笔记</span>';
    } else {
      const q = sel.ref;
      html += '<span class="badge chapter">' + escapeHtml(q.chapter) + '</span><span class="badge type">' + escapeHtml(q.type) + '</span><span class="badge diff">' + escapeHtml(q.difficulty) + '</span><span class="badge score">' + escapeHtml(q.score) + ' 分</span>';
    }
    html += '</div>';
    const plain = String((sel.ref && sel.ref.plain) || '').replace(/\s+/g, ' ').trim();
    if (plain) html += '<p class="graph-info-text">' + escapeHtml(plain.slice(0, 130)) + (plain.length > 130 ? '…' : '') + '</p>';
    const neighborIds = Object.keys(sel.adj);
    if (neighborIds.length) {
      html += '<p class="graph-info-text">关联节点（' + neighborIds.length + '）：</p><div class="graph-neighbors">' +
        neighborIds.slice(0, 30).map(function (id) {
          const n = g.nodeById[id];
          return '<button type="button" class="graph-neighbor" data-gnode="' + escapeHtml(id) + '">' + escapeHtml(n.label) + '</button>';
        }).join('') + (neighborIds.length > 30 ? '<span class="no-kp">…</span>' : '') + '</div>';
    }
    html += '<a class="btn graph-open-link" href="' + (sel.kind === 'note' ? '#/note/' : '#/q/') + encodeURIComponent(sel.id) + '">打开' + (sel.kind === 'note' ? '知识点笔记' : '题目') + ' →</a>';
    infoEl.innerHTML = html;
  }
  function updateSearchUI() {
    const q = graphState.search.trim().toLowerCase();
    if (!q) {
      resultsCard.style.display = 'none';
      resultsEl.innerHTML = '';
      return;
    }
    const matches = searchMatches();
    const list = g.nodes.filter(function (n) { return matches[n.id]; });
    resultsCard.style.display = 'block';
    if (!list.length) {
      resultsEl.innerHTML = '<p class="no-kp">没有匹配的节点</p>';
      return;
    }
    list.sort(function (a, b) {
      const sa = a.label.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      const sb = b.label.toLowerCase().indexOf(q) === 0 ? 0 : 1;
      if (sa !== sb) return sa - sb;
      return a.kind === b.kind ? 0 : (a.kind === 'note' ? -1 : 1);
    });
    resultsEl.innerHTML = list.slice(0, 40).map(function (n) {
      return '<button type="button" class="graph-result" data-gnode="' + escapeHtml(n.id) + '">' + escapeHtml(n.label) + '<span class="kind">' + (n.kind === 'note' ? escapeHtml(n.cat) : '题目') + '</span></button>';
    }).join('');
  }
  function centerNode(n) {
    view.scale = Math.max(view.scale, 1.15);
    view.tx = width / 2 - n.x * view.scale;
    view.ty = height / 2 - n.y * view.scale;
    view.fitted = true;
  }
  function selectNode(id, doCenter) {
    const n = g.nodeById[id];
    if (!n) return;
    graphState.selected = id;
    if (doCenter) centerNode(n);
    updateInfo();
    draw();
  }
  function openNode(n) {
    location.hash = n.kind === 'note' ? '#/note/' + encodeURIComponent(n.id) : '#/q/' + encodeURIComponent(n.id);
  }
  function measureText(txt) {
    return ctx.measureText(txt).width;
  }
  function paint() {
    if (!canvas.isConnected) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#fdfbf5';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(30, 92, 88, 0.08)';
    const gx0 = ((view.tx % 26) + 26) % 26;
    const gy0 = ((view.ty % 26) + 26) % 26;
    for (let gx = gx0; gx < width; gx += 26) {
      for (let gy = gy0; gy < height; gy += 26) ctx.fillRect(gx, gy, 1.3, 1.3);
    }
    const matches = searchMatches();
    const sel = graphState.selected ? g.nodeById[graphState.selected] : null;
    const hover = localHover;
    const vis = {};
    g.nodes.forEach(function (n) { n._vis = graphNodeVisible(n); });
    // 画线
    for (let i = 0; i < g.edges.length; i++) {
      const e = g.edges[i];
      const a = g.nodeById[e.a], b = g.nodeById[e.b];
      if (!a._vis || !b._vis) continue;
      const pa = toScreen(a), pb = toScreen(b);
      let alpha = e.kind === 'question' ? 0.22 : 0.26;
      let lw = 0.8;
      const relatedSel = sel && (e.a === sel.id || e.b === sel.id);
      const relatedHover = hover && (e.a === hover.id || e.b === hover.id);
      if (matches && !(matches[e.a] || matches[e.b])) alpha = 0.05;
      if (sel) {
        if (relatedSel) { alpha = 0.8; lw = 1.6; }
        else alpha *= 0.42;
      }
      if (relatedHover) { alpha = 0.85; lw = 1.7; }
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = e.kind === 'question' ? 'rgba(196,154,69,' + alpha + ')' : 'rgba(78,121,176,' + alpha + ')';
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    // 画节点（题目先画，再让笔记节点压在上面）
    const order = g.nodes.filter(function (n) { return n._vis; }).sort(function (a, b) {
      if (a.kind !== b.kind) return a.kind === 'question' ? -1 : 1;
      return a.degree - b.degree;
    });
    for (let i = 0; i < order.length; i++) {
      const n = order[i];
      const p = toScreen(n);
      if (p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) continue;
      const r = Math.max(3, n.r * Math.sqrt(view.scale));
      let alpha = 1;
      if (matches && !matches[n.id]) alpha = 0.16;
      if (sel && n.id !== sel.id && !sel.adj[n.id]) alpha *= 0.45;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor(n);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,253,248,0.9)';
      ctx.stroke();
      if (n.id === graphState.selected || (hover && hover.id === n.id)) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 3, 0, Math.PI * 2);
        ctx.strokeStyle = '#1f2a2e';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // 标签
    ctx.textBaseline = 'middle';
    ctx.font = '11px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif';
    const labelBoxes = [];
    for (let i = 0; i < order.length; i++) {
      const n = order[i];
      const isEnd = n.id === graphState.selected || (hover && hover.id === n.id);
      const show = isEnd || (matches && matches[n.id]) || (n.kind === 'note' && (graphState.labelsAll || n.degree >= 7 || view.scale > 1.45));
      if (!show) continue;
      let nAlpha = 1;
      if (matches && !matches[n.id]) nAlpha = 0.2;
      if (sel && n.id !== sel.id && !sel.adj[n.id]) nAlpha *= 0.5;
      ctx.globalAlpha = nAlpha;
      const p = toScreen(n);
      const r = Math.max(3, n.r * Math.sqrt(view.scale));
      let text = n.label;
      if (text.length > 24) text = text.slice(0, 23) + '…';
      const tw = measureText(text);
      let lx = p.x + r + 4;
      if (lx + tw > width - 6) lx = p.x - r - 4 - tw;
      const ly = p.y;
      const box = { x1: lx - 3, y1: ly - 9, x2: lx + tw + 3, y2: ly + 9 };
      if (!isEnd) {
        let overlaps = false;
        for (let k = 0; k < labelBoxes.length; k++) {
          const b = labelBoxes[k];
          if (!(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)) { overlaps = true; break; }
        }
        if (overlaps) continue;
      }
      labelBoxes.push(box);
      ctx.fillStyle = 'rgba(253,251,245,0.8)';
      ctx.fillRect(lx - 2, ly - 8, tw + 4, 16);
      ctx.fillStyle = n.kind === 'question' ? '#7a5c20' : '#26363a';
      ctx.fillText(text, lx, ly + 0.5);
      ctx.globalAlpha = 1;
    }
  }
  function draw() {
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(function () {
      drawQueued = false;
      paint();
    });
  }
  function resizeCanvas() {
    const rect = wrap.getBoundingClientRect();
    width = Math.max(300, Math.round(rect.width));
    height = Math.max(360, Math.round(rect.height));
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!view.fitted) fitView();
    draw();
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    const p = pointFromEvent(e);
    const hit = hitNode(p.x, p.y);
    if (hit) {
      const w = toWorld(p.x, p.y);
      drag = { type: 'node', node: hit, offsetX: w.x - hit.x, offsetY: w.y - hit.y, startX: p.x, startY: p.y, moved: false };
      graphState.selected = hit.id;
      updateInfo();
      draw();
    } else {
      drag = { type: 'pan', startX: p.x, startY: p.y, tx: view.tx, ty: view.ty, moved: false };
      canvas.classList.add('dragging');
    }
  });
  canvas.addEventListener('pointermove', function (e) {
    const p = pointFromEvent(e);
    if (drag) {
      if (drag.type === 'pan') {
        view.tx = drag.tx + (p.x - drag.startX);
        view.ty = drag.ty + (p.y - drag.startY);
        if (Math.hypot(p.x - drag.startX, p.y - drag.startY) > 3) drag.moved = true;
      } else {
        const w = toWorld(p.x, p.y);
        drag.node.x = w.x - drag.offsetX;
        drag.node.y = w.y - drag.offsetY;
        if (Math.hypot(p.x - drag.startX, p.y - drag.startY) > 3) drag.moved = true;
      }
      view.fitted = true;
      tip.style.display = 'none';
      draw();
      return;
    }
    const hit = hitNode(p.x, p.y);
    localHover = hit;
    canvas.classList.toggle('pointing', !!hit);
    if (hit) {
      tip.innerHTML = escapeHtml(hit.label) + '<small>' + (hit.kind === 'note' ? escapeHtml(hit.cat) : '题目') + '</small>';
      tip.style.display = 'block';
      const wr = wrap.getBoundingClientRect();
      let tx = e.clientX - wr.left + 12;
      let ty = e.clientY - wr.top + 12;
      tx = Math.max(4, Math.min(tx, Math.max(4, width - 200)));
      ty = Math.max(4, Math.min(ty, Math.max(4, height - 42)));
      tip.style.left = tx + 'px';
      tip.style.top = ty + 'px';
    } else {
      tip.style.display = 'none';
    }
    draw();
  });
  canvas.addEventListener('pointerup', function (e) {
    if (!drag) return;
    const d = drag;
    drag = null;
    canvas.classList.remove('dragging');
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (d.type === 'node') {
      if (!d.moved) {
        graphState.selected = d.node.id;
        updateInfo();
        draw();
      }
    } else if (!d.moved) {
      graphState.selected = null;
      updateInfo();
      draw();
    }
  });
  canvas.addEventListener('pointercancel', function () {
    drag = null;
    canvas.classList.remove('dragging');
  });
  canvas.addEventListener('pointerleave', function () {
    if (drag) return;
    localHover = null;
    canvas.classList.remove('pointing');
    tip.style.display = 'none';
    draw();
  });
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    const p = pointFromEvent(e);
    const factor = Math.exp(-e.deltaY * 0.0015);
    const newScale = Math.max(0.15, Math.min(4, view.scale * factor));
    view.tx = p.x - (p.x - view.tx) * (newScale / view.scale);
    view.ty = p.y - (p.y - view.ty) * (newScale / view.scale);
    view.scale = newScale;
    view.fitted = true;
    draw();
  }, { passive: false });
  canvas.addEventListener('dblclick', function (e) {
    const p = pointFromEvent(e);
    const hit = hitNode(p.x, p.y);
    if (hit) openNode(hit);
  });
  infoEl.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('[data-gnode]') : null;
    if (btn) selectNode(btn.getAttribute('data-gnode'), true);
  });
  resultsEl.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('[data-gnode]') : null;
    if (btn) selectNode(btn.getAttribute('data-gnode'), true);
  });
  searchEl.addEventListener('input', function () {
    graphState.search = searchEl.value;
    updateSearchUI();
    draw();
  });
  filtersEl.addEventListener('click', function (e) {
    const btn = e.target.closest ? e.target.closest('[data-gfilter]') : null;
    if (!btn) return;
    graphState.filter = btn.getAttribute('data-gfilter');
    filtersEl.querySelectorAll('[data-gfilter]').forEach(function (b) {
      b.classList.toggle('active', b === btn);
    });
    fitView();
    draw();
  });
  document.getElementById('g-reset').addEventListener('click', function () {
    fitView();
    draw();
  });
  document.getElementById('g-labels').addEventListener('click', function (e) {
    graphState.labelsAll = !graphState.labelsAll;
    e.currentTarget.classList.toggle('active', graphState.labelsAll);
    draw();
  });
  document.getElementById('g-orphans').addEventListener('change', function (e) {
    graphState.hideOrphans = !!e.target.checked;
    fitView();
    draw();
  });
  updateInfo();
  updateSearchUI();
  const ro = new ResizeObserver(function () { resizeCanvas(); });
  ro.observe(wrap);
  const winResize = function () { resizeCanvas(); };
  window.addEventListener('resize', winResize);
  graphCleanup = function () {
    try { ro.disconnect(); } catch (err) {}
    window.removeEventListener('resize', winResize);
  };
  resizeCanvas();
}
