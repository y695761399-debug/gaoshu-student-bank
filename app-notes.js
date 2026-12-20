/* 我的笔记抽屉模块 */
'use strict';

// ---------- 我的笔记栏（统一数据层保存） ----------
let userNotes = {};
let noteStatusTimer = null;
const noteState = { open: false, currentKey: null, search: '' };

function loadUserNotes() {
  const obj = STORAGE.get('notes', {});
  userNotes = (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
}

function persistUserNotes() {
  return STORAGE.set('notes', userNotes);
}

function noteContext(route) {
  const r = route || parseRoute();
  if (r.name === 'question' && qById[r.id]) {
    return { key: 'q:' + r.id, type: '题目', title: qById[r.id].title, route: '#/q/' + encodeURIComponent(r.id) };
  }
  if (r.name === 'note' && noteById[r.id]) {
    return { key: 'note:' + r.id, type: '知识点', title: noteById[r.id].title, route: '#/note/' + encodeURIComponent(r.id) };
  }
  if (r.name === 'rule' && ruleById[r.id]) {
    return { key: 'rule:' + r.id, type: '题型规律', title: ruleById[r.id].title, route: '#/rule/' + encodeURIComponent(r.id) };
  }
  return { key: 'general', type: '通用', title: '通用笔记', route: '' };
}

function userNoteCount() {
  return Object.keys(userNotes).filter(function (k) { return userNotes[k] && String(userNotes[k].text || '').trim(); }).length;
}

function fmtNoteTime(ts) {
  try {
    const d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  } catch (e) { return ''; }
}

function setNoteStatus(text, ok) {
  const el = document.getElementById('note-status');
  if (!el) return;
  if (noteStatusTimer) { clearTimeout(noteStatusTimer); noteStatusTimer = null; }
  el.textContent = text || '';
  el.classList.toggle('ok', !!ok);
  if (text && ok) {
    noteStatusTimer = setTimeout(function () { if (el.textContent === text) el.textContent = ''; }, 2400);
  }
}

function updateNoteBadge() {
  const n = userNoteCount();
  const badge = document.getElementById('note-count');
  if (badge) badge.textContent = String(n);
  const total = document.getElementById('note-total-label');
  if (total) total.textContent = '共 ' + n + ' 条';
}

function renderNoteList() {
  const list = document.getElementById('note-list');
  if (!list) return;
  const q = noteState.search.trim().toLowerCase();
  const entries = Object.keys(userNotes).map(function (key) {
    const it = userNotes[key] || {};
    return { key: key, type: it.type || '通用', title: it.title || '未命名', route: it.route || '', text: String(it.text || ''), updated: it.updated || 0 };
  }).filter(function (it) {
    if (!it.text.trim()) return false;
    if (!q) return true;
    return [it.title, it.type, it.text].join(' ').toLowerCase().indexOf(q) !== -1;
  }).sort(function (a, b) { return b.updated - a.updated; });
  if (!entries.length) {
    list.innerHTML = '<div class="note-empty">' + (q ? '没有找到匹配的笔记。' : '还没有笔记。在题目或知识点页面打开笔记栏，输入内容就会自动保存在本机浏览器中。可用下方按钮导出备份。') + '</div>';
    return;
  }
  list.innerHTML = entries.map(function (it) {
    const current = it.key === noteState.currentKey;
    const badgeClass = it.type === '通用' ? ' general' : '';
    const title = it.route
      ? '<a class="note-item-title" href="' + escapeHtml(it.route) + '">' + escapeHtml(it.title) + '</a>'
      : '<span class="note-item-title">' + escapeHtml(it.title) + '</span>';
    const snippet = it.text.replace(/\s+/g, ' ').slice(0, 140) + (it.text.length > 140 ? '…' : '');
    return '<div class="note-item' + (current ? ' current' : '') + '">' +
      '<div class="note-item-top"><span class="note-type-badge' + badgeClass + '">' + escapeHtml(it.type) + '</span>' + title +
        '<button type="button" class="note-item-del" data-note-del="' + escapeHtml(it.key) + '" title="删除这条笔记">删除</button></div>' +
      '<div class="note-item-snippet">' + escapeHtml(snippet) + '</div>' +
      '<div class="note-item-meta"><span>' + escapeHtml(fmtNoteTime(it.updated)) + '</span>' +
        (it.route ? '<span>点击标题可跳转到对应页面</span>' : '') + '</div>' +
    '</div>';
  }).join('');
}

function refreshNoteDrawer(forceText) {
  const ctx = noteContext();
  const label = document.getElementById('note-ctx-label');
  const ta = document.getElementById('note-text');
  if (!label || !ta) return;
  label.textContent = ctx.type + '笔记 · ' + ctx.title;
  if (forceText || noteState.currentKey !== ctx.key) {
    const item = userNotes[ctx.key];
    ta.value = item ? String(item.text || '') : '';
    noteState.currentKey = ctx.key;
    setNoteStatus(item && String(item.text || '').trim() ? '已保存' : '', false);
  }
  ta.placeholder = ctx.key === 'general'
    ? '在这里写通用笔记：学习计划、公式备忘、易错点清单……'
    : '记录这道题的易错点、自己的思路，或老师强调的地方……';
  updateNoteBadge();
  renderNoteList();
}

function setNoteDrawer(open) {
  noteState.open = !!open;
  document.body.classList.toggle('note-open', noteState.open);
  const drawer = document.getElementById('note-drawer');
  if (drawer) drawer.setAttribute('aria-hidden', noteState.open ? 'false' : 'true');
  const btn = document.getElementById('note-drawer-toggle');
  if (btn) btn.setAttribute('aria-expanded', noteState.open ? 'true' : 'false');
  if (noteState.open) {
    refreshNoteDrawer(true);
    const ta = document.getElementById('note-text');
    if (ta) setTimeout(function () { try { ta.focus(); } catch (e) {} }, 80);
  }
}

function initNotesDrawer() {
  loadUserNotes();
  const toggle = document.getElementById('note-drawer-toggle');
  const close = document.getElementById('note-close');
  const overlay = document.getElementById('note-overlay');
  const ta = document.getElementById('note-text');
  const clear = document.getElementById('note-clear');
  const list = document.getElementById('note-list');
  const search = document.getElementById('note-search');
  const exportBtn = document.getElementById('note-export');
  const importBtn = document.getElementById('note-import-btn');
  const importInput = document.getElementById('note-import');
  if (toggle) toggle.addEventListener('click', function () { setNoteDrawer(!noteState.open); });
  if (close) close.addEventListener('click', function () { setNoteDrawer(false); });
  if (overlay) overlay.addEventListener('click', function () { setNoteDrawer(false); });
  if (ta) ta.addEventListener('input', function () {
    const ctx = noteContext();
    const text = ta.value;
    if (text.trim()) {
      userNotes[ctx.key] = { type: ctx.type, title: ctx.title, route: ctx.route, text: text, updated: Date.now() };
    } else {
      delete userNotes[ctx.key];
    }
    persistUserNotes();
    setNoteStatus('已保存', true);
    updateNoteBadge();
    renderNoteList();
  });
  if (clear) clear.addEventListener('click', function () {
    const ctx = noteContext();
    if (!userNotes[ctx.key]) return;
    if (!confirm('确定清空本页笔记吗？')) return;
    delete userNotes[ctx.key];
    persistUserNotes();
    if (ta) ta.value = '';
    setNoteStatus('已清空', true);
    updateNoteBadge();
    renderNoteList();
  });
  if (list) list.addEventListener('click', function (e) {
    const del = e.target.closest('[data-note-del]');
    if (!del) return;
    const key = del.getAttribute('data-note-del');
    if (!userNotes[key]) return;
    if (!confirm('确定删除这条笔记吗？')) return;
    delete userNotes[key];
    persistUserNotes();
    const ctx = noteContext();
    if (key === ctx.key && ta) ta.value = '';
    setNoteStatus('已删除', true);
    updateNoteBadge();
    renderNoteList();
  });
  if (search) search.addEventListener('input', function (e) {
    noteState.search = e.target.value || '';
    renderNoteList();
  });
  if (exportBtn) exportBtn.addEventListener('click', function () {
    const payload = { app: 'gaoshu-student-bank', version: 1, exportedAt: new Date().toISOString(), notes: userNotes };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    a.href = url;
    a.download = '高数我的笔记-' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setNoteStatus('已导出备份', true);
  });
  if (importBtn && importInput) {
    importBtn.addEventListener('click', function () { importInput.value = ''; importInput.click(); });
    importInput.addEventListener('change', function () {
      const file = importInput.files && importInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          const incoming = parsed && parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : (parsed && typeof parsed === 'object' ? parsed : null);
          if (!incoming) throw new Error('格式不正确');
          let added = 0;
          Object.keys(incoming).forEach(function (key) {
            const it = incoming[key];
            if (!it || typeof it.text !== 'string' || !it.text.trim()) return;
            if (!userNotes[key] || (Number(it.updated) || 0) >= (Number(userNotes[key].updated) || 0)) {
              userNotes[key] = { type: it.type || '通用', title: it.title || '未命名', route: it.route || '', text: it.text, updated: Number(it.updated) || Date.now() };
              added += 1;
            }
          });
          persistUserNotes();
          refreshNoteDrawer(true);
          setNoteStatus('已导入 ' + added + ' 条笔记', true);
        } catch (err) {
          setNoteStatus('导入失败：不是有效的笔记备份文件', false);
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  }
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && noteState.open) setNoteDrawer(false);
  });
  updateNoteBadge();
}
