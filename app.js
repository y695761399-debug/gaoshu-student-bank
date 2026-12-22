/* 《高等数学》学生题库 · 核心模块（数据映射、状态、工具、按需加载与路由辅助） */
'use strict';

const DATA = window.GAOSHU_DATA;
const STORAGE = window.GAOSHU_STORAGE;
const app = document.getElementById('app');
window.__GAOSHU_BOOT_ERROR__ = '';
if (!DATA || !Array.isArray(DATA.questions) || !Array.isArray(DATA.notes)) {
  window.__GAOSHU_BOOT_ERROR__ = '数据加载失败：请确认 data.js 与 index.html 位于同一目录，并使用浏览器重新打开。';
} else if (!STORAGE) {
  window.__GAOSHU_BOOT_ERROR__ = '本地数据模块加载失败：请确认 storage.js 与 index.html 位于同一目录，并使用浏览器刷新页面。';
}
if (window.__GAOSHU_BOOT_ERROR__ && app) {
  app.innerHTML = '<div class="empty-state"><strong>' + window.__GAOSHU_BOOT_ERROR__ + '</strong></div>';
}

const questions = (DATA && Array.isArray(DATA.questions)) ? DATA.questions.slice() : [];
const notes = (DATA && Array.isArray(DATA.notes)) ? DATA.notes : [];
const rules = (DATA && Array.isArray(DATA.rules)) ? DATA.rules : [];

function publicSubmissionEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
  });
}
function publicSubmissionImages(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (im) {
    if (!im || typeof im !== 'object') return;
    const url = typeof im.dataUrl === 'string' ? im.dataUrl : '';
    if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(url) || url.length > 4 * 1024 * 1024) return;
    out.push({ dataUrl: url, name: String(im.name || '投稿图片').slice(0, 80), width: Number(im.width) || 0, height: Number(im.height) || 0 });
  });
  return out.slice(0, 4);
}
function publicSubmissionToQuestion(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title == null ? '' : raw.title).trim().slice(0, 100);
  const thought = String(raw.thought == null ? '' : raw.thought).slice(0, 20000);
  const qImgs = publicSubmissionImages(raw.questionImages);
  const aImgs = publicSubmissionImages(raw.answerImages);
  if (!title && !thought.trim() && !qImgs.length && !aImgs.length) return null;
  const chapterNames = (DATA.stats.chapters || []).map(function (c) { return c.name; });
  const chapter = chapterNames.indexOf(raw.chapter) >= 0 ? raw.chapter : '书上没有的知识点';
  const kpId = (typeof raw.kpId === 'string' && raw.kpId) ? raw.kpId : '';
  const tags = [];
  (Array.isArray(raw.tags) ? raw.tags : []).forEach(function (t) {
    t = String(t == null ? '' : t).trim().slice(0, 24);
    if (t && tags.indexOf(t) < 0 && tags.length < 12) tags.push(t);
  });
  let idBase = String(raw.id || ('pub' + idx)).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60) || ('pub' + idx);
  let id = 'pub_' + idBase;
  let n = 1;
  while (qById[id]) { n += 1; id = 'pub_' + idBase + '_' + n; }
  const qHtml = '<div class="public-sub-question">' +
    qImgs.map(function (im, i) { return '<figure class="public-sub-figure"><img src="' + publicSubmissionEscape(im.dataUrl) + '" alt="投稿题目图片 ' + (i + 1) + '" loading="lazy"></figure>'; }).join('') +
    (qImgs.length ? '' : '<p>' + publicSubmissionEscape(thought || title) + '</p>') +
    '</div>';
  const aHtml = aImgs.map(function (im, i) { return '<figure class="public-sub-figure"><img src="' + publicSubmissionEscape(im.dataUrl) + '" alt="投稿答案图片 ' + (i + 1) + '" loading="lazy"></figure>'; }).join('') +
    (aImgs.length ? '' : '<p class="public-sub-empty">投稿未附答案图片，欢迎在“我的笔记”补充自己的解法。</p>');
  return {
    id: id, title: title || '未命名投稿', chapter: chapter, type: '投稿题',
    difficulty: '公共投稿', difficulty_level: 5, score: 0, tags: tags, kps: kpId ? [kpId] : [],
    question_html: qHtml, answer_html: aHtml,
    explanation_html: '<p class="public-sub-note">本题来自同学投稿，答案与思路仅供参考；如有错误欢迎在 Issue 或笔记中反馈。</p>',
    think_html: thought.trim() ? publicSubmissionEscape(thought).replace(/\n/g, '<br>') : '',
    rule: '', correct: '',
    isPublicSubmission: true, publicSubmissionId: raw.id || '', publicContributor: String(raw.contributor || '').slice(0, 40)
  };
}
const qById = {};
const noteById = {};
const ruleById = {};
(function mergePublicSubmissions() {
  const list = Array.isArray(window.GAOSHU_PUBLIC_SUBMISSIONS) ? window.GAOSHU_PUBLIC_SUBMISSIONS : [];
  list.forEach(function (raw, i) {
    const q = publicSubmissionToQuestion(raw, i);
    if (q) { questions.push(q); qById[q.id] = q; }
  });
  DATA.questions = questions;
})();
questions.forEach(function (q) { qById[q.id] = q; });
(function mergeCustomWrongQuestions() {
  let map = null;
  try { map = STORAGE.get('customWrong', {}); } catch (e) { map = {}; }
  if (!map || typeof map !== 'object') return;
  Object.keys(map).forEach(function (id) {
    const q = map[id];
    if (q && q.id && !qById[id]) qById[id] = q;
  });
})();
notes.forEach(function (n) { noteById[n.id] = n; });
rules.forEach(function (r) { ruleById[r.id] = r; });
(function updatePublicStats() {
  const pub = questions.filter(function (q) { return q.isPublicSubmission; });
  if (!pub.length) return;
  pub.forEach(function (q) { q.kps = (q.kps || []).filter(function (id) { return !!noteById[id]; }); });
  DATA.stats.types = DATA.stats.types || [];
  let typeEntry = DATA.stats.types.find(function (t) { return t.name === '投稿题'; });
  if (!typeEntry) { typeEntry = { name: '投稿题', count: 0 }; DATA.stats.types.push(typeEntry); }
  typeEntry.count += pub.length;
  pub.forEach(function (q) {
    const ch = (DATA.stats.chapters || []).find(function (c) { return c.name === q.chapter; });
    if (ch) ch.count += 1;
  });
  DATA.stats.questions = (Number(DATA.stats.questions) || 0) + pub.length;
})();

