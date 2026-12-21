/* 知识图谱模块（按需加载：进入图谱页才加载） */
'use strict';

// ---------- 知识图谱 ----------
const graphState = {
  mode: 'chapters',
  chapter: '',
  mapSearch: '',
  filter: 'all',
  hideOrphans: true,
  labelsAll: false,
  search: '',
  selected: null,
  selectedCaseFor: '',
  view: { scale: 1, tx: 0, ty: 0, fitted: false }
};
let graphData = null;

// 兼容旧数据：若笔记没有 chapter 字段，则按原 part 名称归入教材章节。
const NOTE_PART_CHAPTER = {
  '预备知识': '预备知识',
  '函数基础': '函数与极限',
  '极限': '函数与极限',
  '导数': '导数与微分',
  '微分中值定理': '书上没有的知识点',
  '导数的应用': '导数的应用',
  '不定积分': '不定积分',
  '定积分': '定积分及其应用',
  '变限积分': '定积分及其应用',
  '定积分的应用': '定积分及其应用',
  '微分方程': '微分方程',
  '无穷级数': '无穷级数',
  '向量代数与空间解析几何': '书上没有的知识点',
  '多元函数微分法及其应用': '书上没有的知识点',
  '重积分': '书上没有的知识点',
  '曲线积分与曲面积分': '书上没有的知识点',
  '其他': '书上没有的知识点'
};
if (typeof notes !== 'undefined' && Array.isArray(notes)) {
  notes.forEach(function (n) {
    if (!n.chapter) n.chapter = NOTE_PART_CHAPTER[n.part] || '书上没有的知识点';
  });
}

// 知识点圆点层级：概念最大，方法第二，案例最小（层级不随关联数反转）
function graphNoteRadius(n, includeQcount) {
  const load = Math.sqrt((n.degree || 0) + (includeQcount ? (n.qcount || 0) * 0.5 : 0));
  if (n.cat === '概念') return 9 + Math.min(2.6, load * 1.0);
  if (n.cat === '方法') return 6.8 + Math.min(2.0, load * 0.8);
  if (n.cat === '案例') return 4.2 + Math.min(1.4, load * 0.5);
  return 4.5 + Math.min(6, load * 1.6);
}

// 为案例挑一个最对应的“方法”作为挂载点（优先同小节、直接关联、标题包含的方法）
function graphPickCaseMethod(caseNote, pool) {
  const methods = pool.filter(function (n) { return n.category === '方法'; });
  const methodsById = {};
  methods.forEach(function (m) { methodsById[m.id] = m; });
  function sameSection(m) {
    return m.chapter === caseNote.chapter && (m.section || '综合') === (caseNote.section || '综合');
  }
  const direct = (caseNote.related_notes || []).map(function (id) { return methodsById[id]; }).filter(Boolean);
  const reverse = methods.filter(function (m) {
    return (m.related_notes || []).indexOf(caseNote.id) >= 0;
  });
  const lists = [
    direct.filter(sameSection),
    direct,
    reverse.filter(sameSection),
    reverse,
    methods.filter(sameSection),
    methods
  ];
  for (let i = 0; i < lists.length; i++) {
    const list = lists[i];
    if (!list.length) continue;
    for (let j = 0; j < list.length; j++) {
      if (list[j].title && caseNote.title && caseNote.title.indexOf(list[j].title) >= 0) return list[j];
    }
    return list[0];
  }
  return null;
}

// ---------- 每个方法挂 3 道题库案例题：简单(1-3)、中等(4-6)、难点(7-10)各一道 ----------
const GRAPH_CASE_BANDS = [
  { key: 'easy', label: '简单', min: 1, max: 3 },
  { key: 'medium', label: '中等', min: 4, max: 6 },
  { key: 'hard', label: '难点', min: 7, max: 10 }
];

function graphCaseHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function graphCaseNodeId(methodId, bandKey) {
  return 'case::' + methodId + '::' + bandKey;
}

// 先找该方法直接关联/知识点直接挂的题；没有再到相邻知识点（两跳内）、同章，最后到总题库兜底。
function graphPickCaseQuestion(method, band) {
  const relQs = {};
  (method.related_questions || []).forEach(function (id) { relQs[id] = true; });
  const relNotes = {};
  (method.related_notes || []).forEach(function (id) { relNotes[id] = true; });
  // 从直接相邻知识点再扩一跳，让三档题尽量落在同一知识脉络里
  let frontier = (method.related_notes || []).map(function (id) { return noteById[id]; }).filter(Boolean);
  for (let hop = 0; hop < 1; hop++) {
    const next = [];
    frontier.forEach(function (n) {
      (n.related_notes || []).forEach(function (id) {
        if (!relNotes[id] && noteById[id]) {
          relNotes[id] = true;
          next.push(noteById[id]);
        }
      });
    });
    frontier = next;
  }
  const pool = [];
  questions.forEach(function (q) {
    const lvl = Number(q.difficulty_level);
    if (!(lvl >= band.min && lvl <= band.max)) return;
    let tier = 3;
    const kps = q.kps || [];
    if (relQs[q.id] || kps.indexOf(method.id) >= 0) tier = 0;
    else if (kps.some(function (id) { return !!relNotes[id]; })) tier = 1;
    else if (q.chapter === method.chapter) tier = 2;
    pool.push({ q: q, tier: tier });
  });
  if (!pool.length) return null;
  pool.sort(function (a, b) { return a.tier - b.tier; });
  const bestTier = pool[0].tier;
  const best = pool.filter(function (x) { return x.tier === bestTier; });
  const idx = graphCaseHash(method.id + '|' + band.key) % best.length;
  return best[idx].q;
}

function graphMethodCases(method) {
  const out = [];
  GRAPH_CASE_BANDS.forEach(function (band, i) {
    const q = graphPickCaseQuestion(method, band);
    if (q) out.push({ band: band, slot: i, q: q });
  });
  return out;
}

