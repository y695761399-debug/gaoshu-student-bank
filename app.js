(function () {
  'use strict';

  const DATA = window.GAOSHU_DATA;
  const STORAGE = window.GAOSHU_STORAGE;
  const app = document.getElementById('app');

  if (!DATA || !Array.isArray(DATA.questions) || !Array.isArray(DATA.notes)) {
    app.innerHTML = '<div class="empty-state"><strong>数据加载失败</strong>请确认 data.js 与 index.html 位于同一目录，并使用浏览器重新打开。</div>';
    return;
  }
  if (!STORAGE) {
    app.innerHTML = '<div class="empty-state"><strong>本地数据模块加载失败</strong>请确认 storage.js 与 index.html 位于同一目录，并使用浏览器刷新页面。</div>';
    return;
  }

  const questions = DATA.questions;
  const notes = DATA.notes;
  const rules = DATA.rules || [];
  const qById = {};
  const noteById = {};
  const ruleById = {};
  questions.forEach(function (q) { qById[q.id] = q; });
  notes.forEach(function (n) { noteById[n.id] = n; });
  rules.forEach(function (r) { ruleById[r.id] = r; });

  const state = {
    q: { search: '', chapter: '', type: '', level: '', mastery: '', sort: '', expanded: false, limit: 24 },
    n: { search: '', category: '', part: '', limit: 24 }
  };
  const qIndex = {};
  questions.forEach(function (q, i) { qIndex[q.id] = i; });

  function readHashQuery() {
    const raw = location.hash.replace(/^#\/?/, '');
    const qi = raw.indexOf('?');
    const out = {};
    if (qi >= 0) {
      new URLSearchParams(raw.slice(qi + 1)).forEach(function (v, k) { out[k] = v; });
    }
    return out;
  }
  function applyQuestionQueryFromHash() {
    const query = readHashQuery();
    state.q.search = query.q || '';
    state.q.chapter = query.ch || '';
    state.q.type = query.type || '';
    state.q.level = query.level || '';
    state.q.mastery = query.m === 'unknown' || query.m === 'fuzzy' || query.m === 'mastered' ? query.m : '';
    state.q.sort = query.sort || '';
    state.q.limit = 24;
  }
  function questionHashFromState() {
    const params = new URLSearchParams();
    if (state.q.search.trim()) params.set('q', state.q.search.trim());
    if (state.q.chapter) params.set('ch', state.q.chapter);
    if (state.q.type) params.set('type', state.q.type);
    if (state.q.level) params.set('level', state.q.level);
    if (state.q.mastery) params.set('m', state.q.mastery);
    if (state.q.sort) params.set('sort', state.q.sort);
    const qs = params.toString();
    return '#/questions' + (qs ? '?' + qs : '');
  }
  function syncQuestionUrl() {
    const raw = location.hash.replace(/^#\/?/, '');
    const path = raw.split('?')[0];
    if (!path || path === 'questions' || path === 'questions/') {
      try { history.replaceState(null, '', questionHashFromState()); } catch (e) {}
    }
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  function loadScript(src) {
    return new Promise(function (resolve) {
      var cdn = window.__GAOSHU_BASE__ || '';
      var useFallback = !!window.__GAOSHU_USE_FALLBACK__;
      var bases = (!cdn || cdn === '') ? [''] : (useFallback ? ['', cdn] : [cdn, '']);
      var idx = 0;
      function tryNext() {
        if (idx >= bases.length) { resolve(false); return; }
        var base = bases[idx++];
        var s = document.createElement('script');
        var done = false;
        var timer = setTimeout(function () {
          if (done) return; done = true; s.onload = s.onerror = null;
          if (base) window.__GAOSHU_USE_FALLBACK__ = true;
          tryNext();
        }, 5000);
        s.onload = function () {
          if (done) return; done = true; clearTimeout(timer);
          if (base === '') window.__GAOSHU_USE_FALLBACK__ = true;
          resolve(true);
        };
        s.onerror = function () {
          if (done) return; done = true; clearTimeout(timer); s.onload = s.onerror = null;
          if (base) window.__GAOSHU_USE_FALLBACK__ = true;
          tryNext();
        };
        s.src = base + src;
        document.body.appendChild(s);
      }
      tryNext();
    });
  }
  function assetVersion() {
    return window.__GAOSHU_VER__ || 'dev';
  }
  function stripTags(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ');
  }
  let graphLibsPromise = null;
  function ensureGraphLibs() {
    if (window.GAOSHU_INTERACTIVE && window.GAOSHU_GRAPHS) return Promise.resolve();
    if (!graphLibsPromise) {
      graphLibsPromise = loadScript('graphs.js?v=' + assetVersion())
        .then(function (ok) { return ok ? loadScript('interactive_graph.js?v=' + assetVersion()) : false; });
    }
    return graphLibsPromise;
  }

  // KaTeX 运行时按需加载：题干与笔记摘要在构建期已预渲染；打开答案/笔记正文/规律时再加载。
  let katexPromise = null;
  function ensureKatexLoaded() {
    if (window.renderMathInElement && window.katex) return Promise.resolve(true);
    if (!katexPromise) {
      katexPromise = loadScript('vendor/katex/katex.min.js?v=' + assetVersion())
        .then(function (ok) { return ok ? loadScript('vendor/katex/contrib/auto-render.min.js?v=' + assetVersion()) : false; })
        .then(function (ok) { if (!ok) katexPromise = null; return ok; });
    }
    return katexPromise;
  }

  // 按需加载拆分出去的答案与笔记正文数据，降低首屏下载量。
  let answersPromise = null;
  let notesBodyPromise = null;
  function mergeAnswers() {
    const m = window.GAOSHU_ANSWERS || {};
    Object.keys(m).forEach(function (id) {
      const q = qById[id];
      if (q) {
        q.answer_html = m[id].answer_html;
        q.explanation_html = m[id].explanation_html;
        q.think_html = m[id].think_html;
      }
    });
  }
  function ensureAnswersLoaded() {
    if (window.GAOSHU_ANSWERS) { mergeAnswers(); return Promise.resolve(); }
    if (!answersPromise) {
      answersPromise = loadScript('data_answers.js?v=' + assetVersion()).then(function () {
        mergeAnswers();
      });
    }
    return answersPromise;
  }
  function mergeNotesBody() {
    const m = window.GAOSHU_NOTES_BODY || {};
    Object.keys(m).forEach(function (id) {
      const n = noteById[id];
      if (n) n.body_html = m[id].body_html;
    });
  }
  function ensureNotesBodyLoaded() {
    if (window.GAOSHU_NOTES_BODY) { mergeNotesBody(); return Promise.resolve(); }
    if (!notesBodyPromise) {
      notesBodyPromise = loadScript('data_notes_body.js?v=' + assetVersion()).then(function () {
        mergeNotesBody();
      });
    }
    return notesBodyPromise;
  }

  // 轻量全文搜索索引（按需加载，包含答案、解析、做题思路和知识点正文）
  let searchIndexPromise = null;
  function ensureSearchIndexLoaded() {
    if (window.GAOSHU_SEARCH) return Promise.resolve(true);
    if (!searchIndexPromise) {
      searchIndexPromise = loadScript('data_search.js?v=' + assetVersion()).then(function (ok) {
        if (!ok) searchIndexPromise = null;
        else refreshSearchResults();
        return ok;
      });
    }
    return searchIndexPromise;
  }
  function searchExtra(kind, id) {
    const s = window.GAOSHU_SEARCH;
    return s && s[kind] && s[kind][id] ? String(s[kind][id]) : '';
  }
  function refreshSearchResults() {
    const active = document.activeElement;
    const qVal = document.getElementById('q-search') ? document.getElementById('q-search').value : '';
    const nVal = document.getElementById('n-search') ? document.getElementById('n-search').value : '';
    if (document.getElementById('q-list') && (qVal || state.q.search)) updateQuestionList();
    if (document.getElementById('n-list') && (nVal || state.n.search)) updateNoteList();
    if (document.getElementById('wrong-list')) updateWrongList();
    if (document.getElementById('fav-list')) updateFavList();
    if (active && active.focus) { try { active.focus(); } catch (e) {} }
  }

  // 做题记录 / 掌握进度（统一数据层保存）
  let progressMap = {};
  function loadProgress() {
    const obj = STORAGE.get('progress', {});
    progressMap = (obj && typeof obj === 'object' && !Array.isArray(obj)) ? obj : {};
  }
  function saveProgress() {
    STORAGE.set('progress', progressMap);
  }
  function getProgress(id) { return progressMap[id] || null; }
  function recordMastery(id, level) {
    // level: mastered（会了） / fuzzy（不太熟） / unknown（不会）
    if (!qById[id]) return;
    if (level !== 'mastered' && level !== 'fuzzy' && level !== 'unknown') return;
    const now = Date.now();
    const old = progressMap[id] || { attempts: 0, correctCount: 0 };
    old.attempts = (old.attempts || 0) + 1;
    if (level === 'mastered') old.correctCount = (old.correctCount || 0) + 1;
    old.mastery = level;
    old.lastResult = level === 'mastered' ? 'correct' : 'wrong';
    old.lastReviewAt = now;
    progressMap[id] = old;
    saveProgress();
  }
  function recordQuestionResult(id, ok) {
    recordMastery(id, ok ? 'mastered' : 'unknown');
  }
  function selectedChoiceOf(id) {
    const p = progressMap[id];
    return p && typeof p.choice === 'string' ? p.choice : '';
  }
  function recordChoiceSelection(id, letter) {
    const q = qById[id];
    if (!q || q.type !== '选择题' || !letter) return false;
    const ok = letter === choiceCorrect(q);
    const now = Date.now();
    const old = progressMap[id] || { attempts: 0, correctCount: 0 };
    old.attempts = (old.attempts || 0) + 1;
    if (ok) old.correctCount = (old.correctCount || 0) + 1;
    old.choice = letter;
    old.mastery = ok ? 'mastered' : 'unknown';
    old.lastResult = ok ? 'correct' : 'wrong';
    old.lastReviewAt = now;
    progressMap[id] = old;
    saveProgress();
    if (!ok && wrongSet.indexOf(id) < 0) {
      wrongSet.push(id);
      saveWrongSet();
    }
    return ok;
  }
  function masteryOf(id) {
    const p = progressMap[id];
    if (!p) return '';
    if (p.mastery === 'mastered' || p.mastery === 'fuzzy' || p.mastery === 'unknown') return p.mastery;
    if (p.lastResult === 'correct') return 'mastered';
    if (p.lastResult === 'wrong') return 'unknown';
    return '';
  }
  function progressStateOf(id) {
    const m = masteryOf(id);
    if (m) return m;
    if (typeof isWrong === 'function' && isWrong(id)) return 'review';
    return 'new';
  }
  function masteryLabel(id) {
    const m = masteryOf(id);
    if (m === 'mastered') return '✓ 会了';
    if (m === 'fuzzy') return '◐ 不太熟';
    if (m === 'unknown') return '✗ 不会';
    if (typeof isWrong === 'function' && isWrong(id)) return '✗ 待复习';
    return '';
  }
  function clearQuestionProgress(id) {
    if (progressMap[id]) { delete progressMap[id]; saveProgress(); }
  }

  // 收藏 / 稍后再做
  let favSet = [];
  function loadFavSet() {
    const arr = STORAGE.get('favorites', []);
    favSet = Array.isArray(arr) ? arr.filter(function (id) { return !!qById[id]; }) : [];
  }
  function saveFavSet() {
    STORAGE.set('favorites', favSet);
  }
  function isFav(id) { return favSet.indexOf(id) >= 0; }
  function toggleFav(id) {
    if (!qById[id]) return;
    const i = favSet.indexOf(id);
    if (i >= 0) favSet.splice(i, 1); else favSet.push(id);
    saveFavSet();
    const r = parseRoute();
    if (r.name === 'favs') { render(); return; }
    updateFavButtons();
    renderSidebar(r);
  }
  function updateFavButtons() {
    document.querySelectorAll('[data-fav-toggle]').forEach(function (btn) {
      const id = btn.getAttribute('data-fav-toggle');
      const on = isFav(id);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '★ 已收藏' : '☆ 收藏';
    });
  }

  // 上次学习位置 / 阅读进度（统一数据层保存）
  const READ_POS_LIMIT = 40;
  const READ_KIND_LABELS = { question: '题目', note: '知识点笔记', rule: '题型规律' };
  const RESUME_DELAYS = [0, 150, 400, 800, 1300];
  let lastView = null;
  let readPositions = {};
  let activeRead = null;
  let posSaveReady = false;
  let posReadyTimer = null;
  let resumeTarget = null;
  let resumeTimer = null;

  function readItem(kind, id) {
    if (kind === 'question') return qById[id] || null;
    if (kind === 'note') return noteById[id] || null;
    if (kind === 'rule') return ruleById[id] || null;
    return null;
  }
  function readKey(kind, id) { return kind + ':' + id; }
  function readKeyValid(key) {
    if (typeof key !== 'string') return false;
    const i = key.indexOf(':');
    if (i < 1) return false;
    const kind = key.slice(0, i);
    const id = key.slice(i + 1);
    return Object.prototype.hasOwnProperty.call(READ_KIND_LABELS, kind) && !!readItem(kind, id);
  }
  function normalizePct(v) {
    const n = Number(v);
    return isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
  }
  function normalizeLastView(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const kind = String(obj.kind || '');
    const id = typeof obj.id === 'string' ? obj.id : '';
    if (!Object.prototype.hasOwnProperty.call(READ_KIND_LABELS, kind) || !id || !readItem(kind, id)) return null;
    return { kind: kind, id: id, ts: Number(obj.ts) || Date.now() };
  }
  function loadLastView() {
    lastView = normalizeLastView(STORAGE.get('lastView', null));
    if (!lastView) STORAGE.remove('lastView');
  }
  function saveLastView() {
    STORAGE.set('lastView', lastView);
  }
  function pruneReadPositions() {
    const keys = Object.keys(readPositions);
    if (keys.length <= READ_POS_LIMIT) return;
    keys.sort(function (a, b) { return (Number(readPositions[b].ts) || 0) - (Number(readPositions[a].ts) || 0); });
    keys.slice(READ_POS_LIMIT).forEach(function (k) { delete readPositions[k]; });
  }
  function loadReadPositions() {
    let obj = STORAGE.get('readPositions', {});
    readPositions = {};
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      Object.keys(obj).forEach(function (k) {
        const it = obj[k];
        if (!readKeyValid(k) || !it || typeof it !== 'object') return;
        readPositions[k] = { pct: normalizePct(it.pct), y: Math.max(0, Number(it.y) || 0), ts: Number(it.ts) || 0 };
      });
    }
    pruneReadPositions();
  }
  function saveReadPositions() {
    STORAGE.set('readPositions', readPositions);
  }
  function viewHashFor(kind, id) {
    const base = kind === 'question' ? '#/q/' : kind === 'note' ? '#/note/' : '#/rule/';
    return base + encodeURIComponent(id);
  }
  function resumeHashFor(kind, id) { return viewHashFor(kind, id) + '?resume=1'; }
  function formatAgo(ts) {
    const t = Number(ts) || 0;
    const diff = Math.max(0, Date.now() - t);
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    if (diff < 30 * 86400000) return Math.floor(diff / 86400000) + ' 天前';
    const d = new Date(t);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function lastViewInfo() {
    if (!lastView) return null;
    const item = readItem(lastView.kind, lastView.id);
    if (!item) return null;
    return {
      kind: lastView.kind, id: lastView.id, ts: lastView.ts, item: item,
      title: item.title || item.id || '', chapter: item.chapter || item.part || '', section: item.section || ''
    };
  }
  function continueCardHtml() {
    const t = lastViewInfo();
    if (!t) return '';
    const pos = readPositions[readKey(t.kind, t.id)];
    const pct = pos ? normalizePct(pos.pct) : 0;
    const place = pct >= 99 ? '末尾' : (pct > 0 ? '约 ' + Math.round(pct) + '% 处' : '开头');
    const meta = [t.chapter, t.section].filter(Boolean).join(' · ');
    const hash = escapeHtml(resumeHashFor(t.kind, t.id));
    return '<section class="resume-card" aria-label="继续上次学习">' +
      '<div class="resume-main">' +
        '<p class="resume-eyebrow">继续上次学习</p>' +
        '<div class="resume-title-row"><span class="resume-kind">' + escapeHtml(READ_KIND_LABELS[t.kind]) + '</span>' +
          (meta ? '<span class="resume-meta">' + escapeHtml(meta) + '</span>' : '') + '</div>' +
        '<h2 class="resume-title"><a href="' + hash + '">' + escapeHtml(t.title) + '</a></h2>' +
        '<p class="resume-detail">上次看到：' + place + ' · ' + escapeHtml(formatAgo(t.ts)) + ' · 仅保存在当前浏览器</p>' +
      '</div>' +
      '<div class="resume-actions">' +
        '<a class="btn btn-primary resume-go" href="' + hash + '">继续学习 →</a>' +
        '<button type="button" class="btn resume-clear" id="resume-clear">清除记录</button>' +
      '</div>' +
    '</section>';
  }
  function clearLastView() {
    if (!lastView) return;
    delete readPositions[readKey(lastView.kind, lastView.id)];
    lastView = null;
    saveLastView();
    saveReadPositions();
  }
  function updateMobileResumeBar() {
    const bar = document.getElementById('mobile-resume-bar');
    if (!bar) return;
    const t = lastViewInfo();
    const r = parseRoute();
    const onExam = r.name === 'exam' || r.name === 'examResult';
    const same = !!(t && activeRead && activeRead.kind === t.kind && activeRead.id === t.id);
    if (!t || onExam || same) {
      bar.hidden = true;
      bar.innerHTML = '';
      document.body.classList.remove('has-mobile-resume');
      return;
    }
    const hash = escapeHtml(resumeHashFor(t.kind, t.id));
    const label = READ_KIND_LABELS[t.kind] + ' · ' + t.title;
    bar.innerHTML = '<div class="mobile-resume-inner">' +
      '<a class="mobile-resume-link" href="' + hash + '">' +
        '<span class="mobile-resume-kicker">继续上次学习</span>' +
        '<span class="mobile-resume-title">' + escapeHtml(label) + '</span>' +
      '</a>' +
      '<button type="button" class="mobile-resume-clear" id="mobile-resume-clear" aria-label="清除上次学习记录">×</button>' +
    '</div>';
    bar.hidden = false;
    document.body.classList.add('has-mobile-resume');
  }
  function applyResumeScroll() {
    if (!resumeTarget || !activeRead) return;
    if (readKey(activeRead.kind, activeRead.id) !== resumeTarget.key) return;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo(0, Math.round(max * resumeTarget.pct / 100));
  }
  function finishResumeRestore() {
    clearTimeout(resumeTimer);
    resumeTimer = null;
    resumeTarget = null;
    if (activeRead) posSaveReady = true;
  }
  function stopResumeRestore() {
    clearTimeout(resumeTimer);
    resumeTimer = null;
    resumeTarget = null;
  }
  function scheduleResumeAttempt(step) {
    if (!resumeTarget) return;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(function () {
      if (!resumeTarget) return;
      if (!activeRead || readKey(activeRead.kind, activeRead.id) !== resumeTarget.key) {
        stopResumeRestore();
        posSaveReady = true;
        return;
      }
      applyResumeScroll();
      if (step + 1 < RESUME_DELAYS.length) scheduleResumeAttempt(step + 1);
      else finishResumeRestore();
    }, RESUME_DELAYS[step] || 0);
  }
  function retryResumeRestore() {
    if (resumeTarget) applyResumeScroll();
  }
  function startReading(kind, id) {
    if (!readItem(kind, id)) return;
    stopResumeRestore();
    clearTimeout(posReadyTimer);
    activeRead = { kind: kind, id: id };
    posSaveReady = false;
    lastView = { kind: kind, id: id, ts: Date.now() };
    saveLastView();
    const key = readKey(kind, id);
    const saved = readPositions[key];
    if (readHashQuery().resume === '1' && saved && normalizePct(saved.pct) > 0) {
      resumeTarget = { key: key, pct: normalizePct(saved.pct) };
      scheduleResumeAttempt(0);
    } else {
      // 记录进度前先避开进入页面时的程序化回到顶部
      posReadyTimer = setTimeout(function () {
        if (activeRead && readKey(activeRead.kind, activeRead.id) === key) posSaveReady = true;
      }, 500);
    }
  }
  function captureReadPosition() {
    if (!activeRead || !posSaveReady || resumeTarget) return;
    const key = readKey(activeRead.kind, activeRead.id);
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const y = Math.max(0, Math.round(window.scrollY || window.pageYOffset || 0));
    const pct = max > 0 ? normalizePct(Math.round(y / max * 100)) : 0;
    const prev = readPositions[key];
    const now = Date.now();
    if (prev && prev.pct === pct && prev.y === y) {
      if (lastView && lastView.kind === activeRead.kind && lastView.id === activeRead.id && now - (lastView.ts || 0) > 15000) {
        lastView.ts = now;
        saveLastView();
      }
      return;
    }
    readPositions[key] = { pct: pct, y: y, ts: now };
    pruneReadPositions();
    saveReadPositions();
    if (lastView && lastView.kind === activeRead.kind && lastView.id === activeRead.id) {
      lastView.ts = now;
      saveLastView();
    }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function typesetMath(root, onlyQuestionBody) {
    if (!window.renderMathInElement) {
      if (root && root.innerHTML && root.innerHTML.indexOf('$') >= 0) queueTypeset(root);
      return;
    }
    try {
      window.renderMathInElement(root || app, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false,
        strict: 'ignore',
        ignoredClasses: onlyQuestionBody ? ['no-math', 'ig-card', 'answer'] : ['no-math', 'ig-card']
      });
    } catch (e) {}
  }

  // 答案区按需渲染：题目列表默认只放空壳，展开某一题时才插入 HTML 并排版公式，
  // 避免一进题库就把 175 道题的隐藏答案解析（6000+ 条公式）全部渲染导致页面卡死。
  let mathQueue = [];
  let mathQueueTimer = null;
  function processMathQueue() {
    mathQueueTimer = null;
    const batch = mathQueue.splice(0, 3);
    if (!window.renderMathInElement) {
      mathQueue = batch.concat(mathQueue);
      ensureKatexLoaded().then(function (ok) {
        if (ok && !mathQueueTimer) mathQueueTimer = setTimeout(processMathQueue, 0);
      });
      return;
    }
    batch.forEach(function (el) {
      if (el && el.isConnected) typesetMath(el);
    });
    if (mathQueue.length) mathQueueTimer = setTimeout(processMathQueue, 0);
  }
  function queueTypeset(el) {
    mathQueue.push(el);
    if (!mathQueueTimer) mathQueueTimer = setTimeout(processMathQueue, 0);
  }
  function answerBlocksHtml(q) {
    return '<div class="answer-block">' +
        '<span class="answer-label">答案</span>' +
        '<div class="content">' + (q.answer_html || '') + '</div>' +
      '</div>' +
      '<div class="answer-block">' +
        '<span class="answer-label explain">解析</span>' +
        '<div class="content">' + (q.explanation_html || '') + '</div>' +
      '</div>' +
      (q.think_html ? '<div class="answer-block think-block">' +
        '<span class="answer-label think">做题思路</span>' +
        '<div class="content">' + q.think_html + '</div>' +
      '</div>' : '');
  }
  function ensureAnswer(details) {
    const inner = details.querySelector('.answer-inner');
    if (!inner || inner.getAttribute('data-populated') === '1') return;
    const q = qById[details.getAttribute('data-qid')];
    if (!q) return;
    if (q.answer_html == null) {
      if (inner.getAttribute('data-loading') !== '1') {
        inner.setAttribute('data-loading', '1');
        inner.innerHTML = '<div class="answer-loading">正在加载答案与解析…</div>';
      }
      ensureAnswersLoaded().then(function () {
        inner.removeAttribute('data-loading');
        if (q.answer_html == null) {
          inner.innerHTML = '<div class="answer-loading">答案加载失败，请刷新页面重试。</div>';
          return;
        }
        if (!details.open) return;
        inner.innerHTML = answerBlocksHtml(q);
        inner.setAttribute('data-populated', '1');
        queueTypeset(inner);
      });
      return;
    }
    inner.innerHTML = answerBlocksHtml(q);
    inner.setAttribute('data-populated', '1');
    queueTypeset(inner);
    retryResumeRestore();
  }
  function bindAnswerDetails(root) {
    root.querySelectorAll('details.answer[data-qid]').forEach(function (d) {
      if (d.getAttribute('data-bound') !== '1') {
        d.setAttribute('data-bound', '1');
        d.addEventListener('toggle', function () {
          if (d.open) ensureAnswer(d);
        });
      }
      if (d.open) ensureAnswer(d);
    });
  }

  function noteTitle(id) {
    const n = noteById[id];
    if (n) return n.title;
    return String(id || '').replace(/^2026-12-17-/, '');
  }

  function qLink(id, label) {
    return '<a class="related-link" href="#/q/' + encodeURIComponent(id) + '">' + escapeHtml(label || id) + '</a>';
  }

  function noteLink(id, label) {
    if (!noteById[id]) return '<span class="no-kp">' + escapeHtml(label || id) + '</span>';
    return '<a class="kp-tag" href="#/note/' + encodeURIComponent(id) + '">' + escapeHtml(label || noteTitle(id)) + '</a>';
  }

  function ruleLink(id, label) {
    const r = ruleById[id];
    if (!r) return '<span class="no-kp">' + escapeHtml(label || id) + '</span>';
    return '<a class="rule-link" href="#/rule/' + encodeURIComponent(id) + '">' + escapeHtml(label || r.title) + '</a>';
  }

  function catClass(cat) {
    if (cat === '概念') return 'concept';
    if (cat === '方法') return 'method';
    if (cat === '案例') return 'case';
    return 'other';
  }

  function parseRoute() {
    const rawFull = location.hash.replace(/^#\/?/, '');
    const qi = rawFull.indexOf('?');
    const raw = qi >= 0 ? rawFull.slice(0, qi) : rawFull;
    if (!raw || raw === 'questions' || raw === 'questions/') return { name: 'questions' };
    if (raw === 'notes' || raw === 'notes/') return { name: 'notes' };
    if (raw === 'rules' || raw === 'rules/') return { name: 'rules' };
    if (raw === 'graph' || raw === 'graph/') return { name: 'graph' };
    if (raw === 'exam' || raw === 'exam/' || raw.indexOf('exam/session') === 0) return { name: 'exam' };
    if (raw.indexOf('exam/result/') === 0) {
      let id = raw.slice('exam/result/'.length);
      try { id = decodeURIComponent(id); } catch (e) {}
      return { name: 'examResult', id: id };
    }
    if (raw === 'wrong' || raw === 'wrong/') return { name: 'wrong' };
    if (raw === 'wrong/practice' || raw === 'wrong/practice/') return { name: 'wrongPractice' };
    if (raw === 'uploads' || raw === 'uploads/') return { name: 'uploads' };
    if (raw === 'upload' || raw === 'upload/') return { name: 'uploadNew' };
    if (raw.indexOf('upload/') === 0) {
      let rest = raw.slice('upload/'.length);
      if (/\/edit$/.test(rest)) {
        let eid = rest.slice(0, -5);
        try { eid = decodeURIComponent(eid); } catch (e) {}
        return { name: 'uploadEdit', id: eid };
      }
      let id = rest;
      try { id = decodeURIComponent(id); } catch (e) {}
      return { name: 'upload', id: id };
    }
    if (raw === 'quiz' || raw === 'quiz/') return { name: 'quiz' };
    if (raw === 'favs' || raw === 'favs/') return { name: 'favs' };
    if (raw === 'about' || raw === 'about/') return { name: 'about' };
    if (raw === 'data' || raw === 'data/') return { name: 'data' };
    if (raw.indexOf('q/') === 0) {
      let id = raw.slice(2);
      try { id = decodeURIComponent(id); } catch (e) {}
      return { name: 'question', id: id };
    }
    if (raw.indexOf('note/') === 0) {
      let id = raw.slice(5);
      try { id = decodeURIComponent(id); } catch (e) {}
      return { name: 'note', id: id };
    }
    if (raw.indexOf('rule/') === 0) {
      let id = raw.slice(5);
      try { id = decodeURIComponent(id); } catch (e) {}
      return { name: 'rule', id: id };
    }
    return { name: 'questions' };
  }

  function setActiveNav(name) {
    const active = name === 'question' ? 'questions' : (name === 'note' ? 'notes' : (name === 'rule' ? 'rules' : (name === 'examResult' ? 'exam' : (name === 'wrongPractice' ? 'wrong' : ((name === 'upload' || name === 'uploadNew' || name === 'uploadEdit') ? 'uploads' : name)))));
    document.querySelectorAll('#main-nav a').forEach(function (a) {
      if (a.getAttribute('data-nav') === active) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  function statPills() {
    return '<div class="hero-stats">' +
      '<span class="stat-pill"><strong>' + bankTotalQuestions() + '</strong> 道题</span>' +
      '<span class="stat-pill"><strong>' + notes.length + '</strong> 篇知识点笔记</span>' +
      (rules.length ? '<span class="stat-pill"><strong>' + rules.length + '</strong> 条题型规律</span>' : '') +
      '<span class="stat-pill"><strong>' + DATA.stats.chapters.length + '</strong> 个章节</span>' +
      '<span class="stat-pill"><strong>' + bankTotalTypes() + '</strong> 种题型</span>' +
      '</div>';
  }

  function hero(eyebrow, title, desc) {
    return '<section class="hero">' +
      '<p class="hero-eyebrow">' + escapeHtml(eyebrow) + '</p>' +
      '<h1>' + escapeHtml(title) + '</h1>' +
      '<p>' + escapeHtml(desc) + '</p>' +
      statPills() +
      '</section>';
  }

  function difficultyBadge(q) {
    const lv = Math.max(1, Math.min(10, Number(q.difficulty_level) || 5));
    return '<span class="badge diff lev-' + lv + '" title="难度等级 ' + lv + '/10（' + escapeHtml(q.difficulty || '') + '）">Lv.' + lv + '</span>';
  }

  function choiceOptionsHtml(q) {
    if (!q || q.type !== '选择题') return (q && q.question_html) || '';
    const h = q.question_html || '';
    if (!h) return h;
    const parts = h.split(/<br\s*\/?>/i);
    let aIdx = -1;
    for (let i = 0; i < parts.length; i++) {
      if (/(?:^|<p[^>]*>)\s*A\.\s/.test(parts[i])) { aIdx = i; break; }
    }
    if (aIdx < 0) return h;
    const first = parts[aIdx];
    const aMarker = first.match(/A\.\s/);
    if (!aMarker) return h;
    let before = first.slice(0, aMarker.index);
    const openP = before.lastIndexOf('<p');
    if (openP >= 0 && before.indexOf('</p>', openP) === -1) before = before.slice(0, openP);
    const optText = [first.slice(aMarker.index + 2)];
    for (let i = aIdx + 1; i < parts.length; i++) {
      const seg = parts[i];
      const m = seg.match(/^\s*(?:<p[^>]*>\s*)?([B-D])\.\s/);
      if (m) optText.push(seg.slice(m[0].length));
      else if (optText.length) optText[optText.length - 1] += seg;
    }
    if (optText.length !== 4) return h;
    const clean = optText.map(function (s) { return s.replace(/<\/p>\s*$/i, '').trim(); });
    const sel = selectedChoiceOf(q.id);
    const correct = choiceCorrect(q);
    let html = before + '<div class="choice-options" role="radiogroup" aria-label="选择题选项">';
    ['A', 'B', 'C', 'D'].forEach(function (letter, i) {
      let cls = 'choice-option';
      if (sel) {
        if (letter === sel) cls += ' is-picked';
        if (letter === correct) cls += ' is-correct';
        if (letter === sel && letter !== correct) cls += ' is-wrong';
      }
      html += '<button type="button" class="' + cls + '" data-choice-pick="' + letter + '" data-choice-qid="' + escapeHtml(q.id) + '" role="radio" aria-checked="' + (sel === letter ? 'true' : 'false') + '">' +
        '<span class="choice-letter">' + letter + '.</span>' +
        '<span class="choice-body">' + clean[i] + '</span>' +
      '</button>';
    });
    html += '</div>';
    html += '<div class="choice-feedback' + (sel ? (sel === correct ? ' ok' : ' bad') : '') + '">' +
      (sel ? (sel === correct ? '✓ 答对了' : '✗ 答错了，正确答案：' + correct) : '') + '</div>';
    return html;
  }
  function updateChoiceUI(qid) {
    const q = qById[qid];
    if (!q) return;
    const sel = selectedChoiceOf(qid);
    const correct = choiceCorrect(q);
    document.querySelectorAll('.q-card').forEach(function (card) {
      if (card.id !== 'q-' + qid) return;
      card.querySelectorAll('[data-choice-pick]').forEach(function (b) {
        const letter = b.getAttribute('data-choice-pick');
        b.classList.toggle('is-picked', !!sel && letter === sel);
        b.classList.toggle('is-correct', !!sel && letter === correct);
        b.classList.toggle('is-wrong', !!sel && letter === sel && letter !== correct);
        b.setAttribute('aria-checked', sel === letter ? 'true' : 'false');
      });
      const fb = card.querySelector('.choice-feedback');
      if (fb) {
        fb.className = 'choice-feedback' + (sel ? (sel === correct ? ' ok' : ' bad') : '');
        fb.textContent = sel ? (sel === correct ? '✓ 答对了' : '✗ 答错了，正确答案：' + correct) : '';
      }
    });
  }
  function questionCard(q, opts) {
    const kps = (q.kps || []).filter(function (id) { return noteById[id]; });
    const kpHtml = kps.length
      ? kps.map(function (id) { return noteLink(id, noteTitle(id)); }).join('')
      : '<span class="no-kp">暂无对应知识点笔记</span>';
    const initialOpen = !!(opts && opts.open);
    const openAttr = initialOpen ? ' open' : '';
    const focusClass = opts && opts.focus ? ' focus' : '';
    return '<article class="q-card' + focusClass + '" id="q-' + escapeHtml(q.id) + '" tabindex="0" aria-label="' + escapeHtml(q.title) + '，按回车展开答案">' +
      '<div class="q-head">' +
        '<h3 class="q-title">' + escapeHtml(q.title) + '</h3>' +
        '<div class="badges">' +
          '<span class="badge chapter">' + escapeHtml(q.chapter) + '</span>' +
          '<span class="badge type">' + escapeHtml(q.type) + '</span>' +
          difficultyBadge(q) +
          '<span class="badge score">' + escapeHtml(q.score) + ' 分</span>' +
        '</div>' +
      '</div>' +
      '<div class="q-body">' + ((q.type === '选择题' && !(opts && opts.noChoice)) ? choiceOptionsHtml(q) : (q.question_html || '')) + '</div>' +
      '<details class="answer" data-qid="' + escapeHtml(q.id) + '"' + openAttr + '>' +
        '<summary>查看答案与解析</summary>' +
        '<div class="answer-inner"' + (initialOpen && q.answer_html != null ? ' data-populated="1">' + answerBlocksHtml(q) : '>') + '</div>' +
      '</details>' +
      (q.rule && ruleById[q.rule] ? '<div class="q-rule"><span class="label">同类题型规律</span>' + ruleLink(q.rule, ruleById[q.rule].title) + '</div>' : '') +
      '<div class="q-footer">' +
        '<div class="kp-links"><span class="label">相关知识点</span>' + kpHtml + '</div>' +
        '<div class="q-footer-right">' +
          '<span class="progress-label ' + progressStateOf(q.id) + '">' + escapeHtml(masteryLabel(q.id)) + '</span>' +
          '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'mastered' ? ' active' : '') + '" data-progress="mastered" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为会了">✓ 会了</button>' +
          '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'fuzzy' ? ' active' : '') + '" data-progress="fuzzy" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为不太熟">◐ 不太熟</button>' +
          '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'unknown' ? ' active' : '') + '" data-progress="unknown" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为不会">✗ 不会</button>' +
          '<button type="button" class="wrong-toggle' + (isWrong(q.id) ? ' active' : '') + '" data-wrong-toggle="' + escapeHtml(q.id) + '" aria-pressed="' + (isWrong(q.id) ? 'true' : 'false') + '">' + (isWrong(q.id) ? '★ 已在错题集' : '☆ 加入错题集') + '</button>' +
          '<button type="button" class="wrong-toggle fav-toggle' + (isFav(q.id) ? ' active' : '') + '" data-fav-toggle="' + escapeHtml(q.id) + '" aria-pressed="' + (isFav(q.id) ? 'true' : 'false') + '">' + (isFav(q.id) ? '★ 已收藏' : '☆ 收藏') + '</button>' +
          '<span class="q-id">编号：' + escapeHtml(q.id) + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function noteCard(n) {
    const tags = (n.tags || []).map(function (t) {
      return '<span class="note-tag">' + escapeHtml(t) + '</span>';
    }).join('');
    return '<article class="note-card" id="note-' + escapeHtml(n.id) + '">' +
      '<div class="note-card-head">' +
        '<h3><a href="#/note/' + encodeURIComponent(n.id) + '">' + escapeHtml(n.title) + '</a></h3>' +
        '<span class="badge cat-' + catClass(n.category) + '">' + escapeHtml(n.category) + '</span>' +
      '</div>' +
      '<div class="note-summary">' + (n.summary_html || '') + '</div>' +
      (tags ? '<div class="note-tags">' + tags + '</div>' : '') +
    '</article>';
  }

  let qMoreObserver = null;
  let nMoreObserver = null;

  function matchLevel(q, value) {
    if (!value) return true;
    if (q && q.isUpload) return false;
    const lv = Math.max(1, Math.min(10, Number(q.difficulty_level) || 5));
    if (value === '1-3') return lv <= 3;
    if (value === '4-6') return lv >= 4 && lv <= 6;
    if (value === '7-10') return lv >= 7;
    return lv === Number(value);
  }
  function levelLabel(value) {
    if (value === '1-3') return '基础（Lv.1-3）';
    if (value === '4-6') return '中等（Lv.4-6）';
    if (value === '7-10') return '较难（Lv.7-10）';
    return 'Lv.' + value;
  }
  function progressDashboardHtml() {
    const total = questions.length;
    let mastered = 0, fuzzy = 0, unknown = 0;
    const weak = {};
    questions.forEach(function (q) {
      const st = progressStateOf(q.id);
      if (st === 'mastered') mastered += 1;
      else if (st === 'fuzzy') fuzzy += 1;
      else if (st === 'unknown') unknown += 1;
      const p = progressMap[q.id];
      const wrongish = (p && p.lastResult === 'wrong') || ((typeof isWrong === 'function') && isWrong(q.id));
      if (wrongish) {
        if (!weak[q.chapter]) weak[q.chapter] = 0;
        weak[q.chapter] += 1;
      }
    });
    const weakList = Object.keys(weak).map(function (ch) { return { name: ch, count: weak[ch] }; })
      .sort(function (a, b) { return b.count - a.count; }).slice(0, 3);
    const untouched = Math.max(0, total - mastered - fuzzy - unknown);
    const weakHtml = weakList.length
      ? weakList.map(function (w) {
          return '<a class="weak-chip" href="#/questions?ch=' + encodeURIComponent(w.name) + '">' +
            escapeHtml(w.name) + ' <span>' + w.count + ' 道待复习</span></a>';
        }).join('')
      : '<span class="weak-none">暂无错题记录，继续做题后会显示薄弱章节</span>';
    return '<section class="progress-dash" aria-label="学习进度">' +
      '<div class="progress-head"><h2>学习进度</h2><span class="progress-total">内置题库共 ' + total + ' 题' + (uploadItems.length ? ' · 另有我的上传 ' + uploadItems.length + ' 道' : '') + '</span><a class="progress-more" href="#/wrong">查看错题集 →</a></div>' +
      '<div class="progress-stats">' +
        '<div class="progress-stat mastered"><strong>' + mastered + '</strong><span>已掌握</span></div>' +
        '<div class="progress-stat fuzzy"><strong>' + fuzzy + '</strong><span>不太熟</span></div>' +
        '<div class="progress-stat review"><strong>' + unknown + '</strong><span>不会</span></div>' +
        '<div class="progress-stat untouched"><strong>' + untouched + '</strong><span>未做</span></div>' +
      '</div>' +
      '<div class="progress-weak"><span class="progress-weak-title">薄弱章节</span>' + weakHtml + '</div>' +
    '</section>';
  }

  function todayCardHtml() {
    let unknown = 0, fuzzy = 0, mastered = 0;
    questions.forEach(function (q) {
      const m = masteryOf(q.id);
      if (m === 'unknown') unknown += 1;
      else if (m === 'fuzzy') fuzzy += 1;
      else if (m === 'mastered') mastered += 1;
    });
    const items = [
      { key: 'unknown', label: '不会', hint: '先弄懂', count: unknown, href: '#/questions?m=unknown' },
      { key: 'fuzzy', label: '不太熟', hint: '再巩固', count: fuzzy, href: '#/questions?m=fuzzy' },
      { key: 'wrong', label: '错题集', hint: '错题重练', count: wrongSet.length, href: '#/wrong' },
      { key: 'uploads', label: '我的上传', hint: '拍照错题', count: uploadItems.length, href: '#/uploads' }
    ];
    const hasAny = unknown + fuzzy + wrongSet.length + uploadItems.length > 0;
    return '<section class="today-card" aria-label="今日先看">' +
      '<div class="today-head">' +
        '<div><p class="today-eyebrow">今日先看</p><h2>今天先看这些</h2>' +
        '<p class="today-desc">不用一次做很多，先把最不熟的几道捡起来。</p></div>' +
        '<a class="today-more" href="#/questions">去题库 →</a>' +
      '</div>' +
      '<div class="today-grid">' + items.map(function (it) {
        return '<a class="today-item today-' + it.key + (it.count ? '' : ' is-zero') + '" href="' + it.href + '">' +
          '<span class="today-item-label">' + it.label + '</span>' +
          '<strong>' + it.count + '</strong>' +
          '<span class="today-item-hint">' + it.hint + '</span>' +
        '</a>';
      }).join('') + '</div>' +
      '<p class="today-tip">' + (hasAny
        ? '点任意一项，直接进入对应的题目或列表。'
        : '现在还没有标记“不会/不太熟”、错题或上传题。去题库做几题，这里会自动变成你的今日清单。') + '</p>' +
    '</section>';
  }
  function masteryFilterLabel(value) {
    if (value === 'unknown') return '不会';
    if (value === 'fuzzy') return '不太熟';
    if (value === 'mastered') return '会了';
    return '';
  }

  // ---------- 题库页 ----------
  function renderQuestionsView() {
    const chapters = DATA.stats.chapters;
    const types = DATA.stats.types;
    const uploads = uploadsAsQuestions();
    const uploadCount = uploads.length;
    const totalQuestions = questions.length + uploadCount;
    const uploadByChapter = {};
    uploads.forEach(function (q) { uploadByChapter[q.chapter] = (uploadByChapter[q.chapter] || 0) + 1; });
    const uncatUploads = uploadByChapter['未分类'] || 0;
    const masteryCounts = { unknown: 0, fuzzy: 0, mastered: 0 };
    questions.forEach(function (q) {
      const m = masteryOf(q.id);
      if (m === 'unknown' || m === 'fuzzy' || m === 'mastered') masteryCounts[m] += 1;
    });
    const chapterOptions = '<option value="">全部章节（' + totalQuestions + '）</option>' +
      chapters.map(function (c) {
        return '<option value="' + escapeHtml(c.name) + '"' + (state.q.chapter === c.name ? ' selected' : '') + '>' +
          escapeHtml(c.name) + '（' + (c.count + (uploadByChapter[c.name] || 0)) + '）</option>';
      }).join('') +
      (uncatUploads ? '<option value="未分类"' + (state.q.chapter === '未分类' ? ' selected' : '') + '>未分类（' + uncatUploads + '）</option>' : '');
    const typeChips = types.slice();
    if (uploadCount) typeChips.push({ name: '上传题', count: uploadCount });
    const tyChips = '<button type="button" class="chip" data-type="">全部题型<span class="count">' + totalQuestions + '</span></button>' +
      typeChips.map(function (t) {
        return '<button type="button" class="chip" data-type="' + escapeHtml(t.name) + '">' + escapeHtml(t.name) +
          '<span class="count">' + t.count + '</span></button>';
      }).join('');
    const levelOptions = '<option value="">全部难度</option>' +
      '<option value="1-3"' + (state.q.level === '1-3' ? ' selected' : '') + '>基础 Lv.1–3</option>' +
      '<option value="4-6"' + (state.q.level === '4-6' ? ' selected' : '') + '>中等 Lv.4–6</option>' +
      '<option value="7-10"' + (state.q.level === '7-10' ? ' selected' : '') + '>较难 Lv.7–10</option>' +
      [1,2,3,4,5,6,7,8,9,10].map(function (lv) {
        return '<option value="' + lv + '"' + (state.q.level === String(lv) ? ' selected' : '') + '>Lv.' + lv + '</option>';
      }).join('');
    const masteryOptions = '<option value=""' + (!state.q.mastery ? ' selected' : '') + '>全部掌握度</option>' +
      '<option value="unknown"' + (state.q.mastery === 'unknown' ? ' selected' : '') + '>不会（' + masteryCounts.unknown + '）</option>' +
      '<option value="fuzzy"' + (state.q.mastery === 'fuzzy' ? ' selected' : '') + '>不太熟（' + masteryCounts.fuzzy + '）</option>' +
      '<option value="mastered"' + (state.q.mastery === 'mastered' ? ' selected' : '') + '>会了（' + masteryCounts.mastered + '）</option>';
    const sortOptions = '<option value=""' + (!state.q.sort ? ' selected' : '') + '>默认排序（教材顺序）</option>' +
      '<option value="asc"' + (state.q.sort === 'asc' ? ' selected' : '') + '>由易到难</option>' +
      '<option value="desc"' + (state.q.sort === 'desc' ? ' selected' : '') + '>由难到易</option>';
    app.innerHTML = hero('高职高专 / 专升本 · 高等数学', '《高等数学》学生题库', totalQuestions + ' 道题' + (uploadCount ? '（内置 ' + questions.length + ' 道 + 我的上传 ' + uploadCount + ' 道）' : '') + '，内置题答案与详细解析点击展开；配套 ' + DATA.notes.length + ' 篇知识点讲解笔记。') +
      continueCardHtml() +
      todayCardHtml() +
      progressDashboardHtml() +
      '<section class="toolbar" aria-label="题目筛选">' +
        '<div class="toolbar-row">' +
          '<div class="search-box"><input id="q-search" type="search" placeholder="搜索题目、答案、解析、知识点、我的上传题…" value="' + escapeHtml(state.q.search) + '" aria-label="搜索题目"></div>' +
          '<select id="q-chapter" aria-label="按章节筛选">' + chapterOptions + '</select>' +
          '<select id="q-level" aria-label="按难度等级筛选">' + levelOptions + '</select>' +
          '<select id="q-mastery" aria-label="按掌握度筛选">' + masteryOptions + '</select>' +
          '<select id="q-sort" aria-label="题目排序">' + sortOptions + '</select>' +
          '<button type="button" class="btn" id="q-expand">' + (state.q.expanded ? '收起全部答案' : '展开全部答案') + '</button>' +
          '<button type="button" class="btn" id="q-reset">重置筛选</button>' +
        '</div>' +
        '<div class="chips" id="q-types" aria-label="按题型筛选">' + tyChips + '</div>' +
        '<p class="shortcut-hint">快捷键：<kbd>/</kbd> 或 <kbd>Ctrl</kbd>+<kbd>K</kbd> 聚焦搜索 · <kbd>Enter</kbd>（聚焦题目时）展开答案 · <kbd>A</kbd> 全部答案 · <kbd>Esc</kbd> 关闭侧栏/抽屉</p>' +
      '</section>' +
      '<p class="result-bar" id="q-result"></p>' +
      '<div class="q-list" id="q-list"></div>';

    const search = document.getElementById('q-search');
    const onSearch = debounce(function (e) {
      state.q.search = e.target.value;
      state.q.limit = 24;
      if (state.q.search.trim()) ensureSearchIndexLoaded();
      syncQuestionUrl();
      updateQuestionList();
    }, 200);
    search.addEventListener('input', onSearch);
    search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
    document.getElementById('q-level').addEventListener('change', function (e) {
      state.q.level = e.target.value || '';
      state.q.limit = 24;
      syncQuestionUrl();
      updateQuestionList();
      renderSidebar(parseRoute());
    });
    document.getElementById('q-mastery').addEventListener('change', function (e) {
      state.q.mastery = e.target.value || '';
      state.q.limit = 24;
      syncQuestionUrl();
      updateQuestionList();
    });
    document.getElementById('q-sort').addEventListener('change', function (e) {
      state.q.sort = e.target.value || '';
      state.q.limit = 24;
      syncQuestionUrl();
      updateQuestionList();
    });
    document.getElementById('q-expand').addEventListener('click', function () {
      const btn = this;
      state.q.expanded = !state.q.expanded;
      document.querySelectorAll('#q-list details.answer').forEach(function (d) {
        d.open = state.q.expanded;
        if (state.q.expanded) ensureAnswer(d);
      });
      btn.textContent = state.q.expanded ? '收起全部答案' : '展开全部答案';
    });
    document.getElementById('q-reset').addEventListener('click', function () {
      state.q.search = '';
      state.q.chapter = '';
      state.q.type = '';
      state.q.level = '';
      state.q.mastery = '';
      state.q.sort = '';
      state.q.limit = 24;
      search.value = '';
      const chSel = document.getElementById('q-chapter'); if (chSel) chSel.value = '';
      const lvSel = document.getElementById('q-level'); if (lvSel) lvSel.value = '';
      const mSel = document.getElementById('q-mastery'); if (mSel) mSel.value = '';
      const sortSel = document.getElementById('q-sort'); if (sortSel) sortSel.value = '';
      syncChips('q-types', 'type', '');
      syncQuestionUrl();
      updateQuestionList();
      renderSidebar(parseRoute());
    });
    document.getElementById('q-chapter').addEventListener('change', function (e) {
      state.q.chapter = e.target.value || '';
      state.q.limit = 24;
      syncQuestionUrl();
      updateQuestionList();
      renderSidebar(parseRoute());
    });
    document.getElementById('q-types').addEventListener('click', function (e) {
      const chip = e.target.closest('button[data-type]');
      if (!chip) return;
      state.q.type = chip.getAttribute('data-type') || '';
      state.q.limit = 24;
      syncChips('q-types', 'type', state.q.type);
      syncQuestionUrl();
      updateQuestionList();
    });
    syncChips('q-types', 'type', state.q.type);
    state.q.limit = 24;
    updateQuestionList();
    window.scrollTo(0, 0);
  }

  function syncChips(containerId, attr, value) {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.querySelectorAll('button').forEach(function (b) {
      if ((b.getAttribute('data-' + attr) || '') === (value || '')) b.classList.add('active');
      else b.classList.remove('active');
    });
  }

  function filteredQuestions() {
    const s = state.q.search.trim().toLowerCase();
    const bank = questions.concat(uploadsAsQuestions());
    const items = bank.filter(function (q) {
      if (state.q.chapter && q.chapter !== state.q.chapter) return false;
      if (state.q.type && q.type !== state.q.type) return false;
      if (!matchLevel(q, state.q.level)) return false;
      if (state.q.mastery) {
        if (q.isUpload) return false;
        if (masteryOf(q.id) !== state.q.mastery) return false;
      }
      if (!s) return true;
      if (q.isUpload) {
        const it = q.upload || {};
        const hay = [q.title, q.chapter, q.type, (q.tags || []).join(' '), (q.kps || []).map(noteTitle).join(' '), stripTags(it.thought || ''), formatUploadTime(it.updatedAt)].join(' ').toLowerCase();
        return hay.indexOf(s) !== -1;
      }
      const kpNames = (q.kps || []).map(noteTitle).join(' ');
      const hay = [q.title, q.chapter, q.type, q.difficulty, String(q.difficulty_level || ''), String(q.score), (q.tags || []).join(' '), kpNames, stripTags(q.question_html), searchExtra('questions', q.id)].join(' ').toLowerCase();
      return hay.indexOf(s) !== -1;
    });
    const baseItems = items.filter(function (q) { return !q.isUpload; });
    const uploadItemsFiltered = items.filter(function (q) { return q.isUpload; });
    if (state.q.sort === 'asc' || state.q.sort === 'desc') {
      const sign = state.q.sort === 'asc' ? 1 : -1;
      baseItems.sort(function (a, b) {
        const d = ((Number(a.difficulty_level) || 5) - (Number(b.difficulty_level) || 5)) * sign;
        return d !== 0 ? d : (qIndex[a.id] - qIndex[b.id]);
      });
    }
    return baseItems.concat(uploadItemsFiltered);
  }

  function updateQuestionList() {
    const list = document.getElementById('q-list');
    const bar = document.getElementById('q-result');
    if (!list) return;
    if (qMoreObserver) { qMoreObserver.disconnect(); qMoreObserver = null; }
    const items = filteredQuestions();
    const limit = state.q.limit || 24;
    const shown = items.slice(0, limit);
    const filters = [];
    if (state.q.chapter) filters.push('章节：' + state.q.chapter);
    if (state.q.type) filters.push('题型：' + state.q.type);
    if (state.q.level) filters.push('难度：' + levelLabel(state.q.level));
    if (state.q.mastery) filters.push('掌握度：' + masteryFilterLabel(state.q.mastery));
    if (state.q.sort === 'asc') filters.push('排序：由易到难');
    if (state.q.sort === 'desc') filters.push('排序：由难到易');
    if (state.q.search.trim()) filters.push('关键词：「' + state.q.search.trim() + '」');
    bar.innerHTML = '共 <strong>' + bankTotalQuestions() + '</strong> 道题' + (uploadItems.length ? '（内置 ' + questions.length + ' + 我的上传 ' + uploadItems.length + '）' : '') + '，当前显示 <strong>' + shown.length + '</strong> / ' + items.length + ' 道' +
      (filters.length ? ' · ' + escapeHtml(filters.join(' / ')) : '');
    if (!items.length) {
      list.innerHTML = '<div class="empty-state"><strong>没有找到匹配的题目</strong>试试换一个关键词，或点击「重置筛选」查看全部题目。</div>';
      return;
    }
    const more = items.length > limit
      ? '<div class="more-wrap load-sentinel" id="q-sentinel"><span class="load-hint">继续向下滚动，自动加载更多…（剩余 ' + (items.length - limit) + ' 道）</span><button type="button" class="btn" id="q-load-more">加载更多</button></div>'
      : '<div class="list-end">已显示全部 ' + items.length + ' 道题</div>';
    list.innerHTML = shown.map(function (q) {
      return q.isUpload ? uploadCardHtml(q.upload, { inBank: true }) : questionCard(q);
    }).join('') + more;
    bindAnswerDetails(list);
    typesetMath(list, true);
    if (state.q.expanded) {
      list.querySelectorAll('details.answer').forEach(function (d) {
        d.open = true;
        ensureAnswer(d);
      });
    }
    const moreBtn = document.getElementById('q-load-more');
    const loadMore = function () {
      if ((state.q.limit || 24) >= items.length) return;
      state.q.limit = (state.q.limit || 24) + 24;
      updateQuestionList();
    };
    if (moreBtn) moreBtn.addEventListener('click', loadMore);
    const sentinel = document.getElementById('q-sentinel');
    if (sentinel && 'IntersectionObserver' in window) {
      qMoreObserver = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) {
          if (qMoreObserver) { qMoreObserver.disconnect(); qMoreObserver = null; }
          loadMore();
        }
      }, { rootMargin: '500px 0px' });
      qMoreObserver.observe(sentinel);
    }
  }

  // ---------- 题目详情 ----------
  function prereqNotesForQuestion(q) {
    const kpIds = (q.kps || []).filter(function (id) { return noteById[id]; });
    if (!kpIds.length) return [];
    const arr = DATA.notes || [];
    const idxBy = {};
    arr.forEach(function (n, i) { idxBy[n.id] = i; });
    let firstIdx = arr.length;
    kpIds.forEach(function (id) { if (idxBy[id] !== undefined && idxBy[id] < firstIdx) firstIdx = idxBy[id]; });
    const first = arr[firstIdx];
    if (!first) return [];
    const res = [];
    for (let i = firstIdx - 1; i >= 0 && res.length < 2; i--) {
      if ((arr[i].chapter || arr[i].part) === (first.chapter || first.part) && (arr[i].section || '') === (first.section || '') && arr[i].id !== first.id) res.unshift(arr[i].id);
    }
    return res;
  }
  function renderQuestionDetail(id) {
    const q = qById[id];
    if (!q) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/questions">← 返回题库</a>' +
        '<div class="empty-state"><strong>没有找到这道题</strong>可能链接已失效，请返回题库重新查找。</div></div>';
      window.scrollTo(0, 0);
      return;
    }
    const kpHtml = (q.kps || []).filter(function (nid) { return noteById[nid]; })
      .map(function (nid) { return noteLink(nid, noteTitle(nid)); }).join('') ||
      '<span class="tri-empty">暂无</span>';
    const ruleHtml = q.rule && ruleById[q.rule]
      ? ruleLink(q.rule, ruleById[q.rule].title || ruleById[q.rule].id) : '<span class="tri-empty">暂无</span>';
    const preIds = prereqNotesForQuestion(q);
    const preHtml = preIds.length
      ? preIds.map(function (nid) { return noteLink(nid, noteTitle(nid)); }).join('')
      : '<span class="tri-empty">暂无前置知识</span>';
    app.innerHTML = '<div class="detail">' +
      '<a class="back-link" href="#/questions">← 返回题库</a>' +
      '<section class="tri-nav" aria-label="知识位置导航">' +
        '<div class="tri-row"><span class="tri-label">所属规律</span><div class="tri-links">' + ruleHtml + '</div></div>' +
        '<div class="tri-row"><span class="tri-label">相关知识点</span><div class="tri-links">' + kpHtml + '</div></div>' +
        '<div class="tri-row"><span class="tri-label">前置知识</span><div class="tri-links">' + preHtml + '</div></div>' +
      '</section>' +
      '<div class="q-list">' + questionCard(q, { focus: true, open: true }) + '</div>' +
      '</div>';
    bindAnswerDetails(app);
    window.scrollTo(0, 0);
    startReading('question', id);
  }

  // ---------- 知识点笔记页 ----------
  function renderNotesView() {
    const cats = DATA.stats.categories;
    const parts = DATA.stats.parts || [];
    const catChips = '<button type="button" class="chip" data-cat="">全部<span class="count">' + notes.length + '</span></button>' +
      cats.map(function (c) {
        return '<button type="button" class="chip" data-cat="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) +
          '<span class="count">' + c.count + '</span></button>';
      }).join('');
    const partOptions = '<option value="">全部章节</option>' + parts.map(function (p) {
      return '<option value="' + escapeHtml(p.name) + '"' + (state.n.part === p.name ? ' selected' : '') + '>' + escapeHtml(p.name) + '（' + p.count + '）</option>';
    }).join('');
    app.innerHTML = hero('概念 · 方法 · 案例', '知识点讲解笔记', DATA.notes.length + ' 篇知识点笔记，来自《高等数学总结》及《上学期内容》补充，每篇包含核心内容、数形结合、例题与易错提醒。') +
      '<section class="toolbar" aria-label="笔记筛选">' +
        '<div class="toolbar-row">' +
          '<div class="search-box"><input id="n-search" type="search" placeholder="搜索知识点标题、摘要、正文、标签…" value="' + escapeHtml(state.n.search) + '" aria-label="搜索知识点"></div>' +
          '<select id="n-part" aria-label="按章节筛选">' + partOptions + '</select>' +
          '<button type="button" class="btn" id="n-reset">重置筛选</button>' +
        '</div>' +
        '<div class="chips" id="n-cats" aria-label="按类别筛选">' + catChips + '</div>' +
      '</section>' +
      '<p class="result-bar" id="n-result"></p>' +
      '<div class="notes-layout" id="n-list"></div>';

    const search = document.getElementById('n-search');
    const onSearch = debounce(function (e) {
      state.n.search = e.target.value;
      state.n.limit = 24;
      if (state.n.search.trim()) ensureSearchIndexLoaded();
      updateNoteList();
    }, 200);
    search.addEventListener('input', onSearch);
    search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
    document.getElementById('n-part').addEventListener('change', function (e) {
      state.n.part = e.target.value || '';
      state.n.limit = 24;
      updateNoteList();
      renderSidebar(parseRoute());
    });
    document.getElementById('n-reset').addEventListener('click', function () {
      state.n.search = '';
      state.n.category = '';
      state.n.part = '';
      state.n.limit = 24;
      search.value = '';
      const partSel = document.getElementById('n-part');
      if (partSel) partSel.value = '';
      syncChips('n-cats', 'cat', '');
      updateNoteList();
      renderSidebar(parseRoute());
    });
    document.getElementById('n-cats').addEventListener('click', function (e) {
      const chip = e.target.closest('button[data-cat]');
      if (!chip) return;
      state.n.category = chip.getAttribute('data-cat') || '';
      state.n.limit = 24;
      syncChips('n-cats', 'cat', state.n.category);
      updateNoteList();
      renderSidebar(parseRoute());
    });
    syncChips('n-cats', 'cat', state.n.category);
    state.n.limit = 24;
    updateNoteList();
    window.scrollTo(0, 0);
  }

  function filteredNotes() {
    const s = state.n.search.trim().toLowerCase();
    return notes.filter(function (n) {
      if (state.n.category && n.category !== state.n.category) return false;
      const nChapter = n.chapter || n.part || '';
      if (state.n.part && nChapter !== state.n.part) return false;
      if (!s) return true;
      const hay = [n.title, n.category, n.chapter || n.part || '', n.section || '', (n.tags || []).join(' '), stripTags(n.summary_html), searchExtra('notes', n.id)].join(' ').toLowerCase();
      return hay.indexOf(s) !== -1;
    });
  }

  function updateNoteList() {
    const list = document.getElementById('n-list');
    const bar = document.getElementById('n-result');
    if (!list) return;
    if (nMoreObserver) { nMoreObserver.disconnect(); nMoreObserver = null; }
    const items = filteredNotes();
    const limit = state.n.limit || 24;
    const shown = items.slice(0, limit);
    const filters = [];
    if (state.n.category) filters.push('类别：' + state.n.category);
    if (state.n.part) filters.push('章节：' + state.n.part);
    if (state.n.search.trim()) filters.push('关键词：「' + state.n.search.trim() + '」');
    bar.innerHTML = '共 <strong>' + notes.length + '</strong> 篇笔记，当前显示 <strong>' + shown.length + '</strong> / ' + items.length + ' 篇' +
      (filters.length ? ' · ' + escapeHtml(filters.join(' / ')) : '');
    if (!items.length) {
      list.innerHTML = '<div class="empty-state"><strong>没有找到匹配的知识点笔记</strong>试试换一个关键词，或点击「重置筛选」查看全部笔记。</div>';
      return;
    }
    const partOrder = (DATA.stats.parts || []).map(function (p) { return p.name; });
    const groups = [];
    const groupByPart = {};
    shown.forEach(function (n) {
      const p = n.chapter || n.part || '其他';
      if (!groupByPart[p]) {
        groupByPart[p] = { part: p, sections: [], sectionMap: {}, total: 0 };
        groups.push(groupByPart[p]);
      }
      const g = groupByPart[p];
      g.total += 1;
      const sec = n.section || '';
      if (!g.sectionMap[sec]) {
        g.sectionMap[sec] = { section: sec, items: [] };
        g.sections.push(g.sectionMap[sec]);
      }
      g.sectionMap[sec].items.push(n);
    });
    groups.sort(function (a, b) {
      const ai = partOrder.indexOf(a.part); const bi = partOrder.indexOf(b.part);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    });
    const more = items.length > limit
      ? '<div class="more-wrap load-sentinel" id="n-sentinel"><span class="load-hint">继续向下滚动，自动加载更多…（剩余 ' + (items.length - limit) + ' 篇）</span><button type="button" class="btn" id="n-load-more">加载更多</button></div>'
      : '<div class="list-end">已显示全部 ' + items.length + ' 篇笔记</div>';
    list.innerHTML = groups.map(function (g) {
      const body = g.sections.map(function (s) {
        const head = s.section
          ? '<h3 class="notes-section-title"><span>' + escapeHtml(s.section) + '</span><span class="notes-part-count">' + s.items.length + ' 篇</span></h3>'
          : '';
        return head + '<div class="notes-layout">' + s.items.map(function (n) { return noteCard(n); }).join('') + '</div>';
      }).join('');
      return '<section class="notes-part-section">' +
        '<h2 class="notes-part-title"><span>' + escapeHtml(g.part) + '</span><span class="notes-part-count">' + g.total + ' 篇</span></h2>' +
        body +
      '</section>';
    }).join('') + more;
    typesetMath(list);
    const moreBtn = document.getElementById('n-load-more');
    const loadMore = function () {
      if ((state.n.limit || 24) >= items.length) return;
      state.n.limit = (state.n.limit || 24) + 24;
      updateNoteList();
    };
    if (moreBtn) moreBtn.addEventListener('click', loadMore);
    const sentinel = document.getElementById('n-sentinel');
    if (sentinel && 'IntersectionObserver' in window) {
      nMoreObserver = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) {
          if (nMoreObserver) { nMoreObserver.disconnect(); nMoreObserver = null; }
          loadMore();
        }
      }, { rootMargin: '500px 0px' });
      nMoreObserver.observe(sentinel);
    }
  }

  // ---------- 知识点详情 ----------
  function noteRelatedQuestions(n) {
    const out = [];
    const seen = {};
    function addBuiltIn(id) {
      const q = qById[id];
      if (!q || seen[q.id]) return;
      seen[q.id] = true;
      out.push({ href: '#/q/' + encodeURIComponent(q.id), title: q.title || q.id, meta: q.chapter || '', kind: '内置' });
    }
    (n.related_questions || []).forEach(addBuiltIn);
    questions.forEach(function (q) {
      if ((q.kps || []).indexOf(n.id) !== -1) addBuiltIn(q.id);
    });
    uploadItems.forEach(function (it) {
      if (!it || it.kpId !== n.id) return;
      const key = 'upload:' + it.id;
      if (seen[key]) return;
      seen[key] = true;
      out.push({ href: '#/upload/' + encodeURIComponent(it.id), title: it.title || '未命名错题', meta: '我的上传', kind: '上传' });
    });
    return out;
  }
  function noteRelatedEntryHtml(n) {
    const items = noteRelatedQuestions(n);
    const links = items.slice(0, 6).map(function (it) {
      return '<a class="note-related-link" href="' + escapeHtml(it.href) + '">' +
        '<span class="note-related-link-title">' + escapeHtml(it.title) + '</span>' +
        '<span class="note-related-link-meta">' + escapeHtml(it.meta || it.kind) + '</span>' +
      '</a>';
    }).join('');
    return '<section class="note-related-entry" aria-label="相关题目">' +
      '<div class="note-related-head">' +
        '<div><p class="note-related-eyebrow">相关题目</p><h2>共 ' + items.length + ' 道</h2></div>' +
        '<span class="note-related-tip">' + (items.length ? '点击题目可直接进入练习' : '暂无相关题目') + '</span>' +
      '</div>' +
      (links ? '<div class="note-related-links">' + links + '</div>' : '') +
      '<p class="note-related-desc">' + (items.length
        ? '根据相关知识点、笔记原有关联和你的上传题自动汇总，点开题目可查看答案与解析。'
        : '这篇笔记暂时没有关联题目。在题目里关联这篇笔记，或上传错题时选择它，这里就会出现。') + '</p>' +
    '</section>';
  }
  function renderNoteDetail(id) {
    const n = noteById[id];
    if (!n) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/notes">← 返回知识点笔记</a>' +
        '<div class="empty-state"><strong>没有找到这篇笔记</strong>可能链接已失效，请返回知识点列表重新查找。</div></div>';
      window.scrollTo(0, 0);
      return;
    }
    const tags = (n.tags || []).map(function (t) {
      return '<span class="note-tag">' + escapeHtml(t) + '</span>';
    }).join('');
    document.title = n.title + ' · 《高等数学》学生题库';
    const bodyHtml = n.body_html != null ? n.body_html : '<div class="empty-state"><strong>正在加载笔记正文…</strong></div>';
    app.innerHTML = '<div class="detail">' +
      '<a class="back-link" href="#/notes">← 返回知识点笔记</a>' +
      '<h1 class="detail-title">' + escapeHtml(n.title) + '</h1>' +
      '<div class="detail-meta"><span class="badge chapter">' + escapeHtml(n.chapter || n.part || '其他') + '</span>' + (n.section ? '<span class="badge section">' + escapeHtml(n.section) + '</span>' : '') + '<span class="badge cat-' + catClass(n.category) + '">' + escapeHtml(n.category) + '</span>' + tags + '</div>' +
      (n.summary_html ? '<div class="detail-summary">' + n.summary_html + '</div>' : '') +
      noteRelatedEntryHtml(n) +
      '<div id="note-pilot-graph" class="ig-slot"></div>' +
      '<div class="detail-body" id="note-detail-body">' + bodyHtml + '</div>' +
      relatedPanel(n) +
      '</div>';
    if (n.body_html == null) {
      ensureNotesBodyLoaded().then(function () {
        const bodyEl = document.getElementById('note-detail-body');
        if (!bodyEl || !bodyEl.isConnected) return;
        bodyEl.innerHTML = n.body_html != null ? n.body_html : '<div class="empty-state"><strong>笔记正文加载失败，请刷新页面重试。</strong></div>';
        queueTypeset(bodyEl);
        retryResumeRestore();
      });
    }
    var igSlot = document.getElementById('note-pilot-graph');
    if (igSlot) {
      var graphObserver = null;
      var igMounted = null;
      var mountGraph = function () {
        if (!igSlot.isConnected || document.getElementById('note-pilot-graph') !== igSlot) return;
        ensureGraphLibs().then(function (ok) {
          if (!ok || !igSlot.isConnected || document.getElementById('note-pilot-graph') !== igSlot) return;
          var igSpec = (window.GAOSHU_GRAPHS || []).find(function (s) { return s.id === n.id; });
          if (igSpec && window.GAOSHU_INTERACTIVE) {
            igMounted = window.GAOSHU_INTERACTIVE.mount(igSlot, igSpec);
            var igCard = igSlot.querySelector('.ig-card');
            if (igCard && !igCard.querySelector('.graph-zoom-btn')) {
              var zoomBtn = document.createElement('button');
              zoomBtn.type = 'button';
              zoomBtn.className = 'graph-zoom-btn';
              zoomBtn.setAttribute('aria-label', '放大查看交互图');
              zoomBtn.textContent = '⤢ 放大';
              zoomBtn.addEventListener('click', function () {
                var svg = igSlot.querySelector('.ig-svg');
                if (svg) openZoomSvg(svg, n.title);
              });
              igCard.appendChild(zoomBtn);
            }
          }
        });
      };
      if ('IntersectionObserver' in window) {
        graphObserver = new IntersectionObserver(function (entries, obs) {
          if (entries.some(function (en) { return en.isIntersecting; })) {
            obs.disconnect(); graphObserver = null; mountGraph();
          }
        }, { rootMargin: '200px 0px' });
        graphObserver.observe(igSlot);
      } else {
        mountGraph();
      }
      noteGraphCleanup = function () {
        if (graphObserver) { graphObserver.disconnect(); graphObserver = null; }
        if (igMounted) { igMounted(); igMounted = null; }
      };
    }
    // 正文里的 #/ 内部链接由浏览器 hash 路由处理
    window.scrollTo(0, 0);
    startReading('note', id);
  }

  function relatedPanel(n) {
    const rn = (n.related_notes || []).filter(function (id) { return noteById[id]; });
    if (!rn.length) return '';
    return '<section class="related-panel">' +
      '<h2>相关知识点笔记</h2><div class="related-list">' +
      rn.map(function (id) { return '<a class="related-link" href="#/note/' + encodeURIComponent(id) + '">' + escapeHtml(noteTitle(id)) + '</a>'; }).join('') +
      '</div>' +
      '<p class="related-label">点击可继续查看相关知识点。</p></section>';
  }

  // ---------- 题型规律 ----------
  function renderRulesView() {
    const chOrder = (DATA.stats.chapters || []).map(function (c) { return c.name; });
    const groups = [];
    const groupByCh = {};
    rules.forEach(function (r) {
      const ch = r.chapter || '其他';
      if (!groupByCh[ch]) { groupByCh[ch] = { chapter: ch, items: [] }; groups.push(groupByCh[ch]); }
      groupByCh[ch].items.push(r);
    });
    groups.sort(function (a, b) {
      const ai = chOrder.indexOf(a.chapter); const bi = chOrder.indexOf(b.chapter);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    });
    app.innerHTML = hero('解题方法 · 同类题型规律', '同类题型规律', '把同一类题目的做题思路归纳成 ' + rules.length + ' 条规律，先看识别信号和通用步骤，再对照相关题目练习。') +
      groups.map(function (g) {
        return '<section class="rule-group"><h2 class="notes-part-title"><span>' + escapeHtml(g.chapter) + '</span><span class="notes-part-count">' + g.items.length + ' 条规律</span></h2>' +
          '<div class="rule-list">' +
          g.items.map(function (r) {
            return '<article class="rule-card">' +
              '<div class="rule-card-head"><h3><a href="#/rule/' + encodeURIComponent(r.id) + '">' + escapeHtml(r.title) + '</a></h3>' +
              '<span class="badge chapter">' + escapeHtml(r.chapter) + '</span></div>' +
              '<p class="rule-summary">' + escapeHtml(r.summary || '') + '</p>' +
              '<div class="rule-card-foot"><span class="rule-count">相关题目 ' + (r.questions || []).length + ' 道</span>' +
              '<a class="related-link" href="#/rule/' + encodeURIComponent(r.id) + '">查看规律 →</a></div>' +
            '</article>';
          }).join('') +
          '</div></section>';
      }).join('');
    window.scrollTo(0, 0);
  }

  function renderRuleDetail(id) {
    const r = ruleById[id];
    if (!r) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/rules">← 返回题型规律</a>' +
        '<div class="empty-state"><strong>没有找到这条规律</strong>可能链接已失效，请返回规律列表重新查找。</div></div>';
      window.scrollTo(0, 0);
      return;
    }
    document.title = r.title + ' · 《高等数学》学生题库';
    const qs = (r.questions || []).filter(function (qid) { return qById[qid]; });
    app.innerHTML = '<div class="detail">' +
      '<a class="back-link" href="#/rules">← 返回题型规律</a>' +
      '<h1 class="detail-title">' + escapeHtml(r.title) + '</h1>' +
      '<div class="detail-meta"><span class="badge chapter">' + escapeHtml(r.chapter || '') + '</span><span class="badge type">题型规律</span></div>' +
      (r.summary ? '<div class="detail-summary"><p><strong>适用题型：</strong>' + escapeHtml(r.summary) + '</p></div>' : '') +
      '<div class="detail-body">' + (r.body_html || '') + '</div>' +
      (qs.length ? '<section class="related-panel"><h2>相关题目（' + qs.length + ' 道）</h2><div class="related-list">' +
        qs.map(function (qid) { return qLink(qid, qById[qid].title); }).join('') +
        '</div><p class="related-label">点击题目可跳转到题目详情，查看答案、解析和做题思路。</p></section>' : '') +
      '</div>';
    window.scrollTo(0, 0);
    startReading('rule', id);
  }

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
  let graphCleanup = null;
  let noteGraphCleanup = null;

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
        const items = g.qs.map(function (q) {
          if (q.isUpload) {
            const a = route.name === 'upload' && route.id === q.uploadId;
            return '<div class="tree-row tree-qrow">' +
              '<span class="q-status st-upload" title="我的上传题">上</span>' +
              '<a class="tree-link tree-qlink' + (a ? ' active' : '') + '" href="#/upload/' + encodeURIComponent(q.uploadId) + '" title="' + escapeHtml(q.title) + ' · 我的上传题">' +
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
        }).join('');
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
          groupHtml +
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
          ns.map(function (n) {
            const a = route.name === 'note' && route.id === n.id;
            return '<a class="tree-link' + (a ? ' active' : '') + '" href="#/note/' + encodeURIComponent(n.id) + '" title="' + escapeHtml(n.title) + '"><span class="tree-text">' + escapeHtml(n.title) + '</span></a>';
          }).join('') +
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
      '<div class="tree-group">' +
        '<p class="tree-section-title">题库<span class="tree-section-count">' + bankTotalQuestions() + ' 题</span></p>' +
        '<a class="tree-doc-link' + (qAllActive ? ' active' : '') + '" href="#/questions" data-side-all-questions="1"><span class="tree-dot"></span><span class="tree-text">题库总览</span><span class="tree-count">' + bankTotalQuestions() + '</span></a>' +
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
        '<p class="tree-section-title">其他</p>' +
        '<a class="tree-doc-link' + (route.name === 'graph' ? ' active' : '') + '" href="#/graph"><span class="tree-dot"></span><span class="tree-text">知识图谱</span></a>' +
        '<a class="tree-doc-link' + ((route.name === 'exam' || route.name === 'examResult') ? ' active' : '') + '" href="#/exam"><span class="tree-dot"></span><span class="tree-text">模拟考试</span></a>' +
        '<a class="tree-doc-link' + (route.name === 'quiz' ? ' active' : '') + '" href="#/quiz"><span class="tree-dot"></span><span class="tree-text">随机练习</span></a>' +
        '<a class="tree-doc-link' + ((route.name === 'wrong' || route.name === 'wrongPractice') ? ' active' : '') + '" href="#/wrong"><span class="tree-dot"></span><span class="tree-text">错题集</span><span class="tree-count">' + wrongSet.length + '</span></a>' +
        '<a class="tree-doc-link' + ((route.name === 'uploads' || route.name === 'upload' || route.name === 'uploadNew' || route.name === 'uploadEdit') ? ' active' : '') + '" href="#/uploads"><span class="tree-dot"></span><span class="tree-text">我的上传题</span><span class="tree-count">' + uploadItems.length + '</span></a>' +
        '<a class="tree-doc-link' + (route.name === 'favs' ? ' active' : '') + '" href="#/favs"><span class="tree-dot"></span><span class="tree-text">我的收藏</span><span class="tree-count">' + favSet.length + '</span></a>' +
        '<a class="tree-doc-link' + (route.name === 'about' ? ' active' : '') + '" href="#/about"><span class="tree-dot"></span><span class="tree-text">学习说明</span></a>' +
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

  // ---------- 学习数据导出 / 导入（统一通过 GAOSHU_STORAGE） ----------
  function backupDateStamp() {
    const d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  }
  function downloadLearningBackup(payload, filename) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function exportAllLearningData() {
    return STORAGE.exportAll().then(function (payload) {
      downloadLearningBackup(payload, '高数学习数据-全部-' + backupDateStamp() + '.json');
    }).catch(function (err) {
      alert('导出失败：' + (err && err.message ? err.message : '未知错误'));
    });
  }
  function exportSectionData(sectionId) {
    return STORAGE.exportSection(sectionId).then(function (payload) {
      downloadLearningBackup(payload, '高数学习数据-' + (payload.label || sectionId) + '-' + backupDateStamp() + '.json');
    }).catch(function (err) {
      alert('导出失败：' + (err && err.message ? err.message : '未知错误'));
    });
  }
  function backupDataKeys(sectionId) {
    if (sectionId === 'all') return ['notes', 'progress', 'favorites', 'wrongSet', 'examHistory', 'activeExam', 'lastView', 'readPositions', 'uploads'];
    const map = {
      notes: ['notes'],
      progress: ['progress'],
      favorites: ['favorites'],
      wrong: ['wrongSet'],
      exams: ['examHistory', 'activeExam'],
      resume: ['lastView', 'readPositions'],
      uploads: ['uploads']
    };
    return map[sectionId] || [];
  }
  function sectionLabel(sectionId) {
    const sec = STORAGE.SECTIONS.find(function (s) { return s.id === sectionId; });
    return sec ? sec.label : sectionId;
  }
  function parseBackupFile(text) {
    let parsed = null;
    try { parsed = JSON.parse(String(text || '{}')); }
    catch (e) { throw new Error('不是有效的 JSON 文件'); }
    let data = null, scope = 'all';
    if (parsed && parsed.kind === 'full-backup' && parsed.data && typeof parsed.data === 'object') {
      data = parsed.data; scope = 'all';
    } else if (parsed && parsed.kind === 'section-backup' && parsed.data && typeof parsed.data === 'object') {
      data = parsed.data; scope = parsed.section || '';
    } else if (parsed && parsed.notes && typeof parsed.notes === 'object') {
      data = { notes: parsed.notes }; scope = 'notes';
    }
    if (!data) throw new Error('格式不正确');
    return { data: data, scope: scope };
  }
  function filterBackupData(sectionId, data) {
    if (!data || typeof data !== 'object') return {};
    if (sectionId === 'all') return Object.assign({}, data);
    const out = {};
    backupDataKeys(sectionId).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(data, k)) out[k] = data[k];
    });
    return out;
  }
  function mergeLearningData(data, sectionId) {
    const scopeId = sectionId || 'all';
    data = filterBackupData(scopeId, data);
    const parts = [];
    if (data.notes && typeof data.notes === 'object') {
      let added = 0;
      Object.keys(data.notes).forEach(function (key) {
        const it = data.notes[key];
        if (!it || typeof it.text !== 'string' || !it.text.trim()) return;
        if (!userNotes[key] || (Number(it.updated) || 0) >= (Number(userNotes[key].updated) || 0)) {
          userNotes[key] = { type: it.type || '通用', title: it.title || '未命名', route: it.route || '', text: it.text, updated: Number(it.updated) || Date.now() };
          added += 1;
        }
      });
      persistUserNotes();
      parts.push('我的笔记 ' + added + ' 条');
    }
    if (data.progress && typeof data.progress === 'object') {
      let merged = 0;
      Object.keys(data.progress).forEach(function (id) {
        const it = data.progress[id];
        if (!qById[id] || !it || typeof it !== 'object') return;
        const old = progressMap[id];
        if (!old || (Number(it.lastReviewAt) || 0) >= (Number(old.lastReviewAt) || 0)) {
          progressMap[id] = Object.assign({}, old || {}, it);
          merged += 1;
        }
      });
      saveProgress();
      parts.push('学习进度 ' + merged + ' 条');
    }
    if (Array.isArray(data.favorites)) {
      let n = 0;
      data.favorites.forEach(function (id) { if (qById[id] && favSet.indexOf(id) < 0) { favSet.push(id); n += 1; } });
      saveFavSet();
      parts.push('收藏 ' + n + ' 条');
    }
    if (Array.isArray(data.wrongSet)) {
      let n = 0;
      data.wrongSet.forEach(function (id) { if (qById[id] && wrongSet.indexOf(id) < 0) { wrongSet.push(id); n += 1; } });
      saveWrongSet();
      parts.push('错题 ' + n + ' 条');
    }
    if (Array.isArray(data.examHistory)) {
      const byId = {};
      examHistory.forEach(function (r) { if (r && r.id) byId[r.id] = r; });
      data.examHistory.forEach(function (r) { if (r && r.id) byId[r.id] = r; });
      const merged = Object.keys(byId).map(function (k) { return byId[k]; })
        .sort(function (a, b) { return (Number(b.submittedAt) || 0) - (Number(a.submittedAt) || 0); })
        .slice(0, 50);
      examHistory = merged;
      saveExamHistory();
      parts.push('考试记录 ' + merged.length + ' 条');
    }
    if (data.activeExam && typeof data.activeExam === 'object' && data.activeExam.status === 'running') {
      STORAGE.set('activeExam', data.activeExam);
      parts.push('考试进度 1 条');
    }
    if (data.lastView && typeof data.lastView === 'object') {
      const lv = normalizeLastView(data.lastView);
      if (lv && (!lastView || (Number(lv.ts) || 0) >= (Number(lastView.ts) || 0))) {
        lastView = lv;
        saveLastView();
        parts.push('上次学习位置 1 条');
      }
    }
    if (data.readPositions && typeof data.readPositions === 'object' && !Array.isArray(data.readPositions)) {
      let mergedPositions = 0;
      Object.keys(data.readPositions).forEach(function (key) {
        const it = data.readPositions[key];
        if (!readKeyValid(key) || !it || typeof it !== 'object') return;
        const old = readPositions[key];
        if (!old || (Number(it.ts) || 0) >= (Number(old.ts) || 0)) {
          readPositions[key] = {
            pct: normalizePct(it.pct),
            y: Math.max(0, Number(it.y) || 0),
            ts: Number(it.ts) || 0
          };
          mergedPositions += 1;
        }
      });
      pruneReadPositions();
      saveReadPositions();
      parts.push('阅读位置 ' + mergedPositions + ' 条');
    }
    let uploadSaveError = '';
    let uploadSavePromise = Promise.resolve();
    if (Array.isArray(data.uploads)) {
      const seen = {};
      const incoming = [];
      data.uploads.forEach(function (raw) {
        const it = sanitizeUploadItem(raw);
        if (!it || seen[it.id]) return;
        seen[it.id] = true;
        const old = uploadItems.find(function (x) { return x.id === it.id; });
        if (!old || (Number(it.updatedAt) || 0) >= (Number(old.updatedAt) || 0)) incoming.push(it);
      });
      if (incoming.length) {
        uploadSavePromise = STORAGE.uploads.putMany(incoming).then(function () {
          incoming.forEach(function (it) {
            const idx = uploadItems.findIndex(function (x) { return x.id === it.id; });
            if (idx >= 0) uploadItems[idx] = it; else uploadItems.push(it);
          });
          uploadItems.sort(sortUploadItems);
          parts.push('上传题（含图片）' + incoming.length + ' 条');
        }).catch(function (err) { uploadSaveError = uploadErrText(err); });
      }
    }
    return uploadSavePromise.then(function () {
      return { parts: parts, uploadSaveError: uploadSaveError, sectionId: scopeId };
    });
  }
  function reloadLearningState() {
    loadUserNotes();
    loadProgress();
    loadFavSet();
    loadWrongSet();
    loadExamHistory();
    loadActiveExam();
    loadLastView();
    loadReadPositions();
    refreshNoteDrawer(true);
  }
  function applyImportedData(data, sectionId) {
    return ensureUploadsLoaded().then(function () {
      return mergeLearningData(data, sectionId);
    }).then(function (res) {
      reloadLearningState();
      return res;
    });
  }
  function importResultMessage(res) {
    return '导入完成：' + (res.parts.length ? res.parts.join('，') : '没有可合并的数据') +
      (res.uploadSaveError ? '；上传题保存失败：' + res.uploadSaveError : '');
  }
  function readBackupFile(file, done) {
    const reader = new FileReader();
    reader.onerror = function () { alert('读取文件失败'); };
    reader.onload = function () { done(String(reader.result || '')); };
    reader.readAsText(file, 'utf-8');
  }
  function importAllLearningDataFile(file) {
    readBackupFile(file, function (text) {
      let parsed;
      try { parsed = parseBackupFile(text); }
      catch (e) { alert('导入失败：不是有效的学习数据备份文件'); return; }
      if (!confirm('导入会与当前浏览器的学习数据合并，是否继续？')) return;
      applyImportedData(parsed.data, 'all').then(function (res) {
        alert(importResultMessage(res));
        render();
      }).catch(function (err) {
        alert('导入失败：' + (err && err.message ? err.message : '未知错误'));
      });
    });
  }
  function importSectionDataFile(file, sectionId) {
    readBackupFile(file, function (text) {
      let parsed;
      try { parsed = parseBackupFile(text); }
      catch (e) { alert('导入失败：不是有效的学习数据备份文件'); return; }
      if (parsed.scope !== 'all' && parsed.scope !== sectionId) {
        alert('这个备份文件属于「' + sectionLabel(parsed.scope) + '」，请选择「' + sectionLabel(sectionId) + '」的导入入口。');
        return;
      }
      const data = filterBackupData(sectionId, parsed.data);
      const hasAny = backupDataKeys(sectionId).some(function (k) { return Object.prototype.hasOwnProperty.call(data, k); });
      if (!hasAny) { alert('这个备份文件里没有「' + sectionLabel(sectionId) + '」的数据。'); return; }
      if (!confirm('导入会与当前浏览器的「' + sectionLabel(sectionId) + '」数据合并，是否继续？')) return;
      applyImportedData(parsed.data, sectionId).then(function (res) {
        alert(importResultMessage(res));
        render();
      }).catch(function (err) {
        alert('导入失败：' + (err && err.message ? err.message : '未知错误'));
      });
    });
  }

  function renderAbout() {
    const qt = {}; DATA.questions.forEach(function (q) { qt[q.type] = (qt[q.type] || 0) + 1; });
    const nc = {}; DATA.notes.forEach(function (n) { nc[n.category] = (nc[n.category] || 0) + 1; });
    app.innerHTML = hero('使用说明', '如何用这个学生题库学习', '题目和知识点笔记已经整理好，按下面的方式即可开始练习或复习。') +
      '<section class="detail about-page">' +
        '<a class="back-link" href="#/questions">← 返回题库</a>' +
        '<h2>题库怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>左侧“站内目录”可以像文件树一样展开各章节题目和知识点笔记，快速跳转；顶部“☰ 目录”可收起或展开，手机端会自动变成抽屉式目录。</li>' +
          '<li>题库首页会显示“继续上次学习”卡片，记录上次打开的题目、知识点笔记或题型规律以及阅读进度；点击“继续学习 →”可回到原页面并定位到上次看到的位置，记录仅保存在当前浏览器，可随时“清除记录”。</li>' +
          '<li>题目目录为「章节 → 同类题型规律 → 题目」三级结构：每道题前显示状态标记（○ 未做 / ✓ 会了 / ◐ 不太熟 / ✗ 不会 / ! 待复习），题目旁显示难度圆点；目录顶部可按「全部 / 未做 / 待复习」筛选，点击题目直接进入详情页，详情页可通过“返回题库”继续浏览。</li>' +
          '<li>可按章节、题型、难度等级（Lv.1–10）筛选，并支持「由易到难 / 由难到易」排序；筛选条件会写入网址，刷新或分享链接可直接打开同样结果。</li>' +
          '<li>每道题都配有答案、详细解析和“做题思路”，点击题目下方的“查看答案与解析”即可展开，建议先自己动笔做完再看。</li>' +
          '<li>工具栏可以一键展开全部答案；搜索会同时命中题干、答案、解析、做题思路、知识点与规律，结果按分页显示，滚动到页面底部自动加载更多。</li>' +
          '<li>题卡底部列出相关知识点笔记；知识点笔记底部也会列出相关题目，可以双向跳转复习。</li>' +
          '<li>题目详情顶部显示三向导航：所属规律、相关知识点、前置知识，点击即可跳转到对应规律或知识点笔记。</li>' +
          '<li>每道题都有一个 10 级难度标识 Lv.1–Lv.10：等级越高颜色越深，Lv.1 最浅，Lv.10 为红色；等级综合题型、知识点与解题步骤判断。下方是颜色对照：</li>' +
        '</ul>' +
        '<div class="diff-legend" aria-label="难度等级颜色对照">' + [1,2,3,4,5,6,7,8,9,10].map(function (lv) { return difficultyBadge({ difficulty_level: lv, difficulty: '' }); }).join('') + '</div>' +
        '<h2>做题思路与题型规律怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>每道题展开后，在“解析”下面还有一段“做题思路”，说明拿到这类题先看什么、第一步做什么、按什么模板写。</li>' +
          '<li>题卡底部会显示这条题所属的“同类题型规律”，点击可查看该规律的识别信号、通用解题步骤、常见变形与技巧、易错点以及全部相关题目。</li>' +
          '<li>顶部“同类题型规律”和左侧站内目录列出全部 ' + rules.length + ' 条规律，可按章节浏览，并从规律页直接跳回相关题目练习。</li>' +
        '</ul>' +
        '<h2>知识点笔记怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>共 ' + DATA.notes.length + ' 篇笔记，已按全本教材 ' + DATA.stats.parts.length + ' 个章节（' + DATA.stats.parts.map(function (p) { return p.name; }).join('、') + '）分组，章内再按小节归类。</li>' +
          '<li>每篇都有核心内容、数形结合、例题和易错提醒；可按教材章节或概念/方法/案例筛选，也可搜索标题、摘要、小节和正文。</li>' +
          '<li>题库 175 道题已全部关联对应知识点笔记，可在题目卡片底部或笔记底部互相跳转。</li>' +
          '<li>163 篇知识点笔记全部提供「可拖动交互图」：拖动圆点或滑块即可观察函数图像、几何关系与读数变化；本地 Obsidian 版为静态光滑 SVG 图，并附本网页交互版链接。</li>' +
        '</ul>' +
        '<h2>知识图谱怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>点击顶部“知识图谱”，可以看到 ' + DATA.notes.length + ' 篇知识点笔记、' + DATA.questions.length + ' 道题以及它们之间的关联关系。</li>' +
          '<li>拖动画布平移、滚轮缩放；单击节点查看信息，双击节点打开对应笔记或题目；也可以直接搜索知识点名称。</li>' +
          '<li>图例中蓝色为概念、绿色为方法、棕色为案例、金色为题目；可以按类别筛选，也可切换是否显示未关联题目。</li>' +
        '</ul>' +
        '<h2>我的笔记栏怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>点击顶部“✎ 我的笔记”打开笔记栏；在题目、知识点、题型规律详情页写的笔记会自动对应到该页，在其他页面写的笔记归为“通用笔记”。</li>' +
          '<li>笔记输入后自动保存在当前浏览器（本地存储），刷新或下次打开仍在；换电脑/换浏览器时可“导出备份”，在新设备上“导入备份”恢复。</li>' +
          '<li>笔记栏里可以搜索全部笔记、删除单条笔记；“清空本页”只清空当前页面这一条笔记。</li>' +
        '</ul>' +
        '<h2>模拟考试怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>点击顶部“模拟考试”，先选考试章节、各题型题量与每题分值、考试时长，然后点击“开始考试”。</li>' +
          '<li>试卷按正规考试布局生成，右侧显示倒计时，可暂停/继续；计时与作答自动保存在本机浏览器，刷新页面不会丢失。</li>' +
          '<li>交卷后选择题自动判分，计算题/证明题对照参考答案自评后得到总分；可在“错题集”里集中复习做错的题。</li>' +
        '</ul>' +
        '<h2>错题集怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>模拟考试交卷后，答错的选择题与未得满分的主观题会自动加入错题集；也可以在任意题目卡片底部手动点击“☆ 加入错题集”。</li>' +
          '<li>顶部“错题集”可按章节、题型筛选和搜索，并跳转到原题复习；移出错题集可在题目卡片底部点击“★ 已在错题集”。</li>' +
          '<li>点击“重新做一遍错题”进入错题重练模式：随机抽错题重新作答，提交后立即显示对错与答案解析，答对后可以选择移出错题集。</li>' +
        '</ul>' +
        '<h2>上传不会的题怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>在左侧目录的“我的上传题”、顶部“错题集”页面里的“＋ 上传不会的题”按钮，或直接打开 <code>#/upload</code>，都可以进入上传页。</li>' +
          '<li>支持拍照或选择题目图片、答案 / 解析图片（每类最多 ' + UPLOAD_MAX_IMAGES + ' 张，浏览器自动压缩），填写标题或自己的思路（至少填一项；上传图片时必须填写标题或思路，否则不能保存），选择章节和关联知识点、加标签后保存到“我的上传题”。</li>' +
          '<li>填写标题、标签或思路时，会根据关键词和已有知识点自动匹配章节（优先采用关联知识点所在的章节）；也可以点“自动匹配章节”。手动选择章节后不会被自动覆盖；匹配不明显时保留“未分类”，可在“我的上传题”页对已有未分类题一键自动匹配。</li>' +
          '<li>保存后打开详情页，会根据章节、关联知识点和标签，从现有 ' + questions.length + ' 道题中推荐相似题目、相关知识点笔记和同类题型规律，方便对照解法和思路。</li>' +
          '<li>保存后的上传题会同步出现在“题库”列表、章节筛选、关键词搜索和左侧目录中，题型显示为“上传题”，未填写章节的归入“未分类”；但不计入内置题的掌握度统计，也不参与随机练习和模拟考试。</li>' +
          '<li>上传的图片和文字通过统一数据层保存在当前浏览器的 IndexedDB 中，不会上传到服务器，也不会自动同步到其他设备；可以在详情页编辑或删除，换设备前请用“一键导出全部学习数据”一并备份，也可以在“数据管理”中只导出 / 清理上传题。</li>' +
        '</ul>' +
        '<h2>学习进度与收藏怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>题目底部有“做对了 / 做错了”按钮，记录每道题的练习次数、最近结果与最近复习时间；题库顶部显示已掌握、待复习、薄弱章节统计。</li>' +
          '<li>也可以标记掌握度「会了 / 不太熟 / 不会」；错题集默认按掌握度薄弱优先排序（不会 → 不太熟 → 其他），也支持按最近复习时间排序。</li>' +
          '<li>点击题目底部“☆ 收藏”可加入收藏 / 稍后再做，顶部“收藏”页面集中查看和练习；所有进度、收藏与错题保存在当前浏览器本地。</li>' +
        '</ul>' +
        '<h2>随机练习 / 章节小测怎么用</h2>' +
        '<ul class="about-list">' +
          '<li>点击顶部“随机练习”，选择章节和题量（5 / 6 / 8 / 10 题）后直接开始随机练习，不需要正式组卷。</li>' +
          '<li>每题可以直接展开答案与解析，并在题卡底部标记「会了 / 不太熟 / 不会」；点击“换一组随机题”可重新抽题。</li>' +
        '</ul>' +
        '<h2>模拟考试弱项分析</h2>' +
        '<ul class="about-list">' +
          '<li>模拟考试交卷后，成绩页会按章节统计失分，并列出失分题对应的题目、知识点笔记与同类题型规律链接，方便针对复习。</li>' +
        '</ul>' +
        '<h2>手机端与快捷键</h2>' +
        '<ul class="about-list">' +
          '<li>手机端：顶部目录可点击“☰ 目录”打开抽屉，也可从屏幕左边缘向右滑动打开，向左滑动或点击遮罩/按 Esc 关闭；底部导航可横向滑动。</li>' +
          '<li>模拟考试答题卡：答题页点击“答题卡”可打开题号面板，已答/未答/主观题/当前题会自动标色，点击题号可直接跳转到对应题目；手机端答题卡从底部弹出。</li>' +
          '<li>公式与配图：较长的公式可以左右滑动查看；交互图和图片点击右上角“⤢ 放大”可全屏查看，支持双指缩放、滚轮缩放、拖动平移，按 Esc 或点击空白关闭。</li>' +
          '<li>快捷键：<kbd>/</kbd> 或 <kbd>Ctrl</kbd>+<kbd>K</kbd> 聚焦当前搜索框；<kbd>Esc</kbd> 依次关闭放大图 / 答题卡 / 我的笔记 / 手机端侧栏；聚焦题目卡片时按 <kbd>Enter</kbd> 或 <kbd>Space</kbd> 展开答案；题库页按 <kbd>A</kbd> 切换展开/收起全部答案。</li>' +
        '</ul>' +
        '<h2>学习数据备份</h2>' +
        '<ul class="about-list">' +
          '<li>错题集、考试记录、学习进度/掌握度、收藏、我的笔记、我的上传题（含图片）、上次学习位置与阅读进度都保存在当前浏览器本地，换设备或清理浏览器缓存前请先导出备份。</li>' +
          '<li>所有本地数据由统一的 storage 模块管理，当前数据版本为 v2；旧版 v1 数据会在首次打开时自动迁移。数据写入失败（例如空间不足）时页面会弹出提醒，并可进入「数据管理」处理。</li>' +
          '<li>“一键导出全部学习数据”会生成一个 JSON 文件；“导入恢复全部数据”会与当前数据合并，适用于换电脑/换浏览器恢复。</li>' +
          '<li>需要按类别导出、导入、清理数据，或查看 localStorage / 上传图片占用空间时，打开「数据管理」。</li>' +
        '</ul>' +
        '<div class="data-backup-actions">' +
          '<a class="btn" href="#/data">打开数据管理</a>' +
          '<button type="button" class="btn btn-primary" id="data-export-all">一键导出全部学习数据</button>' +
          '<button type="button" class="btn" id="data-import-all-btn">导入恢复全部数据</button>' +
          '<input type="file" id="data-import-all" accept="application/json,.json" hidden>' +
        '</div>' +
        '<p class="related-label">导出范围：我的笔记、做题进度与掌握度、收藏、错题集、我的上传题（含题目与答案图片、思路、标签）、模拟考试记录与考试进度、上次学习位置与阅读进度。</p>' +
        '<h2>知识库规模</h2>' +
        '<div class="about-grid">' +
          '<div class="about-box"><h3>' + questions.length + ' 道题</h3><p>含选择题 ' + (qt['选择题'] || 0) + ' 道、计算题 ' + (qt['计算题'] || 0) + ' 道、证明题 ' + (qt['证明题'] || 0) + ' 道；覆盖 ' + DATA.stats.chapters.length + ' 个章节。</p></div>' +
          '<div class="about-box"><h3>' + notes.length + ' 篇知识点笔记</h3><p>概念 ' + (nc['概念'] || 0) + ' 篇、方法 ' + (nc['方法'] || 0) + ' 篇、案例 ' + (nc['案例'] || 0) + ' 篇；源自《高等数学总结》与上学期内容补充。</p></div>' +
          '<div class="about-box"><h3>' + rules.length + ' 条同类题型规律</h3><p>覆盖全部 ' + questions.length + ' 道题，每道题都有对应规律与做题思路，便于按题型集中复习。</p></div>' +
          '<div class="about-box"><h3>完全离线可用</h3><p>整个网页由静态文件组成，不需要联网或安装软件，双击 index.html 即可打开。</p></div>' +
        '</div>' +
        '<p class="related-label">注：本页面为学生版，不包含原始 PDF、系统配置与内部索引资料。</p>' +
      '</section>';
    const expAll = document.getElementById('data-export-all');
    const impAllBtn = document.getElementById('data-import-all-btn');
    const impAll = document.getElementById('data-import-all');
    if (expAll) expAll.addEventListener('click', exportAllLearningData);
    if (impAllBtn && impAll) {
      impAllBtn.addEventListener('click', function () { impAll.value = ''; impAll.click(); });
      impAll.addEventListener('change', function () {
        const f = impAll.files && impAll.files[0];
        if (f) importAllLearningDataFile(f);
      });
    }
    window.scrollTo(0, 0);
  }

  // ---------- 数据管理（统一本地数据层） ----------
  let dataPageNotice = '';
  function fmtDataTime(ts) {
    const n = Number(ts) || 0;
    if (!n) return '暂无记录';
    try { return new Date(n).toLocaleString('zh-CN', { hour12: false }); }
    catch (e) { return ''; }
  }
  function renderDataView() {
    window.scrollTo(0, 0);
    app.innerHTML = hero('本地数据管理', '数据管理', '查看本地存储占用，按类别导出、导入或清理数据。所有学习数据仍然只保存在当前浏览器中。') +
      '<section class="detail data-page"><div class="empty-state"><strong>正在读取本地存储…</strong></div></section>';
    ensureUploadsLoaded().then(function () { return STORAGE.inspect(); }).then(function (info) {
      if (parseRoute().name !== 'data') return;
      const sections = info.sections || [];
      const localBytes = sections.filter(function (s) { return s.id !== 'uploads'; }).reduce(function (a, s) { return a + s.bytes; }, 0);
      const uploadsSec = sections.find(function (s) { return s.id === 'uploads'; }) || { bytes: 0, count: 0, imageCount: 0 };
      const localPct = Math.min(100, Math.round(localBytes / (5 * 1024 * 1024) * 100));
      let usageRatio = 0;
      let usageText = '浏览器未提供容量估算';
      if (info.originQuota && info.originUsage != null) {
        usageRatio = Math.min(1, info.originUsage / info.originQuota);
        usageText = STORAGE.formatBytes(info.originUsage) + ' / ' + STORAGE.formatBytes(info.originQuota);
      }
      const warn = localBytes > 4 * 1024 * 1024 || usageRatio > 0.85;
      const mig = info.meta && info.meta.migration;
      const migrationNote = (mig && Number(mig.from) < Number(info.schemaVersion))
        ? '<p class="data-migrate-note">已将旧版 v' + escapeHtml(mig.from) + ' 本地数据自动迁移到 v' + escapeHtml(info.schemaVersion) +
          (mig.repaired && mig.repaired.length ? '，并修复了 ' + mig.repaired.length + ' 项数据结构' : '') +
          '；原数据已复制到新版本键并移除旧键。</p>'
        : '';
      const rows = sections.map(function (sec) {
        let countText = sec.count + ' ' + sec.unit;
        if (sec.id === 'uploads') countText += ' · ' + (sec.imageCount || 0) + ' 张图片';
        return '<div class="data-section-card">' +
          '<div class="data-section-main">' +
            '<h3>' + escapeHtml(sec.label) + ' <span class="badge">' + escapeHtml(countText) + '</span></h3>' +
            '<p>' + escapeHtml(sec.desc) + '</p>' +
            '<p class="data-section-meta">占用约 ' + escapeHtml(STORAGE.formatBytes(sec.bytes)) + ' · 最近更新：' + escapeHtml(fmtDataTime(sec.updatedAt)) + '</p>' +
          '</div>' +
          '<div class="data-section-actions">' +
            '<button type="button" class="btn" data-data-export="' + sec.id + '">导出</button>' +
            '<button type="button" class="btn" data-data-import="' + sec.id + '">导入</button>' +
            '<button type="button" class="btn data-clear-btn" data-data-clear="' + sec.id + '">清空</button>' +
          '</div>' +
        '</div>';
      }).join('');
      app.innerHTML = hero('本地数据管理 · 当前数据版本 v' + info.schemaVersion, '数据管理', '这里统一管理你的学习数据：查看占用空间、备份导出、合并导入或清空某一类数据。所有数据仍只保存在当前浏览器。') +
        '<section class="detail data-page">' +
          (dataPageNotice ? '<p class="data-page-notice">' + escapeHtml(dataPageNotice) + '</p>' : '') +
          '<div class="data-usage-card' + (warn ? ' warn' : '') + '">' +
            '<div class="data-usage-head"><h2>本地存储概况</h2><span class="badge">数据版本 v' + info.schemaVersion + '</span><button type="button" class="btn" id="data-refresh">刷新</button></div>' +
            '<div class="data-usage-bar" aria-hidden="true"><span style="width:' + Math.max(2, localPct) + '%"></span></div>' +
            '<div class="data-usage-grid">' +
              '<div><strong>localStorage</strong><span>约 ' + escapeHtml(STORAGE.formatBytes(localBytes)) + '（约占常见 5 MB 上限的 ' + localPct + '%）</span></div>' +
              '<div><strong>上传题 / 图片（IndexedDB）</strong><span>约 ' + escapeHtml(STORAGE.formatBytes(uploadsSec.bytes)) + '（' + uploadsSec.count + ' 道题，' + (uploadsSec.imageCount || 0) + ' 张图片）</span></div>' +
              '<div><strong>浏览器站点配额</strong><span>' + escapeHtml(usageText) + '</span></div>' +
            '</div>' +
            (warn
              ? '<p class="data-usage-warn">存储空间接近上限，建议先导出全部数据，再清理旧的上传题图片或不需要的考试记录。</p>'
              : '<p class="data-usage-tip">容量提示：localStorage 通常只有约 5 MB；上传图片占用 IndexedDB 较多。浏览器在保存失败时会自动弹出提醒。</p>') +
            migrationNote +
          '</div>' +
          '<div class="data-backup-actions">' +
            '<button type="button" class="btn btn-primary" id="data-page-export-all">导出全部数据</button>' +
            '<button type="button" class="btn" id="data-page-import-all">导入恢复全部数据</button>' +
            '<button type="button" class="btn data-clear-btn" id="data-page-clear-all">清空全部本地数据</button>' +
            '<input type="file" id="data-page-import-all-file" accept="application/json,.json" hidden>' +
            '<input type="file" id="data-page-import-section-file" accept="application/json,.json" hidden>' +
          '</div>' +
          '<h2>按类别管理</h2>' +
          '<p class="related-label">导出会生成 JSON 文件；导入会与当前数据合并（进度、位置等按较新的记录覆盖，收藏、错题等取并集）；清空只删除这一类，不会影响其他数据。</p>' +
          '<div class="data-section-list">' + rows + '</div>' +
          '<p class="data-version-note">数据版本 v' + info.schemaVersion + ' · 存储模块：storage.js · 备份格式 version 4 · 旧版 v1 数据会在首次打开时自动迁移。后续接入账号/多端同步时，可直接以当前导出快照为同步格式。</p>' +
        '</section>';
      dataPageNotice = '';
      bindDataPage();
      typesetMath(app);
    }).catch(function (err) {
      app.innerHTML = hero('本地数据管理', '数据管理', '') +
        '<section class="detail"><div class="empty-state"><strong>读取本地数据失败</strong><p>' + escapeHtml(err && err.message ? err.message : '未知错误') + '</p><button class="btn" id="data-refresh">重试</button></div></section>';
      const b = document.getElementById('data-refresh');
      if (b) b.addEventListener('click', renderDataView);
    });
  }
  function bindDataPage() {
    const byId = function (id) { return document.getElementById(id); };
    const expAll = byId('data-page-export-all');
    if (expAll) expAll.addEventListener('click', function () { exportAllLearningData(); });
    const impAllBtn = byId('data-page-import-all');
    const impAllFile = byId('data-page-import-all-file');
    if (impAllBtn && impAllFile) {
      impAllBtn.addEventListener('click', function () { impAllFile.value = ''; impAllFile.click(); });
      impAllFile.addEventListener('change', function () {
        const f = impAllFile.files && impAllFile.files[0];
        if (f) importAllLearningDataFile(f);
      });
    }
    const clearAllBtn = byId('data-page-clear-all');
    if (clearAllBtn) clearAllBtn.addEventListener('click', function () {
      if (!confirm('确定要清空全部本地学习数据吗？包括我的笔记、进度、收藏、错题、考试记录、学习位置和上传题（含图片）。')) return;
      if (!confirm('再次确认：清空后无法恢复，除非你之前导出过备份。继续清空？')) return;
      clearDataSection('all').then(function () {
        dataPageNotice = '已清空全部本地学习数据。';
        render();
      }).catch(function (err) {
        alert('清空失败：' + (err && err.message ? err.message : '未知错误'));
      });
    });
    const refreshBtn = byId('data-refresh');
    if (refreshBtn) refreshBtn.addEventListener('click', renderDataView);
    let sectionImportId = '';
    const sectionInput = byId('data-page-import-section-file');
    app.querySelectorAll('[data-data-export]').forEach(function (btn) {
      btn.addEventListener('click', function () { exportSectionData(btn.getAttribute('data-data-export')); });
    });
    app.querySelectorAll('[data-data-import]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sectionImportId = btn.getAttribute('data-data-import');
        if (sectionInput) { sectionInput.value = ''; sectionInput.click(); }
      });
    });
    if (sectionInput) sectionInput.addEventListener('change', function () {
      const f = sectionInput.files && sectionInput.files[0];
      if (f && sectionImportId) importSectionDataFile(f, sectionImportId);
    });
    app.querySelectorAll('[data-data-clear]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-data-clear');
        const label = sectionLabel(id);
        if (!confirm('确定要清空「' + label + '」吗？此操作只删除这一类数据，不能撤销（可先导出备份）。')) return;
        clearDataSection(id).then(function () {
          dataPageNotice = '已清空「' + label + '」。';
          render();
        }).catch(function (err) {
          alert('清空失败：' + (err && err.message ? err.message : '未知错误'));
        });
      });
    });
  }
  function resetMemoryForSection(sectionId) {
    if (sectionId === 'all' || sectionId === 'notes') loadUserNotes();
    if (sectionId === 'all' || sectionId === 'progress') loadProgress();
    if (sectionId === 'all' || sectionId === 'favorites') loadFavSet();
    if (sectionId === 'all' || sectionId === 'wrong') loadWrongSet();
    if (sectionId === 'all' || sectionId === 'exams') {
      if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
      loadExamHistory();
      loadActiveExam();
    }
    if (sectionId === 'all' || sectionId === 'resume') { loadLastView(); loadReadPositions(); }
    if (sectionId === 'all' || sectionId === 'uploads') {
      uploadItems = [];
      uploadsLoaded = true;
      uploadsError = '';
      uploadsLoadPromise = null;
    }
    if (sectionId === 'all' || sectionId === 'notes') refreshNoteDrawer(true);
  }
  function clearDataSection(sectionId) {
    const op = sectionId === 'all' ? STORAGE.clearAll() : STORAGE.clearSection(sectionId);
    return op.then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error && res.error.message) || '清理失败');
      resetMemoryForSection(sectionId);
      return res;
    });
  }
  let storageToastTimer = null;
  function showStorageToast(message) {
    let el = document.getElementById('storage-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'storage-toast';
      el.className = 'storage-toast';
      el.setAttribute('role', 'alert');
      document.body.appendChild(el);
    }
    el.innerHTML = '<span>' + escapeHtml(message) + '</span><a href="#/data">去数据管理</a><button type="button" aria-label="关闭提示">×</button>';
    el.classList.add('show');
    const closeBtn = el.querySelector('button');
    if (closeBtn) closeBtn.addEventListener('click', function () { el.classList.remove('show'); });
    if (storageToastTimer) clearTimeout(storageToastTimer);
    storageToastTimer = setTimeout(function () { el.classList.remove('show'); }, 10000);
  }
  function initStorageToast() {
    window.addEventListener('gaoshu-storage-error', function (e) {
      const d = e.detail || {};
      showStorageToast(d.message || '本地存储保存失败');
    });
  }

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

  // ---------- 模拟考试与错题集（统一数据层保存） ----------
  let examSession = null;
  let examHistory = [];
  let examTimerId = null;
  let wrongSet = [];
  const wrongState = { search: '', chapter: '', type: '', sort: 'weak' };
  const favState = { search: '' };

  function loadWrongSet() {
    const arr = STORAGE.get('wrong', []);
    wrongSet = Array.isArray(arr) ? arr.filter(function (id) { return !!qById[id]; }) : [];
  }
  function saveWrongSet() {
    STORAGE.set('wrong', wrongSet);
  }
  function isWrong(id) { return wrongSet.indexOf(id) >= 0; }
  function updateWrongButtons() {
    document.querySelectorAll('[data-wrong-toggle]').forEach(function (btn) {
      const id = btn.getAttribute('data-wrong-toggle');
      const on = isWrong(id);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '★ 已在错题集' : '☆ 加入错题集';
    });
  }
  function toggleWrong(id) {
    if (!qById[id]) return;
    const i = wrongSet.indexOf(id);
    if (i >= 0) wrongSet.splice(i, 1); else wrongSet.push(id);
    saveWrongSet();
    const r = parseRoute();
    if (r.name === 'wrong' || r.name === 'wrongPractice') { render(); return; }
    updateWrongButtons();
    renderSidebar(r);
  }

  function loadExamHistory() {
    const arr = STORAGE.get('examHistory', []);
    examHistory = Array.isArray(arr) ? arr : [];
  }
  function saveExamHistory() {
    STORAGE.set('examHistory', examHistory.slice(0, 20));
  }
  function saveActiveExam() {
    if (examSession && examSession.status === 'running') STORAGE.set('activeExam', examSession);
    else STORAGE.remove('activeExam');
  }
  function loadActiveExam() {
    const obj = STORAGE.get('activeExam', null);
    examSession = (obj && obj.status === 'running' && Array.isArray(obj.questionIds)) ? obj : null;
  }

  function examTypes() {
    return (DATA.stats.types || []).map(function (t) { return t.name; });
  }
  function examDefault(type) {
    const m = { '选择题': { count: 10, points: 4 }, '计算题': { count: 4, points: 10 }, '证明题': { count: 2, points: 10 } };
    return m[type] || { count: 1, points: 10 };
  }
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  function questionAnswerText(q) {
    const d = document.createElement('div');
    d.innerHTML = q.answer_html || '';
    return (d.textContent || '').trim();
  }
  function choiceCorrect(q) {
    if (q.correct) return q.correct;
    const m = questionAnswerText(q).match(/[A-Da-d]/);
    return m ? m[0].toUpperCase() : '';
  }
  function createExamSession(config) {
    const types = config.types.filter(function (t) { return t.count > 0; });
    const sections = [];
    const questionIds = [];
    const scores = {};
    const warnings = [];
    const used = {};
    types.forEach(function (t) {
      const pool = questions.filter(function (q) {
        return q.type === t.name &&
          (config.chapters.length === 0 || config.chapters.indexOf(q.chapter) >= 0) &&
          !used[q.id];
      });
      shuffleArray(pool);
      const picked = pool.slice(0, t.count);
      picked.forEach(function (q) {
        used[q.id] = true;
        questionIds.push(q.id);
        scores[q.id] = t.points;
      });
      sections.push({ type: t.name, points: t.points, requested: t.count, picked: picked.length, questionIds: picked.map(function (q) { return q.id; }) });
      if (picked.length < t.count) warnings.push(t.name + ' 当前范围可用 ' + pool.length + ' 题，已按实际数量抽取 ' + picked.length + ' 题。');
    });
    if (!questionIds.length) return { error: '当前筛选范围内没有可抽取的题目，请调整章节或题量。' };
    const duration = Math.max(1, Math.round(Number(config.durationMin) || 90));
    const now = Date.now();
    return {
      id: 'exam-' + now,
      status: 'running',
      title: '高职高专《高等数学》模拟试卷',
      createdAt: now,
      startedAt: now,
      deadline: now + duration * 60000,
      paused: false,
      remainingMs: duration * 60000,
      durationMin: duration,
      chapters: config.chapters.slice(),
      sections: sections,
      scores: scores,
      questionIds: questionIds,
      answers: {},
      selfScores: {},
      totalScore: questionIds.reduce(function (sum, id) { return sum + (scores[id] || 0); }, 0),
      warnings: warnings,
      objectiveScore: 0,
      subjectiveScore: 0,
      earned: 0,
      submittedAt: null,
      expired: false
    };
  }
  function currentRemainingMs(s) {
    if (!s) return 0;
    if (s.paused) return Math.max(0, Number(s.remainingMs) || 0);
    return Math.max(0, (Number(s.deadline) || 0) - Date.now());
  }
  function formatClock(seconds) {
    let total = Math.max(0, Math.ceil(Number(seconds) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function formatExamDuration(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return (m ? m + ' 分 ' : '') + s + ' 秒';
  }
  function formatDateTime(ts) {
    const d = new Date(Number(ts) || Date.now());
    const p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function computeExamEarned(s) {
    let auto = 0, subj = 0, full = 0;
    (s.questionIds || []).forEach(function (id) {
      const q = qById[id];
      if (!q) return;
      const max = Number(s.scores && s.scores[id]) || 0;
      if (q.type === '选择题') {
        if ((s.answers && s.answers[id]) === choiceCorrect(q)) { auto += max; full += 1; }
      } else {
        const v = Math.max(0, Math.min(max, Number(s.selfScores && s.selfScores[id]) || 0));
        subj += v;
        if (max > 0 && v >= max) full += 1;
      }
    });
    return { auto: auto, subj: subj, total: auto + subj, full: full };
  }
  function updateExamProgress() {
    if (!examSession) return;
    let total = 0, done = 0;
    examSession.questionIds.forEach(function (id) {
      const q = qById[id];
      if (q && q.type === '选择题') {
        total += 1;
        if (examSession.answers[id]) done += 1;
      }
    });
    const el = document.getElementById('exam-progress');
    if (el) el.textContent = total ? '选择题已答 ' + done + ' / ' + total : '本卷无选择题';
    renderExamCard();
  }

  // ---------- 模拟考试答题卡 ----------
  let examCardOpen = false;
  let examCardCurrent = null;
  let examCardObserver = null;
  let examCardCleanup = null;
  function renderExamCard() {
    const grid = document.getElementById('exam-card-grid');
    if (!grid || !examSession) return;
    const qids = examSession.questionIds || [];
    const html = qids.map(function (qid, idx) {
      const q = qById[qid];
      if (!q) return '';
      let cls = 'exam-card-no';
      let status = '';
      if (q.type === '选择题') {
        const ans = examSession.answers && examSession.answers[qid];
        if (ans) { cls += ' answered'; status = '已答 ' + ans; }
        else status = '未答';
      } else { cls += ' subjective'; status = '主观题'; }
      if (qid === examCardCurrent) cls += ' current';
      return '<button type="button" class="' + cls + '" data-exam-card-go="' + escapeHtml(qid) + '" title="第 ' + (idx + 1) + ' 题 · ' + escapeHtml(q.title) + ' · ' + status + '" aria-label="第 ' + (idx + 1) + ' 题，' + status + '">' + (idx + 1) + '</button>';
    }).join('');
    grid.innerHTML = html;
    const cur = document.getElementById('exam-card-current');
    if (cur) {
      const idx = qids.indexOf(examCardCurrent);
      cur.textContent = idx >= 0 ? '当前：第 ' + (idx + 1) + ' 题' : '';
    }
  }
  function setExamCardOpen(open) {
    examCardOpen = !!open;
    const panel = document.getElementById('exam-card-panel');
    if (panel) panel.hidden = !examCardOpen;
    document.body.classList.toggle('exam-card-open', examCardOpen);
    const t = document.getElementById('exam-card-toggle');
    const f = document.getElementById('exam-card-fab');
    if (t) t.setAttribute('aria-expanded', examCardOpen ? 'true' : 'false');
    if (f) f.setAttribute('aria-expanded', examCardOpen ? 'true' : 'false');
    if (examCardOpen) renderExamCard();
  }
  function submitExam(expired) {
    if (!examSession || examSession.status !== 'running') return;
    const s = examSession;
    const totalMs = (Number(s.durationMin) || 0) * 60000;
    const rem = currentRemainingMs(s);
    s.timeUsedSec = Math.max(0, Math.min((Number(s.durationMin) || 0) * 60, Math.round((totalMs - rem) / 1000)));
    s.submittedAt = Date.now();
    s.expired = !!expired;
    s.status = 'submitted';
    const sc = computeExamEarned(s);
    s.objectiveScore = sc.auto;
    s.subjectiveScore = sc.subj;
    s.earned = sc.total;
    s.questionIds.forEach(function (id) {
      const q = qById[id];
      if (!q) return;
      const max = Number(s.scores[id]) || 0;
      let wrong = false;
      if (q.type === '选择题') wrong = (s.answers[id] || '') !== choiceCorrect(q);
      else wrong = (Number(s.selfScores[id]) || 0) < max;
      if (wrong && wrongSet.indexOf(id) < 0) wrongSet.push(id);
    });
    saveWrongSet();
    try { examHistory.unshift(JSON.parse(JSON.stringify(s))); } catch (e) { examHistory.unshift(s); }
    if (examHistory.length > 20) examHistory = examHistory.slice(0, 20);
    saveExamHistory();
    examSession = null;
    saveActiveExam();
    const target = '#/exam/result/' + encodeURIComponent(s.id);
    if (location.hash === target) render();
    else location.hash = target;
  }
  function startExamTimer() {
    if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
    if (!examSession || examSession.status !== 'running') return;
    const tick = function () {
      if (!examSession || examSession.status !== 'running') {
        if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
        return;
      }
      const rem = currentRemainingMs(examSession);
      const el = document.getElementById('exam-timer-display');
      if (el) {
        el.textContent = formatClock(rem / 1000);
        el.classList.toggle('warn', rem > 60000 && rem <= 300000);
        el.classList.toggle('danger', rem <= 60000);
      }
      if (rem <= 0 && !examSession.paused) {
        if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
        submitExam(true);
      }
    };
    tick();
    examTimerId = setInterval(tick, 500);
  }

  function renderExamSetup() {
    const chapters = DATA.stats.chapters || [];
    const types = DATA.stats.types || [];
    const historyHtml = examHistory.length
      ? examHistory.slice(0, 10).map(function (h) {
          return '<div class="exam-history-item">' +
            '<div><strong>' + escapeHtml(h.title || '模拟试卷') + '</strong>' +
            '<span class="exam-history-meta">' + formatDateTime(h.submittedAt) + ' · 用时 ' + formatExamDuration(h.timeUsedSec) + ' · 得分 ' + (Number(h.earned) || 0) + ' / ' + (Number(h.totalScore) || 0) + '</span></div>' +
            '<div class="exam-history-actions"><a class="btn" href="#/exam/result/' + encodeURIComponent(h.id) + '">查看回顾</a>' +
            '<button type="button" class="btn" data-exam-del="' + escapeHtml(h.id) + '">删除</button></div></div>';
        }).join('')
      : '<p class="related-label">还没有考试记录。完成一次模拟考试后，成绩和回顾会保存在本机浏览器里。</p>';
    app.innerHTML = hero('模拟考试', '标准版模拟考试', '从题库中随机抽题，按正规试卷布局生成模拟卷；右侧倒计时，交卷后客观题自动判分，计算题和证明题对照参考答案自评。') +
      '<section class="exam-setup">' +
        '<div class="exam-setup-head"><h2>组卷设置</h2><p>选择考试范围、题型和题量；每题分值可自行调整，试卷总分自动汇总。</p></div>' +
        '<div class="exam-field"><label class="exam-field-label">考试章节</label><div class="exam-check-grid">' +
          chapters.map(function (c) {
            return '<label class="exam-check"><input type="checkbox" class="exam-chapter" value="' + escapeHtml(c.name) + '" checked> ' + escapeHtml(c.name) + '<span>' + c.count + ' 题</span></label>';
          }).join('') +
        '</div></div>' +
        '<div class="exam-type-table">' +
          types.map(function (t) {
            const d = examDefault(t.name);
            return '<div class="exam-type-row"><span class="exam-type-name">' + escapeHtml(t.name) + '</span>' +
              '<label>题量 <input type="number" class="num-input" min="0" max="' + t.count + '" value="' + d.count + '" data-exam-count="' + escapeHtml(t.name) + '"></label>' +
              '<label>每题 <input type="number" class="num-input" min="1" step="1" value="' + d.points + '" data-exam-points="' + escapeHtml(t.name) + '"> 分</label>' +
              '<span class="exam-avail">题库可用 ' + t.count + ' 题</span></div>';
          }).join('') +
        '</div>' +
        '<div class="exam-setup-row"><label>考试时长 <input id="exam-min" class="num-input" type="number" min="1" max="300" value="90"> 分钟</label>' +
          '<span>试卷总分：<strong id="exam-total-preview">100</strong> 分</span></div>' +
        '<p class="exam-form-msg" id="exam-form-msg"></p>' +
        '<div class="exam-setup-actions"><button type="button" class="btn btn-primary" id="exam-start-btn">开始考试</button>' +
          '<span class="exam-setup-tip">交卷后会给出成绩，并自动把错题收集到错题集</span></div>' +
      '</section>' +
      '<section class="exam-history"><div class="exam-history-head"><h2>最近考试记录</h2></div>' + historyHtml + '</section>';

    const updatePreview = function () {
      let total = 0;
      app.querySelectorAll('[data-exam-count]').forEach(function (inp) {
        const type = inp.getAttribute('data-exam-count');
        const ptsInput = app.querySelector('[data-exam-points="' + type.replace(/"/g, '\\"') + '"]');
        const c = Math.max(0, parseInt(inp.value, 10) || 0);
        const p = ptsInput ? Math.max(0, parseFloat(ptsInput.value) || 0) : 0;
        total += c * p;
      });
      const el = document.getElementById('exam-total-preview');
      if (el) el.textContent = Number.isInteger(total) ? String(total) : String(Math.round(total * 100) / 100);
    };
    app.querySelectorAll('[data-exam-count],[data-exam-points],#exam-min').forEach(function (inp) {
      inp.addEventListener('input', updatePreview);
    });
    updatePreview();
    const startBtn = document.getElementById('exam-start-btn');
    if (startBtn) startBtn.addEventListener('click', function () {
      const msg = document.getElementById('exam-form-msg');
      const selectedChapters = [];
      app.querySelectorAll('.exam-chapter:checked').forEach(function (c) { selectedChapters.push(c.value); });
      if (!selectedChapters.length) { if (msg) msg.textContent = '请至少选择一个考试章节。'; return; }
      const counts = {}, points = {};
      app.querySelectorAll('[data-exam-count]').forEach(function (inp) { counts[inp.getAttribute('data-exam-count')] = Math.max(0, parseInt(inp.value, 10) || 0); });
      app.querySelectorAll('[data-exam-points]').forEach(function (inp) { points[inp.getAttribute('data-exam-points')] = Math.max(0, parseFloat(inp.value) || 0); });
      const cfgTypes = [];
      let invalid = false;
      (DATA.stats.types || []).forEach(function (t) {
        const c = counts[t.name] || 0;
        const p = points[t.name] || 0;
        if (c > 0 && p <= 0) invalid = true;
        cfgTypes.push({ name: t.name, count: c, points: p });
      });
      if (invalid) { if (msg) msg.textContent = '有题量的题型，每题分值必须大于 0。'; return; }
      const minEl = document.getElementById('exam-min');
      const duration = minEl ? parseInt(minEl.value, 10) : 0;
      if (!duration || duration < 1 || duration > 300) { if (msg) msg.textContent = '考试时长请设置为 1–300 分钟。'; return; }
      const sess = createExamSession({ chapters: selectedChapters, types: cfgTypes, durationMin: duration });
      if (sess.error) { if (msg) msg.textContent = sess.error; return; }
      examSession = sess;
      saveActiveExam();
      render();
    });
    app.querySelectorAll('[data-exam-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-exam-del');
        if (!confirm('确定删除这条考试记录吗？')) return;
        examHistory = examHistory.filter(function (h) { return h.id !== id; });
        saveExamHistory();
        render();
      });
    });
  }

  function renderExamRunning() {
    const s = examSession;
    if (!s) { renderExamSetup(); return; }
    if (currentRemainingMs(s) <= 0 && !s.paused) { submitExam(true); return; }
    const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    let qNo = 0;
    let sectionsHtml = '';
    (s.sections || []).forEach(function (sec, si) {
      const qs = (sec.questionIds || []).map(function (id) { return qById[id]; }).filter(Boolean);
      if (!qs.length) return;
      sectionsHtml += '<section class="exam-section"><h2 class="exam-section-title">' +
        (numerals[si] || String(si + 1)) + '、' + escapeHtml(sec.type) + '（共 ' + qs.length + ' 题，每题 ' + sec.points + ' 分，共 ' + (qs.length * sec.points) + ' 分）</h2>';
      qs.forEach(function (q) {
        qNo += 1;
        const score = Number(s.scores[q.id]) || 0;
        let inputHtml = '';
        if (q.type === '选择题') {
          const labels = ['A', 'B', 'C', 'D'];
          inputHtml = '<div class="exam-answer-row" aria-label="选择题作答">' + labels.map(function (L) {
            return '<label class="exam-choice"><input type="radio" name="exam-ans-' + escapeHtml(q.id) + '" data-exam-answer="' + escapeHtml(q.id) + '" value="' + L + '"' + (s.answers[q.id] === L ? ' checked' : '') + '> ' + L + '</label>';
          }).join('') + '</div>';
        } else {
          inputHtml = '<div class="exam-workspace" aria-label="答题区">答题区：请在草稿纸上按步骤作答，交卷后对照参考答案自评。</div>';
        }
        sectionsHtml += '<div class="exam-question" data-exam-qid="' + escapeHtml(q.id) + '">' +
          '<div class="exam-q-head"><span class="exam-q-no">' + qNo + '.</span><span class="exam-q-score">（' + score + ' 分）</span></div>' +
          '<div class="exam-q-body">' + (q.question_html || '') + '</div>' + inputHtml + '</div>';
      });
      sectionsHtml += '</section>';
    });
    const rem = currentRemainingMs(s);
    app.innerHTML = '<div class="exam-layout">' +
      '<article class="exam-paper" id="exam-paper">' +
        '<header class="exam-head">' +
          '<h1>高职高专《高等数学》模拟试卷</h1>' +
          '<p class="exam-sub">（高等数学 · 期末模拟测试）</p>' +
          '<div class="exam-info-line"><span>班级：____________</span><span>姓名：__________</span><span>学号：____________</span><span>得分：__________</span></div>' +
          '<div class="exam-meta-line"><span>考试时间：<strong>' + s.durationMin + ' 分钟</strong></span><span>满分：<strong>' + s.totalScore + ' 分</strong></span><span>共 <strong>' + s.questionIds.length + '</strong> 题</span></div>' +
        '</header>' +
        ((s.warnings && s.warnings.length) ? '<div class="exam-warning">' + s.warnings.map(escapeHtml).join('<br>') + '</div>' : '') +
        '<p class="exam-notice">答题要求：选择题请从 A/B/C/D 中选择一个正确选项；计算题、证明题请写出必要的文字说明、演算步骤。</p>' +
        sectionsHtml +
      '</article>' +
      '<aside class="exam-side"><div class="exam-timer-card" id="exam-timer-card">' +
        '<div class="exam-timer-label">剩余时间</div>' +
        '<div class="exam-timer-display" id="exam-timer-display">' + formatClock(rem / 1000) + '</div>' +
        '<div class="exam-progress" id="exam-progress"></div>' +
        '<div class="exam-side-actions">' +
          '<button type="button" class="btn" id="exam-card-toggle" aria-expanded="false" aria-controls="exam-card-panel">答题卡</button>' +
          '<button type="button" class="btn btn-primary" id="exam-pause-btn">' + (s.paused ? '继续考试' : '暂停计时') + '</button>' +
          '<button type="button" class="btn" id="exam-submit-btn">交卷</button>' +
          '<button type="button" class="btn exam-abandon-btn" id="exam-abandon-btn">放弃考试</button>' +
        '</div>' +
        '<p class="exam-side-note">' + (s.paused ? '已暂停计时。' : '计时和作答会自动保存在本机浏览器。') + '</p>' +
      '</div></aside></div>' +
      '<button type="button" class="exam-card-fab" id="exam-card-fab" aria-controls="exam-card-panel" aria-expanded="false">答题卡</button>' +
      '<div class="exam-card-panel" id="exam-card-panel" hidden role="dialog" aria-label="答题卡">' +
        '<div class="exam-card-head"><strong>答题卡</strong><span id="exam-card-current"></span>' +
          '<button type="button" class="exam-card-close" id="exam-card-close" aria-label="关闭答题卡">✕</button></div>' +
        '<div class="exam-card-legend"><span><i class="dot"></i>未答</span><span><i class="dot answered"></i>已答</span><span><i class="dot current"></i>当前</span><span><i class="dot subjective"></i>主观</span></div>' +
        '<div class="exam-card-grid" id="exam-card-grid"></div>' +
      '</div>';
    typesetMath(app);
    app.querySelectorAll('[data-exam-answer]').forEach(function (r) {
      r.addEventListener('change', function () {
        if (!examSession || examSession.status !== 'running') return;
        examSession.answers[this.getAttribute('data-exam-answer')] = this.value;
        saveActiveExam();
        updateExamProgress();
      });
    });
    examCardCurrent = (s.questionIds && s.questionIds[0]) || null;
    const cardToggle = document.getElementById('exam-card-toggle');
    const cardFab = document.getElementById('exam-card-fab');
    const cardPanel = document.getElementById('exam-card-panel');
    if (cardToggle) cardToggle.addEventListener('click', function () { setExamCardOpen(!examCardOpen); });
    if (cardFab) cardFab.addEventListener('click', function () { setExamCardOpen(!examCardOpen); });
    if (cardPanel) cardPanel.addEventListener('click', function (e) {
      if (e.target.closest('#exam-card-close')) { setExamCardOpen(false); return; }
      const go = e.target.closest('[data-exam-card-go]');
      if (!go) return;
      const qid = go.getAttribute('data-exam-card-go');
      const els = app.querySelectorAll('.exam-question');
      for (let i = 0; i < els.length; i++) {
        if (els[i].getAttribute('data-exam-qid') === qid) {
          els[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
          break;
        }
      }
      examCardCurrent = qid;
      renderExamCard();
      if (window.innerWidth <= 860) setExamCardOpen(false);
    });
    if ('IntersectionObserver' in window) {
      examCardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          const qid = en.target.getAttribute('data-exam-qid');
          if (qid && qid !== examCardCurrent) { examCardCurrent = qid; renderExamCard(); }
        });
      }, { rootMargin: '-35% 0px -55% 0px' });
      app.querySelectorAll('.exam-question').forEach(function (el) { examCardObserver.observe(el); });
      examCardCleanup = function () {
        if (examCardObserver) { examCardObserver.disconnect(); examCardObserver = null; }
      };
    }
    updateExamProgress();
    const pauseBtn = document.getElementById('exam-pause-btn');
    if (pauseBtn) pauseBtn.addEventListener('click', function () {
      if (!examSession) return;
      if (examSession.paused) {
        examSession.paused = false;
        examSession.deadline = Date.now() + Math.max(0, Number(examSession.remainingMs) || 0);
      } else {
        examSession.remainingMs = currentRemainingMs(examSession);
        examSession.paused = true;
        examSession.deadline = null;
      }
      saveActiveExam();
      render();
    });
    const submitBtn = document.getElementById('exam-submit-btn');
    if (submitBtn) submitBtn.addEventListener('click', function () {
      if (confirm('确定交卷吗？交卷后不能继续答题，未作答的主观题按 0 分计入，之后可在回顾中自评。')) submitExam(false);
    });
    const abandonBtn = document.getElementById('exam-abandon-btn');
    if (abandonBtn) abandonBtn.addEventListener('click', function () {
      if (!confirm('确定放弃本次模拟考试吗？已作答内容不会保留。')) return;
      examSession = null;
      saveActiveExam();
      if (location.hash === '#/exam' || location.hash === '#/exam/') render();
      else location.hash = '#/exam';
    });
    startExamTimer();
  }

  function renderExamResult(id) {
    const rec = examHistory.find(function (x) { return x.id === id; });
    if (!rec) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/exam">← 返回模拟考试</a>' +
        '<div class="empty-state"><strong>没有找到这场考试记录</strong>可能记录已被删除，请重新组卷开始考试。</div></div>';
      return;
    }
    const sc = computeExamEarned(rec);
    rec.objectiveScore = sc.auto;
    rec.subjectiveScore = sc.subj;
    rec.earned = sc.total;
    const weakHtml = (function () {
      const chLoss = {}, kpLoss = {}, ruleLoss = {};
      (rec.questionIds || []).forEach(function (qid) {
        const q = qById[qid];
        if (!q) return;
        const max = Number(rec.scores && rec.scores[qid]) || 0;
        let got = 0;
        if (q.type === '选择题') {
          got = (rec.answers && rec.answers[qid]) === choiceCorrect(q) ? max : 0;
        } else {
          got = Math.max(0, Math.min(max, Number(rec.selfScores && rec.selfScores[qid]) || 0));
        }
        const lost = max - got;
        if (lost <= 0) return;
        chLoss[q.chapter] = (chLoss[q.chapter] || 0) + lost;
        (q.kps || []).forEach(function (kp) { kpLoss[kp] = (kpLoss[kp] || 0) + lost; });
        if (q.rule) ruleLoss[q.rule] = (ruleLoss[q.rule] || 0) + lost;
      });
      const chItems = Object.keys(chLoss).map(function (name) { return { name: name, lost: chLoss[name] }; })
        .sort(function (a, b) { return b.lost - a.lost; });
      const kpItems = Object.keys(kpLoss).map(function (id) { return { id: id, lost: kpLoss[id] }; })
        .sort(function (a, b) { return b.lost - a.lost; }).slice(0, 10);
      const ruleItems = Object.keys(ruleLoss).map(function (id) { return { id: id, lost: ruleLoss[id] }; })
        .sort(function (a, b) { return b.lost - a.lost; });
      if (!chItems.length) return '<section class="weak-panel"><h2>弱项分析</h2><p class="weak-none">本次考试没有失分，继续保持！</p></section>';
      return '<section class="weak-panel"><h2>弱项分析</h2>' +
        '<div class="weak-block"><h3>按章节失分</h3><div class="weak-list">' + chItems.map(function (w) {
          return '<a class="weak-chip" href="#/questions?ch=' + encodeURIComponent(w.name) + '">' + escapeHtml(w.name) + ' <strong>' + w.lost + ' 分</strong></a>';
        }).join('') + '</div></div>' +
        (kpItems.length ? '<div class="weak-block"><h3>失分知识点 · 点开复习</h3><div class="weak-list">' + kpItems.map(function (w) {
          const exists = !!noteById[w.id];
          return exists
            ? '<a class="weak-chip kp" href="#/note/' + encodeURIComponent(w.id) + '">' + escapeHtml(noteTitle(w.id)) + ' <strong>' + w.lost + ' 分</strong></a>'
            : '<span class="weak-chip kp">' + escapeHtml(noteTitle(w.id)) + ' <strong>' + w.lost + ' 分</strong></span>';
        }).join('') + '</div></div>' : '') +
        (ruleItems.length ? '<div class="weak-block"><h3>对应同类题型规律</h3><div class="weak-list">' + ruleItems.map(function (w) {
          const rule = ruleById[w.id];
          return rule
            ? '<a class="weak-chip rule" href="#/rule/' + encodeURIComponent(w.id) + '">' + escapeHtml(rule.title || w.id) + ' <strong>' + w.lost + ' 分</strong></a>'
            : '<span class="weak-chip rule">' + escapeHtml(w.id) + ' <strong>' + w.lost + ' 分</strong></span>';
        }).join('') + '</div></div>' : '') +
      '</section>';
    })();
    const numerals = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    let qNo = 0;
    let reviewHtml = '';
    (rec.sections || []).forEach(function (sec, si) {
      const qs = (sec.questionIds || []).map(function (qid) { return qById[qid]; }).filter(Boolean);
      if (!qs.length) return;
      reviewHtml += '<h2 class="exam-section-title">' + (numerals[si] || String(si + 1)) + '、' + escapeHtml(sec.type) + '</h2>';
      qs.forEach(function (q) {
        qNo += 1;
        const max = Number(rec.scores[q.id]) || 0;
        let statusClass = 'bad', statusText = '✗ 错误', userLine = '';
        if (q.type === '选择题') {
          const user = rec.answers[q.id] || '未作答';
          const correct = choiceCorrect(q);
          const ok = user === correct;
          statusClass = ok ? 'ok' : 'bad';
          statusText = ok ? '✓ 正确' : '✗ 错误';
          userLine = '你的答案：<strong>' + escapeHtml(user) + '</strong>　正确答案：<strong>' + escapeHtml(correct) + '</strong>';
        } else {
          const self = Math.max(0, Math.min(max, Number(rec.selfScores && rec.selfScores[q.id]) || 0));
          statusClass = self >= max ? 'ok' : (self > 0 ? 'partial' : 'bad');
          statusText = '自评 ' + self + ' / ' + max + ' 分';
          userLine = '自评得分：<input type="number" class="exam-self-input" data-review-score="' + escapeHtml(q.id) + '" data-review-id="' + escapeHtml(rec.id) + '" min="0" max="' + max + '" step="1" value="' + self + '"> / ' + max + ' 分（对照下方参考答案与解析自行评分）';
        }
        reviewHtml += '<div class="exam-review-item">' +
          '<div class="exam-review-head"><span class="exam-review-no">第 ' + qNo + ' 题</span><span class="exam-review-flag ' + statusClass + '">' + statusText + '</span></div>' +
          '<div class="exam-review-user">' + userLine + '</div>' +
          questionCard(q, { open: true, noChoice: true }) + '</div>';
      });
    });
    app.innerHTML = '<div class="exam-result-wrap">' +
      '<div class="detail exam-result-summary">' +
        '<a class="back-link" href="#/exam">← 返回模拟考试</a>' +
        '<div class="exam-result-top"><div><p class="hero-eyebrow">模拟考试结果</p>' +
          '<h1 class="detail-title">' + escapeHtml(rec.title || '模拟试卷') + '</h1>' +
          '<p class="related-label">交卷时间：' + formatDateTime(rec.submittedAt) + ' · 用时 ' + formatExamDuration(rec.timeUsedSec) + ' · ' + (rec.expired ? '超时自动交卷' : '按时交卷') + '</p></div>' +
          '<div class="exam-score-big"><strong id="exam-result-total">' + sc.total + '</strong><span>/ ' + (Number(rec.totalScore) || 0) + ' 分</span></div>' +
        '</div>' +
        '<div class="exam-result-stats"><span>客观题得分：<strong>' + sc.auto + '</strong></span><span>主观题自评：<strong id="exam-result-subj">' + sc.subj + '</strong></span><span>满分题数：<strong>' + sc.full + '</strong> / ' + rec.questionIds.length + '</span></div>' +
      '</div>' +
      weakHtml +
      '<div class="exam-review-list">' + reviewHtml + '</div>' +
    '</div>';
    bindAnswerDetails(app);
    typesetMath(app);
    app.querySelectorAll('[data-review-score]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const qid = inp.getAttribute('data-review-score');
        const rid = inp.getAttribute('data-review-id');
        const r = examHistory.find(function (x) { return x.id === rid; });
        if (!r) return;
        const max = Number(r.scores[qid]) || 0;
        const v = Math.max(0, Math.min(max, Number(inp.value) || 0));
        inp.value = v;
        r.selfScores = r.selfScores || {};
        r.selfScores[qid] = v;
        const ns = computeExamEarned(r);
        r.objectiveScore = ns.auto;
        r.subjectiveScore = ns.subj;
        r.earned = ns.total;
        saveExamHistory();
        const tot = document.getElementById('exam-result-total');
        if (tot) tot.textContent = String(ns.total);
        const sub = document.getElementById('exam-result-subj');
        if (sub) sub.textContent = String(ns.subj);
      });
    });
  }

  function renderWrongView() {
    const chapters = DATA.stats.chapters || [];
    const types = DATA.stats.types || [];
    const all = wrongSet.map(function (id) { return qById[id]; }).filter(Boolean);
    app.innerHTML = hero('错题复习', '我的错题集', all.length
      ? '已收集 ' + all.length + ' 道错题；做题时答错的题目会自动加入，也可以随时手动加入或移除。'
      : '还没有错题。做题时答错的题目会自动加入，也可以在题目卡片底部手动加入。') +
      '<div class="practice-entry">' +
        (all.length ? '<a class="btn primary" href="#/wrong/practice" id="start-wrong-practice">重新做一遍错题（' + all.length + ' 题）→</a>' : '') +
        '<a class="btn' + (all.length ? '' : ' primary') + '" href="#/uploads" id="upload-entry-wrong">＋ 上传不会的题</a>' +
        '<span class="practice-entry-tip">' + (all.length ? '按错题集随机出题，答对后可选择移出错题集；不会的题也可以拍照上传到个人错题本' : '把不会的题拍照上传，写下自己的思路，保存到个人错题本') + '</span>' +
      '</div>' +
      '<section class="toolbar" aria-label="错题筛选">' +
        '<div class="toolbar-row">' +
          '<div class="search-box"><input id="wrong-search" type="search" placeholder="搜索我的错题…" value="' + escapeHtml(wrongState.search) + '" aria-label="搜索错题"></div>' +
          '<select id="wrong-chapter" aria-label="错题章节"><option value="">全部章节</option>' + chapters.map(function (c) { return '<option value="' + escapeHtml(c.name) + '"' + (wrongState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '（' + c.count + '）</option>'; }).join('') + '</select>' +
          '<select id="wrong-type" aria-label="错题题型"><option value="">全部题型</option>' + types.map(function (t) { return '<option value="' + escapeHtml(t.name) + '"' + (wrongState.type === t.name ? ' selected' : '') + '>' + escapeHtml(t.name) + '（' + t.count + '）</option>'; }).join('') + '</select>' +
          '<select id="wrong-sort" aria-label="错题复习排序"><option value="weak"' + (wrongState.sort === 'weak' ? ' selected' : '') + '>薄弱优先（不会 → 不太熟）</option><option value="recent"' + (wrongState.sort === 'recent' ? ' selected' : '') + '>最近复习优先</option></select>' +
          '<button type="button" class="btn" id="wrong-reset">重置筛选</button>' +
        '</div>' +
      '</section>' +
      '<p class="result-bar" id="wrong-result"></p>' +
      '<div class="q-list" id="wrong-list"></div>';
    const search = document.getElementById('wrong-search');
    const chSel = document.getElementById('wrong-chapter');
    const tySel = document.getElementById('wrong-type');
    const sortSel = document.getElementById('wrong-sort');
    const reset = document.getElementById('wrong-reset');
    if (search) {
      search.addEventListener('input', function () { wrongState.search = search.value || ''; if (wrongState.search.trim()) ensureSearchIndexLoaded(); updateWrongList(); });
      search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
    }
    if (chSel) chSel.addEventListener('change', function () { wrongState.chapter = chSel.value || ''; updateWrongList(); });
    if (tySel) tySel.addEventListener('change', function () { wrongState.type = tySel.value || ''; updateWrongList(); });
    if (sortSel) sortSel.addEventListener('change', function () { wrongState.sort = sortSel.value || 'weak'; updateWrongList(); });
    if (reset) reset.addEventListener('click', function () { wrongState.search = ''; wrongState.chapter = ''; wrongState.type = ''; wrongState.sort = 'weak'; render(); });
    updateWrongList();
  }

  function updateWrongList() {
    const list = document.getElementById('wrong-list');
    const bar = document.getElementById('wrong-result');
    if (!list) return;
    const all = wrongSet.map(function (id) { return qById[id]; }).filter(Boolean);
    function reviewTime(id) { return (progressMap[id] && Number(progressMap[id].lastReviewAt)) || 0; }
    function weakness(id) { const m = masteryOf(id); return m === 'unknown' ? 0 : (m === 'fuzzy' ? 1 : 2); }
    if (wrongState.sort === 'recent') {
      all.sort(function (a, b) { return reviewTime(b.id) - reviewTime(a.id); });
    } else {
      all.sort(function (a, b) { return weakness(a.id) - weakness(b.id) || reviewTime(a.id) - reviewTime(b.id); });
    }
    const q = wrongState.search.trim().toLowerCase();
    const items = all.filter(function (item) {
      if (wrongState.chapter && item.chapter !== wrongState.chapter) return false;
      if (wrongState.type && item.type !== wrongState.type) return false;
      if (!q) return true;
      const hay = [item.title, item.chapter, item.type, (item.tags || []).join(' '), stripTags(item.question_html), searchExtra('questions', item.id)].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (bar) bar.innerHTML = '共 <strong>' + all.length + '</strong> 道错题，当前显示 <strong>' + items.length + '</strong> 道';
    if (!items.length) {
      list.innerHTML = '<div class="empty-state"><strong>' + (all.length ? '没有匹配的错题' : '错题集还是空的') + '</strong>' + (all.length ? '换一个关键词或筛选条件试试。' : '做题、模拟考试时答错的题目会自动收集到这里。') + '</div>';
      return;
    }
    list.innerHTML = items.map(function (item) { return questionCard(item, { open: false }); }).join('');
    bindAnswerDetails(list);
    typesetMath(list, true);
  }

  // ---------- 我的上传题 / 个人错题本（通过统一数据层 IndexedDB 保存） ----------
  const UPLOAD_MAX_IMAGES = 4;
  const UPLOAD_MAX_DIM = 1600;
  const UPLOAD_IMAGE_MAX_CHARS = 4 * 1024 * 1024;
  let uploadItems = [];
  let uploadsLoaded = false;
  let uploadsError = '';
  let uploadsLoadPromise = null;
  let uploadFormActive = false;
  let uploadDraft = emptyUploadDraft();
  let uploadEditingId = '';
  let uploadListState = { search: '', chapter: '' };
  let uploadChapterTouched = false;
  let uploadAutoHintTimer = null;
  let uploadListNotice = '';

  function emptyUploadDraft() {
    return { title: '', chapter: '', kpId: '', tagsText: '', thought: '', questionImages: [], answerImages: [] };
  }
  function newUploadId() {
    return 'up_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }
  function splitUploadTags(raw) {
    if (Array.isArray(raw)) {
      return raw.map(function (t) { return String(t == null ? '' : t).trim(); }).filter(Boolean);
    }
    return String(raw == null ? '' : raw).split(/[，,、;；\s]+/).map(function (t) { return t.trim(); }).filter(Boolean);
  }
  function uploadAllowedChapter(ch) {
    const names = (DATA.stats.chapters || []).map(function (c) { return c.name; });
    return names.indexOf(ch) >= 0 ? ch : '';
  }
  function normalizeUploadText(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[^0-9a-z\u4e00-\u9fff]+/g, '');
  }
  // 自动匹配章节：先按关联知识点（最可靠），再用标题、标签、思路中的关键词和知识点标题综合打分
  const UPLOAD_CHAPTER_RULES = (function () {
    const groups = [
      ['预备知识', ['预备知识', '平面直角坐标系', '直角坐标系', '三角函数', '正弦量', '相量', '复数', '欧拉公式', '复数的三角形式', '复数的指数形式', '复数的代数形式', '复数的模', '共轭复数', '向量', '平面向量', '向量的概念', '向量的线性运算', '向量线性运算', '向量的模', '方向余弦', '方向角', '向量与三角函数']],
      ['第一章 函数与极限', ['函数与极限', '函数极限', '数列极限', '极限', '无穷小', '无穷大', '无穷小量', '无穷大量', '等价无穷小', '连续', '连续性', '间断', '间断点', '零点定理', '介值定理', '初等函数', '复合函数', '反函数', '定义域', '值域', '奇偶性', '奇偶', '奇函数', '偶函数', '周期函数', '函数的概念', '函数的性质', '两个重要极限', '重要极限', '单调有界', '极限计算', '极限概念', '极限存在', '分段函数', '分段函数连续性']],
      ['第二章 导数与微分', ['导数与微分', '导数', '求导', '微分', '高阶导数', '隐函数', '隐函数求导', '参数方程', '参数方程求导', '对数求导', '对数求导法', '莱布尼茨', '泰勒级数', '泰勒公式', '泰勒', '麦克劳林级数', '麦克劳林', '切线', '法线', '变化率', '导数概念', '导数的概念', '可导', '可导与连续', '连续与可导', '导数计算', '微分形式不变性']],
      ['第三章 导数的应用', ['导数的应用', '导数应用', '洛必达法则', '洛必达', '单调性', '单调区间', '函数的单调性', '极值', '极值点', '最大值', '最小值', '最值', '凹凸性', '凹凸', '拐点', '渐近线', '函数作图', '不等式证明', '证明不等式', '函数性态', '单调']],
      ['第四章 不定积分', ['不定积分', '原函数', '凑微分', '换元积分法', '换元积分', '分部积分法', '分部积分', '积分公式', '基本积分公式', '直接积分法', '直接积分', '第一类换元', '第二类换元', '不定积分的分部积分法', '不定积分分部积分法', '不定积分的分部积分', '不定积分分部积分', '不定积分的换元积分法', '不定积分换元积分法', '不定积分的换元积分', '不定积分换元积分', '不定积分的换元法', '不定积分换元法', '不定积分的凑微分', '不定积分凑微分', '原函数与不定积分', '原函数存在定理']],
      ['第五章 定积分及其应用', ['定积分及其应用', '定积分', '积分上限函数', '变限积分', '变上限积分', '变下限积分', '微积分基本定理', '牛顿-莱布尼茨', '牛顿莱布尼茨', '广义积分', '反常积分', '瑕积分', '曲边梯形', '旋转体', '旋转体体积', '平面图形面积', '图形面积', '水压力', '变力做功', '做功', '引力', '微元法', '对称区间', '定积分的应用', '定积分应用', '定积分分部积分法', '定积分的分部积分法', '定积分分部积分', '定积分的分部积分', '定积分换元积分法', '定积分的换元积分法', '定积分换元积分', '定积分的换元积分', '定积分换元法', '定积分的换元法', '定积分求面积', '定积分求体积', '积分中值定理']],
      ['第六章 微分方程', ['微分方程', '常微分方程', '可分离变量', '可分离变量的微分方程', '齐次方程', '齐次微分方程', '一阶线性', '一阶线性微分方程', '一阶微分方程', '二阶微分方程', '二阶常系数', '二阶常系数线性微分方程', '二阶常系数线性齐次微分方程', '二阶常系数线性非齐次微分方程', '特征方程', '初值问题', '通解', '特解', '降阶', '可降阶']],
      ['第七章 无穷级数', ['无穷级数', '级数', '幂级数', '函数项级数', '常数项级数', '正项级数', '交错级数', '傅里叶', '傅里叶级数', '收敛半径', '收敛区间', '收敛域', '绝对收敛', '条件收敛', '狄利克雷', '级数敛散性', '数项级数', '调和级数', '几何级数']],
      ['第八章 拉普拉斯变换', ['拉普拉斯变换', '拉普拉斯逆变换', '拉氏变换', '拉氏逆变换', '拉普拉斯', '拉氏']],
      ['第九章 线性代数', ['线性代数', '行列式', '行列式的定义', '行列式的性质', '克莱姆', '克莱姆法则', '矩阵', '矩阵的概念', '矩阵的运算', '矩阵方程', '逆矩阵', '矩阵的逆', '伴随矩阵', '矩阵的秩', '初等变换', '线性方程组', '线性方程组的解法', '齐次线性方程组', '非齐次线性方程组', '特征值', '特征向量', '高斯消元', '高斯消元法']],
      ['书上没有的知识点', ['多元函数', '多元函数微分学', '多元函数微分', '多元微积分', '多元积分', '偏导数', '偏微分', '偏微分方程', '全微分', '全导数', '方向导数', '梯度', '散度', '旋度', '重积分', '二重积分', '三重积分', '多重积分', '曲线积分', '曲面积分', '对弧长的曲线积分', '对坐标的曲线积分', '对面积的曲面积分', '对坐标的曲面积分', '格林公式', '高斯公式', '斯托克斯公式', '斯托克斯', '空间解析几何', '空间直角坐标系', '空间曲线', '空间直线', '空间平面', '平面束', '两平面的夹角', '平面夹角', '两直线夹角', '直线与平面的夹角', '点法式方程', '截距式方程', '平面的一般方程', '旋转曲面', '柱面', '二次曲面', '球面', '锥面', '空间向量', '数量积', '向量积', '混合积', '点积', '叉积', '外积', '向量的夹角', '向量夹角', '微分中值定理', '中值定理', '罗尔定理', '罗尔', '拉格朗日中值定理', '拉格朗日', '柯西中值定理', '柯西', '夹逼准则', '海涅定理', '斯托茨定理', '斯托茨', '点火公式', '华里士', '定积分的近似计算', '定积分近似', '定积分近似计算', '欧拉方程', '反常积分收敛性判别法', '反常积分收敛性判别', '反常积分判敛', '广义积分判敛', '判敛尺度', '拉普拉斯方程']]
    ];
    const list = [];
    groups.forEach(function (g) {
      g[1].forEach(function (term) {
        const norm = normalizeUploadText(term);
        if (!norm) return;
        list.push({ term: norm, label: term, chapter: g[0], weight: Math.min(6, Math.max(2, norm.length)) });
      });
    });
    list.sort(function (a, b) { return b.term.length - a.term.length; });
    return list;
  })();
  const UPLOAD_NOTE_TITLE_RULES = (function () {
    const seen = {};
    const list = [];
    (DATA.notes || []).forEach(function (n) {
      const norm = normalizeUploadText(n.title);
      if (!norm || norm.length < 2 || !uploadAllowedChapter(n.chapter)) return;
      const key = n.chapter + '\n' + norm;
      if (seen[key]) return;
      seen[key] = true;
      list.push({ term: norm, label: n.title, chapter: n.chapter, weight: Math.min(6, Math.max(2, norm.length)) });
    });
    list.sort(function (a, b) { return b.term.length - a.term.length; });
    return list;
  })();
  function collectUploadChapterScores(text, rules) {
    let work = text;
    const scores = {}, reasons = {};
    rules.forEach(function (r) {
      if (work.indexOf(r.term) < 0) return;
      work = work.split(r.term).join(' ');
      scores[r.chapter] = (scores[r.chapter] || 0) + r.weight;
      if (!reasons[r.chapter]) reasons[r.chapter] = [];
      if (reasons[r.chapter].indexOf(r.label) < 0) reasons[r.chapter].push(r.label);
    });
    return { scores: scores, reasons: reasons };
  }
  function autoMatchUploadChapter(opts) {
    const o = opts || {};
    const kp = o.kpId && noteById[o.kpId] ? noteById[o.kpId] : null;
    if (kp && uploadAllowedChapter(kp.chapter)) {
      return { chapter: kp.chapter, score: 99, reasons: ['关联知识点“' + kp.title + '”'] };
    }
    const text = normalizeUploadText([o.title || '', (o.tags || []).join(' '), o.thought || ''].join(' '));
    if (!text) return { chapter: '', score: 0, reasons: [] };
    const kw = collectUploadChapterScores(text, UPLOAD_CHAPTER_RULES);
    const nt = collectUploadChapterScores(text, UPLOAD_NOTE_TITLE_RULES);
    const scores = {}, reasons = {};
    [kw, nt].forEach(function (res) {
      Object.keys(res.scores).forEach(function (ch) {
        scores[ch] = (scores[ch] || 0) + res.scores[ch];
        reasons[ch] = (reasons[ch] || []).concat(res.reasons[ch] || []);
      });
    });
    const ranked = Object.keys(scores).map(function (ch) {
      return { chapter: ch, score: scores[ch], reasons: reasons[ch] || [] };
    }).sort(function (a, b) { return b.score - a.score; });
    if (!ranked.length) return { chapter: '', score: 0, reasons: [] };
    const top = ranked[0];
    const second = ranked[1];
    if (top.score < 2 || (second && top.score <= second.score)) return { chapter: '', score: 0, reasons: [] };
    return { chapter: top.chapter, score: top.score, reasons: top.reasons.slice(0, 4) };
  }
  function sanitizeUploadImages(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    list.forEach(function (im) {
      if (!im || typeof im !== 'object') return;
      const url = typeof im.dataUrl === 'string' ? im.dataUrl : (typeof im.src === 'string' ? im.src : '');
      if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(url)) return;
      if (url.length > UPLOAD_IMAGE_MAX_CHARS) return;
      out.push({
        dataUrl: url,
        name: String(im.name || '图片').slice(0, 80),
        width: Math.max(0, Number(im.width) || 0),
        height: Math.max(0, Number(im.height) || 0)
      });
    });
    return out.slice(0, UPLOAD_MAX_IMAGES);
  }
  function sanitizeUploadItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const title = String(raw.title == null ? '' : raw.title).trim().slice(0, 100);
    const thought = String(raw.thought == null ? '' : raw.thought).slice(0, 20000);
    const q = sanitizeUploadImages(raw.questionImages);
    const a = sanitizeUploadImages(raw.answerImages);
    if (!title && !thought.trim() && !q.length && !a.length) return null;
    let kpId = (typeof raw.kpId === 'string' && noteById[raw.kpId]) ? raw.kpId : '';
    let chapter = uploadAllowedChapter(String(raw.chapter == null ? '' : raw.chapter));
    if (!chapter && kpId) chapter = uploadAllowedChapter(String(noteById[kpId].chapter || ''));
    const tags = [];
    splitUploadTags(raw.tags).forEach(function (t) {
      t = String(t == null ? '' : t).trim().slice(0, 24);
      if (t && tags.indexOf(t) < 0 && tags.length < 12) tags.push(t);
    });
    const created = Number(raw.createdAt) || Date.now();
    const id = (typeof raw.id === 'string' && /^[A-Za-z0-9_-]{6,80}$/.test(raw.id)) ? raw.id : newUploadId();
    return {
      id: id, title: title || '未命名错题', chapter: chapter, kpId: kpId, kpTitle: kpId ? noteTitle(kpId) : '',
      tags: tags, thought: thought, questionImages: q, answerImages: a,
      createdAt: created, updatedAt: Number(raw.updatedAt) || created
    };
  }
  function sortUploadItems(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); }
  // 把本地上传题转换为“主题库”可用的伪题目对象，便于列表、筛选、搜索和目录统一展示
  function uploadsAsQuestions() {
    return uploadItems.map(function (it) {
      return {
        id: 'upload:' + it.id,
        uploadId: it.id,
        isUpload: true,
        title: it.title || '未命名错题',
        chapter: it.chapter || '未分类',
        type: '上传题',
        difficulty: '我的上传',
        difficulty_level: 5,
        score: 0,
        tags: it.tags || [],
        kps: (it.kpId && noteById[it.kpId]) ? [it.kpId] : [],
        question_html: '',
        answer_html: '',
        rule: '',
        upload: it
      };
    });
  }
  function bankTotalQuestions() { return questions.length + uploadItems.length; }
  function bankTotalTypes() { return (DATA.stats.types || []).length + (uploadItems.length ? 1 : 0); }
  function uploadErrText(err) {
    const s = String((err && err.message) || err || '');
    if (/quota|quotaexceeded|disk|空间/i.test(s)) return '浏览器本地存储空间不足，请删除旧的上传题或减少图片后重试';
    return s || '浏览器本地存储不可用';
  }
  function ensureUploadsLoaded() {
    if (uploadsLoaded) return Promise.resolve(uploadItems);
    if (uploadsLoadPromise) return uploadsLoadPromise;
    uploadsLoadPromise = STORAGE.uploads.getAll().then(function (list) {
      uploadItems = list.map(sanitizeUploadItem).filter(Boolean).sort(sortUploadItems);
      uploadsError = '';
      uploadsLoaded = true;
      uploadsLoadPromise = null;
      return uploadItems;
    }).catch(function (err) {
      uploadItems = [];
      uploadsError = uploadErrText(err);
      uploadsLoaded = true;
      uploadsLoadPromise = null;
      return uploadItems;
    });
    return uploadsLoadPromise;
  }
  function compressUploadFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//i.test(file.type || '')) { reject(new Error('请选择图片文件')); return; }
      if (file.size > 30 * 1024 * 1024) { reject(new Error('图片超过 30MB，请压缩后再上传')); return; }
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('读取图片失败')); };
      reader.onload = function () {
        const img = new Image();
        img.onerror = function () { reject(new Error('浏览器无法识别该图片格式，请换 JPG / PNG / WebP 或截图后上传')); };
        img.onload = function () {
          try {
            let w = img.naturalWidth || img.width || 0;
            let h = img.naturalHeight || img.height || 0;
            if (!w || !h) throw new Error('图片尺寸无效');
            const scale = Math.min(1, UPLOAD_MAX_DIM / Math.max(w, h));
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('图片压缩失败');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            if (dataUrl.length > 900 * 1024) dataUrl = canvas.toDataURL('image/jpeg', 0.68);
            if (dataUrl.length > UPLOAD_IMAGE_MAX_CHARS) dataUrl = canvas.toDataURL('image/jpeg', 0.5);
            if (dataUrl.length > UPLOAD_IMAGE_MAX_CHARS) throw new Error('图片压缩后仍然过大，请裁剪或换一张图片');
            resolve({ dataUrl: dataUrl, name: String(file.name || '图片').slice(0, 80), width: w, height: h });
          } catch (e) { reject(e); }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }
  function handleUploadFiles(kind, input) {
    const files = Array.prototype.slice.call(input.files || []);
    if (!files.length) return;
    const targetList = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
    const room = UPLOAD_MAX_IMAGES - targetList.length;
    if (room <= 0) { setUploadStatus(kind, '每类最多上传 ' + UPLOAD_MAX_IMAGES + ' 张图片'); input.value = ''; return; }
    const take = files.slice(0, room);
    const draftRef = uploadDraft;
    let idx = 0, failed = 0, lastError = '';
    function finish() {
      input.value = '';
      if (draftRef !== uploadDraft) return;
      if (!failed) setUploadStatus(kind, '已添加 ' + take.length + ' 张（已压缩）');
      else setUploadStatus(kind, '已添加 ' + (take.length - failed) + ' 张，失败 ' + failed + ' 张' + (lastError ? '：' + lastError : ''));
      renderUploadImagePreviews();
      updateUploadImageRequireHint();
    }
    function next() {
      if (draftRef !== uploadDraft) return;
      if (idx >= take.length) { finish(); return; }
      const f = take[idx++];
      setUploadStatus(kind, '正在压缩图片 ' + idx + ' / ' + take.length + '…');
      compressUploadFile(f).then(function (img) {
        if (draftRef !== uploadDraft) return;
        const list = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
        if (list.length < UPLOAD_MAX_IMAGES) list.push(img);
        next();
      }).catch(function (err) {
        failed += 1;
        lastError = uploadErrText(err);
        next();
      });
    }
    next();
  }
  function setUploadStatus(kind, text) {
    const el = document.getElementById(kind === 'answer' ? 'up-a-status' : 'up-q-status');
    if (el) el.textContent = text || '';
  }
  function uploadImagePreviewsHtml(list, kind) {
    if (!list || !list.length) return '<span class="upload-hint-inline">还没有图片</span>';
    return list.map(function (im, i) {
      return '<span class="upload-preview"><img src="' + escapeHtml(im.dataUrl) + '" alt="已选图片 ' + (i + 1) + '"><button type="button" class="upload-preview-remove" data-upload-remove="' + kind + ':' + i + '" aria-label="移除图片 ' + (i + 1) + '">×</button></span>';
    }).join('');
  }
  function renderUploadImagePreviews() {
    const qEl = document.getElementById('up-q-previews');
    const aEl = document.getElementById('up-a-previews');
    if (qEl) qEl.innerHTML = uploadImagePreviewsHtml(uploadDraft.questionImages, 'question');
    if (aEl) aEl.innerHTML = uploadImagePreviewsHtml(uploadDraft.answerImages, 'answer');
  }
  function removeUploadImage(kind, idx) {
    const list = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
    if (!list || idx < 0 || idx >= list.length) return;
    list.splice(idx, 1);
    renderUploadImagePreviews();
    updateUploadImageRequireHint();
    setUploadStatus(kind, '已移除图片');
  }
  function uploadChapterOptionsHtml(selected) {
    const chapters = DATA.stats.chapters || [];
    return '<option value="">未分类</option>' + chapters.map(function (c) {
      return '<option value="' + escapeHtml(c.name) + '"' + (selected === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
    }).join('');
  }
  function uploadChapterFilterOptionsHtml(selected) {
    const chapters = DATA.stats.chapters || [];
    return chapters.map(function (c) {
      return '<option value="' + escapeHtml(c.name) + '"' + (selected === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
    }).join('') + '<option value="__none__"' + (selected === '__none__' ? ' selected' : '') + '>未分类</option>';
  }
  function uploadKpOptionsHtml(chapter, selectedKp) {
    const list = notes.filter(function (n) { return !chapter || n.chapter === chapter; }).slice();
    list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'zh-Hans-CN'); });
    return '<option value="">不关联知识点</option>' + list.map(function (n) {
      return '<option value="' + escapeHtml(n.id) + '"' + (selectedKp === n.id ? ' selected' : '') + '>' + escapeHtml(n.title) + '</option>';
    }).join('');
  }
  function uploadImagePickerHtml(kind, label, list) {
    const inputId = kind === 'question' ? 'up-q-files' : 'up-a-files';
    const statusId = kind === 'question' ? 'up-q-status' : 'up-a-status';
    const previewId = kind === 'question' ? 'up-q-previews' : 'up-a-previews';
    return '<div class="upload-field upload-image-field"><span>' + escapeHtml(label) + ' <em>（最多 ' + UPLOAD_MAX_IMAGES + ' 张，自动压缩）</em></span>' +
      '<div class="upload-picker"><label class="btn upload-file-btn" for="' + inputId + '">＋ 选择图片</label><input id="' + inputId + '" class="upload-file-input" type="file" accept="image/*" multiple>' +
      '<span class="upload-status" id="' + statusId + '"></span></div>' +
      '<div class="upload-previews" id="' + previewId + '">' + uploadImagePreviewsHtml(list, kind) + '</div>' +
    '</div>';
  }
  function setUploadFormStatus(text, kind) {
    const el = document.getElementById('up-form-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'upload-form-status' + (kind ? ' ' + kind : '');
  }
  function uploadTitleText() {
    const t = String((uploadDraft && uploadDraft.title) || '').trim();
    return t === '未命名错题' ? '' : t;
  }
  function uploadDraftHasText() {
    return !!(uploadTitleText() || String((uploadDraft && uploadDraft.thought) || '').trim());
  }
  function uploadDraftHasImages() {
    return !!(uploadDraft && (((uploadDraft.questionImages || []).length) || ((uploadDraft.answerImages || []).length)));
  }
  function updateUploadImageRequireHint() {
    if (!uploadFormActive) return;
    const hasImages = uploadDraftHasImages();
    const hasText = uploadDraftHasText();
    const saveBtn = document.getElementById('up-save');
    if (saveBtn) saveBtn.disabled = hasImages && !hasText;
    const el = document.getElementById('up-image-require');
    if (!el) return;
    el.hidden = !hasImages;
    if (!hasImages) return;
    el.className = 'upload-require-hint ' + (hasText ? 'ok' : 'bad');
    el.textContent = hasText
      ? '已上传图片：已填写' + (uploadTitleText() ? '题目标题' : '我的思路') + '，保存时会用来自动匹配章节。'
      : '已上传图片：请至少填写「题目标题」或「我的思路」，否则不能保存（图片本身不参与文字匹配）。';
  }
  function uploadNotFoundHtml(msg) {
    return '<div class="empty-state"><strong>' + escapeHtml(msg) + '</strong><p>回到“我的上传题”查看其他记录。</p><a class="btn primary" href="#/uploads">返回我的上传题</a></div>';
  }
  function renderUploadFormBody(editing) {
    uploadFormActive = true;
    app.innerHTML = hero('上传不会的题 · 个人错题本', editing ? '编辑上传题' : '上传不会的题', '把题目和答案拍照上传，写下自己的思路；保存后会从现有题库里推荐相似题、相关知识点和同类题型规律。数据只保存在当前浏览器。') +
      '<section class="detail upload-form-page">' +
        '<a class="back-link" href="' + (editing ? '#/upload/' + encodeURIComponent(uploadEditingId) : '#/uploads') + '">← 返回</a>' +
        '<form id="upload-form" class="upload-form" autocomplete="off">' +
          '<label class="upload-field"><span>题目标题 <em>（标题和思路至少填一项）</em></span><input id="up-title" type="text" maxlength="100" placeholder="例如：用等价无穷小求极限" value="' + escapeHtml(uploadDraft.title) + '"></label>' +
          '<div class="upload-form-row">' +
            '<div class="upload-field upload-chapter-field"><span>所属章节</span><div class="upload-chapter-row"><select id="up-chapter">' + uploadChapterOptionsHtml(uploadDraft.chapter) + '</select><button type="button" class="btn" id="up-auto-chapter">自动匹配章节</button></div><div class="upload-match-hint" id="up-match-hint" aria-live="polite"></div></div>' +
            '<label class="upload-field"><span>关联知识点</span><select id="up-kp">' + uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId) + '</select></label>' +
          '</div>' +
          '<label class="upload-field"><span>标签 <em>（用逗号或空格分隔）</em></span><input id="up-tags" type="text" maxlength="200" placeholder="例如：极限, 等价无穷小, 计算" value="' + escapeHtml(uploadDraft.tagsText) + '"></label>' +
          '<div class="upload-form-row">' +
            uploadImagePickerHtml('question', '题目图片', uploadDraft.questionImages) +
            uploadImagePickerHtml('answer', '答案 / 解析图片', uploadDraft.answerImages) +
          '</div>' +
          '<div class="upload-require-hint" id="up-image-require" hidden aria-live="polite"></div>' +
          '<label class="upload-field"><span>我的思路 <em>（标题和思路至少填一项；上传图片时用标题/思路自动匹配章节）</em></span><textarea id="up-thought" rows="7" maxlength="20000" placeholder="先写自己的解题思路，再上传答案图片或补充文字…">' + escapeHtml(uploadDraft.thought) + '</textarea></label>' +
          '<div class="upload-form-actions">' +
            '<button type="button" class="btn primary" id="up-save">保存到我的上传题</button>' +
            '<a class="btn" href="' + (editing ? '#/upload/' + encodeURIComponent(uploadEditingId) : '#/uploads') + '">取消</a>' +
            '<span class="upload-form-status" id="up-form-status" aria-live="polite"></span>' +
          '</div>' +
        '</form>' +
      '</section>';
    window.scrollTo(0, 0);
  }
  function renderUploadFormView(editingId) {
    if (!uploadsLoaded) {
      app.innerHTML = '<div class="empty-state"><strong>正在读取我的上传题…</strong></div>';
      ensureUploadsLoaded().then(function () {
        const r = parseRoute();
        if (r.name === 'uploadNew' || r.name === 'uploadEdit') render();
      });
      return;
    }
    let item = null;
    if (editingId) {
      item = uploadItems.find(function (it) { return it.id === editingId; });
      if (!item) { uploadFormActive = false; app.innerHTML = uploadNotFoundHtml('要编辑的上传题不存在'); return; }
    }
    uploadEditingId = item ? item.id : '';
    uploadDraft = item ? {
      title: item.title === '未命名错题' ? '' : (item.title || ''), chapter: item.chapter || '', kpId: item.kpId || '',
      tagsText: (item.tags || []).join('，'), thought: item.thought || '',
      questionImages: (item.questionImages || []).slice(0, UPLOAD_MAX_IMAGES),
      answerImages: (item.answerImages || []).slice(0, UPLOAD_MAX_IMAGES)
    } : emptyUploadDraft();
    uploadChapterTouched = !!(item && item.chapter);
    renderUploadFormBody(!!item);
    updateUploadAutoHint();
    updateUploadImageRequireHint();
  }
  function uploadMatchForDraft(overrideKp) {
    return autoMatchUploadChapter({
      title: uploadDraft.title,
      thought: uploadDraft.thought,
      tags: splitUploadTags(uploadDraft.tagsText),
      kpId: overrideKp === undefined ? uploadDraft.kpId : overrideKp
    });
  }
  function updateUploadAutoHint() {
    if (!uploadFormActive) return;
    const hint = document.getElementById('up-match-hint');
    if (!hint) return;
    const res = uploadMatchForDraft();
    if (!res.chapter) {
      hint.innerHTML = uploadDraft.chapter ? '当前章节：<strong>' + escapeHtml(uploadDraft.chapter) + '</strong>（自动匹配不明显，可手动确认）' : '暂未匹配到明显章节，可手动选择；不选会归入“未分类”。';
      return;
    }
    const reason = res.reasons && res.reasons.length ? '（' + escapeHtml(res.reasons.join('、')) + '）' : '';
    if (uploadDraft.chapter && uploadDraft.chapter !== res.chapter) {
      hint.innerHTML = '自动建议：<strong>' + escapeHtml(res.chapter) + '</strong>' + reason + '<button type="button" class="btn upload-apply-match" id="up-apply-match" data-upload-chapter="' + escapeHtml(res.chapter) + '">采用建议</button>';
    } else {
      hint.innerHTML = '已自动匹配：<strong>' + escapeHtml(res.chapter) + '</strong>' + reason;
    }
  }
  function scheduleUploadAutoHint() {
    if (uploadAutoHintTimer) clearTimeout(uploadAutoHintTimer);
    uploadAutoHintTimer = setTimeout(function () { uploadAutoHintTimer = null; applyUploadAutoMatch(false); }, 260);
  }
  function applyUploadAutoMatch(explicit) {
    if (!uploadFormActive) return;
    const res = uploadMatchForDraft();
    if (res.chapter && (explicit || !uploadChapterTouched)) {
      if (uploadDraft.chapter !== res.chapter) {
        uploadDraft.chapter = res.chapter;
        const chSel = document.getElementById('up-chapter');
        if (chSel) chSel.value = uploadDraft.chapter;
        const kpSel = document.getElementById('up-kp');
        if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
      }
      if (explicit) uploadChapterTouched = true;
    } else if (!res.chapter && !uploadChapterTouched && uploadDraft.chapter) {
      uploadDraft.chapter = '';
      const chSel = document.getElementById('up-chapter');
      if (chSel) chSel.value = '';
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
    }
    updateUploadAutoHint();
  }
  function saveUploadForm() {
    if (!uploadFormActive) return;
    const draft = uploadDraft;
    if (!uploadDraftHasText()) {
      setUploadFormStatus(uploadDraftHasImages() ? '已上传图片：请至少填写题目标题或我的思路，用于自动匹配章节' : '请至少填写题目标题或我的思路', 'bad');
      const focusEl = document.getElementById('up-title');
      if (focusEl) focusEl.focus();
      return;
    }
    if (!uploadAllowedChapter(draft.chapter) && !uploadChapterTouched) {
      const auto = uploadMatchForDraft();
      if (auto.chapter) draft.chapter = auto.chapter;
    }
    const existing = uploadEditingId ? uploadItems.find(function (it) { return it.id === uploadEditingId; }) : null;
    const item = sanitizeUploadItem({
      id: existing ? existing.id : undefined,
      title: draft.title, chapter: draft.chapter, kpId: draft.kpId,
      tags: splitUploadTags(draft.tagsText), thought: draft.thought,
      questionImages: draft.questionImages, answerImages: draft.answerImages,
      createdAt: existing ? existing.createdAt : Date.now(), updatedAt: Date.now()
    });
    if (!item) { setUploadFormStatus('请至少填写题目标题或我的思路', 'bad'); return; }
    setUploadFormStatus('正在保存到本机…');
    STORAGE.uploads.putMany([item]).then(function () {
      if (uploadsError) uploadsError = '';
      const idx = uploadItems.findIndex(function (it) { return it.id === item.id; });
      if (idx >= 0) uploadItems[idx] = item; else uploadItems.push(item);
      uploadItems.sort(sortUploadItems);
      uploadFormActive = false;
      const target = '#/upload/' + encodeURIComponent(item.id);
      if (location.hash === target) render(); else location.hash = target;
    }).catch(function (err) {
      setUploadFormStatus('保存失败：' + uploadErrText(err), 'bad');
    });
  }
  function formatUploadTime(ts) {
    const d = new Date(Number(ts) || 0);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function uploadCardHtml(it, opts) {
    const inBank = !!(opts && opts.inBank);
    const imgs = [];
    (it.questionImages || []).forEach(function (im) { imgs.push({ im: im, label: '题目' }); });
    (it.answerImages || []).forEach(function (im) { imgs.push({ im: im, label: '答案' }); });
    const thumbs = imgs.slice(0, 3).map(function (x) {
      return '<span class="upload-thumb" title="' + x.label + '图片"><img src="' + escapeHtml(x.im.dataUrl) + '" alt="上传图片"></span>';
    }).join('');
    const tags = (it.tags || []).slice(0, 8).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join('');
    const thought = String(it.thought || '').replace(/\s+/g, ' ').trim();
    return '<article class="upload-card">' +
      '<div class="upload-card-main">' +
        '<div class="upload-card-meta">' + (inBank ? '<span class="badge type upload-my-badge">我的上传</span>' : '') + '<span class="badge chapter">' + escapeHtml(it.chapter || '未分类') + '</span>' + (it.kpId ? '<span class="badge type">' + escapeHtml(noteTitle(it.kpId)) + '</span>' : '') + '<span class="upload-time">' + escapeHtml(formatUploadTime(it.updatedAt)) + '</span></div>' +
        '<h3 class="upload-card-title"><a href="#/upload/' + encodeURIComponent(it.id) + '">' + escapeHtml(it.title || '未命名错题') + '</a></h3>' +
        (thought ? '<p class="upload-card-thought">' + escapeHtml(thought.slice(0, 120)) + (thought.length > 120 ? '…' : '') + '</p>' : '<p class="upload-card-thought upload-thought-empty">还没有写思路</p>') +
        (tags ? '<div class="upload-card-tags">' + tags + '</div>' : '') +
      '</div>' +
      '<div class="upload-card-side">' +
        (thumbs ? '<div class="upload-thumb-strip">' + thumbs + (imgs.length > 3 ? '<span class="upload-thumb-more">+' + (imgs.length - 3) + '</span>' : '') + '</div>' : '') +
        '<div class="upload-card-actions"><a class="btn primary" href="#/upload/' + encodeURIComponent(it.id) + '">查看与相似题</a><a class="btn" href="#/upload/' + encodeURIComponent(it.id) + '/edit">编辑</a><button type="button" class="btn" data-upload-delete="' + escapeHtml(it.id) + '">删除</button></div>' +
      '</div>' +
    '</article>';
  }
  function updateUploadList() {
    const listEl = document.getElementById('upload-list');
    const bar = document.getElementById('up-result');
    if (!listEl) return;
    const q = uploadListState.search.trim().toLowerCase();
    const chapter = uploadListState.chapter;
    const items = uploadItems.filter(function (it) {
      if (chapter === '__none__') { if (it.chapter) return false; }
      else if (chapter && it.chapter !== chapter) return false;
      if (!q) return true;
      const hay = [it.title, it.chapter, (it.tags || []).join(' '), it.thought, it.kpTitle].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (bar) bar.innerHTML = '共 <strong>' + uploadItems.length + '</strong> 道上传题，当前显示 <strong>' + items.length + '</strong> 道';
    if (!items.length) {
      listEl.innerHTML = '<div class="empty-state"><strong>' + (uploadItems.length ? '没有匹配的上传题' : '还没有上传过不会的题') + '</strong>' + (uploadItems.length ? '换一个关键词或筛选条件试试。' : '点击上方“＋ 上传不会的题”，拍照上传题目和答案，写下自己的思路。') + '</div>';
      return;
    }
    listEl.innerHTML = items.map(uploadCardHtml).join('');
  }
  function autoClassifyUnclassifiedUploads() {
    if (!uploadsLoaded) return;
    const pending = uploadItems.filter(function (it) { return !uploadAllowedChapter(it.chapter); });
    if (!pending.length) {
      uploadListNotice = '没有未分类的上传题需要自动匹配。';
      render();
      return;
    }
    const changed = [];
    pending.forEach(function (it) {
      const match = autoMatchUploadChapter({ title: it.title, thought: it.thought, tags: it.tags, kpId: it.kpId });
      if (!match.chapter) return;
      const kpOk = it.kpId && noteById[it.kpId] && noteById[it.kpId].chapter === match.chapter ? it.kpId : '';
      const next = sanitizeUploadItem(Object.assign({}, it, { chapter: match.chapter, kpId: kpOk, updatedAt: Date.now() }));
      if (next) changed.push(next);
    });
    if (!changed.length) {
      uploadListNotice = '有 ' + pending.length + ' 道未分类题没有匹配到明显章节，请打开编辑手动选择。';
      render();
      return;
    }
    STORAGE.uploads.putMany(changed).then(function () {
      if (uploadsError) uploadsError = '';
      changed.forEach(function (item) {
        const idx = uploadItems.findIndex(function (x) { return x.id === item.id; });
        if (idx >= 0) uploadItems[idx] = item; else uploadItems.push(item);
      });
      uploadItems.sort(sortUploadItems);
      uploadListNotice = '已自动匹配 ' + changed.length + ' 道上传题到章节' + (pending.length > changed.length ? '，还有 ' + (pending.length - changed.length) + ' 道请手动选择' : '') + '。';
      if (parseRoute().name === 'uploads') render();
    }).catch(function (err) {
      uploadListNotice = '自动匹配保存失败：' + uploadErrText(err);
      render();
    });
  }
  function renderUploadsView() {
    if (!uploadsLoaded) {
      app.innerHTML = '<div class="empty-state"><strong>正在读取我的上传题…</strong></div>';
      ensureUploadsLoaded().then(function () {
        if (parseRoute().name === 'uploads') render();
      });
      return;
    }
    const unclassified = uploadItems.filter(function (it) { return !uploadAllowedChapter(it.chapter); }).length;
    app.innerHTML = hero('个人错题本 · 仅保存在当前浏览器', '我的上传题', '把不会的题拍照上传、写下自己的思路，保存后会帮你匹配现有题库里的相似题、相关知识点和同类题型规律。共 ' + uploadItems.length + ' 道上传题。') +
      '<div class="practice-entry"><a class="btn primary" href="#/upload" id="upload-new">＋ 上传不会的题</a><span class="practice-entry-tip">支持题目图片与答案图片，前端自动压缩；数据只保存在本机浏览器，不会上传到服务器</span></div>' +
      (unclassified ? '<div class="upload-match-banner"><span>有 <strong>' + unclassified + '</strong> 道未分类的上传题，可按标题、思路、标签和已有知识点自动匹配章节。</span><button type="button" class="btn" id="up-auto-all">自动匹配未分类题</button></div>' : '') +
      (uploadListNotice ? '<p class="upload-match-notice" id="up-match-notice">' + escapeHtml(uploadListNotice) + '</p>' : '') +
      (uploadsError ? '<p class="upload-error">读取本地上传题失败：' + escapeHtml(uploadsError) + '</p>' : '') +
      '<section class="toolbar" aria-label="上传题筛选"><div class="toolbar-row">' +
        '<div class="search-box"><input id="up-search" type="search" placeholder="搜索我的上传题（标题、思路、标签）…" value="' + escapeHtml(uploadListState.search) + '" aria-label="搜索上传题"></div>' +
        '<select id="up-chapter-filter" aria-label="上传题章节"><option value="">全部章节</option>' + uploadChapterFilterOptionsHtml(uploadListState.chapter) + '</select>' +
        '<button type="button" class="btn" id="up-reset">重置筛选</button>' +
      '</div></section>' +
      '<p class="result-bar" id="up-result"></p>' +
      '<div class="upload-list" id="upload-list"></div>';
    const searchEl = document.getElementById('up-search');
    const chEl = document.getElementById('up-chapter-filter');
    const resetEl = document.getElementById('up-reset');
    if (searchEl) searchEl.addEventListener('input', function () { uploadListState.search = searchEl.value || ''; updateUploadList(); });
    if (chEl) chEl.addEventListener('change', function () { uploadListState.chapter = chEl.value || ''; updateUploadList(); });
    if (resetEl) resetEl.addEventListener('click', function () { uploadListState.search = ''; uploadListState.chapter = ''; render(); });
    updateUploadList();
    uploadListNotice = '';
    window.scrollTo(0, 0);
  }
  function uploadSearchText(q) {
    return [q.title, q.chapter, q.type, (q.tags || []).join(' '), (q.kps || []).map(noteTitle).join(' '), stripTags(q.question_html || '')].join(' ').toLowerCase();
  }
  function similarUploadQuestions(item, limit) {
    const tags = (item.tags || []).map(function (t) { return String(t).toLowerCase(); }).filter(Boolean);
    const titleParts = String(item.title || '').split(/[，。,.；;：:、\s/()（）]+/).map(function (t) { return t.trim(); }).filter(function (t) { return t.length >= 2; });
    const scored = questions.map(function (q) {
      let score = 0;
      if (item.kpId && (q.kps || []).indexOf(item.kpId) >= 0) score += 10;
      if (item.chapter && q.chapter === item.chapter) score += 2;
      const qtext = uploadSearchText(q);
      tags.forEach(function (t) { if (qtext.indexOf(t) >= 0) score += 2; });
      titleParts.forEach(function (t) { if (t.length >= 2 && qtext.indexOf(t.toLowerCase()) >= 0) score += 1; });
      if (item.title && q.title && item.title === q.title) score += 5;
      return { q: q, score: score };
    }).filter(function (x) { return x.score > 0; });
    scored.sort(function (a, b) { return b.score - a.score || (qIndex[a.q.id] || 0) - (qIndex[b.q.id] || 0); });
    return scored.slice(0, limit || 6);
  }
  function renderUploadDetailView(id) {
    if (!uploadsLoaded) {
      app.innerHTML = '<div class="empty-state"><strong>正在读取我的上传题…</strong></div>';
      ensureUploadsLoaded().then(function () {
        const r = parseRoute();
        if (r.name === 'upload' && r.id === id) render();
      });
      return;
    }
    const item = uploadItems.find(function (it) { return it.id === id; });
    if (!item) { app.innerHTML = uploadNotFoundHtml('这条上传题不存在，可能已被删除'); return; }
    const matches = similarUploadQuestions(item, 6);
    const relatedNotes = [];
    if (item.kpId && noteById[item.kpId]) relatedNotes.push(item.kpId);
    matches.forEach(function (m) {
      (m.q.kps || []).forEach(function (nid) {
        if (noteById[nid] && relatedNotes.indexOf(nid) < 0 && relatedNotes.length < 6) relatedNotes.push(nid);
      });
    });
    const relatedRules = [];
    matches.forEach(function (m) {
      if (m.q.rule && ruleById[m.q.rule] && relatedRules.indexOf(m.q.rule) < 0 && relatedRules.length < 4) relatedRules.push(m.q.rule);
    });
    const qImgs = (item.questionImages || []).map(function (im, i) {
      return '<figure class="upload-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="题目图片 ' + (i + 1) + '"><figcaption>题目图片 ' + (i + 1) + '</figcaption></figure>';
    }).join('');
    const aImgs = (item.answerImages || []).map(function (im, i) {
      return '<figure class="upload-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="答案图片 ' + (i + 1) + '"><figcaption>答案图片 ' + (i + 1) + '</figcaption></figure>';
    }).join('');
    const tags = (item.tags || []).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join('');
    const thought = String(item.thought || '');
    const meta = '<span class="badge chapter">' + escapeHtml(item.chapter || '未分类') + '</span>' +
      (item.kpId ? '<span class="badge type">' + escapeHtml(noteTitle(item.kpId)) + '</span>' : '') +
      '<span class="upload-time">保存于 ' + escapeHtml(formatUploadTime(item.updatedAt)) + '</span>' +
      (tags ? '<span class="upload-detail-tags">' + tags + '</span>' : '');
    app.innerHTML = hero('个人错题本 · 仅保存在当前浏览器', item.title || '未命名错题', '记录自己的思路，再从现有题库里找到相似题和相关解法。') +
      '<section class="detail upload-detail-page">' +
        '<div class="upload-detail-nav"><a class="back-link" href="#/uploads">← 返回我的上传题</a><span class="upload-detail-actions"><a class="btn" href="#/upload/' + encodeURIComponent(item.id) + '/edit">编辑</a><button type="button" class="btn" data-upload-delete="' + escapeHtml(item.id) + '">删除</button></span></div>' +
        '<div class="detail-meta upload-detail-meta">' + meta + '</div>' +
        (qImgs ? '<section class="upload-figures"><h2>题目图片</h2><div class="upload-figure-grid">' + qImgs + '</div></section>' : '') +
        (aImgs ? '<section class="upload-figures"><h2>答案 / 解析图片</h2><div class="upload-figure-grid">' + aImgs + '</div></section>' : '') +
        '<section class="upload-thought-box"><h2>我的思路</h2>' + (thought.trim() ? '<p>' + escapeHtml(thought).replace(/\n/g, '<br>') + '</p>' : '<p class="upload-thought-empty">还没有写思路，点击“编辑”补充。</p>') + '</section>' +
        '<section class="upload-recommend"><h2>相似题目与相关解法</h2>' +
          '<p class="related-label">根据章节、关联知识点和标签，从现有 ' + questions.length + ' 道题中自动推荐。</p>' +
          (matches.length ? '<div class="upload-rec-list">' + matches.map(function (m) {
            const q = m.q;
            return '<a class="upload-rec-item" href="#/q/' + encodeURIComponent(q.id) + '"><span class="upload-rec-title">' + escapeHtml(q.title) + '</span><span class="upload-rec-meta">' + escapeHtml(q.chapter) + ' · ' + escapeHtml(q.type) + ' · Lv.' + (Number(q.difficulty_level) || 5) + '</span><span class="upload-rec-arrow">查看题目与解析 →</span></a>';
          }).join('') + '</div>' : '<div class="empty-state"><strong>暂时没有找到相似题</strong>补充章节、关联知识点或标签后再试试。</div>') +
          '<div class="upload-rec-columns">' +
            '<div><h3>相关知识点笔记</h3>' + (relatedNotes.length ? '<div class="upload-link-list">' + relatedNotes.map(function (nid) { return '<a class="kp-tag" href="#/note/' + encodeURIComponent(nid) + '">' + escapeHtml(noteTitle(nid)) + '</a>'; }).join('') + '</div>' : '<p class="upload-empty-inline">暂无相关知识点，可在“编辑”里关联。</p>') + '</div>' +
            '<div><h3>同类题型规律 / 解法思路</h3>' + (relatedRules.length ? '<div class="upload-link-list">' + relatedRules.map(function (rid) { return '<a class="kp-tag" href="#/rule/' + encodeURIComponent(rid) + '">' + escapeHtml(ruleById[rid].title || rid) + '</a>'; }).join('') + '</div>' : '<p class="upload-empty-inline">暂无匹配的同类题型规律。</p>') + '</div>' +
          '</div>' +
        '</section>' +
      '</section>';
    window.scrollTo(0, 0);
  }
  function handleUploadInput(e) {
    if (!uploadFormActive) return;
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'up-title') { uploadDraft.title = t.value; scheduleUploadAutoHint(); updateUploadImageRequireHint(); }
    else if (t.id === 'up-tags') { uploadDraft.tagsText = t.value; scheduleUploadAutoHint(); }
    else if (t.id === 'up-thought') { uploadDraft.thought = t.value; scheduleUploadAutoHint(); updateUploadImageRequireHint(); }
  }
  function handleUploadChange(e) {
    if (!uploadFormActive) return;
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'up-chapter') {
      uploadDraft.chapter = t.value || '';
      uploadChapterTouched = true;
      if (uploadDraft.kpId && noteById[uploadDraft.kpId] && uploadDraft.chapter && noteById[uploadDraft.kpId].chapter !== uploadDraft.chapter) uploadDraft.kpId = '';
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
      updateUploadAutoHint();
    } else if (t.id === 'up-kp') {
      uploadDraft.kpId = t.value || '';
      if (uploadDraft.kpId && noteById[uploadDraft.kpId] && !uploadDraft.chapter) {
        uploadDraft.chapter = uploadDraft.kpId ? (noteById[uploadDraft.kpId].chapter || '') : '';
        uploadChapterTouched = true;
        const chSel = document.getElementById('up-chapter');
        if (chSel) chSel.value = uploadDraft.chapter;
        const kpSel = document.getElementById('up-kp');
        if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
      }
      updateUploadAutoHint();
    } else if (t.id === 'up-q-files') handleUploadFiles('question', t);
    else if (t.id === 'up-a-files') handleUploadFiles('answer', t);
  }
  function handleUploadClick(e) {
    const saveBtn = e.target.closest('#up-save');
    if (saveBtn) {
      e.preventDefault();
      saveUploadForm();
      return true;
    }
    const autoBtn = e.target.closest('#up-auto-chapter');
    if (autoBtn) {
      e.preventDefault();
      applyUploadAutoMatch(true);
      return true;
    }
    const applyBtn = e.target.closest('#up-apply-match');
    if (applyBtn) {
      e.preventDefault();
      const ch = applyBtn.getAttribute('data-upload-chapter') || '';
      if (uploadAllowedChapter(ch)) {
        uploadDraft.chapter = ch;
        uploadChapterTouched = true;
        const chSel = document.getElementById('up-chapter');
        if (chSel) chSel.value = ch;
        const kpSel = document.getElementById('up-kp');
        if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(ch, uploadDraft.kpId);
        updateUploadAutoHint();
      }
      return true;
    }
    const autoAll = e.target.closest('#up-auto-all');
    if (autoAll) {
      e.preventDefault();
      autoClassifyUnclassifiedUploads();
      return true;
    }
    const del = e.target.closest('[data-upload-delete]');
    if (del) {
      e.preventDefault();
      const id = del.getAttribute('data-upload-delete');
      const it = uploadItems.find(function (x) { return x.id === id; });
      if (!it) return true;
      if (!confirm('确定删除“' + (it.title || '未命名错题') + '”吗？图片和思路会一起从当前浏览器删除。')) return true;
      STORAGE.uploads.remove(id).then(function () {
        uploadItems = uploadItems.filter(function (x) { return x.id !== id; });
        const r = parseRoute();
        if (r.name === 'upload' && r.id === id) location.hash = '#/uploads';
        else render();
      }).catch(function (err) { alert('删除失败：' + uploadErrText(err)); });
      return true;
    }
    const rm = e.target.closest('[data-upload-remove]');
    if (rm) {
      e.preventDefault();
      const spec = (rm.getAttribute('data-upload-remove') || '').split(':');
      removeUploadImage(spec[0], parseInt(spec[1], 10));
      return true;
    }
    return false;
  }

  // ---------- 收藏 / 稍后再做 ----------
  function renderFavsView() {
    const all = favSet.map(function (id) { return qById[id]; }).filter(Boolean).reverse();
    app.innerHTML = hero('收藏 / 稍后再做', '我的收藏', all.length
      ? '已收藏 ' + all.length + ' 道题，随时可以回来集中练习；在题目卡片底部点击“☆ 收藏”即可添加。'
      : '还没有收藏题目。在任意题目卡片底部点击“☆ 收藏”，把想稍后再做的题目集中到这里。') +
      '<section class="toolbar" aria-label="收藏筛选">' +
        '<div class="toolbar-row">' +
          '<div class="search-box"><input id="fav-search" type="search" placeholder="搜索收藏的题目…" value="' + escapeHtml(favState.search) + '" aria-label="搜索收藏"></div>' +
          '<button type="button" class="btn" id="fav-reset">重置搜索</button>' +
        '</div>' +
      '</section>' +
      '<p class="result-bar" id="fav-result"></p>' +
      '<div class="q-list" id="fav-list"></div>';
    const search = document.getElementById('fav-search');
    if (search) {
      search.addEventListener('input', function () {
        favState.search = search.value || '';
        if (favState.search.trim()) ensureSearchIndexLoaded();
        updateFavList();
      });
      search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
    }
    const reset = document.getElementById('fav-reset');
    if (reset) reset.addEventListener('click', function () {
      favState.search = '';
      if (search) search.value = '';
      updateFavList();
    });
    updateFavList();
  }

  function updateFavList() {
    const list = document.getElementById('fav-list');
    const bar = document.getElementById('fav-result');
    if (!list) return;
    const all = favSet.map(function (id) { return qById[id]; }).filter(Boolean).reverse();
    const s = favState.search.trim().toLowerCase();
    const items = all.filter(function (q) {
      if (!s) return true;
      const kpNames = (q.kps || []).map(noteTitle).join(' ');
      const hay = [q.title, q.chapter, q.type, q.difficulty, (q.tags || []).join(' '), kpNames, stripTags(q.question_html), searchExtra('questions', q.id)].join(' ').toLowerCase();
      return hay.indexOf(s) >= 0;
    });
    if (bar) bar.innerHTML = '共收藏 <strong>' + all.length + '</strong> 道题，当前显示 <strong>' + items.length + '</strong> 道';
    if (!items.length) {
      list.innerHTML = '<div class="empty-state"><strong>' + (all.length ? '没有匹配的收藏题目' : '还没有收藏题目') + '</strong>' +
        (all.length ? '换一个关键词试试。' : '去题库里看到想稍后再做的题，点一下“☆ 收藏”就会出现在这里。') + '</div>';
      return;
    }
    list.innerHTML = items.map(function (q) { return questionCard(q, { open: false }); }).join('');
    bindAnswerDetails(list);
    typesetMath(list, true);
  }

  // ---------- 错题重练 ----------
  let wrongPractice = null;
  function shuffleList(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function startWrongPractice() {
    wrongPractice = { ids: shuffleList(wrongSet), index: 0, result: null, revealed: false, removed: false, correctCount: 0, wrongCount: 0, log: [] };
  }
  function renderWrongPractice() {
    if (!wrongPractice) startWrongPractice();
    const st = wrongPractice;
    const total = st.ids.length;
    if (!total) {
      app.innerHTML = '<div class="detail"><a class="back-link" href="#/wrong">← 返回错题集</a>' +
        '<div class="empty-state"><strong>错题集还是空的</strong>做题或模拟考试中答错的题目会自动加入错题集，再来重新练吧。</div></div>';
      return;
    }
    if (st.index >= total) {
      app.innerHTML = hero('错题重练', '本次错题重练完成', '共练 ' + total + ' 题，答对 ' + st.correctCount + ' 题，答错 ' + st.wrongCount + ' 题；错题集剩余 ' + wrongSet.length + ' 道。') +
        '<div class="practice-entry"><button type="button" class="btn primary" id="practice-restart">再练一遍</button><a class="btn" href="#/wrong">返回错题集</a><a class="btn" href="#/questions">返回题库</a></div>';
      const restart = document.getElementById('practice-restart');
      if (restart) restart.addEventListener('click', function () { wrongPractice = null; render(); });
      return;
    }
    const q = qById[st.ids[st.index]];
    if (!q) { st.index += 1; renderWrongPractice(); return; }
    const choice = q.type === '选择题';
    if ((st.result || st.revealed) && q.answer_html == null) {
      ensureAnswersLoaded().then(function () { if (parseRoute().name === 'wrongPractice') render(); });
    }
    const correct = st.result === 'correct';
    const answered = !!st.result;
    let html = hero('错题重练', '把错题重新做一遍', '第 ' + (st.index + 1) + ' / ' + total + ' 题；做完后会自动记录进度，答对后可以将该题移出错题集。') +
      '<div class="detail practice-card">' +
        '<a class="back-link" href="#/wrong">← 返回错题集</a>' +
        '<div class="practice-progress">第 ' + (st.index + 1) + ' / ' + total + ' 题</div>' +
        '<h1 class="detail-title">' + escapeHtml(q.title) + '</h1>' +
        '<div class="detail-meta">' +
          '<span class="badge chapter">' + escapeHtml(q.chapter) + '</span>' +
          '<span class="badge type">' + escapeHtml(q.type) + '</span>' +
          difficultyBadge(q) +
          '<span class="badge score">' + (Number(q.score) || 0) + ' 分</span>' +
        '</div>' +
        '<div class="practice-question q-body">' + (q.question_html || '') + '</div>';
    if (choice && !st.result) {
      html += '<div class="practice-options">' + ['A','B','C','D'].map(function (opt) {
        return '<button type="button" class="practice-option" data-practice-choice="' + opt + '">' + opt + '</button>';
      }).join('') + '</div>';
    }
    if (choice && st.result) {
      html += '<div class="practice-feedback ' + (correct ? 'ok' : 'bad') + '">你的答案：' + escapeHtml(st.selected || '未作答') + '，正确答案：' + escapeHtml(choiceCorrect(q)) + ' · ' + (correct ? '✓ 答对了' : '✗ 答错了') + '</div>';
    }
    if (!choice && !st.revealed) {
      html += '<div class="practice-entry"><button type="button" class="btn primary" id="practice-reveal">查看参考答案</button><span class="practice-entry-tip">先自己完整做一遍，再对照答案与解析自评</span></div>';
    }
    if (st.revealed || st.result) {
      if (q.answer_html == null) {
        html += '<div class="answer-loading">正在加载答案与解析…</div>';
      } else {
        html += '<div class="practice-answer" id="practice-answer">' + answerBlocksHtml(q) + '</div>';
      }
    }
    if (!choice && st.revealed && !st.result) {
      html += '<div class="practice-self"><span>对照参考答案自评：</span><button type="button" class="btn primary" data-practice-self="correct">✓ 我做对了</button><button type="button" class="btn" data-practice-self="wrong">✗ 我做错了</button></div>';
    }
    if (answered) {
      html += '<div class="practice-actions">' +
        (correct && isWrong(q.id) ? '<button type="button" class="btn primary" id="practice-remove-wrong">✓ 答对了，移出错题集</button>' : '') +
        '<button type="button" class="btn primary" id="practice-next">' + (st.index + 1 >= total ? '完成重练' : '下一题 →') + '</button>' +
      '</div>';
    }
    html += '</div>';
    app.innerHTML = html;
    typesetMath(app);

    app.querySelectorAll('[data-practice-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.result) return;
        const val = btn.getAttribute('data-practice-choice');
        st.selected = val;
        const ok = val === choiceCorrect(q);
        st.result = ok ? 'correct' : 'wrong';
        st.revealed = true;
        if (ok) st.correctCount += 1; else {
          st.wrongCount += 1;
          if (!isWrong(q.id)) { wrongSet.push(q.id); saveWrongSet(); }
        }
        st.log.push({ id: q.id, ok: ok });
        recordQuestionResult(q.id, ok);
        render();
      });
    });
    const reveal = document.getElementById('practice-reveal');
    if (reveal) reveal.addEventListener('click', function () {
      st.revealed = true;
      render();
    });
    app.querySelectorAll('[data-practice-self]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (st.result) return;
        const ok = btn.getAttribute('data-practice-self') === 'correct';
        st.result = ok ? 'correct' : 'wrong';
        if (ok) st.correctCount += 1; else {
          st.wrongCount += 1;
          if (!isWrong(q.id)) { wrongSet.push(q.id); saveWrongSet(); }
        }
        st.log.push({ id: q.id, ok: ok });
        recordQuestionResult(q.id, ok);
        render();
      });
    });
    const removeWrong = document.getElementById('practice-remove-wrong');
    if (removeWrong) removeWrong.addEventListener('click', function () {
      if (isWrong(q.id)) toggleWrong(q.id);
    });
    const next = document.getElementById('practice-next');
    if (next) next.addEventListener('click', function () {
      st.index += 1;
      st.result = null;
      st.revealed = false;
      st.selected = '';
      st.removed = false;
      render();
    });
  }

  // ---------- 随机练习 / 章节小测 ----------
  const quizState = { chapter: '', count: 6, ids: [] };
  function loadQuizSet() {
    const pool = questions.filter(function (q) { return !quizState.chapter || q.chapter === quizState.chapter; });
    const copy = pool.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = copy[i]; copy[i] = copy[j]; copy[j] = t;
    }
    quizState.ids = copy.slice(0, Math.min(quizState.count, copy.length)).map(function (q) { return q.id; });
    renderQuizList();
  }
  function renderQuizList() {
    const list = document.getElementById('quiz-list');
    const bar = document.getElementById('quiz-result');
    if (!list) return;
    const qs = quizState.ids.map(function (id) { return qById[id]; }).filter(Boolean);
    if (bar) {
      bar.innerHTML = '本次随机抽到 <strong>' + qs.length + '</strong> 道题' +
        (quizState.chapter ? '（' + escapeHtml(quizState.chapter) + '）' : '（全部章节）') +
        ' · 可直接展开答案，在题卡底部标记「会了 / 不太熟 / 不会」';
    }
    if (!qs.length) {
      list.innerHTML = '<div class="empty-state"><strong>该章节暂无题目</strong>请换一个章节试试。</div>';
      return;
    }
    list.innerHTML = qs.map(function (q) { return questionCard(q, { open: false }); }).join('');
    bindAnswerDetails(list);
    typesetMath(list, true);
  }
  function renderQuizView() {
    const chapters = DATA.stats.chapters || [];
    const chOpts = '<option value="">全部章节</option>' + chapters.map(function (c) {
      return '<option value="' + escapeHtml(c.name) + '"' + (quizState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '（' + c.count + ' 题）</option>';
    }).join('');
    const countOpts = [5, 6, 8, 10].map(function (n) {
      return '<option value="' + n + '"' + (quizState.count === n ? ' selected' : '') + '>' + n + ' 题</option>';
    }).join('');
    app.innerHTML = hero('随机练习 · 章节小测', '随机练习 / 章节小测', '不用正式组卷：选好章节后直接开始 5–10 题随机练习，点击某题即可查看答案与解析，并在题卡底部标记掌握程度。') +
      '<section class="toolbar quiz-toolbar" aria-label="随机练习设置"><div class="toolbar-row">' +
        '<label class="quiz-field">练习章节 <select id="quiz-chapter">' + chOpts + '</select></label>' +
        '<label class="quiz-field">本次题量 <select id="quiz-count">' + countOpts + '</select></label>' +
        '<button type="button" class="btn btn-primary" id="quiz-start">换一组随机题</button>' +
        '<a class="btn" href="#/wrong/practice">去错题重练</a>' +
      '</div></section>' +
      '<p class="result-bar" id="quiz-result"></p>' +
      '<div class="q-list" id="quiz-list"></div>';
    const chSel = document.getElementById('quiz-chapter');
    const countSel = document.getElementById('quiz-count');
    const startBtn = document.getElementById('quiz-start');
    if (chSel) chSel.addEventListener('change', function () { quizState.chapter = chSel.value || ''; loadQuizSet(); });
    if (countSel) countSel.addEventListener('change', function () { quizState.count = Number(countSel.value) || 6; loadQuizSet(); });
    if (startBtn) startBtn.addEventListener('click', function () { loadQuizSet(); });
    if (!quizState.ids.length) loadQuizSet();
    else renderQuizList();
    window.scrollTo(0, 0);
  }

  function renderExamView() {
    if (examSession && examSession.status === 'running') renderExamRunning();
    else renderExamSetup();
  }

  // ---------- 配图放大 / 手势缩放 ----------
  let zoomState = null;
  function closeZoom() {
    if (!zoomState) return;
    try { zoomState.cleanup(); } catch (e) {}
    zoomState = null;
    document.body.classList.remove('zoom-open');
  }
  function openZoomElement(element, title) {
    closeZoom();
    const overlay = document.createElement('div');
    overlay.className = 'zoom-overlay';
    overlay.id = 'zoom-overlay';
    overlay.innerHTML = '<div class="zoom-toolbar"><strong>' + escapeHtml(title || '查看大图') + '</strong>' +
      '<span class="zoom-tools"><button type="button" class="btn" id="zoom-reset">重置</button>' +
      '<button type="button" class="btn" id="zoom-close" aria-label="关闭放大查看">✕ 关闭</button></span></div>' +
      '<div class="zoom-stage"><div class="zoom-inner"></div></div>' +
      '<p class="zoom-hint">双指缩放 / 滚轮缩放 · 拖动平移 · 点击空白处或按 Esc 关闭</p>';
    const inner = overlay.querySelector('.zoom-inner');
    inner.appendChild(element);
    document.body.appendChild(overlay);
    document.body.classList.add('zoom-open');
    const stage = overlay.querySelector('.zoom-stage');
    let scale = 1, tx = 0, ty = 0;
    const pointers = new Map();
    let drag = null, pinch = null;
    function applyTransform() {
      inner.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    }
    function onWheel(e) {
      e.preventDefault();
      scale = Math.max(0.45, Math.min(6, scale * (e.deltaY < 0 ? 1.15 : 0.87)));
      applyTransform();
    }
    function onPointerDown(e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinch = { dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1, scale: scale };
        drag = null;
      } else if (pointers.size === 1 && !e.target.closest('button')) {
        drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false };
      }
    }
    function onPointerMove(e) {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        scale = Math.max(0.45, Math.min(6, pinch.scale * dist / pinch.dist));
        applyTransform();
        e.preventDefault();
        return;
      }
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 5) drag.moved = true;
      tx = drag.tx + (e.clientX - drag.x);
      ty = drag.ty + (e.clientY - drag.y);
      applyTransform();
      if (drag.moved) e.preventDefault();
    }
    function onPointerUp(e) {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (drag && !drag.moved && e.target === stage) closeZoom();
      if (pointers.size === 0) drag = null;
    }
    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    overlay.querySelector('#zoom-close').addEventListener('click', closeZoom);
    overlay.querySelector('#zoom-reset').addEventListener('click', function () {
      scale = 1; tx = 0; ty = 0; applyTransform();
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeZoom();
    });
    zoomState = {
      cleanup: function () {
        stage.removeEventListener('wheel', onWheel);
        stage.removeEventListener('pointerdown', onPointerDown);
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('pointerup', onPointerUp);
        stage.removeEventListener('pointercancel', onPointerUp);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }
    };
    applyTransform();
  }
  function openZoomSvg(svgEl, title) {
    const clone = svgEl.cloneNode(true);
    clone.removeAttribute('style');
    clone.removeAttribute('id');
    clone.classList.add('zoom-content-svg');
    openZoomElement(clone, title || '交互函数图');
  }
  function openZoomImg(imgEl) {
    const clone = imgEl.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('style');
    clone.classList.add('zoom-content-img');
    openZoomElement(clone, imgEl.getAttribute('alt') || '图片预览');
  }

  // ---------- 键盘快捷键 ----------
  function isTypingTarget(t) {
    if (!t) return false;
    const tag = (t.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || !!t.isContentEditable;
  }
  function focusSearchShortcut() {
    if (noteState.open) {
      const ns = document.getElementById('note-search');
      if (ns) { ns.focus(); if (ns.select) ns.select(); return; }
    }
    const ids = ['q-search', 'n-search', 'wrong-search', 'fav-search'];
    for (let i = 0; i < ids.length; i++) {
      const el = document.getElementById(ids[i]);
      if (el && el.offsetParent !== null) { el.focus(); if (el.select) el.select(); return; }
    }
    const ns = document.getElementById('note-search');
    if (ns) { ns.focus(); if (ns.select) ns.select(); }
  }
  function initKeyboardShortcuts() {
    window.addEventListener('keydown', function (e) {
      if (e.defaultPrevented) return;
      const mod = e.ctrlKey || e.metaKey;
      if ((mod && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !mod && !e.altKey && !isTypingTarget(e.target))) {
        e.preventDefault();
        focusSearchShortcut();
        return;
      }
      if (e.key === 'Escape') {
        if (document.getElementById('zoom-overlay')) { e.preventDefault(); closeZoom(); return; }
        if (examCardOpen) { e.preventDefault(); setExamCardOpen(false); return; }
        if (noteState.open) { e.preventDefault(); setNoteDrawer(false); return; }
        if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeMobileNav(); return; }
        return;
      }
      if (!mod && !e.altKey && !isTypingTarget(e.target) && (e.key === 'a' || e.key === 'A')) {
        const btn = document.getElementById('q-expand');
        if (btn) { e.preventDefault(); btn.click(); }
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('q-card')) {
        const d = e.target.querySelector('details.answer');
        if (d) {
          e.preventDefault();
          d.open = !d.open;
          if (d.open) ensureAnswer(d);
        }
      }
    });
    // 触屏左右滑动：左边缘右滑打开侧栏，侧栏打开时左滑关闭
    let touchStart = null;
    document.addEventListener('touchstart', function (e) {
      if (!isMobileNav() || e.touches.length !== 1) { touchStart = null; return; }
      touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!touchStart) return;
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) { touchStart = null; return; }
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      const startX = touchStart.x;
      touchStart = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (dx > 0 && startX < 45 && !document.body.classList.contains('note-open') && !document.getElementById('zoom-overlay') && !examCardOpen && !document.body.classList.contains('nav-open')) {
        document.body.classList.add('nav-open');
        updateNavToggle();
      } else if (dx < 0 && document.body.classList.contains('nav-open')) {
        closeMobileNav();
      }
    }, { passive: true });
  }

  function render() {
    captureReadPosition();
    stopResumeRestore();
    clearTimeout(posReadyTimer);
    activeRead = null;
    posSaveReady = false;
    if (examTimerId) {
      clearInterval(examTimerId);
      examTimerId = null;
    }
    if (examCardCleanup) {
      try { examCardCleanup(); } catch (e) {}
      examCardCleanup = null;
    }
    examCardOpen = false;
    examCardCurrent = null;
    closeZoom();
    if (graphCleanup) {
      graphCleanup();
      graphCleanup = null;
    }
    if (noteGraphCleanup) {
      noteGraphCleanup();
      noteGraphCleanup = null;
    }
    const r = parseRoute();
    uploadFormActive = (r.name === 'uploadNew' || r.name === 'uploadEdit');
    if (isMobileNav()) {
      document.body.classList.remove('nav-open');
      updateNavToggle();
    }
    setActiveNav(r.name);
    renderSidebar(r);
    if (r.name === 'question') {
      document.title = '题目详情 · 《高等数学》学生题库';
      renderQuestionDetail(r.id);
      setActiveNav(r.name);
    } else if (r.name === 'note') {
      renderNoteDetail(r.id);
      setActiveNav(r.name);
    } else if (r.name === 'notes') {
      document.title = '知识点笔记 · 《高等数学》学生题库';
      renderNotesView();
    } else if (r.name === 'rules') {
      document.title = '同类题型规律 · 《高等数学》学生题库';
      renderRulesView();
    } else if (r.name === 'rule') {
      document.title = '同类题型规律 · 《高等数学》学生题库';
      renderRuleDetail(r.id);
      setActiveNav(r.name);
    } else if (r.name === 'graph') {
      document.title = '知识图谱 · 《高等数学》学生题库';
      renderGraphView();
    } else if (r.name === 'exam') {
      document.title = '模拟考试 · 《高等数学》学生题库';
      renderExamView();
    } else if (r.name === 'examResult') {
      document.title = '模拟考试结果 · 《高等数学》学生题库';
      renderExamResult(r.id);
      setActiveNav(r.name);
    } else if (r.name === 'wrong') {
      document.title = '错题集 · 《高等数学》学生题库';
      renderWrongView();
    } else if (r.name === 'wrongPractice') {
      document.title = '错题重练 · 《高等数学》学生题库';
      renderWrongPractice();
    } else if (r.name === 'uploads') {
      document.title = '我的上传题 · 《高等数学》学生题库';
      renderUploadsView();
    } else if (r.name === 'upload') {
      document.title = '上传题详情 · 《高等数学》学生题库';
      renderUploadDetailView(r.id);
      setActiveNav(r.name);
    } else if (r.name === 'uploadNew') {
      document.title = '上传不会的题 · 《高等数学》学生题库';
      renderUploadFormView('');
    } else if (r.name === 'uploadEdit') {
      document.title = '编辑上传题 · 《高等数学》学生题库';
      renderUploadFormView(r.id);
    } else if (r.name === 'favs') {
      document.title = '我的收藏 · 《高等数学》学生题库';
      renderFavsView();
    } else if (r.name === 'quiz') {
      document.title = '随机练习 · 《高等数学》学生题库';
      renderQuizView();
    } else if (r.name === 'about') {
      document.title = '学习说明 · 《高等数学》学生题库';
      renderAbout();
    } else if (r.name === 'data') {
      document.title = '数据管理 · 《高等数学》学生题库';
      renderDataView();
    } else {
      document.title = '《高等数学》学生题库';
      applyQuestionQueryFromHash();
      renderQuestionsView();
    }
    refreshNoteDrawer(false);
    typesetMath(app);
    updateMobileResumeBar();
  }

  function init() {
    if (!location.hash) {
      try { history.replaceState(null, '', '#/questions'); } catch (e) { location.hash = '#/questions'; }
    }
    const sidebarEl = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('nav-toggle');
    const overlay = document.getElementById('sidebar-overlay');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        if (isMobileNav()) document.body.classList.toggle('nav-open');
        else document.body.classList.toggle('nav-collapsed');
        updateNavToggle();
      });
    }
    if (overlay) overlay.addEventListener('click', closeMobileNav);
    document.addEventListener('click', function (e) {
      const mobileClear = e.target.closest('#mobile-resume-clear');
      if (mobileClear) {
        e.preventDefault();
        clearLastView();
        render();
        return;
      }
      if (sideMasteryPop && !e.target.closest('.side-mastery-pop') && !e.target.closest('[data-side-mastery]')) {
        closeSideMasteryMenu();
      }
    }, true);
    window.addEventListener('resize', closeSideMasteryMenu);
    document.addEventListener('scroll', function () { closeSideMasteryMenu(); }, true);
    window.addEventListener('scroll', debounce(captureReadPosition, 180), { passive: true });
    window.addEventListener('beforeunload', captureReadPosition);
    window.addEventListener('wheel', function () { if (resumeTarget) finishResumeRestore(); }, { passive: true });
    window.addEventListener('touchmove', function () { if (resumeTarget) finishResumeRestore(); }, { passive: true });
    initStorageToast();
    loadWrongSet();
    loadProgress();
    loadFavSet();
    loadExamHistory();
    loadActiveExam();
    loadLastView();
    loadReadPositions();
    initNotesDrawer();
    initKeyboardShortcuts();
    app.addEventListener('input', handleUploadInput);
    app.addEventListener('change', handleUploadChange);
    app.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'upload-form') { e.preventDefault(); saveUploadForm(); }
    });
    app.addEventListener('click', function (e) {
      if (handleUploadClick(e)) return;
      const resumeClear = e.target.closest('#resume-clear, #mobile-resume-clear');
      if (resumeClear) {
        e.preventDefault();
        clearLastView();
        render();
        return;
      }
      const img = e.target.closest('img');
      if (img && img.closest('.detail-body, .note-summary, .exam-review-item, .upload-figure-grid')) {
        e.preventDefault();
        openZoomImg(img);
        return;
      }
      const pick = e.target.closest('[data-choice-pick]');
      if (pick) {
        e.preventDefault();
        const qid = pick.getAttribute('data-choice-qid');
        const letter = pick.getAttribute('data-choice-pick');
        if (qid && letter) {
          recordChoiceSelection(qid, letter);
          updateChoiceUI(qid);
          syncMasteryUI(qid);
        }
        return;
      }
      const wt = e.target.closest('[data-wrong-toggle]');
      if (wt) {
        e.preventDefault();
        toggleWrong(wt.getAttribute('data-wrong-toggle'));
        return;
      }
      const fav = e.target.closest('[data-fav-toggle]');
      if (fav) {
        e.preventDefault();
        toggleFav(fav.getAttribute('data-fav-toggle'));
        return;
      }
      const prog = e.target.closest('[data-progress]');
      if (prog) {
        e.preventDefault();
        const id = prog.getAttribute('data-progress-qid');
        const val = prog.getAttribute('data-progress');
        if (val === 'clear') {
          clearQuestionProgress(id);
          render();
        } else {
          if (val === 'mastered' || val === 'fuzzy' || val === 'unknown') recordMastery(id, val);
          else recordQuestionResult(id, val === 'correct');
          render();
        }
      }
    });
    if (sidebarEl) {
      sidebarEl.addEventListener('click', function (e) {
        if (e.target.closest('#side-close')) { closeMobileNav(); return; }
        const sm = e.target.closest('[data-side-mastery]');
        if (sm) {
          e.preventDefault();
          e.stopPropagation();
          openSideMasteryMenu(sm, sm.getAttribute('data-side-mastery'));
          return;
        }
        const qf = e.target.closest('[data-side-qfilter]');
        if (qf) {
          sideState.qFilter = qf.getAttribute('data-side-qfilter') || 'all';
          renderSidebar(parseRoute());
          return;
        }
        const toggle = e.target.closest('[data-toggle]');
        if (toggle) {
          const key = toggle.getAttribute('data-toggle');
          sideState.expanded[key] = !sideState.expanded[key];
          renderSidebar(parseRoute());
          return;
        }
        const qAll = e.target.closest('[data-side-all-questions]');
        if (qAll) {
          e.preventDefault();
          state.q.search = '';
          state.q.chapter = '';
          state.q.type = '';
          state.q.level = '';
          state.q.mastery = '';
          const qh = questionHashFromState();
          if (location.hash === qh) render();
          else location.hash = qh;
          closeMobileNav();
          return;
        }
        const nAll = e.target.closest('[data-side-all-notes]');
        if (nAll) {
          e.preventDefault();
          state.n.search = '';
          state.n.category = '';
          state.n.part = '';
          if (location.hash === '#/notes') render();
          else location.hash = '#/notes';
          closeMobileNav();
          return;
        }
        const chLink = e.target.closest('[data-side-chapter]');
        if (chLink) {
          e.preventDefault();
          state.q.search = '';
          state.q.chapter = chLink.getAttribute('data-side-chapter') || '';
          state.q.type = '';
          state.q.level = '';
          state.q.mastery = '';
          sideState.expanded['ch:' + state.q.chapter] = true;
          const qh = questionHashFromState();
          if (location.hash === qh) render();
          else location.hash = qh;
          closeMobileNav();
          return;
        }
        const partLink = e.target.closest('[data-side-part]');
        if (partLink) {
          e.preventDefault();
          state.n.search = '';
          state.n.category = '';
          state.n.part = partLink.getAttribute('data-side-part') || '';
          sideState.expanded['part:' + state.n.part] = true;
          if (location.hash === '#/notes') render();
          else location.hash = '#/notes';
          closeMobileNav();
          return;
        }
        if (e.target.closest('a')) closeMobileNav();
      });
    }
    updateNavToggle();
    window.addEventListener('hashchange', render);
    // 等本地上传题就绪后再首次渲染，保证“主题库”首屏就包含已上传的题目
    ensureUploadsLoaded().then(function () {
      renderSidebar(parseRoute());
      render();
    });
    // 首屏渲染完成后在空闲时预取答案与笔记正文，避免后续点击等待
    setTimeout(function () {
      ensureAnswersLoaded();
      ensureNotesBodyLoaded();
    }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
