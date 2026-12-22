/* 学习增强模块：电子错题本、纸质笔记、游戏化、每日挑战、薄弱专练、白话解析 */
'use strict';

/* =========================================================
 * 通用小工具
 * ======================================================= */
function plusToast(msg) {
  let el = document.getElementById('plus-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'plus-toast';
    el.className = 'plus-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(plusToast._t);
  plusToast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
}
function plusTodayStr(ts) {
  const d = new Date(ts || Date.now());
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function plusEscapeAttr(s) {
  return escapeHtml(String(s == null ? '' : s));
}
function plusUid(prefix) {
  return (prefix || 'plus') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

/* =========================================================
 * 一、电子错题本
 * ======================================================= */
const PLUS_NOTEBOOK_REASONS = ['公式忘了', '思路卡壳', '计算失误', '概念不清', '审题错误', '其他'];
let plusNotebook = null;
let plusNotebookFilter = { q: '', reason: '', chapter: '' };

function loadNotebookData() {
  if (plusNotebook) return plusNotebook;
  const arr = STORAGE.get('notebook', []);
  plusNotebook = Array.isArray(arr) ? arr.filter(function (x) { return x && x.qid; }) : [];
  plusNotebook.forEach(function (e) {
    if (!Array.isArray(e.strokes)) e.strokes = [];
    if (!Array.isArray(e.tags)) e.tags = [];
  });
  return plusNotebook;
}
function saveNotebookData() {
  STORAGE.set('notebook', plusNotebook || []);
}
function notebookHas(qid) {
  return loadNotebookData().some(function (e) { return e.qid === qid; });
}
function notebookEntryOf(qid) {
  return loadNotebookData().find(function (e) { return e.qid === qid; }) || null;
}
function syncWrongNotebook() {
  loadNotebookData();
  if (typeof wrongSet === 'undefined') return;
  let changed = false;
  plusNotebook.forEach(function (e) {
    if (e && e.qid && qById[e.qid] && wrongSet.indexOf(e.qid) < 0) { wrongSet.push(e.qid); changed = true; }
  });
  if (changed && typeof saveWrongSet === 'function') saveWrongSet();
  wrongSet.forEach(function (id) {
    if (qById[id] && !notebookHas(id)) addToNotebook(id);
  });
}
function updateNotebookButtons() {
  document.querySelectorAll('[data-notebook-add]').forEach(function (btn) {
    const id = btn.getAttribute('data-notebook-add');
    const on = notebookHas(id);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? '✓ 已在错题本' : '✎ 收进错题本';
  });
}
function addToNotebook(qid, opts) {
  const q = qById[qid];
  if (!q) return false;
  loadNotebookData();
  const now = Date.now();
  const existing = notebookEntryOf(qid);
  if (existing) {
    if (opts && opts.reason) existing.reason = opts.reason;
    if (opts && opts.note) existing.note = opts.note;
    existing.updatedAt = now;
  } else {
    plusNotebook.unshift({
      qid: qid,
      reason: (opts && opts.reason) || '',
      note: (opts && opts.note) || '',
      tags: [],
      strokes: [],
      createdAt: now,
      updatedAt: now
    });
  }
  saveNotebookData();
  updateNotebookButtons();
  return true;
}
function removeFromNotebook(qid) {
  loadNotebookData();
  const idx = plusNotebook.findIndex(function (e) { return e.qid === qid; });
  if (idx >= 0) {
    plusNotebook.splice(idx, 1);
    saveNotebookData();
    updateNotebookButtons();
    return true;
  }
  return false;
}
function notebookEntryHtml(e) {
  const q = qById[e.qid];
  if (!q) return '';
  const reasonOpts = '<option value="">未选择错因</option>' + PLUS_NOTEBOOK_REASONS.map(function (r) {
    return '<option value="' + plusEscapeAttr(r) + '"' + (e.reason === r ? ' selected' : '') + '>' + plusEscapeAttr(r) + '</option>';
  }).join('');
  const kpHtml = (q.kps || []).length
    ? q.kps.filter(function (id) { return noteById[id]; }).map(function (id) { return noteLink(id, noteTitle(id)); }).join('')
    : '<span class="no-kp">暂无关联知识点</span>';
  return '<article class="nb-card" data-nb-card="' + plusEscapeAttr(q.id) + '">' +
    '<div class="nb-head">' +
      '<div><h3 class="nb-title">' + escapeHtml(q.title) + '</h3>' +
        '<div class="nb-meta"><span class="badge chapter">' + escapeHtml(q.chapter) + '</span><span class="badge type">' + escapeHtml(q.type) + '</span>' + difficultyBadge(q) + '<span class="badge score">' + escapeHtml(q.score) + ' 分</span></div>' +
      '</div>' +
      '<div class="nb-head-actions">' +
        '<button type="button" class="btn nb-annotate-btn" data-nb-annotate="1">✎ 开始批注</button>' +
        '<a class="btn" href="#/q/' + encodeURIComponent(q.id) + '">看原题</a>' +
        '<button type="button" class="btn nb-remove-btn" data-nb-remove="' + plusEscapeAttr(q.id) + '">移出</button>' +
      '</div>' +
    '</div>' +
    '<div class="nb-question-wrap">' +
      '<div class="nb-question">' + (q.type === '选择题' && typeof choiceOptionsHtml === 'function' ? choiceOptionsHtml(q) : (q.question_html || '')) + '</div>' +
      '<canvas class="nb-canvas" data-nb-canvas="' + plusEscapeAttr(q.id) + '"></canvas>' +
    '</div>' +
    '<div class="nb-tools" data-nb-tools="1">' +
      '<span class="nb-tools-label">批注工具</span>' +
      '<button type="button" class="nb-tool is-active" data-nb-tool="black" title="黑色笔">● 黑笔</button>' +
      '<button type="button" class="nb-tool nb-tool-red" data-nb-tool="red" title="红色笔">● 红笔</button>' +
      '<button type="button" class="nb-tool nb-tool-blue" data-nb-tool="blue" title="蓝色笔">● 蓝笔</button>' +
      '<button type="button" class="nb-tool nb-tool-hl" data-nb-tool="highlighter" title="浅黄荧光笔">▍荧光笔</button>' +
      '<button type="button" class="nb-tool" data-nb-tool="eraser" title="橡皮">◌ 橡皮</button>' +
      '<label class="nb-size-control" title="调节当前工具粗细"><span class="nb-tools-label">粗细</span>' +
        '<input class="nb-size" type="range" min="2" max="40" step="1" value="3" data-nb-size="1" aria-label="笔触粗细">' +
        '<span class="nb-size-value" data-nb-size-value="1">3px</span>' +
      '</label>' +
      '<button type="button" class="nb-tool" data-nb-undo="1">↶ 撤销</button>' +
      '<button type="button" class="nb-tool" data-nb-clear="1">清空批注</button>' +
    '</div>' +
    '<details class="answer nb-answer" data-qid="' + plusEscapeAttr(q.id) + '">' +
      '<summary>显示答案与解析（不离开本页）</summary>' +
      '<div class="answer-inner"></div>' +
    '</details>' +
    '<div class="nb-meta-edit">' +
      '<label class="nb-field"><span>错因</span><select data-nb-reason="' + plusEscapeAttr(q.id) + '">' + reasonOpts + '</select></label>' +
      '<div class="nb-field nb-kp"><span>相关知识点</span><div class="kp-links">' + kpHtml + '</div></div>' +
    '</div>' +
    '<div class="nb-mastery-row">' +
      '<span class="progress-label ' + plusEscapeAttr(progressStateOf(q.id)) + '">' + escapeHtml(masteryLabel(q.id) || '未标记') + '</span>' +
      '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'mastered' ? ' active' : '') + '" data-nb-mastery="mastered" data-nb-mastery-qid="' + plusEscapeAttr(q.id) + '">✓ 会了</button>' +
      '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'fuzzy' ? ' active' : '') + '" data-nb-mastery="fuzzy" data-nb-mastery-qid="' + plusEscapeAttr(q.id) + '">◐ 不太熟</button>' +
      '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'unknown' ? ' active' : '') + '" data-nb-mastery="unknown" data-nb-mastery-qid="' + plusEscapeAttr(q.id) + '">✗ 不会</button>' +
    '</div>' +
    '<label class="nb-note-label">便签 / 自己的思路<textarea class="nb-note" data-nb-note="' + plusEscapeAttr(q.id) + '" rows="2" placeholder="写下错因、关键公式或老师提醒……">' + escapeHtml(e.note || '') + '</textarea></label>' +
  '</article>';
}
function updateNotebookList() {
  const host = document.getElementById('notebook-list');
  if (!host) return;
  loadNotebookData();
  const f = plusNotebookFilter;
  const list = plusNotebook.filter(function (e) {
    const q = qById[e.qid];
    if (!q) return false;
    if (f.reason && e.reason !== f.reason) return false;
    if (f.chapter && q.chapter !== f.chapter) return false;
    if (f.q.trim()) {
      const text = [q.title, q.chapter, e.note, e.reason, (q.tags || []).join(' '), (q.kps || []).map(function (id) { return noteTitle(id); }).join(' ')].join(' ').toLowerCase();
      if (text.indexOf(f.q.trim().toLowerCase()) < 0) return false;
    }
    return true;
  });
  const bar = document.getElementById('notebook-count');
  if (bar) bar.textContent = '共 ' + plusNotebook.length + ' 条 · 当前显示 ' + list.length + ' 条';
  host.innerHTML = list.length ? list.map(notebookEntryHtml).join('') : '<div class="empty-state"><strong>错题本还是空的</strong><p>在题目卡片或题目详情里点「✎ 收进错题本」，或者点上方「导入错题集」，就能把错题一键收进来。</p><a class="btn primary" href="#/questions">去题库收题 →</a></div>';
  bindAnswerDetails(host);
  typesetMath(host, true);
  notebookInitCanvases(host);
  updateNotebookButtons();
}
function renderNotebookView() {
  loadNotebookData();
  const chapters = (DATA.stats.chapters || []).map(function (c) { return '<option value="' + plusEscapeAttr(c.name) + '">' + escapeHtml(c.name) + '</option>'; }).join('');
  const reasons = PLUS_NOTEBOOK_REASONS.map(function (r) { return '<option value="' + plusEscapeAttr(r) + '">' + escapeHtml(r) + '</option>'; }).join('');
  app.innerHTML = hero('电子错题本 · 三色批注', '我的电子错题本', '不用抄题：一键收入错题，直接在题目上画黑 / 红 / 蓝三色批注和浅黄荧光笔，配合错因、知识点和便签，把错题真正弄懂。') +
    '<section class="nb-toolbar" aria-label="错题本工具">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="nb-search" type="search" placeholder="搜索题目、错因、便签、知识点……" aria-label="搜索电子错题本"></div>' +
        '<select id="nb-reason-filter" aria-label="按错因筛选"><option value="">全部错因</option>' + reasons + '</select>' +
        '<select id="nb-chapter-filter" aria-label="按章节筛选"><option value="">全部章节</option>' + chapters + '</select>' +
        '<button type="button" class="btn primary" id="nb-import-wrong">导入错题集</button>' +
        '<a class="btn" href="#/paper">纸质 / 拍照笔记</a>' +
        '<a class="btn" href="#/data">导出备份</a>' +
      '</div>' +
      '<p class="nb-tip">批注只保存在本机浏览器，不离开当前页面；需要手机拍错题时，去「纸质 / 拍照笔记」上传照片。</p>' +
    '</section>' +
    '<p class="result-bar" id="notebook-count"></p>' +
    '<div class="nb-list" id="notebook-list"></div>';
  plusNotebookFilter = { q: '', reason: '', chapter: '' };
  updateNotebookList();
}
function nbWidthKey(tool) {
  const t = tool || 'black';
  return 'nbWidth' + t.charAt(0).toUpperCase() + t.slice(1);
}
function nbDefaultWidth(tool) {
  if (tool === 'highlighter') return 16;
  if (tool === 'eraser') return 18;
  return 3;
}
function nbToolWidth(card, tool) {
  const v = Number(card.dataset[nbWidthKey(tool)]);
  return (v >= 2 && v <= 40) ? v : nbDefaultWidth(tool);
}
function nbSyncSizeUi(card) {
  const tool = card.dataset.nbActiveTool || 'black';
  const range = card.querySelector('[data-nb-size]');
  const val = card.querySelector('[data-nb-size-value]');
  if (!range) return;
  range.value = String(nbToolWidth(card, tool));
  if (val) val.textContent = range.value + 'px';
  range.setAttribute('aria-label', tool === 'eraser' ? '橡皮粗细' : (tool === 'highlighter' ? '荧光笔粗细' : '笔触粗细'));
}
function notebookInitCanvases(root) {
  const host = root || document;
  loadNotebookData();
  host.querySelectorAll('.nb-card').forEach(function (card) {
    if (card.getAttribute('data-nb-bound') === '1') return;
    card.setAttribute('data-nb-bound', '1');
    const qid = card.getAttribute('data-nb-card');
    const canvas = card.querySelector('.nb-canvas');
    const wrap = card.querySelector('.nb-question-wrap');
    if (!canvas || !wrap) return;
    card.dataset.nbActiveTool = 'black';
    function entry() { return notebookEntryOf(qid); }
    function setupCanvas() {
      const e = entry(); if (!e) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(200, Math.round(rect.width));
      const h = Math.max(220, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas._plusW = w; canvas._plusH = h;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      e.strokes.forEach(function (st) { drawNoteStroke(ctx, st, w, h); });
    }
    function drawNoteStroke(ctx, st, w, h) {
      if (!st || !Array.isArray(st.points) || !st.points.length) return;
      ctx.save();
      ctx.globalCompositeOperation = st.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = st.color || '#1f2933';
      ctx.fillStyle = st.color || '#1f2933';
      ctx.lineWidth = Number(st.width) || 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (st.points.length === 1) {
        const p = st.points[0];
        ctx.beginPath();
        ctx.arc(p[0] * w, p[1] * h, Math.max(1, (Number(st.width) || 3) / 2), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        st.points.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p[0] * w, p[1] * h); else ctx.lineTo(p[0] * w, p[1] * h); });
        ctx.stroke();
      }
      ctx.restore();
    }
    let drawing = false, last = null, stroke = null;
    canvas.addEventListener('pointerdown', function (ev) {
      if (!card.classList.contains('is-annotating')) return;
      ev.preventDefault();
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      const e = entry(); if (!e) return;
      const rect = canvas.getBoundingClientRect();
      const tool = card.dataset.nbActiveTool || 'black';
      const colorMap = { black: '#1f2933', red: '#d6453d', blue: '#2f6fae', highlighter: 'rgba(255,214,64,.42)', eraser: '#000' };
      stroke = {
        color: colorMap[tool] || '#1f2933',
        width: nbToolWidth(card, tool),
        erase: tool === 'eraser',
        points: [[(ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height]]
      };
      e.strokes.push(stroke);
      last = { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
      const ctx = canvas.getContext('2d');
      drawNoteStroke(ctx, stroke, canvas._plusW || rect.width, canvas._plusH || rect.height);
      drawing = true;
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (!drawing || !stroke) return;
      ev.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
      stroke.points.push([x / rect.width, y / rect.height]);
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
      last = { x: x, y: y };
    });
    function finish() {
      if (!drawing) return;
      drawing = false;
      stroke = null;
      saveNotebookData();
    }
    canvas.addEventListener('pointerup', finish);
    canvas.addEventListener('pointercancel', finish);
    canvas.addEventListener('pointerleave', function (ev) { if (drawing) finish(); });
    setupCanvas();
    if (window.ResizeObserver) {
      let t = null;
      const ro = new ResizeObserver(function () { clearTimeout(t); t = setTimeout(setupCanvas, 120); });
      ro.observe(wrap);
      card._plusResizeObserver = ro;
    }
    window.addEventListener('resize', function () { clearTimeout(card._plusResizeT); card._plusResizeT = setTimeout(setupCanvas, 180); });
  });
}
function notebookBindPage() {
  const search = document.getElementById('nb-search');
  if (search) search.addEventListener('input', debounce(function () { plusNotebookFilter.q = search.value; updateNotebookList(); }, 160));
  const reason = document.getElementById('nb-reason-filter');
  if (reason) reason.addEventListener('change', function () { plusNotebookFilter.reason = reason.value || ''; updateNotebookList(); });
  const chapter = document.getElementById('nb-chapter-filter');
  if (chapter) chapter.addEventListener('change', function () { plusNotebookFilter.chapter = chapter.value || ''; updateNotebookList(); });
  const imp = document.getElementById('nb-import-wrong');
  if (imp) imp.addEventListener('click', function () {
    loadWrongSet();
    let n = 0;
    wrongSet.forEach(function (id) { if (qById[id] && !notebookHas(id)) { addToNotebook(id); n += 1; } });
    updateNotebookList();
    plusToast(n ? '已导入 ' + n + ' 道错题' : '错题集里没有新题可导入');
  });
  const list = document.getElementById('notebook-list');
  if (!list) return;
  list.addEventListener('click', function (e) {
    const card = e.target.closest('.nb-card'); if (!card) return;
    const qid = card.getAttribute('data-nb-card');
    const entry = notebookEntryOf(qid); if (!entry) return;
    const mb = e.target.closest('[data-nb-mastery]');
    if (mb) {
      const val = mb.getAttribute('data-nb-mastery');
      if (masteryOf(qid) === val) clearQuestionProgress(qid);
      else recordMastery(qid, val);
      if (parseRoute().name === 'wrong') render();
      else updateNotebookList();
      return;
    }
    const annotate = e.target.closest('[data-nb-annotate]');
    if (annotate) {
      card.classList.toggle('is-annotating');
      annotate.classList.toggle('active', card.classList.contains('is-annotating'));
      annotate.textContent = card.classList.contains('is-annotating') ? '✓ 完成批注' : '✎ 开始批注';
      if (card.classList.contains('is-annotating')) nbSyncSizeUi(card);
      return;
    }
    const tool = e.target.closest('button[data-nb-tool]');
    if (tool) {
      card.dataset.nbActiveTool = tool.getAttribute('data-nb-tool') || 'black';
      card.querySelectorAll('button[data-nb-tool]').forEach(function (b) { b.classList.toggle('is-active', b === tool); });
      nbSyncSizeUi(card);
      return;
    }
    if (e.target.closest('[data-nb-undo]')) {
      entry.strokes.pop(); saveNotebookData();
      card.querySelector('.nb-canvas').dispatchEvent(new Event('plus-redraw'));
      redrawNotebookCard(card); return;
    }
    if (e.target.closest('[data-nb-clear]')) {
      if (!entry.strokes.length) return;
      if (!confirm('清空这道题的所有批注？')) return;
      entry.strokes = []; saveNotebookData(); redrawNotebookCard(card); return;
    }
    const rm = e.target.closest('[data-nb-remove]');
    if (rm) {
      if (!confirm('把这道题移出错题集？')) return;
      if (parseRoute().name === 'wrong' && typeof wrongSet !== 'undefined') {
        const wi = wrongSet.indexOf(qid);
        if (wi >= 0) { wrongSet.splice(wi, 1); saveWrongSet(); }
        removeFromNotebook(qid);
        render();
        plusToast('已移出错题集');
        return;
      }
      removeFromNotebook(qid); updateNotebookList(); plusToast('已移出电子错题本'); return;
    }
  });
  list.addEventListener('change', function (e) {
    const sel = e.target.closest('[data-nb-reason]');
    const note = e.target.closest('[data-nb-note]');
    const qid = (sel || note) ? (sel || note).getAttribute(sel ? 'data-nb-reason' : 'data-nb-note') : '';
    if (!qid) return;
    const entry = notebookEntryOf(qid); if (!entry) return;
    if (sel) entry.reason = sel.value || '';
    if (note) entry.note = note.value || '';
    entry.updatedAt = Date.now(); saveNotebookData();
  });
  list.addEventListener('input', function (e) {
    const size = e.target.closest('[data-nb-size]');
    if (size) {
      const card = size.closest('.nb-card'); if (!card) return;
      const tool = card.dataset.nbActiveTool || 'black';
      const v = Math.max(2, Math.min(40, Number(size.value) || nbDefaultWidth(tool)));
      card.dataset[nbWidthKey(tool)] = String(v);
      const out = card.querySelector('[data-nb-size-value]');
      if (out) out.textContent = v + 'px';
      return;
    }
    const note = e.target.closest('[data-nb-note]');
    if (!note) return;
    const entry = notebookEntryOf(note.getAttribute('data-nb-note'));
    if (entry) { entry.note = note.value || ''; entry.updatedAt = Date.now(); saveNotebookData(); }
  });
}
function redrawNotebookCard(card) {
  const wrap = card.querySelector('.nb-question-wrap');
  const canvas = card.querySelector('.nb-canvas');
  if (!wrap || !canvas) return;
  const rect = wrap.getBoundingClientRect();
  const w = Math.max(200, Math.round(rect.width)), h = Math.max(220, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas._plusW = w; canvas._plusH = h;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const e = notebookEntryOf(card.getAttribute('data-nb-card')); if (!e) return;
  e.strokes.forEach(function (st) {
    if (!st.points || !st.points.length) return;
    ctx.save();
    ctx.globalCompositeOperation = st.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.color; ctx.fillStyle = st.color; ctx.lineWidth = Number(st.width) || 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (st.points.length === 1) { const p = st.points[0]; ctx.beginPath(); ctx.arc(p[0] * w, p[1] * h, Math.max(1, (Number(st.width) || 3) / 2), 0, Math.PI * 2); ctx.fill(); }
    else { ctx.beginPath(); st.points.forEach(function (p, i) { if (!i) ctx.moveTo(p[0] * w, p[1] * h); else ctx.lineTo(p[0] * w, p[1] * h); }); ctx.stroke(); }
    ctx.restore();
  });
}

/* =========================================================
 * 五、纸质 / 拍照笔记
 * ======================================================= */
let plusPaperNotes = null;
let plusPaperFilter = { q: '', chapter: '' };
let plusPaperDraft = { images: [] };
let plusPaperBusy = false;

function plusEscapeAttrP(s) { return plusEscapeAttr(s); }
function plusPaperLoad() {
  if (plusPaperNotes) return Promise.resolve(plusPaperNotes);
  return STORAGE.paperNotes.getAll().then(function (list) {
    plusPaperNotes = Array.isArray(list) ? list.slice().sort(function (a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); }) : [];
    return plusPaperNotes;
  }).catch(function () { plusPaperNotes = []; return plusPaperNotes; });
}
function plusCompressImage(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = function () { reject(new Error('图片读取失败')); };
    reader.onload = function () {
      const img = new Image();
      img.onerror = function () { reject(new Error('图片无法解析')); };
      img.onload = function () {
        const maxW = 1400, maxH = 1800;
        let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        const scale = Math.min(1, maxW / w, maxH / h);
        w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        try { resolve(c.toDataURL('image/jpeg', 0.78)); } catch (e) { reject(e); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function paperDraftPreviewHtml() {
  if (!plusPaperDraft.images.length) return '<p class="paper-draft-empty">还没有图片。可一次选择多张拍照 / 相册图片。</p>';
  return plusPaperDraft.images.map(function (src, i) {
    return '<div class="paper-draft-thumb"><img src="' + src + '" alt="待保存笔记图片"><button type="button" class="paper-thumb-remove" data-paper-draft-remove="' + i + '" aria-label="移除这张图片">×</button></div>';
  }).join('');
}
function paperEntryHtml(e) {
  const chapters = (DATA.stats.chapters || []).map(function (c) { return c.name; });
  if (e.chapter && chapters.indexOf(e.chapter) < 0) chapters.push(e.chapter);
  const chapterOpts = '<option value="">未分类</option>' + chapters.map(function (c) { return '<option value="' + plusEscapeAttrP(c) + '"' + (e.chapter === c ? ' selected' : '') + '>' + escapeHtml(c) + '</option>'; }).join('');
  const imgs = (e.images || []).map(function (src, i) {
    return '<div class="paper-img-wrap"><img class="paper-img" src="' + src + '" alt="纸质笔记图片" data-paper-img="' + plusEscapeAttrP(e.id) + ':' + i + '">' +
      '<div class="paper-img-actions"><button type="button" data-paper-move="' + plusEscapeAttrP(e.id) + ':' + i + ':-1" title="前移">↑</button>' +
      '<button type="button" data-paper-move="' + plusEscapeAttrP(e.id) + ':' + i + ':1" title="后移">↓</button>' +
      '<button type="button" data-paper-remove-img="' + plusEscapeAttrP(e.id) + ':' + i + '" title="删除图片">×</button></div></div>';
  }).join('');
  return '<article class="paper-card" data-paper-card="' + plusEscapeAttrP(e.id) + '">' +
    '<div class="paper-card-head"><input class="paper-title-input" data-paper-field="title" value="' + plusEscapeAttrP(e.title || '未命名纸质笔记') + '" aria-label="纸质笔记标题">' +
      '<span class="paper-time">' + escapeHtml(formatDateTime(e.updatedAt || e.createdAt || Date.now())) + '</span></div>' +
    '<div class="paper-meta-row"><label>章节 <select data-paper-field="chapter">' + chapterOpts + '</select></label>' +
      '<label>标签 <input class="paper-tags-input" data-paper-field="tags" value="' + plusEscapeAttrP((e.tags || []).join('，')) + '" placeholder="如：极限, 公式"></label></div>' +
    '<div class="paper-images">' + imgs + '</div>' +
    '<label class="paper-note-label">文字笔记<textarea data-paper-field="note" rows="3" placeholder="写下笔记内容、老师讲的话或自己的总结……">' + escapeHtml(e.note || '') + '</textarea></label>' +
    (e.ocrText ? '<div class="paper-ocr-text"><strong>AI 提取文字</strong><div>' + escapeHtml(e.ocrText) + '</div></div>' : '') +
    '<div class="paper-actions">' +
      '<button type="button" class="btn primary" data-paper-save="' + plusEscapeAttrP(e.id) + '">保存修改</button>' +
      '<button type="button" class="btn" data-paper-ocr="' + plusEscapeAttrP(e.id) + '">' + (typeof aiIsConfigured === 'function' && aiIsConfigured() ? 'AI 提取文字' : 'AI 提取文字（先配置接口）') + '</button>' +
      '<button type="button" class="btn paper-delete" data-paper-delete="' + plusEscapeAttrP(e.id) + '">删除</button>' +
    '</div>' +
  '</article>';
}
function updatePaperList() {
  const host = document.getElementById('paper-list');
  if (!host) return;
  const list = plusPaperNotes || [];
  const f = plusPaperFilter;
  const shown = list.filter(function (e) {
    if (f.chapter && e.chapter !== f.chapter) return false;
    if (f.q.trim()) {
      const text = [e.title, e.chapter, (e.tags || []).join(' '), e.note, e.ocrText].join(' ').toLowerCase();
      if (text.indexOf(f.q.trim().toLowerCase()) < 0) return false;
    }
    return true;
  });
  const bar = document.getElementById('paper-count');
  if (bar) bar.textContent = '共 ' + list.length + ' 篇纸质笔记 · 当前显示 ' + shown.length + ' 篇';
  host.innerHTML = shown.length ? shown.map(paperEntryHtml).join('') : '<div class="empty-state"><strong>还没有纸质笔记</strong><p>点击上面的「选择图片 / 拍照」，把讲义、课堂笔记或错题照片收进来，可以加标题、章节和标签，也支持 AI 提取文字。</p></div>';
}
function renderPaperNotesView() {
  const chapters = (DATA.stats.chapters || []).map(function (c) { return '<option value="' + plusEscapeAttrP(c.name) + '">' + escapeHtml(c.name) + '</option>'; }).join('');
  app.innerHTML = hero('我的笔记 · 拍照上传', '我的纸质笔记', '把纸质笔记、讲义和错题照片拍下来存进这里；支持多图排序、标题、章节、标签、搜索、文字备注，以及用已配置的 AI 接口提取图片文字。') +
    '<section class="paper-form-card" aria-label="添加纸质笔记">' +
      '<div class="paper-form-row">' +
        '<label class="paper-file-label btn primary">选择图片 / 拍照<input id="paper-file" type="file" accept="image/*" multiple hidden></label>' +
        '<input id="paper-title" class="paper-title-input" placeholder="标题（可选）">' +
        '<select id="paper-chapter"><option value="">章节（可选）</option>' + chapters + '</select>' +
        '<input id="paper-tags" class="paper-tags-input" placeholder="标签（逗号分隔）">' +
      '</div>' +
      '<div class="paper-draft-thumbs" id="paper-draft-thumbs"><p class="paper-draft-empty">还没有图片。可一次选择多张拍照 / 相册图片。</p></div>' +
      '<textarea id="paper-note" rows="2" placeholder="写一点文字说明（可选）"></textarea>' +
      '<div class="paper-form-actions"><button type="button" class="btn primary" id="paper-save-btn">保存到纸质笔记</button><span class="paper-form-hint">图片会自动压缩，只保存在本机浏览器，占空间更小。</span></div>' +
    '</section>' +
    '<section class="toolbar" aria-label="筛选纸质笔记"><div class="toolbar-row">' +
      '<div class="search-box"><input id="paper-search" type="search" placeholder="搜索标题、标签、文字、OCR……" aria-label="搜索纸质笔记"></div>' +
      '<select id="paper-chapter-filter"><option value="">全部章节</option>' + chapters + '</select>' +
      '<a class="btn" href="#/notebook">电子错题本</a>' +
    '</div></section>' +
    '<p class="result-bar" id="paper-count"></p>' +
    '<div class="paper-list" id="paper-list"><div class="empty-state">正在读取纸质笔记…</div></div>';
  plusPaperFilter = { q: '', chapter: '' };
  plusPaperDraft = { images: [] };
  plusPaperLoad().then(function () { updatePaperList(); });
}
function paperBindPage() {
  const file = document.getElementById('paper-file');
  const saveBtn = document.getElementById('paper-save-btn');
  const search = document.getElementById('paper-search');
  const chapterFilter = document.getElementById('paper-chapter-filter');
  const list = document.getElementById('paper-list');
  const thumbs = document.getElementById('paper-draft-thumbs');
  function refreshThumbs() { if (thumbs) thumbs.innerHTML = paperDraftPreviewHtml(); }
  if (file) file.addEventListener('change', function () {
    const files = Array.prototype.slice.call(file.files || []);
    if (!files.length) return;
    saveBtn.disabled = true; saveBtn.textContent = '图片处理中…';
    Promise.all(files.slice(0, 8).map(plusCompressImage)).then(function (urls) {
      plusPaperDraft.images = plusPaperDraft.images.concat(urls).slice(0, 8);
      refreshThumbs();
    }).catch(function (err) { plusToast('图片处理失败：' + (err && err.message ? err.message : '未知错误')); })
      .then(function () { saveBtn.disabled = false; saveBtn.textContent = '保存到纸质笔记'; file.value = ''; });
  });
  if (saveBtn) saveBtn.addEventListener('click', function () {
    if (plusPaperBusy) return;
    const titleEl = document.getElementById('paper-title');
    const chapterEl = document.getElementById('paper-chapter');
    const tagsEl = document.getElementById('paper-tags');
    const noteEl = document.getElementById('paper-note');
    const images = (plusPaperDraft.images || []).slice();
    const title = (titleEl.value || '').trim() || ('纸质笔记 ' + plusTodayStr());
    const note = (noteEl.value || '').trim();
    if (!images.length && !note) { plusToast('请先选择图片或写一点文字'); return; }
    plusPaperBusy = true; saveBtn.disabled = true; saveBtn.textContent = '保存中…';
    const entry = {
      id: plusUid('paper'),
      title: title,
      chapter: chapterEl.value || '',
      tags: splitUploadTags ? splitUploadTags(tagsEl.value || '') : String(tagsEl.value || '').split(/[，,]/).map(function (s) { return s.trim(); }).filter(Boolean),
      note: note,
      images: images,
      ocrText: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    STORAGE.paperNotes.putMany([entry]).then(function () {
      plusPaperNotes = null; plusPaperDraft.images = [];
      titleEl.value = ''; chapterEl.value = ''; tagsEl.value = ''; noteEl.value = '';
      refreshThumbs();
      return plusPaperLoad();
    }).then(function () { updatePaperList(); plusToast('已保存到纸质笔记'); })
      .catch(function (err) { plusToast('保存失败：' + (err && err.message ? err.message : '未知错误')); })
      .then(function () { plusPaperBusy = false; saveBtn.disabled = false; saveBtn.textContent = '保存到纸质笔记'; });
  });
  if (thumbs) thumbs.addEventListener('click', function (e) {
    const rm = e.target.closest('[data-paper-draft-remove]');
    if (!rm) return;
    const i = Number(rm.getAttribute('data-paper-draft-remove'));
    if (i >= 0) plusPaperDraft.images.splice(i, 1);
    refreshThumbs();
  });
  if (search) search.addEventListener('input', debounce(function () { plusPaperFilter.q = search.value; updatePaperList(); }, 160));
  if (chapterFilter) chapterFilter.addEventListener('change', function () { plusPaperFilter.chapter = chapterFilter.value || ''; updatePaperList(); });
  if (!list) return;
  function findEntry(id) { return (plusPaperNotes || []).find(function (x) { return x.id === id; }); }
  function syncEntryFromCard(card, entry) {
    card.querySelectorAll('[data-paper-field]').forEach(function (el) {
      const f = el.getAttribute('data-paper-field');
      if (f === 'tags') entry.tags = String(el.value || '').split(/[，,]/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12);
      else if (f === 'note' || f === 'chapter' || f === 'title') entry[f] = el.value || '';
    });
    entry.updatedAt = Date.now();
  }
  list.addEventListener('change', function (e) {
    const f = e.target.closest('[data-paper-field]'); if (!f) return;
    const card = f.closest('.paper-card'); const id = card && card.getAttribute('data-paper-card');
    const entry = id && findEntry(id); if (!entry) return;
    syncEntryFromCard(card, entry);
    STORAGE.paperNotes.putMany([entry]).catch(function () { plusToast('保存失败'); });
  });
  list.addEventListener('click', function (e) {
    const save = e.target.closest('[data-paper-save]');
    if (save) {
      const card = save.closest('.paper-card'); const entry = findEntry(save.getAttribute('data-paper-save'));
      if (!card || !entry) return;
      syncEntryFromCard(card, entry);
      STORAGE.paperNotes.putMany([entry]).then(function () { updatePaperList(); plusToast('已保存修改'); }).catch(function () { plusToast('保存失败'); });
      return;
    }
    const del = e.target.closest('[data-paper-delete]');
    if (del) {
      if (!confirm('删除这篇纸质笔记？图片也会一起删除。')) return;
      const id = del.getAttribute('data-paper-delete');
      STORAGE.paperNotes.remove(id).then(function () { if (plusPaperNotes) plusPaperNotes = plusPaperNotes.filter(function (x) { return x.id !== id; }); updatePaperList(); plusToast('已删除'); });
      return;
    }
    const mv = e.target.closest('[data-paper-move]');
    if (mv) {
      const parts = String(mv.getAttribute('data-paper-move')).split(':');
      const entry = findEntry(parts[0]); const i = Number(parts[1]), dir = Number(parts[2]);
      if (!entry || !entry.images) return;
      const j = i + dir; if (j < 0 || j >= entry.images.length) return;
      const t = entry.images[i]; entry.images[i] = entry.images[j]; entry.images[j] = t;
      entry.updatedAt = Date.now(); STORAGE.paperNotes.putMany([entry]).then(updatePaperList); return;
    }
    const rmImg = e.target.closest('[data-paper-remove-img]');
    if (rmImg) {
      const parts = String(rmImg.getAttribute('data-paper-remove-img')).split(':');
      const entry = findEntry(parts[0]); const i = Number(parts[1]);
      if (!entry || !entry.images || i < 0 || i >= entry.images.length) return;
      if (!confirm('删除这张图片？')) return;
      entry.images.splice(i, 1); entry.updatedAt = Date.now();
      STORAGE.paperNotes.putMany([entry]).then(updatePaperList); return;
    }
    const ocr = e.target.closest('[data-paper-ocr]');
    if (ocr) {
      const id = ocr.getAttribute('data-paper-ocr'); const entry = findEntry(id);
      if (!entry) return;
      if (typeof aiIsConfigured !== 'function' || !aiIsConfigured()) { plusToast('请先到「AI 设置」配置接口，再用 AI 提取纸质笔记文字'); return; }
      if (!entry.images || !entry.images.length) { plusToast('这篇笔记没有图片，无法 OCR'); return; }
      ocr.disabled = true; ocr.textContent = '提取中…';
      plusPaperOcr(entry).catch(function (err) { plusToast('AI 提取失败：' + (err && err.message ? err.message : '未知错误')); })
        .then(function () { ocr.disabled = false; ocr.textContent = 'AI 提取文字'; });
    }
  });
}
function plusPaperOcr(entry) {
  const cfg = loadAiConfig();
  const images = entry.images.slice(0, 4).map(function (url) { return { type: 'image_url', image_url: { url: url } }; });
  const content = [{ type: 'text', text: '请识别以下纸质笔记 / 讲义图片中的全部文字，数学公式用 LaTeX 的 $...$ 表示，按原顺序分段输出纯文本，不要添加解释。' }].concat(images);
  return aiRequest(cfg, { model: cfg.model, max_tokens: 1600, messages: [{ role: 'user', content: content }] }, 120000).then(function (text) {
    entry.ocrText = String(text || '').trim().slice(0, 12000);
    entry.updatedAt = Date.now();
    return STORAGE.paperNotes.putMany([entry]);
  }).then(function () { updatePaperList(); plusToast('图片文字已提取'); });
}

/* =========================================================
 * 二、薄弱项专练 & 每日挑战
 * ======================================================= */
function weakPracticeSectionHtml() {
  const chapters = DATA.stats.chapters || [];
  const chOpts = '<option value="">全部章节</option>' + chapters.map(function (c) { return '<option value="' + plusEscapeAttr(c.name) + '">' + escapeHtml(c.name) + '（' + c.count + ' 题）</option>'; }).join('');
  const counts = { unknown: 0, fuzzy: 0, wrong: 0, due: 0 };
  questions.forEach(function (q) {
    const m = masteryOf(q.id);
    if (m === 'unknown') counts.unknown += 1;
    if (m === 'fuzzy') counts.fuzzy += 1;
    if (wrongSet.indexOf(q.id) >= 0) counts.wrong += 1;
    if (reviewInfo(q.id).due) counts.due += 1;
  });
  return '<section class="weak-practice-card" aria-label="薄弱项专练">' +
    '<div class="weak-practice-head"><div><p class="review-eyebrow">薄弱项专练</p><h2>从最薄弱的地方直接开练</h2>' +
      '<p class="review-section-desc">选范围、选弱项原因，5–10 题集中练；做对了可以连续加练，连对会连击，错题会继续留在错题集。</p></div></div>' +
    '<div class="weak-practice-controls"><label class="quiz-field">范围 <select id="weak-practice-scope">' + chOpts + '</select></label>' +
      '<div class="weak-practice-reasons" role="group" aria-label="弱项类型">' +
        '<button type="button" class="chip is-active" data-weak-reason="mixed">综合薄弱</button>' +
        '<button type="button" class="chip" data-weak-reason="unknown">不会 ' + counts.unknown + '</button>' +
        '<button type="button" class="chip" data-weak-reason="fuzzy">不太熟 ' + counts.fuzzy + '</button>' +
        '<button type="button" class="chip" data-weak-reason="wrong">错题 ' + counts.wrong + '</button>' +
        '<button type="button" class="chip" data-weak-reason="due">今日到期 ' + counts.due + '</button>' +
      '</div>' +
      '<label class="quiz-field">题量 <select id="weak-practice-count"><option value="5">5 题</option><option value="8" selected>8 题</option><option value="10">10 题</option></select></label>' +
      '<button type="button" class="btn btn-primary" data-weak-start="1">开始薄弱专练 →</button>' +
    '</div></section>';
}
function dailyChallengeQuestion() {
  const key = plusTodayStr();
  const hard = questions.filter(function (q) { return q.difficulty_level >= 7; });
  const pool = hard.length ? hard : questions.slice();
  if (!pool.length) return null;
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return pool[Math.abs(h) % pool.length];
}
function dailyChallengeHtml() {
  if (typeof dailyChallengeQuestion !== 'function') return '';
  const q = dailyChallengeQuestion();
  if (!q) return '';
  const today = plusTodayStr();
  const rec = progressMap[q.id];
  const done = rec && Number(rec.lastReviewAt) >= startOfLocalDay(Date.now());
  return '<section class="daily-card" aria-label="每日挑战">' +
    '<div class="daily-main"><span class="daily-kicker">每日挑战 · ' + plusTodayStr() + '</span>' +
      '<h2>今天这道难题，敢不敢来试试？</h2>' +
      '<p><span class="badge chapter">' + escapeHtml(q.chapter) + '</span> <span class="badge type">' + escapeHtml(q.type) + '</span> ' + difficultyBadge(q) + ' <strong>' + escapeHtml(q.title) + '</strong></p>' +
      '<p class="daily-desc">' + (done ? '今天已经挑战过这道题了，可以再回顾一遍解析或挑战同难度难题。' : '一道 Lv.' + escapeHtml(q.difficulty_level) + ' 的难题，先自己想 3 分钟，再看分步提示和白话解析。') + '</p>' +
    '</div>' +
    '<div class="daily-actions"><a class="btn btn-primary" href="#/q/' + encodeURIComponent(q.id) + '?daily=1">' + (done ? '再看一遍 →' : '开始挑战 →') + '</a>' +
      '<a class="btn" href="#/questions?level=7-10">更多难题 Lv.7–10</a></div>' +
  '</section>';
}

/* =========================================================
 * 六、奥特曼能量 / 炸弹 / 章节约 Boss 游戏化
 * ======================================================= */
let plusGame = null;
let plusQuizStreak = null;
function gameDefaultState() {
  const bosses = {};
  (DATA.stats.chapters || []).forEach(function (c) { bosses[c.name] = { damage: 0, defeated: false }; });
  return { stars: 0, totalStars: 0, bombs: 0, combo: 0, bestCombo: 0, bosses: bosses, badges: [], awarded: {}, enabled: true, updatedAt: 0 };
}
function loadGameState() {
  if (plusGame) return plusGame;
  const raw = STORAGE.get('game', null);
  const base = gameDefaultState();
  if (raw && typeof raw === 'object') {
    base.stars = Math.max(0, Number(raw.stars) || 0);
    base.totalStars = Math.max(0, Number(raw.totalStars) || 0);
    base.bombs = Math.max(0, Number(raw.bombs) || 0);
    base.combo = Math.max(0, Number(raw.combo) || 0);
    base.bestCombo = Math.max(base.combo, Number(raw.bestCombo) || 0);
    base.enabled = raw.enabled !== false;
    base.badges = Array.isArray(raw.badges) ? raw.badges : [];
    base.updatedAt = Number(raw.updatedAt) || 0;
    if (raw.bosses && typeof raw.bosses === 'object') {
      Object.keys(base.bosses).forEach(function (ch) {
        const old = raw.bosses[ch];
        if (old && typeof old === 'object') {
          base.bosses[ch].damage = Math.max(0, Math.min(5, Number(old.damage) || 0));
          base.bosses[ch].defeated = !!old.defeated || base.bosses[ch].damage >= 5;
        }
      });
    }
    if (raw.awarded && typeof raw.awarded === 'object' && !Array.isArray(raw.awarded)) {
      base.awarded = raw.awarded;
    }
  }
  // 旧版游戏进度没有按题目去重记录；首次加载时按当前“会了”的题目校准，防止反复切换刷星/击杀 Boss。
  if (raw && (!raw.awarded || typeof raw.awarded !== 'object' || Array.isArray(raw.awarded))) {
    const masteredIds = Object.keys(typeof qById !== 'undefined' ? qById : {}).filter(function (id) {
      return typeof masteryOf === 'function' && masteryOf(id) === 'mastered';
    });
    const legit = masteredIds.length;
    const masteredSet = {};
    masteredIds.forEach(function (id) { masteredSet[id] = true; });
    base.awarded = masteredSet;
    base.totalStars = legit;
    base.stars = legit % 5;
    base.bombs = Math.min(Math.max(0, Number(raw.bombs) || 0), Math.floor(legit / 5));
    base.combo = 0;
    base.bestCombo = 0;
    Object.keys(base.bosses).forEach(function (ch) { base.bosses[ch] = { damage: 0, defeated: false }; });
    masteredIds.forEach(function (id) {
      const q = qById[id];
      if (!q || !base.bosses[q.chapter]) return;
      base.bosses[q.chapter].damage = Math.min(5, base.bosses[q.chapter].damage + 1);
    });
    Object.keys(base.bosses).forEach(function (ch) {
      base.bosses[ch].defeated = base.bosses[ch].damage >= 5;
    });
    base.badges = (base.badges || []).filter(function (b) {
      const bid = String((b && b.id) || '');
      if (bid.indexOf('boss:') === 0) {
        const ch = bid.slice(5);
        return !!(base.bosses[ch] && base.bosses[ch].defeated);
      }
      if (bid === 'combo3' || bid === 'combo5' || bid === 'combo10') return false;
      if (bid === 'stars10') return legit >= 10;
      if (bid === 'stars50') return legit >= 50;
      if (bid === 'stars100') return legit >= 100;
      return true;
    });
    base.updatedAt = Date.now();
    STORAGE.set('game', base);
  }
  plusGame = base;
  return plusGame;
}
function saveGameState() {
  if (!plusGame) return;
  plusGame.updatedAt = Date.now();
  STORAGE.set('game', plusGame);
}
function plusAddBadge(id, label) {
  if (!plusGame || plusGame.badges.some(function (b) { return b.id === id; })) return;
  plusGame.badges.push({ id: id, label: label, at: Date.now() });
}
function plusOnMastery(id, level) {
  const q = qById[id];
  if (!q) return;
  const g = loadGameState();
  if (level === 'mastered') {
    if (!g.awarded || typeof g.awarded !== 'object') g.awarded = {};
    if (g.awarded[id]) {
      saveGameState();
      refreshGameWidgets();
      return;
    }
    g.awarded[id] = true;
    g.stars += 1; g.totalStars += 1; g.combo += 1;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    if (g.stars >= 5) { g.stars -= 5; g.bombs += 1; plusToast('能量星满 5 格，合成了一颗炸弹！'); }
    const ch = q.chapter;
    if (!g.bosses[ch]) g.bosses[ch] = { damage: 0, defeated: false };
    if (!g.bosses[ch].defeated) {
      g.bosses[ch].damage = Math.min(5, g.bosses[ch].damage + 1);
      if (g.bosses[ch].damage >= 5) {
        g.bosses[ch].defeated = true;
        plusAddBadge('boss:' + ch, '通关·' + ch);
        plusToast('★ 击败了「' + ch + '」章节 Boss！');
      }
    }
    if (g.combo >= 3) plusAddBadge('combo3', '连击达人 ×3');
    if (g.combo >= 5) plusAddBadge('combo5', '连击高手 ×5');
    if (g.combo >= 10) plusAddBadge('combo10', '连击王者 ×10');
    if (g.totalStars >= 10) plusAddBadge('stars10', '能量新星 ×10');
    if (g.totalStars >= 50) plusAddBadge('stars50', '能量大师 ×50');
    if (g.totalStars >= 100) plusAddBadge('stars100', '能量传奇 ×100');
  } else if (level === 'unknown') {
    g.combo = 0;
  }
  g.updatedAt = Date.now();
  saveGameState();
  refreshGameWidgets();
}
function plusQuizStreakMap() {
  if (plusQuizStreak) return plusQuizStreak;
  const obj = STORAGE.get('game', {});
  plusQuizStreak = (obj && obj.quizStreak && typeof obj.quizStreak === 'object') ? obj.quizStreak : {};
  return plusQuizStreak;
}
function plusRecordQuizStreak(qid, ok) {
  const map = plusQuizStreakMap();
  map[qid] = ok ? (Number(map[qid]) || 0) + 1 : 0;
  const g = loadGameState();
  g.quizStreak = map;
  saveGameState();
  return map[qid];
}
function gameMiniHtml() {
  const g = loadGameState();
  if (!g.enabled) return '';
  const pips = Array.from({ length: 5 }).map(function (_, i) { return '<span class="' + (i < g.stars ? 'on' : '') + '">★</span>'; }).join('');
  const done = Object.keys(g.bosses).filter(function (k) { return g.bosses[k].defeated; }).length;
  return '<div class="game-mini" data-game-mini="1"><span class="game-mini-title">学习乐园</span>' +
    '<span class="game-energy">能量 ' + pips + '</span>' +
    '<span class="game-stat">炸弹 <b>' + g.bombs + '</b></span>' +
    '<span class="game-stat">连击 <b>' + g.combo + '</b></span>' +
    '<span class="game-stat">已通关 ' + done + '/' + Object.keys(g.bosses).length + '</span>' +
    '<a class="btn" href="#/game">去能量站 →</a></div>';
}
function refreshGameWidgets() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-game-mini]').forEach(function (el) {
    const wrap = document.createElement('div');
    wrap.innerHTML = gameMiniHtml();
    if (wrap.firstChild) el.replaceWith(wrap.firstChild);
  });
}
function gameBossHtml() {
  const g = loadGameState();
  return Object.keys(g.bosses).map(function (ch) {
    const b = g.bosses[ch];
    const dmg = b.defeated ? 5 : b.damage;
    return '<article class="game-boss' + (b.defeated ? ' defeated' : '') + '" data-game-boss="' + plusEscapeAttr(ch) + '">' +
      '<div class="game-boss-head"><strong>' + plusEscapeAttr(ch) + '</strong><span>' + (b.defeated ? '已通关' : 'HP ' + dmg + '/5') + '</span></div>' +
      '<div class="game-boss-bar"><i style="width:' + (b.defeated ? 100 : dmg / 5 * 100) + '%"></i></div>' +
      '<div class="game-boss-actions"><button type="button" class="btn game-bomb-btn" data-game-bomb="' + plusEscapeAttr(ch) + '"' + (b.defeated || !g.bombs ? ' disabled' : '') + '>💣 投掷炸弹 ×1</button>' +
        (b.defeated ? '<img class="game-boss-monster" src="AI角色/q-monster-down.webp" alt="被打倒的高数小怪兽">' : '<img class="game-boss-monster" src="AI角色/q-monster-idle.webp" alt="高等数学小怪兽">') +
      '</div></article>';
  }).join('');
}
function renderGameView() {
  const g = loadGameState();
  const pips = Array.from({ length: 5 }).map(function (_, i) { return '<span class="' + (i < g.stars ? 'on' : '') + '">★</span>'; }).join('');
  app.innerHTML = hero('学习乐园 · 奥特曼能量站', '奥特曼打小怪兽', '把每题「会了」变成能量星：答对攒能量、5 格合成炸弹、章节约 Boss、连对连击；还可以在这里关闭游戏动画。') +
    '<section class="game-panel">' +
      '<div class="game-stage">' +
        '<div class="game-stage-side"><img src="AI角色/q-hero-idle.webp" alt="Q版奥特曼"></div>' +
        '<div class="game-stage-stats"><p class="game-kicker">我的能量</p><h2><span class="game-pips">' + pips + '</span> 能量星</h2>' +
          '<p>累计获得 <strong>' + g.totalStars + '</strong> 颗能量星 · 连击 <strong>' + g.combo + '</strong>（最高 ' + g.bestCombo + '）</p>' +
          '<p>炸弹库存 <strong>' + g.bombs + '</strong> 颗 · 已通关章节 <strong>' + Object.keys(g.bosses).filter(function (k) { return g.bosses[k].defeated; }).length + '</strong>/' + Object.keys(g.bosses).length + '</p>' +
          '<div class="game-actions"><a class="btn primary" href="#/questions">去答题攒能量 →</a><a class="btn" href="#/quiz">薄弱专练</a>' +
            '<label class="game-toggle"><input type="checkbox" id="game-enabled"' + (g.enabled ? ' checked' : '') + '> 开启游戏动画</label>' +
            '<button type="button" class="btn" id="game-reset">重置游戏进度</button></div>' +
        '</div>' +
        '<div class="game-stage-side"><img src="AI角色/q-monster-idle.webp" alt="高等数学小怪兽"></div>' +
      '</div>' +
      '<div class="game-bosses">' + gameBossHtml() + '</div>' +
      '<div class="game-badges"><strong>我的徽章</strong>' + (g.badges.length ? g.badges.map(function (b) { return '<span class="game-badge">🏅 ' + escapeHtml(b.label) + '</span>'; }).join('') : '<span class="game-no-badge">还没有徽章：答对 3 连击、通关章节 BOSS 就能解锁。</span>') + '</div>' +
    '</section>';
}
function gameThrowBomb(chapter) {
  const g = loadGameState();
  if (!g.bombs) { plusToast('炸弹不够：先答对积累 5 颗能量星合成炸弹'); return; }
  const b = g.bosses[chapter]; if (!b || b.defeated) return;
  g.bombs -= 1;
  b.damage = Math.min(5, b.damage + 2);
  if (b.damage >= 5) { b.defeated = true; plusAddBadge('boss:' + chapter, '通关·' + chapter); }
  saveGameState();
  plusToast('💣 炸弹命中「' + chapter + '」Boss！');
  if (parseRoute().name === 'game') renderGameView(); else refreshGameWidgets();
}

/* =========================================================
 * 三/四、题目详情增强：分步提示、白话解析、简单例子、同类提高题
 * ======================================================= */
function plusSplitExplanation(html) {
  const sec = { point: '', idea: '', steps: '', pitfall: '', full: html || '' };
  try {
    const src = String(html || '');
    const re = /<strong>\s*(考点|解题思路|详细步骤|易错提醒)\s*[:：]?\s*<\/strong>/g;
    const hits = [];
    let m;
    while ((m = re.exec(src)) !== null) hits.push({ label: m[1], start: m.index, contentStart: re.lastIndex });
    if (hits.length) {
      const keyMap = { '考点': 'point', '解题思路': 'idea', '详细步骤': 'steps', '易错提醒': 'pitfall' };
      hits.forEach(function (hit, i) {
        let part = src.slice(hit.contentStart, i + 1 < hits.length ? hits[i + 1].start : src.length);
        part = part.replace(/^(?:\s|&nbsp;|<br\s*\/?>|<\/?p>|<\/?div>)+/i, '');
        part = part.replace(/(?:\s|&nbsp;|<br\s*\/?>|<\/?p>|<\/?div>)+$/i, '');
        part = part.trim();
        const key = keyMap[hit.label];
        sec[key] = (sec[key] ? sec[key] + '<br>' : '') + part;
      });
    }
  } catch (e) {}
  if (!sec.point && !sec.idea && !sec.steps) sec.idea = html || '';
  return sec;
}
function plusSimpleExample(q) {
  const ch = q.chapter || '';
  if (ch.indexOf('函数') >= 0 && ch.indexOf('极限') >= 0) return '<p>先看最简单的：判断 $f(x)=x^2$ 的奇偶性，算 $f(-x)=(-x)^2=x^2=f(x)$，所以它是偶函数。再回到原题，也是先算 $f(-x)$ 再和 $f(x)$ 比较。</p>';
  if (ch.indexOf('导数与微分') >= 0) return '<p>比如 $y=x^2$，导数 $y\'=2x$；在 $x=1$ 处斜率是 $2$。求导题先认公式（幂函数、乘积、复合），再一项一项代。</p>';
  if (ch.indexOf('导数的应用') >= 0) return '<p>比如 $f(x)=x^2$ 在 $[-1,1]$ 上，$f\'(x)=2x$：$x<0$ 时为负，$x>0$ 时为正，所以先减后增，最小值在 $x=0$ 取得。先求导、找驻点，再列符号。</p>';
  if (ch.indexOf('不定积分') >= 0) return '<p>比如 $\\int 2x\\,dx=x^2+C$，因为 $(x^2+C)\'=2x$。积分就是反向找原函数，最后别忘了加 $C$。</p>';
  if (ch.indexOf('定积分') >= 0 || ch.indexOf('变限积分') >= 0) return '<p>比如 $\\int_0^1 2x\\,dx=[x^2]_0^1=1$：先找原函数，再代上限减下限。几何意义就是曲线下的面积。</p>';
  return '<p>先把题目里的数字或函数换成一个最简单的版本（例如 $x=1$、只有一个项），验证公式和步骤，再把原来的条件代回去。</p>';
}
function plusVariantQuestions(q) {
  let list = questions.filter(function (x) { return x.id !== q.id && x.rule && x.rule === q.rule && x.difficulty_level > q.difficulty_level; })
    .sort(function (a, b) { return a.difficulty_level - b.difficulty_level; }).slice(0, 3);
  if (!list.length) list = questions.filter(function (x) { return x.id !== q.id && x.rule && x.rule === q.rule; }).slice(0, 3);
  return list;
}
function plusDetailPlusHtml(q, sec) {
  const isHard = Number(q.difficulty_level) >= 6;
  const variants = plusVariantQuestions(q);
  const plain = '<section class="plus-plain-card" aria-label="白话解析" data-plain-mode="standard">' +
      '<div class="plus-card-head"><strong>白话解析</strong>' +
        '<div class="plain-toggle"><button type="button" class="plain-toggle-btn" data-plain-version="basic">基础版</button><button type="button" class="plain-toggle-btn is-active" data-plain-version="standard">标准版</button></div>' +
      '</div>' +
      '<div class="plain-row"><span class="plain-num">1</span><div><strong>这题在考什么</strong><div>' + (sec.point || '考查对定义和基本公式的直接应用。') + '</div></div></div>' +
      '<div class="plain-row"><span class="plain-num">2</span><div><strong>怎么想到的</strong><div>' + (sec.idea || '先识别题型，再把条件代入公式或按套路变形。') + '</div></div></div>' +
      '<div class="plain-row plain-full"><span class="plain-num">3</span><div><strong>一步步做</strong><div>' + (sec.steps || sec.full || '') + '</div></div></div>' +
      '<div class="plain-row plain-full"><span class="plain-num">4</span><div><strong>为什么这样做</strong><div><p>这道题先抓住「' + escapeHtml(q.rule || q.chapter || '基本方法') + '」这条线，把题目条件一步步变成公式，再检查定义域、符号或计算细节。</p></div></div></div>' +
      '<div class="plain-row"><span class="plain-num">5</span><div><strong>别踩坑</strong><div>' + (sec.pitfall || '注意题目对范围、符号和公式使用条件的要求，算完后回头检查一遍。') + '</div></div></div>' +
      '<div class="plain-row plain-basic-only"><span class="plain-num">1</span><div><strong>先说结论</strong><div>' + (sec.point || '先看清题目问什么，再回忆对应章节的定义和公式。') + '</div></div></div>' +
      '<div class="plain-row plain-basic-only"><span class="plain-num">2</span><div><strong>怎么做</strong><div>' + (sec.idea || '把已知条件逐条翻译成公式，按课本例题的方法往下走。') + '</div></div></div>' +
      '<div class="plain-row plain-basic-only"><span class="plain-num">3</span><div><strong>一句话记住</strong><div><p>' + escapeHtml(q.rule || q.chapter || '先识别题型，再套对应公式。') + '：' + escapeHtml(q.title || '') + '</p></div></div></div>' +
    '</section>';
  const hint = '<section class="plus-hint-card" aria-label="分步提示">' +
      '<div class="plus-card-head"><strong>分步提示</strong><span>先自己想，再看提示；看完整解析建议先自己写一步</span></div>' +
      '<div class="plus-hint-buttons">' +
        '<button type="button" class="btn" data-plus-hint="1">提示 1：考点</button>' +
        '<button type="button" class="btn" data-plus-hint="2">提示 2：思路</button>' +
        '<button type="button" class="btn primary" data-plus-open-answer="1">展开完整解析 ↓</button>' +
      '</div>' +
      '<div class="plus-hint-body" data-plus-hint-body="1"><strong>提示 1：</strong>' + (sec.point || '先看清题目问什么，再回忆对应章节的定义和公式。') + '</div>' +
      '<div class="plus-hint-body" data-plus-hint-body="2"><strong>提示 2：</strong>' + (sec.idea || '把已知条件逐条翻译成公式，按课本例题的方法往下走。') + '</div>' +
    '</section>';
  const simple = '<details class="plus-simple-card"><summary>🧩 先看个简单例子</summary>' + plusSimpleExample(q) + '</details>';
  const variant = variants.length ? '<section class="plus-variant-card"><div class="plus-card-head"><strong>同类提高题</strong><span>练完这题，再试同类难一点的</span></div><div class="variant-links">' +
      variants.map(function (x) { return '<a class="variant-link" href="#/q/' + encodeURIComponent(x.id) + '"><span>' + escapeHtml(x.title) + '</span><small>Lv.' + escapeHtml(x.difficulty_level) + '</small></a>'; }).join('') + '</div></section>' : '';
  return plain + simple + variant + hint;
}
function initQuestionDetailPlus(qid) {
  const q = qById[qid];
  const detail = document.querySelector('.detail');
  if (!q || !detail) return;
  let host = document.getElementById('detail-plus');
  if (!host) {
    host = document.createElement('div');
    host.id = 'detail-plus';
    host.className = 'detail-plus';
    const list = detail.querySelector('.q-list');
    if (list) list.insertAdjacentElement('afterend', host); else detail.appendChild(host);
  }
  host.innerHTML = '<div class="plus-loading">正在整理白话解析与分步提示…</div>';
  ensureAnswersLoaded().then(function () {
    if (!document.getElementById('detail-plus') || parseRoute().name !== 'question' || parseRoute().id !== qid) return;
    const sec = plusSplitExplanation(q.explanation_html || '');
    host.innerHTML = plusDetailPlusHtml(q, sec);
    typesetMath(host);
  }).catch(function () { host.innerHTML = ''; });
}

/* =========================================================
 * 四、薄弱专练点击 / 答题反馈 / 全局交互
 * ======================================================= */
function plusStartWeakPractice() {
  const scope = document.getElementById('weak-practice-scope');
  const count = document.getElementById('weak-practice-count');
  const active = document.querySelector('.weak-practice-card [data-weak-reason].is-active');
  const reason = active ? active.getAttribute('data-weak-reason') : 'mixed';
  const h = '#/quiz?mode=weak&scope=' + encodeURIComponent(scope ? scope.value : '') +
    '&reason=' + encodeURIComponent(reason) + '&count=' + encodeURIComponent(count ? count.value : '8');
  location.hash = h;
}
function plusOpenAnswerInCard(card) {
  if (!card) return;
  const d = card.querySelector('details.answer');
  if (d) { d.open = true; try { ensureAnswer(d); } catch (e) {} }
}

let plusGlobalBound = false;
function closeHintMenus() {
  document.querySelectorAll('.hint-wrap.open').forEach(function (wrap) {
    wrap.classList.remove('open');
    const menu = wrap.querySelector('.hint-menu');
    if (menu) { menu.hidden = true; menu.style.transform = ''; }
    const btn = wrap.querySelector('[data-hint-toggle]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}
function openDetailHintChoice(mode, source) {
  const sourceEl = source && source.closest ? source : null;
  const sourceCard = sourceEl ? sourceEl.closest('.q-card') : null;
  const inDetail = !!(sourceCard && sourceCard.closest('.detail'));
  if (!inDetail && sourceCard) {
    const d = sourceCard.querySelector('details.answer');
    const qid = d ? d.getAttribute('data-qid') : '';
    const q = qid && typeof qById !== 'undefined' ? qById[qid] : null;
    if (mode === 'full') {
      if (d) {
        d.open = true;
        try { ensureAnswer(d); } catch (e) {}
        d.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    function showCardHint() {
      if (!sourceCard.isConnected) return;
      const sec = (q && typeof plusSplitExplanation === 'function') ? plusSplitExplanation(q.explanation_html || '') : { point: '', idea: '' };
      let box = sourceCard.querySelector('.card-hint-box');
      if (!box) {
        box = document.createElement('div');
        box.className = 'card-hint-box';
        const anchor = sourceCard.querySelector('details.answer');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(box, anchor);
        else sourceCard.appendChild(box);
      }
      box.innerHTML = '<div class="card-hint-title">💡 提示考点与思路</div>' +
        '<div class="card-hint-row"><b>考点</b><div>' + (sec.point || '先看清题目问什么，再回忆对应章节的定义和公式。') + '</div></div>' +
        '<div class="card-hint-row"><b>思路</b><div>' + (sec.idea || '把已知条件逐条翻译成公式，按课本例题的方法往下走。') + '</div></div>' +
        '<div class="card-hint-foot"><button type="button" class="btn" data-card-hint-close="1">收起提示</button><button type="button" class="btn primary" data-card-open-full="1">看完整解析 ↓</button></div>';
      if (typeof typesetMath === 'function') { try { typesetMath(box); } catch (e) {} }
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (typeof ensureAnswersLoaded === 'function') ensureAnswersLoaded().then(showCardHint).catch(showCardHint);
    else showCardHint();
    return;
  }
  let tries = 0;
  function go() {
    const detail = document.querySelector('.detail');
    if (!detail) return;
    if (mode === 'full') {
      const d = detail.querySelector('details.answer');
      if (d) { d.open = true; try { ensureAnswer(d); } catch (e) {} d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    const host = document.getElementById('detail-plus');
    const card = host && host.querySelector('.plus-hint-card');
    if (!host || !card) {
      if (tries++ < 30) setTimeout(go, 120);
      return;
    }
    host.querySelectorAll('[data-plus-hint]').forEach(function (b) { b.classList.add('active'); });
    host.querySelectorAll('[data-plus-hint-body]').forEach(function (el) { el.classList.add('show'); });
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  go();
}
function initPlusGlobal() {
  if (plusGlobalBound) return;
  plusGlobalBound = true;
  loadNotebookData();
  loadGameState();
  document.addEventListener('click', function (e) {
    const hintToggle = e.target.closest('[data-hint-toggle]');
    if (hintToggle) {
      e.preventDefault();
      const wrap = hintToggle.closest('.hint-wrap');
      if (!wrap) return;
      const wasOpen = wrap.classList.contains('open');
      closeHintMenus();
      if (!wasOpen) {
        wrap.classList.add('open');
        hintToggle.setAttribute('aria-expanded', 'true');
        const menu = wrap.querySelector('.hint-menu');
        if (menu) {
          menu.style.transform = '';
          menu.hidden = false;
          const r = menu.getBoundingClientRect();
          let shift = 0;
          if (r.left < 8) shift = 8 - r.left;
          else if (r.right > window.innerWidth - 8) shift = window.innerWidth - 8 - r.right;
          if (shift) menu.style.transform = 'translateX(' + Math.round(shift) + 'px)';
        }
      }
      return;
    }
    const hintChoice = e.target.closest('[data-hint-choice]');
    if (hintChoice) {
      e.preventDefault();
      const mode = hintChoice.getAttribute('data-hint-choice') || 'hint';
      closeHintMenus();
      openDetailHintChoice(mode, hintChoice);
      return;
    }
    const cardHintClose = e.target.closest('[data-card-hint-close]');
    if (cardHintClose) {
      e.preventDefault();
      const box = cardHintClose.closest('.card-hint-box');
      if (box) box.remove();
      return;
    }
    const cardOpenFull = e.target.closest('[data-card-open-full]');
    if (cardOpenFull) {
      e.preventDefault();
      const card = cardOpenFull.closest('.q-card');
      const d = card && card.querySelector('details.answer');
      if (d) {
        d.open = true;
        try { ensureAnswer(d); } catch (err) {}
        d.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    if (!e.target.closest('.hint-wrap')) closeHintMenus();
    const plusHint = e.target.closest('[data-plus-hint]');
    if (plusHint) {
      const n = plusHint.getAttribute('data-plus-hint');
      const host = plusHint.closest('#detail-plus') || document;
      const body = host.querySelector('[data-plus-hint-body="' + n + '"]');
      if (body) { body.classList.toggle('show'); plusHint.classList.toggle('active', body.classList.contains('show')); }
      return;
    }
    if (e.target.closest('[data-plus-open-answer]')) {
      const detail = document.querySelector('.detail');
      const d = detail && detail.querySelector('details.answer');
      if (d) { d.open = true; try { ensureAnswer(d); } catch (err) {} d.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      return;
    }
    const plusPlainVer = e.target.closest('[data-plain-version]');
    if (plusPlainVer) {
      e.preventDefault();
      const card = plusPlainVer.closest('.plus-plain-card');
      if (card) {
        card.setAttribute('data-plain-mode', plusPlainVer.getAttribute('data-plain-version') || 'standard');
        card.querySelectorAll('[data-plain-version]').forEach(function (b) { b.classList.toggle('is-active', b === plusPlainVer); });
      }
      return;
    }
    const nbAdd = e.target.closest('[data-notebook-add]');
    if (nbAdd) {
      e.preventDefault();
      const id = nbAdd.getAttribute('data-notebook-add');
      if (notebookHas(id)) { plusToast('这道题已经在错题本里了'); return; }
      addToNotebook(id);
      plusToast('已收进电子错题本，可以加批注和便签');
      return;
    }
    const weakStart = e.target.closest('[data-weak-start]');
    if (weakStart) { e.preventDefault(); plusStartWeakPractice(); return; }
    const wr = e.target.closest('[data-weak-reason]');
    if (wr) {
      const card = wr.closest('.weak-practice-card');
      if (card) card.querySelectorAll('[data-weak-reason]').forEach(function (b) { b.classList.toggle('is-active', b === wr); });
      return;
    }
    const quizResult = e.target.closest('[data-quiz-result]');
    if (quizResult) {
      e.preventDefault();
      plusQuizCheck(quizResult);
      return;
    }
    const similar = e.target.closest('[data-similar-practice]');
    if (similar) {
      const rule = similar.getAttribute('data-similar-practice') || '';
      if (rule) location.hash = '#/quiz?mode=similar&rule=' + encodeURIComponent(rule) + '&count=6';
      return;
    }
    const bomb = e.target.closest('[data-game-bomb]');
    if (bomb) { gameThrowBomb(bomb.getAttribute('data-game-bomb')); return; }
    const resetGame = e.target.closest('#game-reset');
    if (resetGame) {
      if (!confirm('重置游戏进度（能量星、炸弹、连击、Boss 和徽章）？')) return;
      plusGame = null; STORAGE.remove('game'); plusQuizStreak = null; loadGameState(); renderGameView(); plusToast('游戏进度已重置'); return;
    }
    const zoomImg = e.target.closest('.paper-img');
    if (zoomImg && typeof openZoomImg === 'function') { e.preventDefault(); openZoomImg(zoomImg); return; }
  }, false);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeHintMenus();
  });
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'game-enabled') {
      const g = loadGameState(); g.enabled = !!e.target.checked; saveGameState(); refreshGameWidgets(); plusToast(g.enabled ? '已开启游戏动画' : '已关闭游戏动画');
    }
  });
  window.addEventListener('hashchange', function () {
    if (parseRoute().name === 'notebook') notebookBindPage();
  });
}
function plusQuizCheck(btn) {
  const box = btn.closest('.quiz-check'); if (!box) return;
  const qid = box.getAttribute('data-quiz-check');
  const ok = btn.getAttribute('data-quiz-result') === 'correct';
  if (!qid || !qById[qid]) return;
  const streak = plusRecordQuizStreak(qid, ok);
  recordQuestionResult(qid, ok);
  const msg = box.querySelector('.quiz-check-msg');
  if (!ok) {
    loadWrongSet();
    if (wrongSet.indexOf(qid) < 0) {
      wrongSet.push(qid); saveWrongSet();
      if (typeof addToNotebook === 'function') addToNotebook(qid);
    }
    if (typeof updateWrongButtons === 'function') updateWrongButtons();
  }
  if (msg) msg.textContent = ok ? '✓ 连对 ' + streak + ' 次' + (streak >= 3 ? ' · 已自动标记为会了' : '') : '✗ 已记入错题集';
  if (ok && streak >= 3) plusToast('连对 3 次！这道题已自动标记为会了');
  if (typeof syncMasteryUI === 'function') syncMasteryUI(qid);
  const sim = box.querySelector('[data-similar-practice]');
  if (sim) sim.hidden = ok;
  refreshGameWidgets();
}
function reloadPlusState() {
  plusNotebook = null; plusGame = null; plusPaperNotes = null; plusQuizStreak = null;
  loadNotebookData(); loadGameState();
}