function buildGraphData() {
  if (graphData) return graphData;
  const nodes = [], edges = [], nodeById = {}, edgeSeen = {};
  function addNode(node) {
    node.degree = 0;
    node.adj = {};
    node.caseFor = node.caseFor || '';
    node.hasCases = node.hasCases || false;
    nodes.push(node);
    nodeById[node.id] = node;
  }
  // 图谱中的“案例”由题库题生成，知识点里的案例笔记不直接进图
  const graphNotes = notes.filter(function (n) { return n.category !== '案例'; });
  graphNotes.forEach(function (n) {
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
  graphNotes.forEach(function (n) {
    (n.related_notes || []).forEach(function (id) {
      addEdge(n.id, id, 'note');
    });
    (n.related_questions || []).forEach(function (id) { addEdge(id, n.id, 'question'); });
  });
  questions.forEach(function (q) {
    (q.kps || []).forEach(function (id) { addEdge(q.id, id, 'question'); });
  });
  graphNotes.forEach(function (m) {
    if (m.category !== '方法') return;
    graphMethodCases(m).forEach(function (c) {
      const id = graphCaseNodeId(m.id, c.band.key);
      addNode({
        id: id,
        label: c.band.label + ' · ' + c.q.title,
        kind: 'case',
        cat: '案例',
        ref: c.q,
        caseFor: m.id,
        band: c.band.key,
        bandLabel: c.band.label,
        caseSlot: c.slot,
        hasCases: false
      });
      addEdge(id, m.id, 'case');
      nodeById[m.id].hasCases = true;
    });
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
    if (n.kind === 'question') n.r = 3 + Math.min(7.5, Math.sqrt(n.degree) * 1.9);
    else n.r = graphNoteRadius(n, false);
    if (n.kind === 'question') n.r = Math.max(2.8, n.r * 0.78);
  });
  // 三道案例题初始放在对应方法外侧，展开时分散在方法周围
  nodes.forEach(function (n) {
    if (n.kind !== 'case') return;
    const m = nodeById[n.caseFor];
    if (!m) return;
    const base = Math.atan2(m.y, m.x);
    const ang = base + (n.caseSlot - 1) * 0.95;
    n.x = m.x + Math.cos(ang) * 48 + (rnd() - 0.5) * 6;
    n.y = m.y + Math.sin(ang) * 48 + (rnd() - 0.5) * 6;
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
      const target = e.kind === 'question' ? 46 : (e.kind === 'case' ? 42 : 66);
      const strength = e.kind === 'question' ? 0.03 : (e.kind === 'case' ? 0.036 : 0.018);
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

function graphCaseRevealAllowed() {
  return graphState.filter === 'all' || graphState.filter === '方法';
}

function graphCaseShownFor(n) {
  if (n.kind !== 'case') return true;
  if (graphState.filter === '案例') return true;
  if (!graphCaseRevealAllowed()) return false;
  const owner = graphState.selected ? (graphState.selectedCaseFor || graphState.selected) : '';
  return !!owner && n.caseFor === owner;
}

function graphNodeVisible(n) {
  if (graphState.filter !== 'all') {
    if (graphState.filter === 'question') {
      if (n.kind !== 'question') return false;
    } else if (graphState.filter === '案例') {
      if (!(n.kind === 'case' || (n.kind === 'note' && n.cat === '方法'))) return false;
    } else if (graphState.filter === '方法') {
      if (!((n.kind === 'note' && n.cat === '方法') || n.kind === 'case')) return false;
    } else if (n.kind !== 'note' || n.cat !== graphState.filter) {
      return false;
    }
  }
  if (n.kind === 'case' && !graphCaseShownFor(n)) return false;
  if (graphState.hideOrphans && n.kind === 'question' && n.degree === 0) return false;
  return true;
}

// 默认不显示案例题，但取景时为它们预留位置，点方法展开时不会跑到画布外
function graphFitNodeVisible(n) {
  if (n.kind === 'case' && graphState.filter !== '概念' && graphState.filter !== 'question') {
    return true;
  }
  return graphNodeVisible(n);
}

function graphFilterChip(value, label, count) {
  return '<button type="button" class="chip' + (graphState.filter === value ? ' active' : '') + '" data-gfilter="' + value + '">' + label + '<span class="count">' + count + '</span></button>';
}

function graphModeBar(active) {
  return '<div class="graph-mode-bar">' +
    '<button type="button" class="graph-mode-btn' + (active === 'chapters' ? ' active' : '') + '" data-gmode="chapters">章节地图</button>' +
    '<button type="button" class="graph-mode-btn' + (active === 'all' ? ' active' : '') + '" data-gmode="all">全部关系</button>' +
    '</div>';
}

function bindGraphModeButtons() {
  const backBtn = app.querySelector('#g-back-map');
  if (backBtn) backBtn.addEventListener('click', graphBackToMap);
  app.querySelectorAll('[data-gmode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      graphState.mode = btn.getAttribute('data-gmode') === 'all' ? 'all' : 'chapters';
      graphState.chapter = '';
      graphState.selected = null;
      graphState.selectedCaseFor = '';
      graphState.search = '';
      graphState.mapSearch = '';
      graphState.filter = 'all';
      graphState.hideOrphans = true;
      graphState.labelsAll = false;
      graphState.view.fitted = false;
      renderGraphView();
    });
  });
}

function graphBackToMap() {
  graphState.mode = 'chapters';
  graphState.chapter = '';
  graphState.selected = null;
  graphState.selectedCaseFor = '';
  graphState.search = '';
  graphState.filter = 'all';
  graphState.view.fitted = false;
  renderGraphView();
  window.scrollTo(0, 0);
}

function graphOpenChapter(chapterName) {
  graphState.mode = 'chapter';
  graphState.chapter = chapterName;
  graphState.selected = null;
  graphState.selectedCaseFor = '';
  graphState.search = '';
  graphState.filter = 'all';
  graphState.view.fitted = false;
  renderGraphView();
}

function graphChapterCards() {
  const order = (typeof DATA !== 'undefined' && DATA.stats && DATA.stats.chapters)
    ? DATA.stats.chapters.map(function (c) { return c.name; }) : [];
  const weakMap = {};
  if (typeof weakChapterList === 'function') {
    try {
      weakChapterList(30).forEach(function (w) { weakMap[w.name] = w.count; });
    } catch (e) {}
  }
  return order.map(function (name, idx) {
    const ns = notes.filter(function (n) { return n.chapter === name; });
    const qs = questions.filter(function (q) { return q.chapter === name; });
    const cats = { '概念': 0, '方法': 0, '案例': 0 };
    ns.forEach(function (n) { if (cats[n.category] !== undefined) cats[n.category]++; });
    const secBucket = {};
    ns.forEach(function (n) {
      const s = n.section || '综合';
      if (!secBucket[s]) secBucket[s] = { name: s, count: 0, order: 99 };
      secBucket[s].count++;
      const o = Number(n.section_order);
      if (!isNaN(o) && o < secBucket[s].order) secBucket[s].order = o;
    });
    const sections = Object.keys(secBucket).map(function (k) { return secBucket[k]; })
      .sort(function (a, b) { return a.order - b.order || a.name.localeCompare(b.name, 'zh'); });
    const master = { mastered: 0, fuzzy: 0, unknown: 0, none: 0 };
    qs.forEach(function (q) {
      const m = (typeof masteryOf === 'function') ? masteryOf(q.id) : '';
      if (m === 'mastered') master.mastered++;
      else if (m === 'fuzzy') master.fuzzy++;
      else if (m === 'unknown') master.unknown++;
      else master.none++;
    });
    return {
      name: name, index: idx + 1, notes: ns, qCount: qs.length,
      cats: cats, sections: sections, weak: weakMap[name] || 0, master: master
    };
  });
}

function graphChapterCardHtml(ch) {
  const empty = !ch.notes.length;
  const search = [ch.name, ch.sections.map(function (s) { return s.name; }).join(' '),
    ch.notes.map(function (n) { return n.title + ' ' + (n.tags || []).join(' '); }).join(' ')].join(' ').toLowerCase();
  const catPills = ['概念', '方法', '案例'].map(function (cat) {
    if (!ch.cats[cat]) return '';
    return '<span class="graph-cat-pill cat-' + catClass(cat) + '"><i></i>' + cat + ' ' + ch.cats[cat] + '</span>';
  }).join('');
  const sectionHtml = ch.sections.slice(0, 5).map(function (s) {
    return '<span class="graph-section-chip">' + escapeHtml(s.name) + '<em>' + s.count + '</em></span>';
  }).join('') + (ch.sections.length > 5 ? '<span class="graph-section-chip more">+' + (ch.sections.length - 5) + ' 个小节</span>' : '');
  let masteryHtml = '';
  if (ch.qCount) {
    const segments = [
      ['mastered', ch.master.mastered], ['fuzzy', ch.master.fuzzy],
      ['unknown', ch.master.unknown], ['none', ch.master.none]
    ].filter(function (x) { return x[1] > 0; }).map(function (x) {
      return '<i class="' + x[0] + '" style="width:' + (x[1] / ch.qCount * 100) + '%"></i>';
    }).join('');
    masteryHtml = '<span class="graph-chapter-mastery-row"><span class="graph-chapter-mastery">' + segments + '</span>' +
      '<span class="graph-chapter-mastery-text">会了 ' + ch.master.mastered + ' · 不太熟 ' + ch.master.fuzzy +
      ' · 不会 ' + ch.master.unknown + ' · 未做 ' + ch.master.none + '</span></span>';
  }
  const weak = ch.weak > 0 ? '<span class="graph-chapter-weak">薄弱 ' + ch.weak + ' 道待复习</span>' : '';
  return '<button type="button" class="graph-chapter-card' + (empty ? ' empty' : '') + (ch.notes.length > 40 ? ' wide' : '') +
    '" data-gchapter="' + escapeHtml(ch.name) + '" data-search="' + escapeHtml(search) + '"' + (empty ? ' disabled' : '') + '>' +
    '<span class="graph-chapter-head"><span class="graph-chapter-index">' + (ch.index < 10 ? '0' + ch.index : ch.index) + '</span>' +
    '<span class="graph-chapter-name">' + escapeHtml(ch.name) + '</span>' +
    '<span class="graph-chapter-count">' + ch.notes.length + ' 个知识点 · ' + (ch.qCount ? ch.qCount + ' 道题' : '暂无题目') + '</span></span>' +
    '<span class="graph-chapter-pills">' + catPills + weak + '</span>' +
    masteryHtml +
    '<span class="graph-chapter-sections">' + (sectionHtml || '<span class="graph-section-empty">暂无知识点</span>') + '</span>' +
    '<span class="graph-chapter-foot"><span>' + (empty ? '等待补充内容' : '点击查看本章图谱') + '</span><span class="graph-chapter-go">' + (empty ? '' : '进入 →') + '</span></span>' +
    '</button>';
}

const CHAPTER_ORB_PALETTES = [
  ['#f7e8c8', '#e9c98f', '#6f4718'],
  ['#e3f3ee', '#bfe3d8', '#1f5f56'],
  ['#e6effb', '#c5daf5', '#2a5a92'],
  ['#fbeee5', '#f0d2bf', '#8a4526'],
  ['#efe9fa', '#dccff2', '#543a84'],
  ['#e9f4e1', '#cfe7c1', '#3f6a35'],
  ['#fdf0e3', '#f3d6b7', '#7e5222'],
  ['#e4f2f5', '#c2e1e7', '#2d6570'],
  ['#f4ece7', '#e6d3ca', '#70483c'],
  ['#eef0f6', '#d6dbea', '#414c70'],
  ['#f3eaf1', '#e4d0e0', '#6f3f61']
];

function graphChapterOrbHtml(ch, idx) {
  const empty = !ch.notes.length;
  const search = [ch.name, ch.sections.map(function (s) { return s.name; }).join(' '),
    ch.notes.map(function (n) { return n.title + ' ' + (n.tags || []).join(' '); }).join(' ')].join(' ').toLowerCase();
  const size = empty ? 108 : Math.round(112 + Math.min(72, Math.sqrt(ch.notes.length) * 8.5));
  const pal = CHAPTER_ORB_PALETTES[idx % CHAPTER_ORB_PALETTES.length];
  const offsets = [16, -8, 20, 4, -12, 18, 8, -6, 14, 0, -16];
  const floats = [6.4, 7.1, 5.8, 6.8, 7.4, 6.1, 6.9, 7.3, 5.9, 6.6, 7.0];
  const meta = ch.notes.length
    ? (ch.notes.length + ' 个知识点 · ' + (ch.qCount ? ch.qCount + ' 道题' : '暂无题目'))
    : '等待补充内容';
  const sub = ch.notes.length
    ? ['概念 ' + ch.cats['概念'], '方法 ' + ch.cats['方法'], '案例 ' + ch.cats['案例']]
        .filter(function (s) { return !/ 0$/.test(s); }).join(' · ')
    : '';
  const style = '--size:' + size + 'px;--c1:' + pal[0] + ';--c2:' + pal[1] + ';--orb-ink:' + pal[2] +
    ';--delay:-' + (idx * 0.62).toFixed(1) + 's;--float:' + floats[idx % floats.length] +
    's;--offset:' + offsets[idx % offsets.length] + 'px;';
  return '<div class="chapter-orb-wrap" style="' + style + '">' +
    '<button type="button" class="chapter-orb' + (empty ? ' empty' : '') + (ch.notes.length >= 12 ? ' has-sub' : '') + '" data-gchapter="' + escapeHtml(ch.name) +
      '" data-search="' + escapeHtml(search) + '"' + (empty ? ' disabled' : '') +
      ' aria-label="' + escapeHtml(ch.name + '，' + ch.notes.length + ' 个知识点，' + ch.qCount + ' 道题') + '">' +
      '<span class="orb-index">' + (ch.index < 10 ? '0' + ch.index : ch.index) + '</span>' +
      '<span class="orb-name">' + escapeHtml(ch.name) + '</span>' +
      '<span class="orb-meta">' + escapeHtml(meta) + '</span>' +
      (sub ? '<span class="orb-sub">' + escapeHtml(sub) + '</span>' : '') +
    '</button></div>';
}

function graphChapterPreviewHtml(ch) {
  const empty = !ch.notes.length;
  const pal = CHAPTER_ORB_PALETTES[(ch.index - 1) % CHAPTER_ORB_PALETTES.length];
  const catPills = ['概念', '方法', '案例'].map(function (cat) {
    if (!ch.cats[cat]) return '';
    return '<span class="graph-cat-pill cat-' + catClass(cat) + '"><i></i>' + cat + ' ' + ch.cats[cat] + '</span>';
  }).join('');
  const sectionHtml = ch.sections.slice(0, 8).map(function (s) {
    return '<span class="graph-section-chip">' + escapeHtml(s.name) + '<em>' + s.count + '</em></span>';
  }).join('') + (ch.sections.length > 8 ? '<span class="graph-section-chip more">+' + (ch.sections.length - 8) + ' 个小节</span>' : '');
  let masteryHtml = '';
  if (ch.qCount) {
    const segments = [
      ['mastered', ch.master.mastered], ['fuzzy', ch.master.fuzzy],
      ['unknown', ch.master.unknown], ['none', ch.master.none]
    ].filter(function (x) { return x[1] > 0; }).map(function (x) {
      return '<i class="' + x[0] + '" style="width:' + (x[1] / ch.qCount * 100) + '%"></i>';
    }).join('');
    masteryHtml = '<span class="graph-chapter-mastery-row"><span class="graph-chapter-mastery">' + segments + '</span>' +
      '<span class="graph-chapter-mastery-text">会了 ' + ch.master.mastered + ' · 不太熟 ' + ch.master.fuzzy +
      ' · 不会 ' + ch.master.unknown + ' · 未做 ' + ch.master.none + '</span></span>';
  }
  return '<div class="chapter-preview-head">' +
      '<span class="chapter-preview-index" style="background:linear-gradient(145deg,' + pal[0] + ',' + pal[1] + ');color:' + pal[2] + '">' +
        (ch.index < 10 ? '0' + ch.index : ch.index) + '</span>' +
      '<div><p class="chapter-preview-eyebrow">章节预览</p><h3 class="chapter-preview-title">' + escapeHtml(ch.name) + '</h3></div>' +
    '</div>' +
    '<p class="chapter-preview-desc">' + (empty
      ? '这一章暂时还没有知识点，可以先在 Obsidian 里补充，再重新构建网站。'
      : '共 ' + ch.notes.length + ' 个知识点、' + ch.qCount + ' 道题；点击气泡或下方按钮进入本章知识图谱。') + '</p>' +
    '<div class="chapter-preview-stats">' +
      '<span><b>' + ch.notes.length + '</b> 个知识点</span>' +
      '<span><b>' + ch.qCount + '</b> 道题</span>' +
      '<span><b>' + ch.sections.length + '</b> 个小节</span>' +
      (ch.weak ? '<span class="chapter-preview-weak">薄弱 ' + ch.weak + ' 道</span>' : '') +
    '</div>' +
    '<div class="graph-chapter-pills">' + catPills + '</div>' +
    (masteryHtml ? '<div class="chapter-preview-mastery">' + masteryHtml + '</div>' : '') +
    '<p class="graph-info-sub">本章小节</p>' +
    '<div class="graph-chapter-sections">' + (sectionHtml || '<span class="graph-section-empty">暂无知识点</span>') + '</div>' +
    '<button type="button" class="btn btn-primary chapter-preview-go" data-gchapter="' + escapeHtml(ch.name) + '"' +
      (empty ? ' disabled' : '') + '>' + (empty ? '等待补充内容' : '进入本章知识图谱 →') + '</button>';
}

function renderChapterMapView() {
  const cards = graphChapterCards();
  const noteTotal = cards.reduce(function (s, c) { return s + c.notes.length; }, 0);
  const qTotal = cards.reduce(function (s, c) { return s + c.qCount; }, 0);
  app.innerHTML =
    hero('知识图谱 · 章节星图', '《高等数学》章节地图', '每个气泡是一章：悬停预览本章概况，点击进入本章知识图谱。题目和上传题不会混进主图，先看知识结构，再看题目。') +
    '<div class="graph-mode-row">' + graphModeBar('chapters') + '</div>' +
    '<section class="toolbar graph-toolbar">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="g-map-search" type="search" value="' + escapeHtml(graphState.mapSearch) + '" placeholder="搜索章节、小节或知识点…"></div>' +
        '<span class="graph-map-count" id="g-map-count"></span>' +
      '</div>' +
    '</section>' +
    '<div class="chapter-constellation-layout">' +
      '<section class="chapter-constellation" aria-label="章节星图">' +
        '<div class="chapter-orb-cloud" id="g-chapter-grid">' + cards.map(graphChapterOrbHtml).join('') + '</div>' +
        '<div class="empty-state" id="g-map-empty" hidden>没有找到匹配的章节或知识点，换个关键词试试。</div>' +
        '<p class="chapter-constellation-hint" id="g-map-hint">把鼠标移到气泡上预览本章概况，点击气泡进入本章知识图谱。</p>' +
      '</section>' +
      '<aside class="chapter-preview" id="g-chapter-preview" aria-live="polite"></aside>' +
    '</div>';
  window.scrollTo(0, 0);
  bindGraphModeButtons();
  const grid = document.getElementById('g-chapter-grid');
  const previewEl = document.getElementById('g-chapter-preview');
  const searchEl = document.getElementById('g-map-search');
  const countEl = document.getElementById('g-map-count');
  const emptyEl = document.getElementById('g-map-empty');
  const hintEl = document.getElementById('g-map-hint');
  let previewName = '';
  function setPreview(name) {
    if (!name || name === previewName) return;
    const ch = cards.filter(function (c) { return c.name === name; })[0];
    if (!ch) return;
    previewName = name;
    previewEl.innerHTML = graphChapterPreviewHtml(ch);
  }
  function filterOrbs() {
    const q = graphState.mapSearch.trim().toLowerCase();
    let shown = 0;
    let first = '';
    Array.prototype.forEach.call(grid.querySelectorAll('.chapter-orb-wrap'), function (wrap) {
      const orb = wrap.querySelector('.chapter-orb');
      const hit = !q || orb.getAttribute('data-search').indexOf(q) >= 0;
      wrap.hidden = !hit;
      if (hit) {
        shown++;
        if (!first && !orb.disabled) first = orb.getAttribute('data-gchapter');
      }
    });
    countEl.textContent = q
      ? ('显示 ' + shown + ' / ' + cards.length + ' 个章节（共 ' + noteTotal + ' 个知识点）')
      : (cards.length + ' 个章节 · ' + noteTotal + ' 个知识点 · ' + qTotal + ' 道题');
    emptyEl.hidden = shown > 0;
    hintEl.hidden = shown === 0;
    if (q && first) setPreview(first);
  }
  if (searchEl) {
    searchEl.addEventListener('input', function () { graphState.mapSearch = searchEl.value; filterOrbs(); });
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { searchEl.value = ''; graphState.mapSearch = ''; filterOrbs(); }
    });
  }
  grid.addEventListener('mouseover', function (e) {
    const orb = e.target.closest ? e.target.closest('.chapter-orb') : null;
    if (orb) setPreview(orb.getAttribute('data-gchapter'));
  });
  grid.addEventListener('focusin', function (e) {
    const orb = e.target.closest ? e.target.closest('.chapter-orb') : null;
    if (orb) setPreview(orb.getAttribute('data-gchapter'));
  });
  grid.addEventListener('click', function (e) {
    const orb = e.target.closest ? e.target.closest('[data-gchapter]') : null;
    if (!orb || orb.disabled) return;
    graphOpenChapter(orb.getAttribute('data-gchapter'));
  });
  previewEl.addEventListener('click', function (e) {
    const go = e.target.closest ? e.target.closest('[data-gchapter]') : null;
    if (!go || go.disabled) return;
    graphOpenChapter(go.getAttribute('data-gchapter'));
  });
  setPreview((cards.filter(function (c) { return c.notes.length; })[0] || cards[0]).name);
  filterOrbs();
}