const state = {
  q: { search: '', chapter: '', type: '', level: '', mastery: '', sort: '', expanded: false, limit: 24 },
  n: { search: '', category: '', part: '', chapter: '', limit: 24 }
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
  if (window.GAOSHU_INTERACTIVE && window.GAOSHU_GRAPHS) return Promise.resolve(true);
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

// 学习闭环：把“会了 / 不太熟 / 不会”转成下一次复习时间（轻量间隔重复）
const REVIEW_DAY_MS = 24 * 60 * 60 * 1000;
function startOfLocalDay(ts) {
  const d = new Date(ts || Date.now());
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function scheduleReviewRecord(rec, level, now) {
  const t = now || Date.now();
  let ease = Math.max(1.3, Math.min(2.8, Number(rec.ease) || 2.3));
  let reps = Math.max(0, Number(rec.reps) || 0);
  let interval = Math.max(0, Number(rec.interval) || 0);
  if (level === 'mastered') {
    if (interval <= 0) interval = 1;
    else if (reps <= 1) interval = 3;
    else if (reps === 2) interval = 7;
    else interval = Math.min(90, Math.max(interval + 1, Math.round(interval * ease)));
    reps += 1;
    ease = Math.min(2.8, ease + 0.05);
  } else if (level === 'fuzzy') {
    interval = 1;
    reps = Math.max(1, reps);
    ease = Math.max(1.3, ease - 0.1);
  } else {
    interval = 1;
    reps = 0;
    ease = Math.max(1.3, ease - 0.2);
  }
  rec.interval = interval;
  rec.reps = reps;
  rec.ease = ease;
  rec.dueAt = t + interval * REVIEW_DAY_MS;
  rec.reviewCount = Math.max(0, Number(rec.reviewCount) || 0) + 1;
  rec.lapses = Math.max(0, Number(rec.lapses) || 0) + (level === 'unknown' ? 1 : 0);
  return rec;
}
function reviewInfo(id) {
  const rec = progressMap[id] || null;
  const mastery = masteryOf(id);
  const now = Date.now();
  const dueAt = rec ? Number(rec.dueAt) || 0 : 0;
  let due = false;
  if (mastery === 'mastered') due = !!dueAt && dueAt <= now;
  else if (mastery === 'pending') due = true;
  else if (mastery === 'unknown' || mastery === 'fuzzy') due = true;
  else if (typeof isWrong === 'function' && isWrong(id)) due = true;
  const overdueDays = due && dueAt ? Math.max(0, Math.floor((now - dueAt) / REVIEW_DAY_MS)) : 0;
  return {
    due: due,
    mastery: mastery,
    rec: rec,
    dueAt: dueAt,
    overdueDays: overdueDays,
    interval: rec ? Number(rec.interval) || 0 : 0,
    reps: rec ? Number(rec.reps) || 0 : 0,
    reviewCount: rec ? Number(rec.reviewCount) || 0 : 0
  };
}
function dueReviewItems(chapter) {
  const out = [];
  questions.forEach(function (q) {
    if (chapter && q.chapter !== chapter) return;
    const info = reviewInfo(q.id);
    if (info.due) out.push({ q: q, info: info });
  });
  function rank(info) {
    if (info.mastery === 'unknown') return 0;
    if (info.mastery === 'fuzzy') return 1;
    if (!info.mastery) return 2;
    return 3;
  }
  out.sort(function (a, b) {
    const ra = rank(a.info), rb = rank(b.info);
    if (ra !== rb) return ra - rb;
    if (b.info.overdueDays !== a.info.overdueDays) return b.info.overdueDays - a.info.overdueDays;
    return (qIndex[a.q.id] == null ? 0 : qIndex[a.q.id]) - (qIndex[b.q.id] == null ? 0 : qIndex[b.q.id]);
  });
  return out;
}
function reviewedTodayCount() {
  const start = startOfLocalDay(Date.now());
  let n = 0;
  Object.keys(progressMap).forEach(function (id) {
    if (!qById[id]) return;
    const t = Number(progressMap[id] && progressMap[id].lastReviewAt) || 0;
    if (t >= start) n += 1;
  });
  return n;
}
function weakChapterList(limit) {
  const weak = {};
  questions.forEach(function (q) {
    const p = progressMap[q.id];
    const wrongish = (p && (p.lastResult === 'wrong' || p.mastery === 'unknown' || p.mastery === 'fuzzy')) ||
      (typeof isWrong === 'function' && isWrong(q.id)) ||
      (reviewInfo(q.id).due && masteryOf(q.id) !== 'mastered');
    if (wrongish) weak[q.chapter] = (weak[q.chapter] || 0) + 1;
  });
  return Object.keys(weak).map(function (ch) { return { name: ch, count: weak[ch] }; })
    .sort(function (a, b) { return b.count - a.count; }).slice(0, limit || 5);
}
function reviewKnowledgePoints(items, limit) {
  const score = {};
  items.forEach(function (it) {
    if (it.info.mastery === 'mastered') return;
    (it.q.kps || []).forEach(function (kid) {
      if (noteById[kid]) score[kid] = (score[kid] || 0) + 1;
    });
  });
  const ids = Object.keys(score).sort(function (a, b) { return score[b] - score[a]; }).slice(0, limit || 4);
  return ids.map(function (id) {
    const note = noteById[id];
    let pool = [];
    try {
      pool = noteRelatedQuestions(note).filter(function (q) { return q && !q.isUpload; });
    } catch (e) {}
    if (!pool.length) pool = questions.filter(function (q) { return (q.kps || []).indexOf(id) >= 0; });
    const recs = pool.filter(function (q) {
      return masteryOf(q.id) !== 'mastered' && !reviewInfo(q.id).due;
    });
    const uploads = uploadItems.filter(function (it) { return uploadIsApproved(it) && it.kpId === id; });
    const dueCount = pool.filter(function (q) { return reviewInfo(q.id).due; }).length;
    return { note: note, weakCount: score[id] || 0, questions: recs.slice(0, 3), uploadCount: uploads.length, dueCount: dueCount };
  });
}
function recordMastery(id, level, opts) {
  // level: mastered（会了） / fuzzy（不太熟） / unknown（不会）
  if (!qById[id]) return;
  if (level !== 'mastered' && level !== 'fuzzy' && level !== 'unknown') return;
  const verified = !!(opts && opts.verified === true);
  const now = Date.now();
  const old = progressMap[id] || { attempts: 0, correctCount: 0 };
  old.attempts = (old.attempts || 0) + 1;
  if (level === 'mastered') old.correctCount = (old.correctCount || 0) + 1;
  old.mastery = level;
  old.verified = level === 'mastered' ? verified : false;
  old.lastResult = level === 'mastered' ? 'correct' : 'wrong';
  old.lastReviewAt = now;
  scheduleReviewRecord(old, level, now);
  progressMap[id] = old;
  saveProgress();
  if (typeof plusOnMastery === 'function' && (level !== 'mastered' || verified)) plusOnMastery(id, level);
}
function recordQuestionResult(id, ok) {
  recordMastery(id, ok ? 'mastered' : 'unknown', { verified: !!ok });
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
  old.verified = !!ok;
  old.lastResult = ok ? 'correct' : 'wrong';
  old.lastReviewAt = now;
  scheduleReviewRecord(old, ok ? 'mastered' : 'unknown', now);
  progressMap[id] = old;
  saveProgress();
  if (!ok && wrongSet.indexOf(id) < 0) {
    wrongSet.push(id);
    saveWrongSet();
  }
  if (typeof plusOnMastery === 'function') plusOnMastery(id, ok ? 'mastered' : 'unknown');
  return ok;
}
function masteryOf(id) {
  const p = progressMap[id];
  if (!p) return '';
  if (p.mastery === 'mastered') return p.verified === true ? 'mastered' : 'pending';
  if (p.mastery === 'fuzzy' || p.mastery === 'unknown') return p.mastery;
  if (p.lastResult === 'correct') return p.verified === true ? 'mastered' : 'pending';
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
  if (m === 'pending') return '⏳ 待验证';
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
  if (r.name === 'favs' || (r.name === 'wrong' && readHashQuery().tab === 'favs')) { render(); return; }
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
/* ---------- 连续练习队列（第一期：题库列表） ---------- */
const PRACTICE_MAX_ITEMS = 300;
let practiceSession = null;
function normalizePracticeSession(obj) {
  if (!obj || typeof obj !== 'object' || obj.version !== 1 || obj.type !== 'questions' || !Array.isArray(obj.queueIds)) return null;
  const seen = {};
  const ids = [];
  obj.queueIds.forEach(function (id) {
    if (typeof id !== 'string' || seen[id] || !qById[id] || ids.length >= PRACTICE_MAX_ITEMS) return;
    seen[id] = true;
    ids.push(id);
  });
  if (!ids.length) return null;
  let idx = Math.max(0, Math.min(ids.length - 1, Number(obj.currentIndex) || 0));
  let qid = (typeof obj.currentQid === 'string' && ids.indexOf(obj.currentQid) >= 0) ? obj.currentQid : ids[idx];
  idx = ids.indexOf(qid);
  return {
    version: 1,
    type: 'questions',
    source: (typeof obj.source === 'string' && obj.source) ? obj.source : 'list',
    contextHash: String(obj.contextHash || '#/questions'),
    label: String(obj.label || '题库列表').slice(0, 80),
    queueIds: ids,
    currentIndex: idx,
    currentQid: qid,
    listScrollY: Math.max(0, Number(obj.listScrollY) || 0),
    limit: Math.max(24, Number(obj.limit) || 24),
    extra: (obj.extra && typeof obj.extra === 'object' && !Array.isArray(obj.extra)) ? obj.extra : {},
    updatedAt: Number(obj.updatedAt) || Date.now()
  };
}
function loadPracticeSession() {
  practiceSession = normalizePracticeSession(STORAGE.get('practiceSession', null));
  if (!practiceSession) STORAGE.remove('practiceSession');
}
function savePracticeSession() {
  if (practiceSession) STORAGE.set('practiceSession', practiceSession);
  else STORAGE.remove('practiceSession');
}
function clearPracticeSession() {
  practiceSession = null;
  STORAGE.remove('practiceSession');
}
function startPracticeFromList(qid) {
  if (!qById[qid] || typeof filteredQuestions !== 'function' || typeof state === 'undefined') return;
  const ids = filteredQuestions().filter(function (q) { return !q.isUpload; }).map(function (q) { return q.id; }).slice(0, PRACTICE_MAX_ITEMS);
  const idx = ids.indexOf(qid);
  if (idx < 0) return;
  const parts = [];
  parts.push(state.q.chapter || '全部题目');
  if (state.q.type) parts.push(state.q.type);
  if (state.q.level) parts.push(levelLabel(state.q.level));
  if (state.q.search && state.q.search.trim()) parts.push('搜索：' + state.q.search.trim());
  practiceSession = {
    version: 1,
    type: 'questions',
    source: 'list',
    contextHash: typeof questionHashFromState === 'function' ? questionHashFromState() : '#/questions',
    label: parts.join(' · '),
    queueIds: ids,
    currentIndex: idx,
    currentQid: qid,
    listScrollY: Math.max(0, Math.round(window.scrollY || 0)),
    limit: Math.max(24, Number(state.q.limit) || 24),
    extra: {},
    updatedAt: Date.now()
  };
  savePracticeSession();
}
function practiceQuizLabel() {
  const qs = (typeof quizState !== 'undefined' && quizState) ? quizState : {};
  const mode = qs.mode || 'random';
  if (mode === 'weak') return '薄弱项专练 · ' + (qs.scope || '全部章节') + ' · ' + ((typeof WEAK_REASON_LABELS !== 'undefined' && WEAK_REASON_LABELS[qs.reason]) || '综合薄弱');
  if (mode === 'similar') return '同类加练 · ' + ((typeof ruleById !== 'undefined' && ruleById[qs.rule] && (ruleById[qs.rule].title || qs.rule)) || '同类题型');
  if (mode === 'daily') return '每日挑战';
  return '随机练习 · ' + (qs.chapter || '全部章节');
}
function startPracticeFromQuiz(qid) {
  if (!qById[qid] || typeof quizState === 'undefined' || !Array.isArray(quizState.ids)) return;
  const ids = quizState.ids.filter(function (id) { return !!qById[id]; }).slice(0, PRACTICE_MAX_ITEMS);
  const idx = ids.indexOf(qid);
  if (idx < 0) return;
  const keepScroll = practiceSession && practiceSession.source === 'quiz' && practiceSession.queueIds.join('|') === ids.join('|');
  practiceSession = {
    version: 1,
    type: 'questions',
    source: 'quiz',
    contextHash: location.hash,
    label: practiceQuizLabel(),
    queueIds: ids,
    currentIndex: idx,
    currentQid: qid,
    listScrollY: keepScroll ? practiceSession.listScrollY : Math.max(0, Math.round(window.scrollY || 0)),
    limit: 24,
    extra: { quiz: { mode: quizState.mode || 'random', chapter: quizState.chapter || '', count: Number(quizState.count) || 6, scope: quizState.scope || '', reason: quizState.reason || 'mixed', rule: quizState.rule || '' } },
    updatedAt: Date.now()
  };
  savePracticeSession();
}
function recordQuizPracticeSession() {
  if (typeof quizState === 'undefined' || !Array.isArray(quizState.ids) || !quizState.ids.length) return;
  const ids = quizState.ids.filter(function (id) { return !!qById[id]; }).slice(0, PRACTICE_MAX_ITEMS);
  if (!ids.length) return;
  const same = practiceSession && practiceSession.source === 'quiz' && practiceSession.queueIds.join('|') === ids.join('|');
  const qid = (same && ids.indexOf(practiceSession.currentQid) >= 0) ? practiceSession.currentQid : ids[0];
  practiceSession = {
    version: 1,
    type: 'questions',
    source: 'quiz',
    contextHash: location.hash,
    label: practiceQuizLabel(),
    queueIds: ids,
    currentIndex: ids.indexOf(qid),
    currentQid: qid,
    listScrollY: same ? practiceSession.listScrollY : 0,
    limit: 24,
    extra: { quiz: { mode: quizState.mode || 'random', chapter: quizState.chapter || '', count: Number(quizState.count) || 6, scope: quizState.scope || '', reason: quizState.reason || 'mixed', rule: quizState.rule || '' } },
    updatedAt: Date.now()
  };
  savePracticeSession();
}
function restoreQuizPracticeSession() {
  if (typeof quizState === 'undefined') return false;
  const s = practiceSession;
  if (!s || s.source !== 'quiz' || s.contextHash !== location.hash || !s.extra || !s.extra.quiz) return false;
  const qz = s.extra.quiz;
  quizState.mode = qz.mode || 'random';
  quizState.chapter = qz.chapter || '';
  quizState.count = Number(qz.count) || 6;
  quizState.scope = qz.scope || '';
  quizState.reason = qz.reason || 'mixed';
  quizState.rule = qz.rule || '';
  quizState.ids = s.queueIds.slice();
  return quizState.ids.length > 0;
}
function practiceNavInfo(qid) {
  const s = practiceSession;
  if (!s) return null;
  const i = s.queueIds.indexOf(qid);
  if (i < 0) return null;
  return {
    index: i,
    total: s.queueIds.length,
    prevId: i > 0 ? s.queueIds[i - 1] : '',
    nextId: i < s.queueIds.length - 1 ? s.queueIds[i + 1] : '',
    label: s.label,
    contextHash: s.contextHash
  };
}
function practiceStep(qid, delta) {
  const s = practiceSession;
  if (!s) return '';
  const i = s.queueIds.indexOf(qid);
  const ni = i + Number(delta || 0);
  if (i < 0 || ni < 0 || ni >= s.queueIds.length) return '';
  const nid = s.queueIds[ni];
  s.currentIndex = ni;
  s.currentQid = nid;
  s.updatedAt = Date.now();
  savePracticeSession();
  return nid;
}
function updatePracticeListScroll() {
  const s = practiceSession;
  if (!s || location.hash !== s.contextHash) return;
  const y = Math.max(0, Math.round(window.scrollY || 0));
  if (Math.abs(y - s.listScrollY) < 20) return;
  s.listScrollY = y;
  savePracticeSession();
}
function preparePracticeListRestore() {
  const s = practiceSession;
  if (!s || location.hash !== s.contextHash) return;
  const idx = s.queueIds.indexOf(s.currentQid);
  if (idx < 0 || typeof state === 'undefined') return;
  state.q.limit = Math.max(24, Number(s.limit) || 24, Math.ceil((idx + 1) / 24) * 24);
}
function finishPracticeListRestore() {
  const s = practiceSession;
  if (!s || location.hash !== s.contextHash) return;
  const run = function () {
    const card = document.getElementById('q-' + s.currentQid);
    document.querySelectorAll('.q-card.is-practice-current').forEach(function (c) { c.classList.remove('is-practice-current'); });
    if (!card) return;
    card.classList.add('is-practice-current');
    window.scrollTo(0, Math.max(0, Number(s.listScrollY) || 0));
    setTimeout(function () {
      const r = card.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 20) card.scrollIntoView({ block: 'center' });
    }, 80);
  };
  requestAnimationFrame(function () { setTimeout(run, 60); });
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
  const ps = (practiceSession && qById[practiceSession.currentQid]) ? practiceSession : null;
  const t = ps ? (function () {
    const q = qById[ps.currentQid];
    return { kind: 'question', id: ps.currentQid, ts: ps.updatedAt, section: '', chapter: q.chapter || '', title: q.title || q.id };
  })() : lastViewInfo();
  if (!t) return '';
  const pos = readPositions[readKey(t.kind, t.id)];
  const pct = pos ? normalizePct(pos.pct) : 0;
  const place = pct >= 99 ? '末尾' : (pct > 0 ? '约 ' + Math.round(pct) + '% 处' : '开头');
  const meta = ps ? ps.label : [t.chapter, t.section].filter(Boolean).join(' · ');
  const hash = escapeHtml(resumeHashFor(t.kind, t.id));
  const practiceIdx = ps ? ps.queueIds.indexOf(ps.currentQid) : -1;
  const detailText = ps
    ? '练习队列：第 ' + (practiceIdx + 1) + ' / ' + ps.queueIds.length + ' 题 · 上次看到：' + place + ' · ' + escapeHtml(formatAgo(ps.updatedAt)) + ' · 仅保存在当前浏览器'
    : '上次看到：' + place + ' · ' + escapeHtml(formatAgo(t.ts)) + ' · 仅保存在当前浏览器';
  const listButton = ps ? '<a class="btn resume-practice-list" href="' + escapeHtml(ps.contextHash) + '" data-practice-back="1">' + (ps.source === 'list' ? '回题库列表' : '回练习列表') + '</a>' : '';
  return '<section class="resume-card' + (ps ? ' resume-practice-card' : '') + '" aria-label="' + (ps ? '继续练习' : '继续上次学习') + '">' +
    '<div class="resume-main">' +
      '<p class="resume-eyebrow">' + (ps ? '继续练习' : '继续上次学习') + '</p>' +
      '<div class="resume-title-row"><span class="resume-kind">' + escapeHtml(ps ? '题目' : READ_KIND_LABELS[t.kind]) + '</span>' +
        (meta ? '<span class="resume-meta">' + escapeHtml(meta) + '</span>' : '') + '</div>' +
      '<h2 class="resume-title"><a href="' + hash + '">' + escapeHtml(t.title) + '</a></h2>' +
      '<p class="resume-detail">' + detailText + '</p>' +
    '</div>' +
    '<div class="resume-actions">' +
      '<a class="btn btn-primary resume-go" href="' + hash + '">' + (ps ? '继续做题 →' : '继续学习 →') +
        '<span class="sword-clash" aria-hidden="true">' +
          '<svg viewBox="0 0 64 52" focusable="false">' +
            '<g class="sword-left">' +
              '<path d="M9 6 L43 35" stroke="#dce7ef" stroke-width="4.5" stroke-linecap="round"/>' +
              '<path d="M9 6 L43 35" stroke="#ffffff" stroke-width="1.2" opacity=".85"/>' +
              '<path d="M37 41 L49 29" stroke="#c18a3c" stroke-width="3.6" stroke-linecap="round"/>' +
              '<path d="M45 37 L53 45" stroke="#7a552a" stroke-width="3.8" stroke-linecap="round"/>' +
              '<circle cx="54" cy="46" r="2.3" fill="#c18a3c"/>' +
            '</g>' +
            '<g class="sword-right">' +
              '<path d="M55 6 L21 35" stroke="#dce7ef" stroke-width="4.5" stroke-linecap="round"/>' +
              '<path d="M55 6 L21 35" stroke="#ffffff" stroke-width="1.2" opacity=".85"/>' +
              '<path d="M27 41 L15 29" stroke="#c18a3c" stroke-width="3.6" stroke-linecap="round"/>' +
              '<path d="M19 37 L11 45" stroke="#7a552a" stroke-width="3.8" stroke-linecap="round"/>' +
              '<circle cx="10" cy="46" r="2.3" fill="#c18a3c"/>' +
            '</g>' +
            '<path class="sword-spark" d="M32 15 l2.2 6.6 6.8 2.4 -6.8 2.4 -2.2 6.6 -2.2 -6.6 -6.8 -2.4 6.8 -2.4z" fill="#f2c14e"/>' +
          '</svg>' +
        '</span>' +
      '</a>' +
      listButton +
      '<button type="button" class="btn resume-clear resume-eraser" id="resume-clear" title="清除上次学习记录" aria-label="清除上次学习记录">' +
        '<span class="eraser-ico" aria-hidden="true">' +
          '<svg viewBox="0 0 36 30" focusable="false">' +
            '<g transform="rotate(-18 18 15)">' +
              '<rect x="7" y="9" width="23" height="13" rx="3.5" fill="#f08b8b"/>' +
              '<rect x="7" y="9" width="8" height="13" rx="3.5" fill="#d96b6b"/>' +
              '<rect x="21" y="9" width="9" height="13" rx="2.5" fill="#8fb9d8"/>' +
              '<path d="M24 9h4v13h-4z" fill="#5f8fb5"/>' +
              '<path d="M10 14h15" stroke="rgba(255,255,255,.5)" stroke-width="1.2" stroke-linecap="round"/>' +
            '</g>' +
            '<path d="M10 26h17" stroke="#c9b08a" stroke-width="1.1" stroke-dasharray="1 3" stroke-linecap="round"/>' +
          '</svg>' +
        '</span>' +
        '<span class="eraser-label">清除记录</span>' +
      '</button>' +
    '</div>' +
  '</section>';
}
function clearLastView() {
  if (lastView) {
    delete readPositions[readKey(lastView.kind, lastView.id)];
    lastView = null;
    saveLastView();
    saveReadPositions();
  }
  clearPracticeSession();
}
function updateMobileResumeBar() {
  const bar = document.getElementById('mobile-resume-bar');
  if (!bar) return;
  const ps = (practiceSession && qById[practiceSession.currentQid]) ? practiceSession : null;
  const t = ps
    ? { kind: 'question', id: ps.currentQid, ts: ps.updatedAt, title: qById[ps.currentQid].title || ps.currentQid }
    : lastViewInfo();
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
  const label = ps
    ? '继续练习 · 第 ' + (ps.queueIds.indexOf(ps.currentQid) + 1) + '/' + ps.queueIds.length + ' 题 · ' + t.title
    : READ_KIND_LABELS[t.kind] + ' · ' + t.title;
  const kicker = ps ? '继续练习' : '继续上次学习';
  bar.innerHTML = '<div class="mobile-resume-inner">' +
    '<a class="mobile-resume-link" href="' + hash + '">' +
      '<span class="mobile-resume-kicker">' + kicker + '</span>' +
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
function answerPlainHtml(q) {
  if (typeof plusSplitExplanation !== 'function') return answerBlocksHtml(q);
  const sec = plusSplitExplanation(q.explanation_html || '');
  const blocks = [];
  if (sec.point) blocks.push('<div class="answer-block"><span class="answer-label">这题在考什么</span><div class="content">' + sec.point + '</div></div>');
  if (sec.idea) blocks.push('<div class="answer-block"><span class="answer-label">怎么想到的</span><div class="content">' + sec.idea + '</div></div>');
  if (sec.steps || sec.full) blocks.push('<div class="answer-block"><span class="answer-label">一步步做</span><div class="content">' + (sec.steps || sec.full) + '</div></div>');
  if (sec.pitfall) blocks.push('<div class="answer-block"><span class="answer-label">别踩坑</span><div class="content">' + sec.pitfall + '</div></div>');
  if (!blocks.length) return answerBlocksHtml(q);
  if (q.think_html) blocks.push('<div class="answer-block think-block"><span class="answer-label think">做题思路</span><div class="content">' + q.think_html + '</div></div>');
  return '<div class="answer-block"><span class="answer-label">答案</span><div class="content">' + (q.answer_html || '') + '</div></div>' + blocks.join('');
}
function answerModeHtml(details, q) {
  return details.getAttribute('data-answer-mode') === 'plain' ? answerPlainHtml(q) : answerBlocksHtml(q);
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
      inner.innerHTML = answerModeHtml(details, q);
      inner.setAttribute('data-populated', '1');
      queueTypeset(inner);
    });
    return;
  }
  inner.innerHTML = answerModeHtml(details, q);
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
      d.querySelectorAll('.answer-mode-btn').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          const mode = btn.getAttribute('data-answer-mode') === 'plain' ? 'plain' : 'standard';
          d.setAttribute('data-answer-mode', mode);
          d.querySelectorAll('.answer-mode-btn').forEach(function (b) {
            b.classList.toggle('is-active', b === btn);
          });
          const inner = d.querySelector('.answer-inner');
          if (inner) inner.removeAttribute('data-populated');
          d.open = true;
          ensureAnswer(d);
        });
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
  if (!raw || raw === 'home' || raw === 'home/') return { name: 'home' };
  if (raw === 'questions' || raw === 'questions/') return { name: 'questions' };
  if (raw === 'notes' || raw === 'notes/') return { name: 'notes' };
  if (raw === 'rules' || raw === 'rules/') return { name: 'rules' };
  if (raw === 'graph' || raw === 'graph/') return { name: 'graph' };
  if (raw === 'exam' || raw === 'exam/' || raw.indexOf('exam/session') === 0) return { name: 'exam' };
  if (raw.indexOf('exam/result/') === 0) {
    let id = raw.slice('exam/result/'.length);
    try { id = decodeURIComponent(id); } catch (e) {}
    return { name: 'examResult', id: id };
  }
  if (raw === 'review' || raw === 'review/') return { name: 'review' };
  if (raw === 'wrong' || raw === 'wrong/') return { name: 'wrong' };
  if (raw === 'wrong/practice' || raw === 'wrong/practice/') return { name: 'wrongPractice' };
  if (raw === 'collect' || raw === 'collect/') return { name: 'collect' };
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
  if (raw === 'materials' || raw === 'materials/') return { name: 'materials' };
  if (raw === 'notebook' || raw === 'notebook/') return { name: 'notebook' };
  if (raw === 'paper' || raw === 'paper/') return { name: 'paper' };
  if (raw === 'game' || raw === 'game/') return { name: 'game' };
  if (raw === 'data' || raw === 'data/') return { name: 'data' };
  if (raw === 'submit' || raw === 'submit/') return { name: 'submit' };
  if (raw === 'ai' || raw === 'ai/') return { name: 'ai' };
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
  const active = name === 'question' ? 'questions' : (name === 'note' ? 'notes' : (name === 'rule' ? 'rules' : (name === 'examResult' ? 'exam' : (name === 'wrongPractice' ? 'wrong' : ((name === 'upload' || name === 'uploadNew' || name === 'uploadEdit' || name === 'collect') ? 'uploads' : name)))));
  document.querySelectorAll('#main-nav a').forEach(function (a) {
    if (a.getAttribute('data-nav') === active) a.classList.add('active');
    else a.classList.remove('active');
  });
  document.querySelectorAll('#main-nav .nav-group').forEach(function (group) {
    const toggle = group.querySelector('[data-nav-toggle]');
    const hasActive = !!group.querySelector('a.active');
    if (toggle) toggle.classList.toggle('active', hasActive);
    group.classList.toggle('has-active', hasActive);
  });
  closeNavGroups();
}

