/* 站内目录侧栏模块 */
'use strict';

// ---------- 站内目录侧栏 ----------
const sideState = { expanded: {}, lastActiveKey: '', lastActiveRuleKey: '' };

function isMobileNav() {
  return window.matchMedia('(max-width: 999px)').matches;
}

function updateNavToggle() {
  const btn = document.getElementById('nav-toggle');
  if (!btn) return;
  const open = isMobileNav() ? document.body.classList.contains('nav-open') : !document.body.classList.contains('nav-collapsed');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  btn.innerHTML = open ? '☰ 收起目录' : '☰ 目录';
  const sb = document.getElementById('sidebar');
  if (sb) {
    if (isMobileNav()) sb.setAttribute('aria-hidden', open ? 'false' : 'true');
    else sb.removeAttribute('aria-hidden');
  }
}

function closeMobileNav() {
  document.body.classList.remove('nav-open');
  updateNavToggle();
}

function sidebarChapterTitle(ch, idx) {
  if (ch === '预备知识') return '00-预备知识';
  if (ch === '书上没有的知识点') return '补充内容';
  if (ch === '未分类') return '未分类';
  return String(idx).padStart(2, '0') + '-' + ch;
}

const SIDE_ENTRY_KEY = 'gaoshu_side_entry_map';
function sideEntryMap() {
  try {
    const raw = localStorage.getItem(SIDE_ENTRY_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch (e) { return {}; }
}
function getSideEntry(ch) {
  return sideEntryMap()[ch] || 'notes';
}
function rememberSideEntry(ch, entry) {
  if (!ch || !entry) return;
  const map = sideEntryMap();
  map[ch] = entry;
  try { localStorage.setItem(SIDE_ENTRY_KEY, JSON.stringify(map)); } catch (e) {}
}
function sideEntryLabel(entry) {
  if (entry === 'rules') return '同类规律';
  if (entry === 'questions') return '题目';
  if (entry === 'wrong') return '错题集';
  if (entry === 'favs') return '收藏';
  return '知识点';
}
function sideEntryHref(ch, entry) {
  if (entry === 'rules') return '#/rules?ch=' + encodeURIComponent(ch);
  if (entry === 'questions') return '#/questions?ch=' + encodeURIComponent(ch);
  if (entry === 'wrong') return '#/wrong?ch=' + encodeURIComponent(ch);
  if (entry === 'favs') return '#/favs?ch=' + encodeURIComponent(ch);
  return '#/notes?ch=' + encodeURIComponent(ch);
}
function handleSideSearch(raw) {
  const v = String(raw == null ? '' : raw).trim();
  if (!v) return;
  const features = [
    [/模拟考试/, '#/exam'],
    [/错题集/, '#/wrong'],
    [/上传/, '#/uploads'],
    [/新题|投喂/, '#/submit'],
    [/AI|识题/i, '#/ai'],
    [/数据管理|设置/, '#/data'],
    [/今日复习/, '#/review'],
    [/秘籍|手册|说明/, '#/about']
  ];
  for (let i = 0; i < features.length; i++) {
    if (features[i][0].test(v)) {
      closeMobileNav();
      const h = features[i][1];
      if (location.hash === h) render();
      else location.hash = h;
      return;
    }
  }
  state.q.search = v;
  state.q.chapter = '';
  state.q.type = '';
  state.q.level = '';
  state.q.mastery = '';
  state.q.sort = '';
  state.q.limit = 24;
  closeMobileNav();
  const qh = questionHashFromState();
  if (location.hash === qh) render();
  else location.hash = qh;
}
function sideRouteInfo(route) {
  const query = readHashQuery();
  let ch = '', entry = '';
  if (route.name === 'question' && qById[route.id]) {
    ch = qById[route.id].chapter || '';
    entry = 'questions';
  } else if (route.name === 'note' && noteById[route.id]) {
    ch = noteById[route.id].chapter || noteById[route.id].part || '';
    entry = 'notes';
  } else if (route.name === 'rule' && ruleById[route.id]) {
    ch = ruleById[route.id].chapter || '';
    entry = 'rules';
  } else if (route.name === 'upload') {
    const it = uploadItems.find(function (x) { return x.id === route.id; });
    if (it) { ch = it.chapter || '未分类'; entry = 'questions'; }
  } else if (route.name === 'notes') {
    ch = query.ch || (state.n && state.n.chapter) || '';
    entry = 'notes';
  } else if (route.name === 'questions') {
    ch = state.q.chapter || query.ch || '';
    entry = 'questions';
  } else if (route.name === 'rules') {
    ch = query.ch || '';
    entry = 'rules';
  } else if (route.name === 'wrong') {
    ch = query.ch || '';
    entry = 'wrong';
  } else if (route.name === 'favs') {
    ch = query.ch || '';
    entry = 'favs';
  } else if (route.name === 'review') {
    ch = query.ch || '';
  }
  return { ch: ch, entry: entry, query: query };
}

// ---------- 顶栏“当前位置”下拉菜单 ----------
function navPathContext() {
  const route = parseRoute();
  const info = sideRouteInfo(route);
  const ch = info.ch;
  if (!ch) return null;
  const chapters = DATA.stats.chapters || [];
  const idx = chapters.findIndex(function (c) { return c.name === ch; });
  const chapterLabel = sidebarChapterTitle(ch, idx);
  const entry = info.entry || getSideEntry(ch) || 'notes';
  const uploadQs = typeof uploadsAsQuestions === 'function' ? uploadsAsQuestions() : [];
  const qs = questions.concat(uploadQs).filter(function (q) { return q.chapter === ch; });
  const total = qs.length;
  const mastered = qs.filter(function (q) { return masteryOf(q.id) === 'mastered'; }).length;
  const pct = total ? Math.round(mastered / total * 100) : 0;
  return { ch: ch, chapterLabel: chapterLabel, entry: entry, entryLabel: sideEntryLabel(entry), total: total, mastered: mastered, pct: pct };
}
function closeNavPathGroup() {
  const group = document.getElementById('nav-path-group');
  if (!group) return;
  group.classList.remove('open');
  const btn = document.getElementById('nav-path-toggle');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}
let pendingNavPathOpen = false;
let navPathOpenedAt = 0;
function requestOpenNavPath() {
  pendingNavPathOpen = true;
}
function openNavPathGroup() {
  const group = document.getElementById('nav-path-group');
  if (!group || group.hidden) return;
  if (typeof closeNavGroups === 'function') closeNavGroups();
  group.classList.add('open');
  navPathOpenedAt = Date.now();
  const btn = document.getElementById('nav-path-toggle');
  if (btn) btn.setAttribute('aria-expanded', 'true');
}
function updateNavPath() {
  const group = document.getElementById('nav-path-group');
  if (!group) return;
  const shouldOpen = pendingNavPathOpen;
  pendingNavPathOpen = false;
  closeNavPathGroup();
  const ctx = navPathContext();
  if (!ctx) { group.hidden = true; closeNavPathGroup(); return; }
  group.hidden = false;
  const text = document.getElementById('nav-path-text');
  if (text) text.textContent = ctx.chapterLabel + ' · ' + ctx.entryLabel;
  const menu = document.getElementById('nav-path-menu');
  if (!menu) return;
  const activeEntry = ctx.entry === 'favs' ? 'wrong' : ctx.entry;
  const entries = [
    { key: 'notes', ico: '📖', label: '知识点笔记' },
    { key: 'rules', ico: '✨', label: '同类规律' },
    { key: 'questions', ico: '📝', label: '题目' },
    { key: 'wrong', ico: '✗', label: '错题 / 收藏' }
  ];
  menu.innerHTML =
    '<div class="nav-path-menu-kicker">当前位置</div>' +
    '<div class="nav-path-menu-current">' + escapeHtml(ctx.chapterLabel) + ' <span aria-hidden="true">›</span> ' + escapeHtml(ctx.entryLabel) + '</div>' +
    '<div class="nav-path-links">' + entries.map(function (en) {
      return '<a class="nav-path-link' + (activeEntry === en.key ? ' active' : '') + '" href="' + sideEntryHref(ctx.ch, en.key) + '" data-nav-path-ch="' + escapeHtml(ctx.ch) + '" data-nav-path-entry="' + en.key + '"><span aria-hidden="true">' + en.ico + '</span>' + en.label + '</a>';
    }).join('') + '</div>' +
    '<div class="nav-path-menu-foot"><span>已掌握 ' + ctx.mastered + ' / ' + ctx.total + '</span><span>本章进度 ' + ctx.pct + '%</span></div>';
  if (shouldOpen) openNavPathGroup();
}

function renderSidebar(route) {
  const box = document.getElementById('sidebar');
  if (!box) return;
  const chapters = DATA.stats.chapters || [];
  const uploadQs = uploadsAsQuestions();
  const bankAll = questions.concat(uploadQs);
  const info = sideRouteInfo(route);
  const activeCh = info.ch;
  const activeEntry = info.entry;
  if (activeCh && activeEntry) rememberSideEntry(activeCh, activeEntry);

  // 首次进入某个章节时自动展开；之后允许同时展开多个章节，不再强制收起其他章节
  if (activeCh && sideState.activeChapter !== activeCh) {
    if (sideState.expanded['ch:' + activeCh] === undefined) sideState.expanded['ch:' + activeCh] = true;
    sideState.activeChapter = activeCh;
  }

  const qsByCh = {};
  bankAll.forEach(function (q) {
    const c = q.chapter || '未分类';
    if (!qsByCh[c]) qsByCh[c] = [];
    qsByCh[c].push(q);
  });
  const noteCountByCh = {};
  notes.forEach(function (n) {
    const c = n.chapter || n.part || '其他';
    noteCountByCh[c] = (noteCountByCh[c] || 0) + 1;
  });
  const ruleCountByCh = {};
  rules.forEach(function (r) {
    const c = r.chapter || '其他';
    ruleCountByCh[c] = (ruleCountByCh[c] || 0) + 1;
  });

  const chapterEntries = chapters.map(function (c, idx) {
    return { name: c.name, label: sidebarChapterTitle(c.name, idx) };
  });
  if (uploadQs.some(function (q) { return q.chapter === '未分类'; }) && !chapterEntries.some(function (e) { return e.name === '未分类'; })) {
    chapterEntries.push({ name: '未分类', label: '未分类' });
  }

  function folderLink(ch, kind, ico, label, count) {
    const active = activeCh === ch && activeEntry === kind;
    return '<a class="dir-folder' + (active ? ' active' : '') + '" href="' + sideEntryHref(ch, kind) + '" data-side-entry="' + kind + '" data-side-entry-ch="' + escapeHtml(ch) + '" title="' + escapeHtml(label) + '">' +
      '<span class="dir-folder-arrow">›</span><span class="dir-folder-ico">' + ico + '</span><span class="dir-folder-name">' + label + '</span><span class="dir-folder-count">' + count + '</span>' +
    '</a>';
  }

  function topicGroupsHtml(ch) {
    const list = notes.filter(function (n) { return (n.chapter || n.part || '') === ch; });
    const map = {}, order = [];
    list.forEach(function (n) {
      const p = n.part || '其他';
      if (!map[p]) { map[p] = { name: p, count: 0 }; order.push(map[p]); }
      map[p].count += 1;
    });
    order.sort(function (a, b) { return b.count - a.count; });
    return '<div class="dir-children dir-topics">' + order.map(function (p) {
      return '<a class="dir-topic" href="#/notes?ch=' + encodeURIComponent(ch) + '&part=' + encodeURIComponent(p.name) + '" title="' + escapeHtml(p.name) + '">' +
        '<span>' + escapeHtml(p.name) + '</span><span class="dir-topic-count">' + p.count + '</span></a>';
    }).join('') + '</div>';
  }

  function chapterHtml(entry) {
    const ch = entry.name;
    const qs = qsByCh[ch] || [];
    const nCount = noteCountByCh[ch] || 0;
    const rCount = ruleCountByCh[ch] || 0;
    const total = qs.length;
    const mastered = qs.filter(function (q) { return masteryOf(q.id) === 'mastered'; }).length;
    const pct = total ? Math.round(mastered / total * 100) : 0;
    const empty = total === 0 && nCount === 0 && rCount === 0;
    const countText = total > 0 ? String(total) : (nCount > 0 ? nCount + '篇' : '0');
    const open = !!sideState.expanded['ch:' + ch];
    const isCurrent = activeCh === ch;
    let children = '';
    if (open) {
      if (ch === '书上没有的知识点') {
        children = topicGroupsHtml(ch);
      } else {
        const wCount = qs.filter(function (q) { return !q.isUpload && typeof isWrong === 'function' && isWrong(q.id); }).length;
        const fCount = qs.filter(function (q) { return !q.isUpload && typeof favSet !== 'undefined' && favSet.indexOf(q.id) >= 0; }).length;
        const subKey = 'chf:' + ch;
        const subOpen = !!sideState.expanded[subKey];
        const wrongActive = activeCh === ch && (activeEntry === 'wrong' || activeEntry === 'favs');
        children = '<div class="dir-children">' +
          folderLink(ch, 'notes', '📖', '知识点', nCount) +
          folderLink(ch, 'rules', '✨', '同类规律', rCount) +
          folderLink(ch, 'questions', '📝', '题目', total) +
          '<div class="dir-folder-branch' + (subOpen ? ' open' : '') + '">' +
            '<div class="dir-folder dir-folder-wrong' + (wrongActive ? ' active' : '') + '">' +
              '<button type="button" class="dir-folder-chev" data-toggle="' + escapeHtml(subKey) + '" aria-expanded="' + subOpen + '" aria-label="展开或收起错题和收藏">' + (subOpen ? '▾' : '▸') + '</button>' +
              '<span class="dir-folder-ico">✗</span>' +
              '<a class="dir-folder-name" href="#/wrong?ch=' + encodeURIComponent(ch) + '" data-side-entry="wrong" data-side-entry-ch="' + escapeHtml(ch) + '">错题 / 收藏</a>' +
              '<span class="dir-folder-count">' + wCount + ' / ' + fCount + '</span>' +
            '</div>' +
            '<div class="dir-folder-sub">' +
              '<a href="#/wrong?ch=' + encodeURIComponent(ch) + '" data-side-entry="wrong" data-side-entry-ch="' + escapeHtml(ch) + '">错题集 <span>' + wCount + '</span></a>' +
              '<a href="#/favs?ch=' + encodeURIComponent(ch) + '" data-side-entry="favs" data-side-entry-ch="' + escapeHtml(ch) + '">我的收藏 <span>' + fCount + '</span></a>' +
            '</div>' +
          '</div>' +
        '</div>';
      }
    }
    return '<div class="dir-chapter' + (open ? ' open' : '') + (isCurrent ? ' current' : '') + (empty ? ' empty' : '') + '">' +
      '<div class="dir-chapter-row">' +
        '<button type="button" class="dir-chev" data-toggle="' + escapeHtml('ch:' + ch) + '" aria-expanded="' + open + '" aria-label="展开或收起' + escapeHtml(entry.label) + '">' + (open ? '▾' : '▸') + '</button>' +
        '<a class="dir-ch-name" href="' + sideEntryHref(ch, getSideEntry(ch)) + '" data-side-chapter-name="' + escapeHtml(ch) + '" title="' + escapeHtml(entry.label) + '">' + escapeHtml(entry.label) + '</a>' +
        '<span class="dir-ch-count">' + escapeHtml(countText) + '</span>' +
      '</div>' +
      (total ? '<div class="dir-progress"><span class="dir-progress-bar"><i style="width:' + pct + '%"></i></span><span>已掌握 ' + mastered + ' / ' + total + '</span></div>' : '') +
      children +
    '</div>';
  }

  const curLabel = activeCh ? sidebarChapterTitle(activeCh, chapters.findIndex(function (c) { return c.name === activeCh; })) : '站内导航';
  const curEntryLabel = activeEntry ? sideEntryLabel(activeEntry) : '';
  const curQs = activeCh ? (qsByCh[activeCh] || []) : [];
  const curTotal = curQs.length;
  const curMastered = curQs.filter(function (q) { return masteryOf(q.id) === 'mastered'; }).length;
  const curPct = curTotal ? Math.round(curMastered / curTotal * 100) : 0;
  const curPath = activeCh ? escapeHtml(curLabel) + (curEntryLabel ? ' → ' + escapeHtml(curEntryLabel) : '') : '站内导航';

  const tools = [
    { href: '#/graph', ico: '🕸', label: '知识图谱', wide: true },
    { action: 'note', ico: '📝', label: '笔记', wide: false },
    { href: '#/wrong', ico: '✗', label: '错题集', wide: false },
    { href: '#/quiz', ico: '🎲', label: '随机练习', wide: false },
    { href: '#/game', ico: '🎮', label: '游戏乐园', wide: false },
    { href: '#/exam', ico: '🎯', label: '模拟考试', wide: true },
    { href: '#/submit', ico: '⇧', label: '上传', wide: true },
    { disabled: true, ico: '✦', label: 'AI 识题设置（未上线功能）', wide: true },
    { href: '#/data', ico: '⚙', label: '数据管理', wide: true },
    { href: '#/materials', ico: '📚', label: '原始资料', wide: true }
  ];

  box.innerHTML =
    '<div class="dir-head"><span class="dir-title">导航 / 功能</span><span class="dir-head-right"><a class="dir-guide-link' + (route.name === 'about' ? ' active' : '') + '" href="#/about">秘籍手册</a><button type="button" class="side-close" id="side-close" aria-label="关闭目录">×</button></span></div>' +
    '<form class="dir-search" id="side-search-form" role="search"><span class="dir-search-ico" aria-hidden="true">⌕</span><input id="side-search-input" type="search" placeholder="搜题目 / 笔记 / 规律 / 功能" aria-label="站内搜索"><button type="submit" class="dir-search-go" aria-label="搜索">↵</button></form>' +
    '<div class="dir-current"><div class="dir-current-label">当前位置</div><div class="dir-current-path">' + curPath + '</div>' +
      (curTotal ? '<div class="dir-current-progress"><i style="width:' + curPct + '%"></i></div><div class="dir-current-meta"><span>已掌握 ' + curMastered + ' / ' + curTotal + '</span><span>' + curPct + '%</span></div>' : '') +
    '</div>' +
    '<div class="dir-all-links"><a href="#/questions" data-side-all-questions><span>全部题目</span><b>' + bankAll.length + '</b></a><a href="#/notes" data-side-all-notes><span>全部笔记</span><b>' + notes.length + '</b></a></div>' +
    '<div class="dir-section-title"><span>学习目录</span><span>按教材章节</span></div>' +
    '<div class="dir-chapters">' + chapterEntries.map(chapterHtml).join('') + '</div>' +
    '<div class="dir-toolbox"><div class="dir-section-title dir-toolbox-title"><span>工具箱</span><span>个人功能</span></div><div class="dir-tool-grid">' +
      tools.map(function (t) {
        if (t.disabled) return '<span class="dir-tool disabled' + (t.wide ? ' wide' : '') + '" aria-disabled="true"><span class="dir-tool-ico">' + t.ico + '</span>' + t.label + '</span>';
        if (t.action === 'note') return '<button type="button" class="dir-tool' + (t.wide ? ' wide' : '') + '" data-open-note-drawer="1"><span class="dir-tool-ico">' + t.ico + '</span>' + t.label + '</button>';
        return '<a class="dir-tool' + (t.wide ? ' wide' : '') + '" href="' + t.href + '"><span class="dir-tool-ico">' + t.ico + '</span>' + t.label + '</a>';
      }).join('') +
    '</div></div>' +
    '<p class="dir-foot">点击章节自动进入上次入口，默认为「知识点」；空章节保持灰显。</p>';
  const noteBtn = box.querySelector('[data-open-note-drawer]');
  if (noteBtn) noteBtn.addEventListener('click', function () {
    if (typeof closeMobileNav === 'function') closeMobileNav();
    if (typeof setNoteDrawer === 'function') setNoteDrawer(true);
  });
  if (typeof updateNavPath === 'function') updateNavPath();
}

// 侧栏题目状态直接设置掌握度
let sideMasteryPop = null;
function closeSideMasteryMenu() {
  if (sideMasteryPop && sideMasteryPop.parentNode) sideMasteryPop.parentNode.removeChild(sideMasteryPop);
  sideMasteryPop = null;
}
function syncMasteryUI(qid) {
  const m = masteryOf(qid);
  document.querySelectorAll('.q-card').forEach(function (card) {
    if (card.id !== 'q-' + qid) return;
    const lbl = card.querySelector('.progress-label');
    if (lbl) {
      lbl.className = 'progress-label ' + progressStateOf(qid);
      lbl.textContent = masteryLabel(qid);
    }
    card.querySelectorAll('.progress-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-progress') === m);
    });
  });
  const dash = document.querySelector('.progress-dash');
  if (dash) {
    const tmp = document.createElement('div');
    tmp.innerHTML = progressDashboardHtml();
    if (tmp.firstElementChild) dash.replaceWith(tmp.firstElementChild);
  }
  if (typeof initProgressBattle === 'function') initProgressBattle();
  renderSidebar(parseRoute());
  if (parseRoute().name === 'wrong') {
    try { updateWrongList(); } catch (e) {}
  }
}
function openSideMasteryMenu(anchor, qid) {
  const q = qById[qid];
  if (!q) return;
  closeSideMasteryMenu();
  const cur = masteryOf(qid) || '';
  const pop = document.createElement('div');
  pop.className = 'side-mastery-pop';
  pop.setAttribute('role', 'menu');
  const opts = [
    ['mastered', '✓ 会了'],
    ['fuzzy', '◐ 不太熟'],
    ['unknown', '✗ 不会'],
    ['clear', '○ 清除标记']
  ];
  pop.innerHTML = '<div class="side-mastery-title">' + escapeHtml(q.title) + '</div>' +
    opts.map(function (o) {
      return '<button type="button" role="menuitem" class="' + (cur === o[0] ? 'active' : '') + '" data-side-mastery-set="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
  pop.addEventListener('click', function (ev) {
    ev.stopPropagation();
    const opt = ev.target.closest('[data-side-mastery-set]');
    if (!opt) return;
    const val = opt.getAttribute('data-side-mastery-set');
    if (val === 'clear') clearQuestionProgress(qid);
    else recordMastery(qid, val);
    closeSideMasteryMenu();
    syncMasteryUI(qid);
  });
  document.body.appendChild(pop);
  const rect = anchor.getBoundingClientRect();
  const popW = 172;
  const popH = pop.offsetHeight || 190;
  let left = Math.min(window.innerWidth - popW - 8, Math.max(8, rect.left - 4));
  let top = rect.bottom + 6;
  if (top + popH > window.innerHeight - 8) top = Math.max(8, rect.top - popH - 6);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
  sideMasteryPop = pop;
}