function buildChapterGraph(chapterName) {
  // 案例笔记不再直接进图，改为方法挂 3 道题库案例题
  const ns = notes.filter(function (n) { return n.chapter === chapterName && n.category !== '案例'; });
  const nodes = [], edges = [], nodeById = {}, edgeSeen = {}, secMap = {};
  ns.forEach(function (n) {
    const sec = n.section || '综合';
    if (!secMap[sec]) secMap[sec] = { name: sec, order: 99, notes: [] };
    const o = Number(n.section_order);
    if (!isNaN(o) && o < secMap[sec].order) secMap[sec].order = o;
    const node = {
      id: n.id, label: n.title, kind: 'note', cat: n.category, ref: n,
      degree: 0, adj: {}, x: 0, y: 0, r: 5, qcount: 0, related: [],
      caseFor: '', hasCases: false
    };
    nodes.push(node);
    nodeById[n.id] = node;
    secMap[sec].notes.push(node);
  });
  function addEdge(a, b, kind) {
    if (!a || !b || a === b || !nodeById[a] || !nodeById[b]) return;
    const key = a < b ? (a + '\u0000' + b) : (b + '\u0000' + a);
    if (edgeSeen[key]) return;
    edgeSeen[key] = true;
    edges.push({ a: a, b: b, kind: kind || 'note' });
    nodeById[a].degree++;
    nodeById[b].degree++;
    nodeById[a].adj[b] = true;
    nodeById[b].adj[a] = true;
  }
  ns.forEach(function (n) {
    (n.related_notes || []).forEach(function (id) { addEdge(n.id, id, 'note'); });
  });
  ns.forEach(function (m) {
    if (m.category !== '方法') return;
    graphMethodCases(m).forEach(function (c) {
      const id = graphCaseNodeId(m.id, c.band.key);
      const node = {
        id: id, label: c.band.label + ' · ' + c.q.title, kind: 'case', cat: '案例',
        ref: c.q, degree: 0, adj: {}, x: 0, y: 0, r: 5, qcount: 0, related: [],
        caseFor: m.id, hasCases: false, band: c.band.key, bandLabel: c.band.label,
        caseSlot: c.slot, isCase: true
      };
      nodes.push(node);
      nodeById[id] = node;
      addEdge(id, m.id, 'case');
      nodeById[m.id].hasCases = true;
    });
  });
  nodes.forEach(function (node) {
    if (node.kind === 'case') return;
    try {
      node.related = (typeof noteRelatedQuestions === 'function' ? noteRelatedQuestions(node.ref) : []) || [];
    } catch (e) { node.related = []; }
    node.qcount = node.related.length;
  });
  const sorted = Object.keys(secMap).map(function (k) { return secMap[k]; })
    .sort(function (a, b) { return a.order - b.order || a.name.localeCompare(b.name, 'zh'); });
  const sections = sorted.map(function (sec) {
    sec.notes.sort(function (a, b) {
      const ao = Number(a.ref.section_order) || 99, bo = Number(b.ref.section_order) || 99;
      if (ao !== bo) return ao - bo;
      return a.label.localeCompare(b.label, 'zh');
    });
    return { name: sec.name, count: sec.notes.length, notes: sec.notes };
  });

  // 章节内仍用原来的力导向关系图：圆点 = 知识点，连线 = 关联。
  // 小节只用于初始方位（同小节先聚在一起）和右侧概览，不再画成方框。
  let seed = 20261219;
  function rnd() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  nodes.forEach(function (n) {
    n.r = graphNoteRadius(n, true);
  });
  sections.forEach(function (sec, si) {
    const base = (si / Math.max(1, sections.length)) * Math.PI * 2;
    const span = Math.min(1.2, (Math.PI * 2 / Math.max(1, sections.length)) * 0.72);
    sec.notes.forEach(function (node, i) {
      const ang = base + (sec.notes.length > 1 ? (i / (sec.notes.length - 1) - 0.5) * span : 0) + (rnd() - 0.5) * 0.12;
      const rad = 42 + Math.sqrt(i + 1) * 24 + (rnd() - 0.5) * 10;
      node.x = Math.cos(ang) * rad;
      node.y = Math.sin(ang) * rad;
      node.vx = 0;
      node.vy = 0;
      node._secIndex = si;
    });
  });
  // 三道案例题贴着对应方法的外侧三向摆放，再交给力导向微调
  nodes.forEach(function (n) {
    if (n.kind !== 'case') return;
    const m = nodeById[n.caseFor];
    if (!m) return;
    const base = Math.atan2(m.y, m.x);
    const ang = base + (n.caseSlot - 1) * 0.95;
    n.x = m.x + Math.cos(ang) * 48 + (rnd() - 0.5) * 6;
    n.y = m.y + Math.sin(ang) * 48 + (rnd() - 0.5) * 6;
    n.vx = 0;
    n.vy = 0;
  });
  const iterations = 260;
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
      const target = e.kind === 'case' ? 56 : 78;
      const strength = e.kind === 'case' ? 0.036 : 0.024;
      const f = (d - target) * strength;
      const fx = (dx / d) * f, fy = (dy / d) * f;
      a.vx += fx; a.vy += fy;
      b.vx -= fx; b.vy -= fy;
    }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.vx -= n.x * 0.011;
      n.vy -= n.y * 0.011;
      n.x += n.vx * alpha;
      n.y += n.vy * alpha;
      n.vx *= 0.72;
      n.vy *= 0.72;
    }
  }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  nodes.forEach(function (n) {
    if (n.x - n.r < minX) minX = n.x - n.r;
    if (n.x + n.r > maxX) maxX = n.x + n.r;
    if (n.y - n.r < minY) minY = n.y - n.r;
    if (n.y + n.r > maxY) maxY = n.y + n.r;
  });
  return {
    nodes: nodes, edges: edges, nodeById: nodeById,
    sections: sections.map(function (s) { return { name: s.name, count: s.count }; }),
    bounds: { minX: minX - 18, maxX: maxX + 18, minY: minY - 18, maxY: maxY + 18 },
    chapterMode: true, chapter: chapterName
  };
}