function positionNavMenu(group) {
  const menu = group.querySelector('.nav-group-menu');
  const toggle = group.querySelector('[data-nav-toggle]');
  if (!menu || !toggle) return;
  menu.style.position = '';
  menu.style.top = '';
  menu.style.left = '';
  menu.style.right = '';
  menu.style.minWidth = '';
  if (window.innerWidth <= 700) {
    const r = toggle.getBoundingClientRect();
    menu.style.position = 'fixed';
    menu.style.top = Math.round(r.bottom + 8) + 'px';
    menu.style.left = '12px';
    menu.style.right = '12px';
    menu.style.minWidth = '0';
  }
}

function closeNavGroups() {
  document.querySelectorAll('#main-nav .nav-group.open').forEach(function (group) {
    group.classList.remove('open');
    const toggle = group.querySelector('[data-nav-toggle]');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    const menu = group.querySelector('.nav-group-menu');
    if (menu) {
      menu.style.position = '';
      menu.style.top = '';
      menu.style.left = '';
      menu.style.right = '';
      menu.style.minWidth = '';
    }
  });
}

function initNavGroups() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  const pathGroup = document.getElementById('nav-path-group');
  if (pathGroup) {
    pathGroup.addEventListener('click', function (e) {
      const toggle = e.target.closest('#nav-path-toggle');
      if (toggle) {
        e.preventDefault();
        const open = !pathGroup.classList.contains('open');
        closeNavGroups();
        pathGroup.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      const link = e.target.closest('[data-nav-path-entry]');
      if (link) {
        rememberSideEntry(link.getAttribute('data-nav-path-ch') || '', link.getAttribute('data-nav-path-entry') || 'notes');
        const ch = link.getAttribute('data-nav-path-ch') || '';
        if (ch) sideState.expanded['ch:' + ch] = true;
        closeNavPathGroup();
      }
    });
  }
  nav.addEventListener('click', function (e) {
    const toggle = e.target.closest('[data-nav-toggle]');
    if (toggle) {
      e.preventDefault();
      const group = toggle.closest('.nav-group');
      const open = !group.classList.contains('open');
      closeNavGroups();
      if (open) {
        group.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
        positionNavMenu(group);
      }
      return;
    }
    if (e.target.closest('.nav-group-menu a')) closeNavGroups();
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#main-nav .nav-group')) closeNavGroups();
    if (!e.target.closest('#nav-path-group')) closeNavPathGroup();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeNavGroups(); closeNavPathGroup(); }
  });
  window.addEventListener('resize', closeNavGroups);
  window.addEventListener('scroll', closeNavGroups, { passive: true });
  let lastNavScrollY = window.scrollY || 0;
  window.addEventListener('scroll', function () {
    const y = window.scrollY || 0;
    if (y > lastNavScrollY + 4) {
      // 刚由侧栏或顶部点击打开时，忽略布局变化带来的一次滚动，避免菜单瞬间被关掉
      if (typeof navPathOpenedAt === 'undefined' || Date.now() - navPathOpenedAt > 450) closeNavPathGroup();
    }
    lastNavScrollY = y;
  }, { passive: true });
}


