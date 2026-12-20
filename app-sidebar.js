/* 站内目录侧栏模块 */
'use strict';

// ---------- 站内目录侧栏 ----------
const sideState = { expanded: {}, lastActiveKey: '' };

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
  if (ch === '书上没有的知识点') return '10-书上没有的知识点';
  return String(idx).padStart(2, '0') + '-' + ch;
}

function renderSidebar(route) {
  const box = document.getElementById('sidebar');
  if (!box) return;
  let activeBranch = '';
  if (route.name === 'question') {
    const q = qById[route.id];
    if (q) {
      activeBranch = 'ch:' + q.chapter;
      sideState.expanded['qr:' + q.chapter + '|' + (q.rule || '_none')] = true;
    }
  } else if (route.name === 'note') {
    const n = noteById[route.id];
    if (n) activeBranch = 'part:' + (n.chapter || n.part || '');
  } else if (route.name === 'upload') {
    const it = uploadItems.find(function (x) { return x.id === route.id; });
    if (it) activeBranch = 'ch:' + (it.chapter || '未分类');
  }
  if (activeBranch && sideState.lastActiveKey !== activeBranch) {
    sideState.expanded[activeBranch] = true;
    sideState.lastActiveKey = activeBranch;
  }
  const chapters = DATA.stats.chapters || [];
  const uploadQs = uploadsAsQuestions();
  const bankAll = questions.concat(uploadQs);
  const qFilter = sideState.qFilter || 'all';
  function matchSideFilter(q) {
    if (qFilter === 'all') return true;
    if (q.isUpload) return false;
    const m = masteryOf(q.id);
    if (qFilter === 'review') return m === 'fuzzy' || m === 'unknown' || (typeof isWrong === 'function' && isWrong(q.id));
    if (qFilter === 'todo') return !m && !(typeof isWrong === 'function' && isWrong(q.id));
    return true;
  }
  const chapterEntries = chapters.map(function (c, idx) {
    return { name: c.name, label: sidebarChapterTitle(c.name, idx) };
  });
  if (uploadQs.some(function (q) { return q.chapter === '未分类'; })) {
    chapterEntries.push({ name: '未分类', label: '未分类' });
  }
  let qTree = '';
  chapterEntries.forEach(function (entry) {
    const ch = entry.name;
    const key = 'ch:' + ch;
    const open = !!sideState.expanded[key];
    const allQs = bankAll.filter(function (q) { return q.chapter === ch; });
    const qs = allQs.filter(matchSideFilter);
    const chActive = route.name === 'questions' && state.q.chapter === ch;
    const label = entry.label;
    const groups = [];
    const gmap = {};
    qs.forEach(function (q) {
      const rid = q.isUpload ? '_none' : (q.rule && ruleById[q.rule] ? q.rule : '_none');
      if (!gmap[rid]) {
        gmap[rid] = { id: rid, title: rid === '_none' ? '其他题目' : (ruleById[rid].title || rid), qs: [] };
        groups.push(gmap[rid]);
      }
      gmap[rid].qs.push(q);
    });
    const groupHtml = groups.map(function (g) {
      const rkey = 'qr:' + ch + '|' + g.id;
      const ropen = !!sideState.expanded[rkey];
      const ruleActive = route.name === 'rule' && route.id === g.id;
      const headInner = '<span class="tree-text">' + escapeHtml(g.title) + '</span><span class="tree-count">' + g.qs.length + '</span>';
      const headLink = g.id === '_none'
        ? '<span class="tree-link tree-link-plain">' + headInner + '</span>'
        : '<a class="tree-link' + (ruleActive ? ' active' : '') + '" href="#/rule/' + encodeURIComponent(g.id) + '" title="' + escapeHtml(g.title) + '">' + headInner + '</a>';
      const items = ropen ? g.qs.map(function (q) {
        if (q.isUpload) {
          const a = route.name === 'upload' && route.id === q.uploadId;
          return '<div class="tree-row tree-qrow">' +
            '<span class="q-status st-upload" title="我的错题">上</span>' +
            '<a class="tree-link tree-qlink' + (a ? ' active' : '') + '" href="#/upload/' + encodeURIComponent(q.uploadId) + '" title="' + escapeHtml(q.title) + ' · 我的错题">' +
              '<span class="tree-text">' + escapeHtml(q.title) + '</span>' +
            '</a>' +
          '</div>';
        }
        const a = route.name === 'question' && route.id === q.id;
        const m = masteryOf(q.id);
        let stCls = 'st-new', stChar = '○', stText = '未做';
        if (m === 'mastered') { stCls = 'st-mastered'; stChar = '✓'; stText = '会了'; }
        else if (m === 'fuzzy') { stCls = 'st-fuzzy'; stChar = '◐'; stText = '不太熟'; }
        else if (m === 'unknown') { stCls = 'st-unknown'; stChar = '✗'; stText = '不会'; }
        else if (typeof isWrong === 'function' && isWrong(q.id)) { stCls = 'st-wrong'; stChar = '!'; stText = '待复习'; }
        const lv = Math.max(1, Math.min(10, Number(q.difficulty_level) || 5));
        return '<div class="tree-row tree-qrow">' +
          '<button type="button" class="q-status side-mastery-btn ' + stCls + '" data-side-mastery="' + escapeHtml(q.id) + '" title="点击设置掌握度：' + stText + '" aria-label="设置题目掌握度，当前：' + stText + '">' + stChar + '</button>' +
          '<a class="tree-link tree-qlink' + (a ? ' active' : '') + '" href="#/q/' + encodeURIComponent(q.id) + '" title="' + escapeHtml(q.title) + ' · ' + stText + ' · Lv.' + lv + '">' +
            '<span class="tree-text">' + escapeHtml(q.title) + '</span>' +
            '<span class="q-lv levdot-' + lv + '" title="Lv.' + lv + '"></span>' +
          '</a>' +
        '</div>';
      }).join('') : '';
      return '<div class="tree-branch qrule-branch' + (ropen ? ' open' : '') + '">' +
        '<div class="tree-row">' +
          '<button type="button" class="tree-chevron" data-toggle="' + escapeHtml(rkey) + '" aria-expanded="' + ropen + '" aria-label="展开或收起' + escapeHtml(g.title) + '">' + (ropen ? '▾' : '▸') + '</button>' +
          headLink +
        '</div>' +
        '<div class="tree-children">' + items + '</div>' +
      '</div>';
    }).join('');
    qTree += '<div class="tree-branch' + (open ? ' open' : '') + '">' +
      '<div class="tree-row">' +
        '<button type="button" class="tree-chevron" data-toggle="' + escapeHtml(key) + '" aria-expanded="' + open + '" aria-label="展开或收起' + escapeHtml(label) + '">' + (open ? '▾' : '▸') + '</button>' +
        '<a class="tree-link' + (chActive ? ' active' : '') + '" href="#/questions?ch=' + encodeURIComponent(ch) + '" data-side-chapter="' + escapeHtml(ch) + '" title="' + escapeHtml(label) + '"><span class="tree-text">' + escapeHtml(label) + '</span><span class="tree-count">' + qs.length + (qs.length !== allQs.length ? '/' + allQs.length : '') + '</span></a>' +
      '</div>' +
      '<div class="tree-children">' +
        (open ? groupHtml : '') +
      '</div>' +
    '</div>';
  });
  const parts = DATA.stats.parts || [];
  const nTree = parts.map(function (p) {
    const part = p.name;
    const key = 'part:' + part;
    const open = !!sideState.expanded[key];
    const ns = notes.filter(function (n) { return (n.chapter || n.part) === part; });
    const partActive = route.name === 'notes' && state.n.part === part;
    return '<div class="tree-branch' + (open ? ' open' : '') + '">' +
      '<div class="tree-row">' +
        '<button type="button" class="tree-chevron" data-toggle="' + escapeHtml(key) + '" aria-expanded="' + open + '" aria-label="展开或收起' + escapeHtml(part) + '">' + (open ? '▾' : '▸') + '</button>' +
        '<a class="tree-link' + (partActive ? ' active' : '') + '" href="#/notes" data-side-part="' + escapeHtml(part) + '" title="' + escapeHtml(part) + '"><span class="tree-text">' + escapeHtml(part) + '</span><span class="tree-count">' + ns.length + '</span></a>' +
      '</div>' +
      '<div class="tree-children">' +
        (open ? ns.map(function (n) {
          const a = route.name === 'note' && route.id === n.id;
          return '<a class="tree-link' + (a ? ' active' : '') + '" href="#/note/' + encodeURIComponent(n.id) + '" title="' + escapeHtml(n.title) + '"><span class="tree-text">' + escapeHtml(n.title) + '</span></a>';
        }).join('') : '') +
      '</div>' +
    '</div>';
  }).join('');
  const qAllActive = route.name === 'questions' && !state.q.chapter;
  const nAllActive = route.name === 'notes' && !state.n.category && !state.n.part;
  const rAllActive = route.name === 'rules';
  const ruleTree = rules.map(function (r) {
    const a = route.name === 'rule' && route.id === r.id;
    return '<a class="tree-link' + (a ? ' active' : '') + '" href="#/rule/' + encodeURIComponent(r.id) + '" title="' + escapeHtml(r.title) + '"><span class="tree-dot"></span><span class="tree-text">' + escapeHtml(r.title) + '</span><span class="tree-count">' + (r.questions || []).length + '</span></a>';
  }).join('');
  box.innerHTML =
    '<div class="sidebar-head"><span class="sidebar-title">站内目录</span><button type="button" class="side-close" id="side-close" aria-label="关闭目录">×</button></div>' +
    '<a class="side-guide-card' + (route.name === 'about' ? ' active' : '') + '" href="#/about" data-side-about="1" aria-label="打开秘籍手册">' +
      '<span class="side-guide-mark" aria-hidden="true"><span>武林</span><span>秘籍</span></span>' +
      '<span class="side-guide-text"><strong>秘籍手册</strong><small>第一次用先点这里</small></span>' +
      '<span class="side-guide-arrow" aria-hidden="true">→</span>' +
    '</a>' +
    '<div class="tree-group">' +
      '<p class="tree-section-title">题库<span class="tree-section-count">' + bankTotalQuestions() + ' 题</span></p>' +
      '<a class="tree-doc-link' + (qAllActive ? ' active' : '') + '" href="#/questions" data-side-all-questions="1"><span class="tree-dot"></span><span class="tree-text">题库总览</span><span class="tree-count">' + bankTotalQuestions() + '</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'review' ? ' active' : '') + '" href="#/review" data-side-review="1"><span class="tree-dot"></span><span class="tree-text">今日复习</span><span class="tree-count">' + dueReviewItems().length + '</span></a>' +
      '<div class="side-filter" role="group" aria-label="题目目录筛选">' +
        '<button type="button" class="side-filter-btn' + (qFilter === 'all' ? ' active' : '') + '" data-side-qfilter="all">全部</button>' +
        '<button type="button" class="side-filter-btn' + (qFilter === 'todo' ? ' active' : '') + '" data-side-qfilter="todo">未做</button>' +
        '<button type="button" class="side-filter-btn' + (qFilter === 'review' ? ' active' : '') + '" data-side-qfilter="review">待复习</button>' +
      '</div>' +
      qTree +
    '</div>' +
    '<div class="tree-group">' +
      '<p class="tree-section-title">知识点笔记<span class="tree-section-count">' + notes.length + ' 篇</span></p>' +
      '<a class="tree-doc-link' + (nAllActive ? ' active' : '') + '" href="#/notes" data-side-all-notes="1"><span class="tree-dot"></span><span class="tree-text">知识点总览</span><span class="tree-count">' + notes.length + '</span></a>' +
      nTree +
    '</div>' +
    (rules.length ? '<div class="tree-group">' +
      '<p class="tree-section-title">同类题型规律<span class="tree-section-count">' + rules.length + ' 条</span></p>' +
      '<a class="tree-doc-link' + (rAllActive ? ' active' : '') + '" href="#/rules" data-side-all-rules="1"><span class="tree-dot"></span><span class="tree-text">规律总览</span><span class="tree-count">' + rules.length + '</span></a>' +
      ruleTree +
    '</div>' : '') +
    '<div class="tree-group">' +
      '<p class="tree-section-title">我的题匣</p>' +
      '<a class="tree-doc-link' + ((route.name === 'wrong' || route.name === 'wrongPractice') ? ' active' : '') + '" href="#/wrong"><span class="tree-dot"></span><span class="tree-text">错题集</span><span class="tree-count">' + wrongSet.length + '</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'favs' ? ' active' : '') + '" href="#/favs"><span class="tree-dot"></span><span class="tree-text">我的收藏</span><span class="tree-count">' + favSet.length + '</span></a>' +
      '<a class="tree-doc-link' + ((route.name === 'uploads' || route.name === 'upload' || route.name === 'uploadNew' || route.name === 'uploadEdit') ? ' active' : '') + '" href="#/uploads"><span class="tree-dot"></span><span class="tree-text">上传错题</span><span class="tree-count">' + uploadItems.length + '</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'submit' ? ' active' : '') + '" href="#/submit"><span class="tree-dot"></span><span class="tree-text">新题投喂</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'collect' ? ' active' : '') + '" href="#/collect" data-side-collect="1"><span class="tree-dot"></span><span class="tree-text">收题箱</span><span class="tree-count">' + (typeof collectPendingCount === 'function' ? collectPendingCount() : 0) + '</span></a>' +
    '</div>' +
    '<div class="tree-group">' +
      '<p class="tree-section-title">其他</p>' +
      '<a class="tree-doc-link' + (route.name === 'graph' ? ' active' : '') + '" href="#/graph"><span class="tree-dot"></span><span class="tree-text">知识图谱</span></a>' +
      '<a class="tree-doc-link' + ((route.name === 'exam' || route.name === 'examResult') ? ' active' : '') + '" href="#/exam"><span class="tree-dot"></span><span class="tree-text">模拟考试</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'quiz' ? ' active' : '') + '" href="#/quiz"><span class="tree-dot"></span><span class="tree-text">随机练习</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'ai' ? ' active' : '') + '" href="#/ai" data-side-ai="1"><span class="tree-dot"></span><span class="tree-text">AI 识题设置</span></a>' +
      '<a class="tree-doc-link' + (route.name === 'data' ? ' active' : '') + '" href="#/data" data-side-data="1"><span class="tree-dot"></span><span class="tree-text">数据管理</span></a>' +
    '</div>';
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