function renderChapterGraphView() {
  const chapter = graphState.chapter;
  const g = buildChapterGraph(chapter);
  const qCount = questions.filter(function (q) { return q.chapter === chapter; }).length;
  const noteCount = g.nodes.filter(function (n) { return n.kind === 'note'; }).length;
  const caseCount = g.nodes.filter(function (n) { return n.kind === 'case'; }).length;
  const countCat = function (c) { return g.nodes.filter(function (n) { return n.kind === 'note' && n.cat === c; }).length; };
  const sectionCount = (g.sections || []).length;
  const sectionHtml = (g.sections || []).map(function (s) {
    return '<span class="graph-section-chip">' + escapeHtml(s.name) + ' <em>' + s.count + '</em></span>';
  }).join('');
  app.innerHTML =
    hero('知识图谱 · 章节图谱', chapter, '只展示本章知识点；每个方法连接 3 道来自总题库的案例题（简单/中等/难点各 1 道），点击方法才展开，题目详情看右侧面板。') +
    '<section class="toolbar graph-toolbar">' +
      '<div class="graph-mode-row">' +
        '<button class="btn graph-back-btn" id="g-back-map" type="button" title="返回章节地图">← 返回章节地图</button>' +
        graphModeBar('chapters') +
        '<span class="graph-crumb">' + escapeHtml(chapter) + ' · ' + noteCount + ' 个知识点 · ' + caseCount + ' 道案例题 · ' + qCount + ' 道题 · ' + sectionCount + ' 个小节</span>' +
      '</div>' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="g-search" type="search" value="' + escapeHtml(graphState.search) + '" placeholder="搜索本章知识点…"></div>' +
        '<button class="btn" id="g-reset" type="button">重置视图</button>' +
        '<button class="btn' + (graphState.labelsAll ? ' active' : '') + '" id="g-labels" type="button">显示全部标签</button>' +
      '</div>' +
      '<div class="chips" id="g-filters">' +
        graphFilterChip('all', '全部', g.nodes.length) +
        graphFilterChip('概念', '概念', countCat('概念')) +
        graphFilterChip('方法', '方法', countCat('方法')) +
        graphFilterChip('案例', '案例', caseCount) +
      '</div>' +
    '</section>' +
    '<div class="graph-layout chapter-graph-layout">' +
      '<div class="graph-stage"><div class="graph-canvas-wrap graph-canvas-chapter">' +
        '<canvas id="graph-canvas" aria-label="章节知识图谱"></canvas>' +
        '<div class="graph-tip" id="graph-tip"></div>' +
        '<div class="graph-node-pop" id="graph-node-pop" hidden></div>' +
        '<div class="graph-hint">圆点 = 概念 &gt; 方法 &gt; 案例题 · 点方法展开 3 道案例题（简单/中等/难点各 1 道） · 虚线 = 案例题挂靠方法 · 单击查看 · 双击打开</div>' +
      '</div></div>' +
      '<aside class="graph-side">' +
        '<div class="graph-card" id="g-search-card" style="display:none"><h3>搜索结果</h3><div class="graph-search-results" id="g-search-results"></div></div>' +
        '<div class="graph-card"><h3>本章概览</h3>' +
          '<ul class="graph-legend">' +
            '<li><span class="legend-dot concept"></span>概念<span class="legend-count">' + countCat('概念') + '</span></li>' +
            '<li><span class="legend-dot method"></span>方法<span class="legend-count">' + countCat('方法') + '</span></li>' +
            '<li><span class="legend-dot case"></span>案例题<span class="legend-count">' + caseCount + '</span></li>' +
          '</ul>' +
          '<div class="graph-chapter-sections">' + sectionHtml + '</div>' +
          '<p class="graph-note">知识点共 ' + noteCount + ' 个，分布在 ' + sectionCount + ' 个小节；另有 ' + caseCount + ' 道案例题来自总题库，每个方法按简单(1-3分)、中等(4-6分)、难点(7-10分)各 1 道。圆点大小：概念最大、方法第二、案例题最小；案例题默认隐藏，点方法展开。部分章节题库暂无直接相关题时，案例题会按难度从总题库补充。题目不画入主图，点击知识点后在下方“节点信息”里查看相关题目和相邻知识点。</p>' +
        '</div>' +
        '<div class="graph-card" id="g-info"></div>' +
      '</aside>' +
    '</div>';
  window.scrollTo(0, 0);
  bindGraphModeButtons();
  setupGraphCanvas(g);
}