let graphCleanup = null;
let noteGraphCleanup = null;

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

/* ---------- 按需数据与按需模块 ---------- */
function routeNeedsQuestionHtml(route) {
  const qs = (window.GAOSHU_DATA && window.GAOSHU_DATA.questions) || [];
  if (qs.length && qs.every(function (q) { return !!q.question_html; })) return false;
  return ['questions', 'question', 'review', 'wrong', 'wrongPractice', 'exam', 'examResult', 'quiz', 'favs', 'uploads', 'upload', 'uploadNew', 'uploadEdit', 'collect', 'notebook'].indexOf(route.name) >= 0;
}
function routeNeedsNotesSummary(route) {
  return route.name === 'notes' || route.name === 'note';
}

let questionHtmlPromise = null;
function mergeQuestionHtml() {
  const m = window.GAOSHU_QUESTION_HTML || {};
  Object.keys(m).forEach(function (id) {
    const q = qById[id];
    if (q) q.question_html = m[id];
  });
}
function ensureQuestionHtmlLoaded() {
  if (window.GAOSHU_QUESTION_HTML) { mergeQuestionHtml(); return Promise.resolve(true); }
  if (!questionHtmlPromise) {
    questionHtmlPromise = loadScript('data_qhtml.js?v=' + assetVersion()).then(function (ok) {
      if (!ok) { questionHtmlPromise = null; return false; }
      mergeQuestionHtml();
      return true;
    });
  }
  return questionHtmlPromise;
}