function renderGraphView() {
  graphCleanup && graphCleanup();
  graphCleanup = null;
  graphState.view.fitted = false;
  if (graphState.mode === 'chapter') {
    const exists = notes.some(function (n) { return n.chapter === graphState.chapter; });
    if (!exists) graphState.mode = 'chapters';
  }
  if (graphState.mode === 'chapters') { renderChapterMapView(); return; }
  if (graphState.mode === 'chapter') { renderChapterGraphView(); return; }
  renderAllGraphView();
}

function renderAllGraphView() {
  const g = buildGraphData();
  const noteCount = g.nodes.filter(function (n) { return n.kind === 'note'; }).length;
  const caseCount = g.nodes.filter(function (n) { return n.kind === 'case'; }).length;
  const countCat = function (c) {
    const base = g.nodes.filter(function (n) { return n.kind === 'note' && n.cat === c; }).length;
    return c === '案例' ? caseCount : base;
  };
  const linkedQuestions = g.nodes.filter(function (n) { return n.kind === 'question' && n.degree > 0; }).length;
  app.innerHTML =
    hero('知识图谱 · 全部关系', '《高等数学》全部关系', '这是原来的全量力导向图：知识点、题目与案例题混在一起。每个方法挂 3 道案例题（简单/中等/难点各 1 道），默认隐藏，点方法才展开。') +
    '<section class="toolbar graph-toolbar">' +
      '<div class="graph-mode-row">' + graphModeBar('all') + '</div>' +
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
        graphFilterChip('案例', '案例', caseCount) +
        graphFilterChip('question', '题目', questions.length) +
      '</div>' +
    '</section>' +
    '<div class="graph-layout">' +
      '<div class="graph-stage"><div class="graph-canvas-wrap">' +
        '<canvas id="graph-canvas" aria-label="知识图谱"></canvas>' +
        '<div class="graph-tip" id="graph-tip"></div>' +
        '<div class="graph-node-pop" id="graph-node-pop" hidden></div>' +
        '<div class="graph-hint">圆点按概念 &gt; 方法 &gt; 案例题分层 · 点方法展开 3 道案例题（简单/中等/难点各 1 道） · 虚线 = 案例题挂靠方法 · 拖动平移 · 滚轮缩放 · 单击查看</div>' +
      '</div></div>' +
      '<aside class="graph-side">' +
        '<div class="graph-card" id="g-search-card" style="display:none"><h3>搜索结果</h3><div class="graph-search-results" id="g-search-results"></div></div>' +
        '<div class="graph-card"><h3>图例</h3>' +
          '<ul class="graph-legend">' +
            '<li><span class="legend-dot concept"></span>概念<span class="legend-count">' + countCat('概念') + '</span></li>' +
            '<li><span class="legend-dot method"></span>方法<span class="legend-count">' + countCat('方法') + '</span></li>' +
            '<li><span class="legend-dot case"></span>案例题<span class="legend-count">' + caseCount + '</span></li>' +
            '<li><span class="legend-dot question"></span>题目<span class="legend-count">' + questions.length + '</span></li>' +
          '</ul>' +
          '<p class="graph-note">共 ' + g.nodes.length + ' 个节点：' + noteCount + ' 个概念/方法 + ' + caseCount + ' 道案例题（每个方法简单/中等/难点各 1 道）+ ' + questions.length + ' 道题。<br>圆点大小：概念最大、方法第二、案例题最小；案例题默认隐藏，点方法后在对应方法旁展开。<br>部分方法暂无直接相关题，其案例题按难度从总题库补充；已关联题目 ' + linkedQuestions + ' 道，未关联题目默认隐藏。</p>' +
        '</div>' +
        '<div class="graph-card" id="g-info"></div>' +
      '</aside>' +
    '</div>';
  window.scrollTo(0, 0);
  bindGraphModeButtons();
  setupGraphCanvas(g);
}

function setupGraphCanvas(g) {
  const canvas = document.getElementById('graph-canvas');
  const wrap = canvas.parentElement;
  const tip = document.getElementById('graph-tip');
  const pop = document.getElementById('graph-node-pop');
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
    const vis = g.nodes.filter(graphFitNodeVisible);
    if (!vis.length) {
      view.scale = 1; view.tx = width / 2; view.ty = height / 2; view.fitted = true;
      return;
    }
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    if (g.boxes) {
      g.boxes.forEach(function (box) {
        const hasVis = g.nodes.some(function (n) { return n._box === box && graphFitNodeVisible(n); });
        if (!hasVis) return;
        if (box.x < minX) minX = box.x;
        if (box.x + box.w > maxX) maxX = box.x + box.w;
        if (box.y < minY) minY = box.y;
        if (box.y + box.h > maxY) maxY = box.y + box.h;
      });
    }
    if (!isFinite(minX)) {
      vis.forEach(function (n) {
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
      });
    }
    const pad = g.chapterMode ? 26 : 54;
    const sx = (width - pad * 2) / Math.max(1, maxX - minX);
    const sy = (height - pad * 2) / Math.max(1, maxY - minY);
    const small = width < 600;
    const fit = Math.min(sx, sy);
    const s = g.chapterMode
      ? Math.max(small ? 0.68 : 0.28, Math.min(1.15, fit))
      : Math.max(0.15, Math.min(1.6, fit));
    view.scale = s;
    if (g.chapterMode && small && s > fit + 0.001) {
      // 窄屏不再把整章硬塞进 360px：保持可读字号，允许拖动查看，从左上开始。
      view.tx = pad - minX * s;
      view.ty = pad - minY * s;
    } else {
      view.tx = width / 2 - ((minX + maxX) / 2) * s;
      view.ty = height / 2 - ((minY + maxY) / 2) * s;
    }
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
      infoEl.innerHTML = '<h3>节点信息</h3><p class="graph-info-text">' +
        (g.chapterMode
          ? '点击图中任一知识点查看相关题目和相邻知识点；双击知识点直接打开笔记。'
          : '点击图中任一节点查看信息；双击节点直接打开对应笔记或题目。') + '</p>';
      return;
    }
    if (g.chapterMode && sel.kind === 'note') {
      const n = sel.ref;
      let html = '<h3>节点信息</h3><p class="graph-info-title">' + escapeHtml(n.title) + '</p><div class="graph-info-meta">' +
        '<span class="badge cat-' + catClass(n.category) + '">' + escapeHtml(n.category) + '</span>' +
        '<span class="badge chapter">' + escapeHtml(n.chapter) + '</span>' +
        (n.section ? '<span class="badge section">' + escapeHtml(n.section) + '</span>' : '') + '</div>';
      const plain = String((n && n.plain) || '').replace(/\s+/g, ' ').trim();
      if (plain) html += '<p class="graph-info-text">' + escapeHtml(plain.slice(0, 130)) + (plain.length > 130 ? '…' : '') + '</p>';
      if (sel.hasCases) {
        const caseN = g.nodes.filter(function (x) { return x.kind === 'case' && x.caseFor === sel.id; }).length;
        html += '<p class="graph-info-text graph-case-expanded">已展开 ' + caseN + ' 道案例题，点击旁边的小圆点查看题目。</p>';
      }
      const rel = sel.related || [];
      html += '<p class="graph-info-sub">相关题目（' + rel.length + '）</p>';
      if (rel.length) {
        html += '<div class="graph-related-list">' + rel.slice(0, 8).map(function (it) {
          let st = { state: it.isUpload ? 'review' : 'todo', label: it.isUpload ? '上传题 · 待复习' : '未做' };
          try { if (typeof noteRelatedStatus === 'function') st = noteRelatedStatus(it); } catch (e) {}
          return '<a class="graph-related-q" href="' + escapeHtml(it.href || '#') + '"><span>' + escapeHtml(it.title) + '</span><em class="' + escapeHtml(st.state) + '">' + escapeHtml(st.label) + '</em></a>';
        }).join('') + (rel.length > 8 ? '<p class="graph-info-text">还有 ' + (rel.length - 8) + ' 道，打开笔记查看全部。</p>' : '') + '</div>';
      } else {
        html += '<p class="graph-info-text">这个知识点暂时没有关联题目。</p>';
      }
      const relatedNotes = (n.related_notes || []).map(function (id) {
        const nn = noteById[id];
        if (!nn) return null;
        return { note: nn, inChapter: !!g.nodeById[id] };
      }).filter(Boolean);
      if (relatedNotes.length) {
        html += '<p class="graph-info-sub">相关知识点（' + relatedNotes.length + '）</p><div class="graph-neighbors">' + relatedNotes.slice(0, 12).map(function (r) {
          if (r.inChapter) return '<button type="button" class="graph-neighbor" data-gnode="' + escapeHtml(r.note.id) + '">' + escapeHtml(r.note.title) + '</button>';
          return '<a class="graph-neighbor" href="#/note/' + encodeURIComponent(r.note.id) + '">' + escapeHtml(r.note.title) + ' ↗</a>';
        }).join('') + (relatedNotes.length > 12 ? '<span class="no-kp">…</span>' : '') + '</div>';
      }
      if (Array.isArray(n.tags) && n.tags.length) {
        html += '<div class="graph-info-tags">' + n.tags.map(function (t) { return '<span class="tag">' + escapeHtml(t) + '</span>'; }).join('') + '</div>';
      }
      html += '<a class="btn graph-open-link" href="#/note/' + encodeURIComponent(sel.id) + '">打开知识点笔记 →</a>';
      infoEl.innerHTML = html;
      return;
    }
    let html = '<h3>节点信息</h3><p class="graph-info-title">' + escapeHtml(sel.label) + '</p><div class="graph-info-meta">';
    if (sel.kind === 'note') {
      html += '<span class="badge cat-' + catClass(sel.ref.category) + '">' + escapeHtml(sel.ref.category) + '</span><span class="badge chapter">知识点笔记</span>';
    } else if (sel.kind === 'case') {
      const q = sel.ref;
      html += '<span class="badge cat-case">案例题</span><span class="badge diff">' + escapeHtml(sel.bandLabel || q.difficulty) + '</span><span class="badge chapter">' + escapeHtml(q.chapter) + '</span><span class="badge type">' + escapeHtml(q.type) + '</span><span class="badge score">' + escapeHtml(q.score) + ' 分</span>';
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
    const openId = sel.kind === 'note' ? sel.id : (sel.kind === 'case' ? sel.ref.id : sel.id);
    html += '<a class="btn graph-open-link" href="' + (sel.kind === 'note' ? '#/note/' : '#/q/') + encodeURIComponent(openId) + '">' + (sel.kind === 'note' ? '打开知识点笔记' : (sel.kind === 'case' ? '查看题目' : '打开题目')) + ' →</a>';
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
      return '<button type="button" class="graph-result" data-gnode="' + escapeHtml(n.id) + '">' + escapeHtml(n.label) + '<span class="kind">' + (n.kind === 'note' ? escapeHtml(n.cat) : (n.kind === 'case' ? '案例题' : '题目')) + '</span></button>';
    }).join('');
  }
  function centerNode(n) {
    view.scale = Math.max(view.scale, 1.15);
    view.tx = width / 2 - n.x * view.scale;
    view.ty = height / 2 - n.y * view.scale;
    view.fitted = true;
  }
  function setGraphSelection(n) {
    graphState.selected = n ? n.id : null;
    graphState.selectedCaseFor = (n && n.kind === 'case' && n.caseFor) ? n.caseFor : '';
  }
  function selectNode(id, doCenter) {
    const n = g.nodeById[id];
    if (!n) return;
    setGraphSelection(n);
    if (doCenter) centerNode(n);
    updateInfo();
    draw();
  }
  function openNode(n) {
    if (n.kind === 'note') location.hash = '#/note/' + encodeURIComponent(n.id);
    else location.hash = '#/q/' + encodeURIComponent(n.kind === 'case' ? n.ref.id : n.id);
  }
  function measureText(txt) {
    return ctx.measureText(txt).width;
  }
  function fitLabel(label, maxW) {
    if (measureText(label) <= maxW) return label;
    let t = label;
    while (t.length > 2) {
      t = t.slice(0, -1);
      if (measureText(t + '…') <= maxW) return t + '…';
    }
    return '…';
  }
  function roundRectPath(x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function popupQuestions(n) {
    if (n.kind === 'case') return [];
    let rel = n.related;
    if (!rel || !rel.length) {
      try { rel = typeof noteRelatedQuestions === 'function' ? noteRelatedQuestions(n.ref) : []; } catch (e) { rel = []; }
    }
    return rel || [];
  }
  function nodePopHtml(n) {
    if (n.kind === 'case') {
      const q = n.ref;
      const d = (n.bandLabel || q.difficulty || '') + ' · ' + q.score + ' 分';
      return '<a class="btn btn-primary graph-pop-note" href="#/q/' + encodeURIComponent(q.id) + '">查看题目 →</a>' +
        '<div class="graph-pop-qs"><span class="graph-pop-qs-label">案例题 · ' + escapeHtml(d) + '</span></div>';
    }
    const label = n.cat === '概念' ? '打开概念页' : '打开案例笔记';
    let html = '<a class="btn btn-primary graph-pop-note" href="#/note/' + encodeURIComponent(n.id) + '">' + label + ' →</a>';
    const rel = popupQuestions(n);
    if (rel.length) {
      html += '<div class="graph-pop-qs"><span class="graph-pop-qs-label">相关题目</span>' + rel.slice(0, 3).map(function (it) {
        const href = it.href || ('#/q/' + encodeURIComponent(it.id || ''));
        return '<a class="graph-pop-q" href="' + escapeHtml(href) + '" title="' + escapeHtml(it.title) + '">' + escapeHtml(it.title) + ' →</a>';
      }).join('') + '</div>';
    }
    return html;
  }
  function updateNodePop(sel) {
    if (!pop) return null;
    const canShow = sel && sel._vis && ((sel.kind === 'note' && sel.cat === '概念') || sel.kind === 'case');
    if (!canShow) {
      pop.hidden = true;
      pop._for = '';
      return null;
    }
    if (pop._for !== sel.id) {
      pop.innerHTML = nodePopHtml(sel);
      pop._for = sel.id;
    }
    pop.hidden = false;
    const p = toScreen(sel);
    const r = Math.max(3, sel.r * Math.sqrt(view.scale));
    const pw = pop.offsetWidth || 196;
    const ph = pop.offsetHeight || 64;
    const gap = 32;
    let left = p.x > width * 0.55 ? (p.x - r - gap - pw) : (p.x + r + gap);
    if (left < 8) left = p.x + r + gap;
    if (left + pw > width - 8) left = Math.max(8, p.x - r - gap - pw);
    if (left < 8) left = Math.max(8, Math.min(width - pw - 8, left));
    if (left + pw > width - 8) left = Math.max(8, width - pw - 8);
    let top = p.y - ph / 2;
    top = Math.max(8, Math.min(height - ph - 8, top));
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    return {
      x: Math.max(left, Math.min(p.x, left + pw)),
      y: Math.max(top, Math.min(p.y, top + ph))
    };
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
    const popAnchor = updateNodePop(sel);
    const caseOwner = sel && sel.kind === 'case'
      ? (sel.caseFor || '')
      : (sel && sel.kind === 'note' && sel.cat === '方法' ? sel.id : '');
    // 章节模式：先画小节分区框
    if (g.boxes) {
      g.boxes.forEach(function (box) {
        const hasVis = g.nodes.some(function (n) { return n._box === box && n._vis; });
        if (!hasVis) return;
        const bx = box.x * view.scale + view.tx;
        const by = box.y * view.scale + view.ty;
        const bw = box.w * view.scale;
        const bh = box.h * view.scale;
        ctx.save();
        roundRectPath(bx, by, bw, bh, 12 * Math.min(1, view.scale));
        ctx.fillStyle = 'rgba(246, 242, 232, 0.74)';
        ctx.fill();
        const isSelBox = sel && sel._box === box;
        ctx.strokeStyle = isSelBox ? 'rgba(30, 92, 88, 0.62)' : 'rgba(166, 151, 128, 0.42)';
        ctx.lineWidth = isSelBox ? 1.5 : 1;
        ctx.stroke();
        const hpad = 14 * Math.min(1, view.scale);
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#1e5c58';
        ctx.font = '600 ' + Math.max(10, Math.min(13, 12 * Math.sqrt(view.scale))) + 'px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif';
        let title = box.title;
        if (measureText(title) > bw - hpad * 2 - 72) title = fitLabel(title, Math.max(40, bw - hpad * 2 - 72));
        ctx.fillText(title, bx + hpad, by + 19 * Math.min(1, view.scale));
        ctx.fillStyle = '#6b7473';
        ctx.font = '11px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(box.count + ' 个知识点', bx + bw - hpad, by + 19 * Math.min(1, view.scale));
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }
    // 画线
    for (let i = 0; i < g.edges.length; i++) {
      const e = g.edges[i];
      const a = g.nodeById[e.a], b = g.nodeById[e.b];
      if (!a._vis || !b._vis) continue;
      const pa = toScreen(a), pb = toScreen(b);
      let alpha = e.kind === 'question' ? 0.22 : (e.kind === 'case' ? 0.52 : 0.26);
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
      ctx.strokeStyle = e.kind === 'question' ? 'rgba(196,154,69,' + alpha + ')'
        : (e.kind === 'case' ? 'rgba(181,98,63,' + alpha + ')' : 'rgba(78,121,176,' + alpha + ')');
      ctx.lineWidth = lw;
      ctx.setLineDash(e.kind === 'case' ? [4, 3] : []);
      ctx.stroke();
      ctx.setLineDash([]);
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
      const siblingCase = caseOwner && n.kind === 'case' && n.caseFor === caseOwner;
      if (sel && n.id !== sel.id && !sel.adj[n.id] && !siblingCase) alpha *= 0.45;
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
    ctx.textAlign = 'left';
    ctx.font = '11px -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif';
    const labelBoxes = [];
    for (let i = 0; i < order.length; i++) {
      const n = order[i];
      const isEnd = n.id === graphState.selected || (hover && hover.id === n.id);
      const isRevealedCase = caseOwner && n.kind === 'case' && n.caseFor === caseOwner;
      const show = isEnd || isRevealedCase || (matches && matches[n.id]) || (g.chapterMode
        ? (graphState.labelsAll || g.nodes.length <= 20 || n.degree >= 4 || view.scale > 1.2)
        : (n.kind === 'note' && (graphState.labelsAll || n.degree >= 7 || view.scale > 1.45)));
      if (!show) continue;
      let nAlpha = 1;
      if (matches && !matches[n.id]) nAlpha = 0.2;
      if (sel && n.id !== sel.id && !sel.adj[n.id] && !isRevealedCase) nAlpha *= 0.5;
      ctx.globalAlpha = nAlpha;
      const p = toScreen(n);
      const r = Math.max(3, n.r * Math.sqrt(view.scale));
      let text = n.label;
      if (g.chapterMode) {
        if (text.length > 26) text = text.slice(0, 25) + '…';
      } else {
        if (text.length > 24) text = text.slice(0, 23) + '…';
      }
      const tw = measureText(text);
      const lxBase = p.x + r + 4;
      const lxLeft = p.x - r - 4 - tw;
      const lx = (lxBase + tw > width - 6) ? lxLeft : lxBase;
      // 展开的案例标签尽量错开上下位置，避免三个案例只显示出一两个标签
      const offsets = (isRevealedCase && !isEnd) ? [0, 16, -16, 32, -32] : [0];
      let ly = null;
      let box = null;
      for (let oi = 0; oi < offsets.length; oi++) {
        const ty = p.y + offsets[oi];
        if (ty < 10 || ty > height - 10) continue;
        const bo = { x1: lx - 3, y1: ty - 9, x2: lx + tw + 3, y2: ty + 9 };
        if (!isEnd) {
          let overlaps = false;
          for (let k = 0; k < labelBoxes.length; k++) {
            const b = labelBoxes[k];
            if (!(bo.x2 < b.x1 || bo.x1 > b.x2 || bo.y2 < b.y1 || bo.y1 > b.y2)) { overlaps = true; break; }
          }
          if (overlaps) continue;
        }
        ly = ty;
        box = bo;
        break;
      }
      if (ly === null) continue;
      labelBoxes.push(box);
      ctx.fillStyle = 'rgba(253,251,245,0.82)';
      ctx.fillRect(lx - 2, ly - 8, tw + 4, 16);
      ctx.fillStyle = n.kind === 'question' ? '#7a5c20' : (n.kind === 'case' ? '#7a3f2a' : '#26363a');
      ctx.fillText(text, lx, ly + 0.5);
      ctx.globalAlpha = 1;
    }
    // 选中概念/案例时：从节点拉一条线到旁边的操作浮层
    if (popAnchor && sel && sel._vis) {
      const p = toScreen(sel);
      const r = Math.max(3, sel.r * Math.sqrt(view.scale));
      const dx = popAnchor.x - p.x, dy = popAnchor.y - p.y;
      const dist = Math.hypot(dx, dy) || 1;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p.x + dx / dist * (r + 3), p.y + dy / dist * (r + 3));
      ctx.lineTo(popAnchor.x, popAnchor.y);
      ctx.strokeStyle = 'rgba(30,92,88,0.82)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(popAnchor.x, popAnchor.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = '#1e5c58';
      ctx.fill();
      ctx.restore();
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
      drag = { type: 'node', node: hit, offsetX: w.x - hit.x, offsetY: w.y - hit.y, startX: p.x, startY: p.y, moved: false, fixed: false };
      setGraphSelection(hit);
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
        if (!drag.fixed) {
          const w = toWorld(p.x, p.y);
          drag.node.x = w.x - drag.offsetX;
          drag.node.y = w.y - drag.offsetY;
        }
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
      tip.innerHTML = escapeHtml(hit.label) + '<small>' + (hit.kind === 'note' ? escapeHtml(hit.cat) : (hit.kind === 'case' ? '案例题' : '题目')) + '</small>';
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
        setGraphSelection(d.node);
        updateInfo();
        draw();
      }
    } else if (!d.moved) {
      setGraphSelection(null);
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
  const orphanEl = document.getElementById('g-orphans');
  if (orphanEl) {
    orphanEl.addEventListener('change', function (e) {
      graphState.hideOrphans = !!e.target.checked;
      fitView();
      draw();
    });
  }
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