let notesSummaryPromise = null;
function mergeNotesSummary() {
  const m = window.GAOSHU_NOTES_SUMMARY || {};
  Object.keys(m).forEach(function (id) {
    const n = noteById[id];
    if (n) n.summary_html = m[id];
  });
}
function ensureNotesSummaryLoaded() {
  if (window.GAOSHU_NOTES_SUMMARY) { mergeNotesSummary(); return Promise.resolve(true); }
  if (!notesSummaryPromise) {
    notesSummaryPromise = loadScript('data_notes_summary.js?v=' + assetVersion()).then(function (ok) {
      if (!ok) { notesSummaryPromise = null; return false; }
      mergeNotesSummary();
      return true;
    });
  }
  return notesSummaryPromise;
}

const appModuleFiles = { graph: 'app-graph.js', data: 'app-data.js', practice: 'app-practice.js', submit: 'app-submit.js', exam: 'app-exam.js', review: 'app-review.js' };
const appModulePromises = {};
function loadAppModule(name) {
  if (name === 'graph' && typeof renderGraphView === 'function') return Promise.resolve(true);
  if (name === 'data' && typeof renderDataView === 'function') return Promise.resolve(true);
  if (name === 'practice' && typeof renderQuizView === 'function') return Promise.resolve(true);
  if (name === 'submit' && typeof renderSubmitView === 'function') return Promise.resolve(true);
  if (name === 'exam' && typeof renderExamView === 'function') return Promise.resolve(true);
  if (name === 'review' && typeof renderReviewView === 'function') return Promise.resolve(true);
  if (appModulePromises[name]) return appModulePromises[name];
  const file = appModuleFiles[name];
  if (!file) return Promise.resolve(false);
  appModulePromises[name] = loadScript(file + '?v=' + assetVersion()).then(function (ok) {
    if (!ok) appModulePromises[name] = null;
    return ok;
  });
  return appModulePromises[name];
}
function missingRouteDependencies(route) {
  const missing = [];
  if (route.name === 'graph' && typeof renderGraphView !== 'function') missing.push('graph');
  if ((route.name === 'about' || route.name === 'data') && typeof renderDataView !== 'function') missing.push('data');
  if ((route.name === 'quiz' || route.name === 'wrongPractice') && typeof renderQuizView !== 'function') missing.push('practice');
  if (route.name === 'submit' && typeof renderSubmitView !== 'function') missing.push('submit');
  if ((route.name === 'exam' || route.name === 'examResult') && typeof renderExamView !== 'function') missing.push('exam');
  if ((route.name === 'review' || route.name === 'wrong' || route.name === 'favs' || route.name === 'notebook') && typeof renderReviewView !== 'function') missing.push('review');
  if (routeNeedsQuestionHtml(route) && !window.GAOSHU_QUESTION_HTML) missing.push('questions.html');
  if (routeNeedsNotesSummary(route) && !window.GAOSHU_NOTES_SUMMARY) missing.push('notes.summary');
  return missing;
}
function ensureRouteReady(route) {
  const missing = missingRouteDependencies(route);
  if (!missing.length) return Promise.resolve(true);
  const tasks = missing.map(function (key) {
    if (key === 'questions.html') return ensureQuestionHtmlLoaded();
    if (key === 'notes.summary') return ensureNotesSummaryLoaded();
    return loadAppModule(key);
  });
  return Promise.all(tasks).then(function (results) { return results.every(Boolean); });
}
