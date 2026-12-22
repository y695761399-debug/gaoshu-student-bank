/* 视图模块：通用 UI、卡片、首页/题库/笔记/规律渲染 */
'use strict';

function statPills() {
  return '<div class="hero-stats">内容概览：' +
    bankTotalQuestions() + ' 道题 · ' +
    notes.length + ' 篇笔记' +
    (rules.length ? ' · ' + rules.length + ' 条规律' : '') +
    ' · ' + DATA.stats.chapters.length + ' 个章节' +
    ' · ' + bankTotalTypes() + ' 种题型' +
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
  document.querySelectorAll('.q-card, .nb-card[data-nb-card]').forEach(function (card) {
    const isNb = card.classList.contains('nb-card');
    const cardQid = isNb ? card.getAttribute('data-nb-card') : (card.id.indexOf('q-') === 0 ? card.id.slice(2) : '');
    if (cardQid !== qid) return;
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
      '<h3 class="q-title">' + ((opts && opts.detail) ? escapeHtml(q.title) : '<a class="q-title-link" href="#/q/' + encodeURIComponent(q.id) + '" data-q-open="' + escapeHtml(q.id) + '" title="打开题目详情">' + escapeHtml(q.title) + '</a>') + '</h3>' +
      '<div class="q-head-tools">' +
        (!q.isUpload ? hintButtonHtml(q) : '') +
        cheatButtonHtml(q) +
        (q.isUpload ? '' : '<button type="button" class="wrong-toggle wrong-top' + (isWrong(q.id) ? ' active' : '') + '" data-wrong-toggle="' + escapeHtml(q.id) + '" aria-pressed="' + (isWrong(q.id) ? 'true' : 'false') + '" title="' + (isWrong(q.id) ? '移出错题集' : '加入错题集') + '">' + (isWrong(q.id) ? '★ 已在错题集' : '☆ 加入错题集') + '</button>') +
        '<div class="badges">' +
          '<span class="badge chapter">' + escapeHtml(q.chapter) + '</span>' +
          '<span class="badge type">' + escapeHtml(q.type) + '</span>' +
          difficultyBadge(q) +
          '<span class="badge score">' + escapeHtml(q.score) + ' 分</span>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="q-body">' + ((q.type === '选择题' && !(opts && opts.noChoice)) ? choiceOptionsHtml(q) : (q.question_html || '')) + '</div>' +
    '<details class="answer" data-qid="' + escapeHtml(q.id) + '"' + openAttr + '>' +
      '<summary>查看答案与解析</summary>' +
      '<div class="answer-mode" role="tablist" aria-label="解析模式">' +
        '<button type="button" class="answer-mode-btn is-active" data-answer-mode="standard" data-answer-qid="' + escapeHtml(q.id) + '">标准解析</button>' +
        '<button type="button" class="answer-mode-btn" data-answer-mode="plain" data-answer-qid="' + escapeHtml(q.id) + '">白话解析</button>' +
      '</div>' +
      '<div class="answer-inner"' + (initialOpen && q.answer_html != null ? ' data-populated="1">' + answerBlocksHtml(q) : '>') + '</div>' +
    '</details>' +
    (q.rule && ruleById[q.rule] ? '<div class="q-rule"><span class="label">同类题型规律</span>' + ruleLink(q.rule, ruleById[q.rule].title) + '</div>' : '') +
    '<div class="q-footer">' +
      '<div class="q-footer-left">' +
        '<div class="kp-links"><span class="label">相关知识点</span>' + kpHtml + '</div>' +
      '</div>' +
      '<div class="q-footer-right">' +
        '<span class="progress-label ' + progressStateOf(q.id) + '">' + escapeHtml(masteryLabel(q.id)) + '</span>' +
        '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'mastered' ? ' active' : '') + '" data-progress="mastered" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为会了">✓ 会了</button>' +
        '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'fuzzy' ? ' active' : '') + '" data-progress="fuzzy" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为不太熟">◐ 不太熟</button>' +
        '<button type="button" class="progress-btn' + (masteryOf(q.id) === 'unknown' ? ' active' : '') + '" data-progress="unknown" data-progress-qid="' + escapeHtml(q.id) + '" title="标记为不会">✗ 不会</button>' +
        '<span class="q-id">编号：' + escapeHtml(q.id) + '</span>' +
      '</div>' +
    '</div>' +
  '</article>';
}

const FORMULA_CARD_RULES = [
  { id: '2026-12-17-口袋卡-幂与对数', chapters: ['函数与极限', '导数与微分', '不定积分'] },
  { id: '2026-12-17-口袋卡-三角函数与常见方程', chapters: ['函数与极限', '导数与微分', '导数的应用', '不定积分'] },
  { id: '2026-12-17-口袋卡-常用导数公式', chapters: ['导数与微分', '导数的应用'] },
  { id: '2026-12-17-口袋卡-常用积分公式-242-250', chapters: ['不定积分', '定积分及其应用'] }
];
function formulaCardsForQuestion(q) {
  if (!q || q.isUpload) return [];
  return FORMULA_CARD_RULES.filter(function (rule) {
    return noteById[rule.id] && rule.chapters.indexOf(q.chapter) >= 0;
  });
}
function formulaCardsDisplayTitle(n) {
  const title = (n && (n.title || n.id)) || '';
  return title.replace(/^口袋卡[：:]\s*/, '').replace(/^口袋卡-/, '');
}
function cheatButtonHtml(q) {
  const cards = formulaCardsForQuestion(q);
  if (!cards.length) return '';
  const names = cards.map(function (rule) { return formulaCardsDisplayTitle(noteById[rule.id]); }).join('、');
  return '<button type="button" class="cheat-btn" data-cheat-qid="' + escapeHtml(q.id) + '" title="不离开本题，快速查看：' + escapeHtml(names) + '">' +
    '<span class="cheat-icon" aria-hidden="true">☢</span><span>作弊器</span></button>';
}
function hintButtonHtml(q) {
  return '<div class="hint-wrap">' +
    '<button type="button" class="hint-btn" data-hint-toggle="' + escapeHtml(q.id) + '" aria-haspopup="true" aria-expanded="false" title="先看提示，不直接给答案">' +
      '<span class="hint-ico" aria-hidden="true">💡</span><span>提示</span></button>' +
    '<div class="hint-menu" role="menu" hidden>' +
      '<div class="hint-menu-kicker">选择提示方式</div>' +
      '<button type="button" class="hint-menu-item" data-hint-choice="hint" role="menuitem">' +
        '<span class="hint-menu-ico" aria-hidden="true">💡</span><span><b>提示考点与思路</b><small>只看考点和解题思路，不直接给答案</small></span></button>' +
      '<button type="button" class="hint-menu-item" data-hint-choice="full" role="menuitem">' +
        '<span class="hint-menu-ico" aria-hidden="true">📖</span><span><b>完整解析</b><small>答案、白话解析、步骤与易错提醒</small></span></button>' +
    '</div></div>';
}
let formulaModalEl = null;
let formulaModalSeq = 0;
let formulaModalCards = null;
function closeFormulaCard() {
  if (!formulaModalEl) return;
  formulaModalSeq += 1;
  formulaModalEl.classList.remove('is-open');
  document.body.classList.remove('formula-modal-open');
  setTimeout(function () { if (formulaModalEl && !formulaModalEl.classList.contains('is-open')) formulaModalEl.hidden = true; }, 180);
}
function ensureFormulaModal() {
  if (formulaModalEl) return formulaModalEl;
  const el = document.createElement('div');
  el.className = 'formula-modal';
  el.hidden = true;
  el.innerHTML = '<div class="formula-modal-backdrop" data-formula-close="1"></div>' +
    '<section class="formula-modal-card" role="dialog" aria-modal="true" aria-labelledby="formula-modal-title">' +
      '<div class="formula-modal-head">' +
        '<div><span class="formula-modal-kicker">高数作弊器 · 公式速查</span><h3 id="formula-modal-title"></h3></div>' +
        '<button type="button" class="formula-modal-close" data-formula-close="1" aria-label="关闭作弊器">×</button>' +
      '</div>' +
      '<div class="formula-modal-tabs" id="formula-modal-tabs" hidden></div>' +
      '<div class="formula-modal-body" id="formula-modal-body"></div>' +
    '</section>';
  document.body.appendChild(el);
  el.addEventListener('click', function (e) {
    if (e.target.closest('[data-formula-close]')) closeFormulaCard();
    const tab = e.target.closest('[data-formula-card-tab]');
    if (tab && formulaModalCards) {
      const tabId = tab.getAttribute('data-formula-card-tab');
      if (tabId) openFormulaCard(tabId, formulaModalCards);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && formulaModalEl && formulaModalEl.classList.contains('is-open')) {
      e.preventDefault();
      e.stopPropagation();
      closeFormulaCard();
    }
  }, true);
  formulaModalEl = el;
  return el;
}
let formulaCardsPromise = null;
function ensureFormulaCardsLoaded() {
  if (window.GAOSHU_FORMULA_CARDS) return Promise.resolve(true);
  if (!formulaCardsPromise) {
    formulaCardsPromise = loadScript('data_formula_cards.js?v=' + assetVersion()).then(function (ok) {
      if (!ok) formulaCardsPromise = null;
      return ok;
    });
  }
  return formulaCardsPromise;
}
function openCheatForQuestion(qid) {
  const q = qById[qid];
  if (!q) return;
  const cards = formulaCardsForQuestion(q);
  if (!cards.length) return;
  const ids = cards.map(function (rule) { return rule.id; });
  openFormulaCard(ids[0], ids.length > 1 ? ids : null);
}
function openFormulaCard(noteId, cardIds) {
  const n = noteById[noteId];
  if (!n) return;
  const el = ensureFormulaModal();
  const seq = ++formulaModalSeq;
  const titleEl = el.querySelector('#formula-modal-title');
  const bodyEl = el.querySelector('#formula-modal-body');
  const tabsEl = el.querySelector('#formula-modal-tabs');
  formulaModalCards = Array.isArray(cardIds) && cardIds.length > 1 ? cardIds.slice() : null;
  if (tabsEl) {
    if (formulaModalCards) {
      tabsEl.hidden = false;
      tabsEl.innerHTML = formulaModalCards.map(function (id) {
        const card = noteById[id];
        return '<button type="button" class="formula-modal-tab' + (id === noteId ? ' is-active' : '') + '" data-formula-card-tab="' + escapeHtml(id) + '">' + escapeHtml(formulaCardsDisplayTitle(card)) + '</button>';
      }).join('');
    } else {
      tabsEl.hidden = true;
      tabsEl.innerHTML = '';
    }
  }
  if (titleEl) titleEl.textContent = formulaCardsDisplayTitle(n);
  if (bodyEl) bodyEl.innerHTML = '<p class="formula-modal-loading">正在翻开口袋卡…</p>';
  el.hidden = false;
  requestAnimationFrame(function () { el.classList.add('is-open'); });
  document.body.classList.add('formula-modal-open');
  const isPocketCard = String(n.title || '').indexOf('口袋卡') === 0 ||
    String(n.id || '').indexOf('2026-12-17-口袋卡-') === 0;
  const loadPromise = isPocketCard && typeof ensureFormulaCardsLoaded === 'function'
    ? ensureFormulaCardsLoaded()
    : Promise.resolve(typeof ensureNotesBodyLoaded === 'function' ? ensureNotesBodyLoaded() : null);
  Promise.resolve(loadPromise).then(function () {
    if (!formulaModalEl || seq !== formulaModalSeq) return;
    if (bodyEl) {
      let bodyHtml = n.body_html;
      if (!bodyHtml && isPocketCard && window.GAOSHU_FORMULA_CARDS && window.GAOSHU_FORMULA_CARDS[noteId]) {
        bodyHtml = window.GAOSHU_FORMULA_CARDS[noteId].body_html;
        if (bodyHtml) n.body_html = bodyHtml;
      }
      bodyEl.innerHTML = bodyHtml || n.summary_html || '<p>这篇口袋卡暂时还没有正文内容。</p>';
      if (typeof typesetMath === 'function') typesetMath(bodyEl);
      bodyEl.scrollTop = 0;
    }
  }).catch(function () {
    if (bodyEl) bodyEl.innerHTML = '<p>口袋卡加载失败，请稍后再试。</p>';
  });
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
var progressBattleLastPct = null;
function progressBattleHtml(mastered, total) {
  const pct = total ? Math.min(100, Math.round(mastered / total * 100)) : 0;
  const ultraLeft = (7 + pct * 0.40).toFixed(1);
  const bubble = pct >= 100 ? '啊——！' : pct >= 50 ? '有点本事……' : pct >= 1 ? '还差得远呢！' : '放马过来！';
  const caption = pct >= 100 ? 'KO！已全部通关' : pct >= 50 ? '奥特曼快逼近怪兽了，继续掌握更多题' : pct >= 1 ? '奥特曼跟着进度条走向怪兽' : '奥特曼在起点待命，标记“会了”让他出发';
  return '<div class="progress-battle" data-progress-battle data-pct="' + pct + '" style="--battle-ultra-left:' + ultraLeft + '%">' +
    '<div class="battle-head"><span class="battle-title">奥特曼出击进度 <b>' + pct + '%</b></span><span class="battle-count">已掌握 ' + mastered + ' / ' + total + ' 题</span></div>' +
    '<div class="battle-scene">' +
      '<div class="battle-track"><i style="width:' + pct + '%"></i></div>' +
      '<div class="battle-ultra">' +
        '<img class="battle-img battle-hero-idle is-on" src="AI角色/q-hero-idle.webp" alt="Q版奥特曼待机">' +
        '<img class="battle-img battle-hero-beam" data-src="AI角色/q-hero-beam.webp" alt="Q版奥特曼发射光线">' +
        '<img class="battle-img battle-hero-win" data-src="AI角色/q-hero-win.webp" alt="Q版奥特曼胜利">' +
      '</div>' +
      '<div class="battle-beam" aria-hidden="true"></div>' +
      '<div class="battle-monster">' +
        '<div class="battle-name">★ 高等数学</div>' +
        '<img class="battle-img battle-monster-idle is-on" src="AI角色/q-monster-idle.webp" alt="高等数学小怪兽">' +
        '<img class="battle-img battle-monster-down" data-src="AI角色/q-monster-down.webp" alt="被打倒的高等数学小怪兽">' +
      '</div>' +
      '<div class="battle-bubble">' + bubble + '</div>' +
      '<div class="battle-ko">KO!</div>' +
      '<div class="battle-ribbon">✦ 已全部通关 ✦</div>' +
      '<div class="battle-confetti" aria-hidden="true"></div>' +
    '</div>' +
    '<div class="battle-caption"><span class="battle-caption-text">' + caption + '</span><span class="battle-hint">25% / 50% / 75% 里程碑 · 100% 光束击倒</span></div>' +
  '</div>';
}
function progressDashboardHtml() {
  const total = questions.length;
  let mastered = 0, fuzzy = 0, unknown = 0, pending = 0;
  const weak = {};
  questions.forEach(function (q) {
    const st = progressStateOf(q.id);
    if (st === 'mastered') mastered += 1;
    else if (st === 'pending') pending += 1;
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
  const untouched = Math.max(0, total - mastered - pending - fuzzy - unknown);
  const dueCount = dueReviewItems().length;
  const uploadBankCount = uploadsAsQuestions().length;
  const weakHtml = weakList.length
    ? weakList.map(function (w) {
        return '<a class="weak-chip" href="#/review?ch=' + encodeURIComponent(w.name) + '">' +
          escapeHtml(w.name) + ' <span>' + w.count + ' 道待复习</span></a>';
      }).join('')
    : '<span class="weak-none">暂无错题记录，继续做题后会显示薄弱章节</span>';
  return '<section class="progress-dash" aria-label="学习进度">' +
    '<div class="progress-head"><h2>学习进度</h2><span class="progress-total">内置题库共 ' + total + ' 题' + (uploadBankCount ? ' · 另有我的上传 ' + uploadBankCount + ' 道' : '') + '</span><a class="progress-more" href="#/review">今日复习' + (dueCount ? ' · ' + dueCount + ' 道 →' : ' →') + '</a></div>' +
    '<div class="progress-stats">' +
      '<div class="progress-stat mastered"><strong>' + mastered + '</strong><span>已掌握</span></div>' +
      '<div class="progress-stat pending"><strong>' + pending + '</strong><span>待验证</span></div>' +
      '<div class="progress-stat fuzzy"><strong>' + fuzzy + '</strong><span>不太熟</span></div>' +
      '<div class="progress-stat review"><strong>' + unknown + '</strong><span>不会</span></div>' +
    '</div>' +
    progressBattleHtml(mastered, total) +
    (typeof gameMiniHtml === 'function' ? gameMiniHtml() : '') +
    '<div class="progress-weak"><span class="progress-weak-title">薄弱章节</span>' + weakHtml + '</div>' +
  '</section>';
}

let progressModalEl = null;
let progressModalKeyHandler = null;
let progressModalHashHandler = null;
function closeProgressModal() {
  if (!progressModalEl) return;
  progressModalEl.remove();
  progressModalEl = null;
  document.body.classList.remove('progress-modal-open');
  if (progressModalKeyHandler) {
    document.removeEventListener('keydown', progressModalKeyHandler, true);
    progressModalKeyHandler = null;
  }
  if (progressModalHashHandler) {
    window.removeEventListener('hashchange', progressModalHashHandler);
    progressModalHashHandler = null;
  }
}
function openProgressModal() {
  closeProgressModal();
  const modal = document.createElement('div');
  modal.className = 'progress-modal';
  modal.innerHTML = '<div class="progress-modal-dialog" role="dialog" aria-modal="true" aria-label="学习进度">' +
    '<button type="button" class="progress-modal-close" aria-label="关闭学习进度">×</button>' +
    progressDashboardHtml() +
  '</div>';
  document.body.appendChild(modal);
  document.body.classList.add('progress-modal-open');
  progressModalEl = modal;
  modal.querySelector('.progress-modal-close').addEventListener('click', closeProgressModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { closeProgressModal(); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a) closeProgressModal();
  });
  progressModalKeyHandler = function (e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeProgressModal();
    }
  };
  progressModalHashHandler = closeProgressModal;
  document.addEventListener('keydown', progressModalKeyHandler, true);
  window.addEventListener('hashchange', progressModalHashHandler);
  if (typeof initProgressBattle === 'function') initProgressBattle(modal);
  if (typeof typesetMath === 'function') typesetMath(modal);
}

function setBattleImage(battle, className, on) {
  battle.querySelectorAll('.' + className).forEach(function (img) {
    if (on && !img.getAttribute('src') && img.getAttribute('data-src')) img.src = img.getAttribute('data-src');
    img.classList.toggle('is-on', !!on);
  });
}
function setBattlePhaseText(battle, phase, pct) {
  const bubble = battle.querySelector('.battle-bubble');
  const caption = battle.querySelector('.battle-caption-text');
  let b = '', c = '';
  if (phase === 'charge') { b = '看我的！'; c = '蓄力瞄准…'; }
  else if (phase === 'beam') { b = '啊——！'; c = '斯派修姆光线！'; }
  else if (phase === 'down') { b = ''; c = '小怪兽被击倒！'; }
  else if (phase === 'won') { b = ''; c = 'KO！已全部通关'; }
  else {
    b = pct >= 100 ? '啊——！' : pct >= 50 ? '有点本事……' : pct >= 1 ? '还差得远呢！' : '放马过来！';
    c = pct >= 100 ? 'KO！已全部通关' : pct >= 50 ? '奥特曼快逼近怪兽了，继续掌握更多题' : pct >= 1 ? '奥特曼跟着进度条走向怪兽' : '奥特曼在起点待命，标记“会了”让他出发';
  }
  if (bubble) bubble.textContent = b;
  if (caption) caption.textContent = c;
}
function paintBattlePhase(battle, phase, pct) {
  battle.classList.remove('is-firing', 'is-hit', 'is-won');
  setBattleImage(battle, 'battle-hero-idle', phase === 'idle' || phase === 'charge');
  setBattleImage(battle, 'battle-hero-beam', phase === 'beam' || phase === 'down');
  setBattleImage(battle, 'battle-hero-win', phase === 'won');
  setBattleImage(battle, 'battle-monster-idle', phase !== 'won' && phase !== 'down');
  setBattleImage(battle, 'battle-monster-down', phase === 'down' || phase === 'won');
  if (phase === 'beam') battle.classList.add('is-firing');
  if (phase === 'won') battle.classList.add('is-won');
  battle.setAttribute('data-phase', phase);
  setBattlePhaseText(battle, phase, pct);
}
function initProgressBattle(root) {
  const battle = (root || document).querySelector('[data-progress-battle]');
  if (!battle) { progressBattleLastPct = null; return; }
  if (battle.__battleTimers) {
    battle.__battleTimers.forEach(clearTimeout);
    battle.__battleTimers = [];
  }
  const pct = Number(battle.getAttribute('data-pct')) || 0;
  const prev = progressBattleLastPct;
  progressBattleLastPct = pct;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const confettiBox = battle.querySelector('.battle-confetti');
  if (confettiBox && !confettiBox.children.length) {
    const colors = ['#3f6f9b', '#d9a62c', '#e06b52', '#6bbf7a', '#9a74c9', '#e8b537'];
    for (let i = 0; i < 24; i++) {
      const s = document.createElement('span');
      s.style.left = ((i * 37) % 94 + 3) + '%';
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = ((i % 7) * 0.07) + 's';
      s.style.transform = 'rotate(' + ((i * 47) % 180) + 'deg)';
      confettiBox.appendChild(s);
    }
  }
  if (reduced) {
    paintBattlePhase(battle, pct >= 100 ? 'won' : 'idle', pct);
    return;
  }
  if (pct < 100) {
    paintBattlePhase(battle, 'idle', pct);
    return;
  }
  const shouldPlay = prev !== null && prev < 100;
  if (!shouldPlay) {
    paintBattlePhase(battle, 'won', pct);
    return;
  }
  paintBattlePhase(battle, 'charge', pct);
  const timers = [];
  const after = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
  after(function () { paintBattlePhase(battle, 'beam', pct); }, 420);
  after(function () {
    battle.classList.remove('is-firing');
    battle.classList.add('is-hit');
    battle.setAttribute('data-phase', 'hit');
    setBattlePhaseText(battle, 'beam', pct);
  }, 1060);
  after(function () { paintBattlePhase(battle, 'down', pct); }, 1360);
  after(function () { paintBattlePhase(battle, 'won', pct); }, 1580);
  battle.__battleTimers = timers;
}

function todayCardHtml() {
  let unknown = 0, fuzzy = 0, mastered = 0;
  const total = questions.length;
  questions.forEach(function (q) {
    const m = masteryOf(q.id);
    if (m === 'unknown') unknown += 1;
    else if (m === 'fuzzy') fuzzy += 1;
    else if (m === 'mastered') mastered += 1;
  });
  const masteredPct = total ? Math.round(mastered / total * 100) : 0;
  const uploadBankCount = uploadsAsQuestions().length;
  const items = [
    { key: 'unknown', label: '不会', hint: '先弄懂', count: unknown, href: '#/questions?m=unknown' },
    { key: 'fuzzy', label: '不太熟', hint: '再巩固', count: fuzzy, href: '#/questions?m=fuzzy' },
    { key: 'wrong', label: '错题集', hint: '错题重练', count: wrongSet.length, href: '#/wrong' },
    { key: 'uploads', label: '我的上传', hint: '拍照错题', count: uploadBankCount, href: '#/uploads' },
    { key: 'favs', label: '我的收藏', hint: '稍后再做', count: favSet.length, href: '#/favs' }
  ];
  const hasAny = unknown + fuzzy + wrongSet.length + uploadBankCount + favSet.length > 0;
  const dueCount = dueReviewItems().length;
  return '<section class="today-card" aria-label="今日先看">' +
    '<div class="today-head">' +
      '<div><p class="today-eyebrow">今日先看</p><h2>今天先看这些</h2>' +
      '<button type="button" class="today-progress-btn" data-progress-modal-open aria-haspopup="dialog" aria-label="查看学习进度">' +
        '<span class="tpb-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 19V11M12 19V5M19 19v-6"/></svg></span>' +
        '<span class="tpb-text"><b>学习进度</b><i>已掌握 ' + mastered + ' / ' + total + '</i></span>' +
        '<span class="tpb-pct">' + masteredPct + '%</span>' +
      '</button>' +
      '<p class="today-desc">不用一次做很多，先把最不熟的几道捡起来。</p></div>' +
      '<a class="today-more" href="#/questions">去题库 →</a>' +
    '</div>' +
    '<a class="today-review-entry' + (dueCount ? '' : ' is-empty') + '" href="#/review">' +
      '<div class="today-review-main"><p class="today-review-eyebrow">学习闭环 · 间隔重复</p>' +
        '<strong>' + (dueCount ? '今日复习 · ' + dueCount + ' 道待复习' : '今日复习 · 今天已清空') + '</strong>' +
        '<span>' + (dueCount ? '不会、不太熟、错题和到期题优先；按知识点串起相关题与笔记。' : '点进去看看薄弱章节和知识点推荐，或者去题库标记几道新题。') + '</span>' +
      '</div>' +
      '<span class="today-review-go">' + (dueCount ? '开始复习 →' : '查看 →') + '</span>' +
    '</a>' +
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

// ---------- 首页 ----------
function homeEntryCardsHtml(mastered, total, pct, due, notesTotal, chapterCount, wrongCount, uploadCount, userNotes) {
  const icons = {
    today: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8"/></svg>',
    bank: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 6a2 2 0 0 1 2-2M9 8h5M9 12h5M9 16h3"/></svg>',
    know: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M8.5 15.5a6 6 0 1 1 7 0c-.7.6-1 1.4-1 2.5h-5c0-1.1-.3-1.9-1-2.5z"/></svg>',
    wrong: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.2L6 20V5a1 1 0 0 1 1-1z"/><path d="M9.5 8.5l5 5M14.5 8.5l-5 5"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11l3 3v13H5z"/><path d="M16 4v4h3M8 12h8M8 16h5"/></svg>',
    feed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/><rect x="3.5" y="3.5" width="17" height="17" rx="3"/></svg>'
  };
  const cards = [
    { cls: 'e-today', icon: 'today', idx: '01', title: '今日先看', desc: '根据掌握度推荐今天最该回看的几道题。', meta: due ? due + ' 项待复习' : '今天已清空', href: '#/review', go: '开始今日复习' },
    { cls: 'e-bank', icon: 'bank', idx: '02', title: '题库', desc: total + ' 道题按章节、难度、掌握度刷题。', meta: '已掌握 ' + mastered + ' / ' + total, href: '#/questions', go: '进入题库', progress: pct },
    { cls: 'e-know', icon: 'know', idx: '03', title: '知识点', desc: notesTotal + ' 篇概念、方法笔记，配有例题与交互图。', meta: chapterCount + ' 个章节 · 含公式口袋卡', href: '#/notes', go: '查看知识点' },
    { cls: 'e-wrong', icon: 'wrong', idx: '04', title: '错题集', desc: '收进错题、做批注，集中复习薄弱点。', meta: wrongCount ? wrongCount + ' 道待复习' : '暂无错题，做错了自动收录', href: '#/wrong', go: '查看错题' },
    { cls: 'e-note', icon: 'note', idx: '05', title: '笔记', desc: '电子错题本、纸质笔记和我的笔记都在这里。', meta: userNotes + ' 条笔记', href: '#/notebook', go: '打开笔记' },
    { cls: 'e-feed', icon: 'feed', idx: '06', title: '新题投喂', desc: '拍照、截图或输入新题，补充自己的题库。', meta: uploadCount ? '已有 ' + uploadCount + ' 道上传题' : '等待上传 · 支持图片识别', href: '#/submit', go: '投喂新题' }
  ];
  return cards.map(function (c) {
    return '<a class="home-entry ' + c.cls + '" href="' + c.href + '">' +
      '<span class="home-entry-head"><span class="home-entry-icon">' + icons[c.icon] + '</span><span class="home-entry-idx">' + c.idx + '</span></span>' +
      '<h3>' + c.title + '</h3>' +
      '<p>' + c.desc + '</p>' +
      '<span class="home-entry-status"><span class="home-status-dot"></span>' + c.meta + '</span>' +
      (c.progress !== undefined ? '<span class="home-mini-progress"><span style="width:' + Math.min(100, Math.max(0, c.progress)) + '%"></span></span>' : '') +
      '<span class="home-entry-go"><span>' + c.go + '</span><span class="home-entry-arrow" aria-hidden="true">→</span></span>' +
    '</a>';
  }).join('');
}

function homeChestHtml() {
  return '<div class="home-chest-wrap" id="home-chest-wrap">' +
    '<span class="home-rec-tag">推荐先读</span>' +
    '<span class="home-chest-spark sp1" aria-hidden="true">✦</span><span class="home-chest-spark sp2" aria-hidden="true">✧</span>' +
    '<span class="home-chest-spark sp3" aria-hidden="true">✦</span><span class="home-chest-spark sp4" aria-hidden="true">✧</span>' +
    '<div class="home-chest-halo" aria-hidden="true"></div>' +
    '<div class="home-chest-rays" aria-hidden="true"></div>' +
    '<button type="button" class="home-chest-btn" id="home-chest-btn" aria-label="打开秘籍手册">' +
      '<svg class="home-chest-svg" viewBox="0 0 240 178" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="homeWoodBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a252b"/><stop offset="1" stop-color="#591117"/></linearGradient>' +
          '<linearGradient id="homeWoodLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bd3538"/><stop offset="1" stop-color="#74171d"/></linearGradient>' +
          '<linearGradient id="homeGoldBand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8e"/><stop offset=".5" stop-color="#d2a63e"/><stop offset="1" stop-color="#9d7520"/></linearGradient>' +
          '<linearGradient id="homeGoldPlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9c667"/><stop offset="1" stop-color="#bd9130"/></linearGradient>' +
        '</defs>' +
        '<ellipse cx="120" cy="166" rx="94" ry="9" fill="rgba(92,67,28,.16)"/>' +
        '<g class="home-chest-lid">' +
          '<path d="M27 82 C27 37 69 17 120 17 C171 17 213 37 213 82 L213 92 L27 92 Z" fill="url(#homeWoodLid)" stroke="#3e0c11" stroke-width="2"/>' +
          '<path d="M31 70 C39 40 74 25 120 25 C166 25 201 40 209 70" fill="none" stroke="url(#homeGoldBand)" stroke-width="5" stroke-linecap="round"/>' +
          '<path d="M27 84 H213" stroke="url(#homeGoldBand)" stroke-width="9"/>' +
          '<rect x="60" y="23" width="13" height="69" rx="3" fill="url(#homeGoldBand)" stroke="#8b671b" stroke-width="1"/>' +
          '<rect x="167" y="23" width="13" height="69" rx="3" fill="url(#homeGoldBand)" stroke="#8b671b" stroke-width="1"/>' +
          '<circle cx="120" cy="50" r="12" fill="#254c70" stroke="url(#homeGoldBand)" stroke-width="4"/>' +
          '<circle cx="120" cy="50" r="4.5" fill="#72c7d3"/>' +
          '<circle cx="66.5" cy="32" r="2.4" fill="#fff0b0"/><circle cx="173.5" cy="32" r="2.4" fill="#fff0b0"/>' +
        '</g>' +
        '<g class="home-chest-body">' +
          '<rect x="28" y="88" width="184" height="75" rx="8" fill="url(#homeWoodBody)" stroke="#3e0c11" stroke-width="2"/>' +
          '<rect x="28" y="92" width="184" height="10" fill="url(#homeGoldBand)" opacity=".9"/>' +
          '<rect x="60" y="103" width="13" height="60" rx="3" fill="url(#homeGoldBand)" stroke="#8b671b" stroke-width="1"/>' +
          '<rect x="167" y="103" width="13" height="60" rx="3" fill="url(#homeGoldBand)" stroke="#8b671b" stroke-width="1"/>' +
          '<rect x="38" y="145" width="168" height="10" rx="4" fill="url(#homeGoldBand)" opacity=".9"/>' +
          '<path d="M104 92 H136 V122 C136 132 128 137 120 137 C112 137 104 132 104 122 Z" fill="url(#homeGoldPlate)" stroke="#8a6418" stroke-width="1.5"/>' +
          '<path d="M120 104 a5 5 0 0 0 -2 9 l-1 8 h6 l-1 -8 a5 5 0 0 0 -2 -9z" fill="#5e4515"/>' +
          '<rect x="70" y="116" width="42" height="28" rx="4" fill="rgba(255,236,168,.10)" stroke="rgba(246,220,142,.55)" stroke-width="1"/>' +
          '<path d="M76 124 l7 8 -7 8 M83 124 l-7 8 7 8" fill="none" stroke="rgba(246,220,142,.55)" stroke-width="1.5" stroke-linecap="round"/>' +
          '<circle cx="31" cy="90" r="3" fill="#f3d274"/><circle cx="209" cy="90" r="3" fill="#f3d274"/>' +
          '<circle cx="31" cy="160" r="3" fill="#e6bd54"/><circle cx="209" cy="160" r="3" fill="#e6bd54"/>' +
        '</g>' +
      '</svg>' +
      '<span class="home-chest-label">秘籍手册</span>' +
      '<span class="home-chest-sub">第一次用 · 先点这里</span>' +
      '<span class="home-chest-cta" id="home-chest-cta">点击开启宝箱 →</span>' +
    '</button>' +
  '</div>';
}

function renderHomeView() {
  const total = questions.length;
  let mastered = 0;
  questions.forEach(function (q) { if (masteryOf(q.id) === 'mastered') mastered += 1; });
  const pct = total ? Math.round(mastered / total * 100) : 0;
  const due = dueReviewItems().length;
  const notesTotal = (typeof notes !== 'undefined' && notes) ? notes.length : 0;
  const chapterCount = (DATA.stats && DATA.stats.parts) ? DATA.stats.parts.filter(function (p) { return p.count > 0; }).length : 0;
  const wrongCount = wrongSet.length;
  const uploadCount = uploadsAsQuestions().length;
  const userNotes = (typeof userNoteCount === 'function') ? userNoteCount() : 0;
  const dailyQ = (typeof dailyChallengeQuestion === 'function') ? dailyChallengeQuestion() : null;
  const dailyHref = dailyQ ? '#/q/' + encodeURIComponent(dailyQ.id) + '?daily=1' : '#/questions?level=7-10';
  const dailyTitle = dailyQ ? escapeHtml(dailyQ.title) : '今日难题';
  const dailyLv = (dailyQ && dailyQ.difficulty_level) ? dailyQ.difficulty_level : 7;
  const myBoxLinks = [
    ['错题集', wrongCount, '#/wrong'],
    ['我的收藏', favSet.length, '#/favs'],
    ['上传错题', uploadCount, '#/uploads'],
    ['新题投喂', '', '#/submit'],
    ['收题箱', (typeof collectPendingCount === 'function') ? collectPendingCount() : 0, '#/collect']
  ];
  const otherLinks = [
    ['知识图谱', '#/graph'],
    ['模拟考试', '#/exam'],
    ['随机练习', '#/quiz'],
    ['AI 识题设置', '#/ai'],
    ['数据管理', '#/data']
  ];
  function linksHtml(list) {
    return list.map(function (it) {
      const count = it.length > 2 ? it[1] : '';
      const href = it.length > 2 ? it[2] : it[1];
      return '<a class="home-moved-link" href="' + href + '"><span>' + it[0] + '</span>' + (count !== '' ? '<span class="home-mcnt">' + count + '</span>' : '') + '</a>';
    }).join('');
  }
  app.innerHTML = '<div class="home-wrap">' +
    '<section class="home-hero">' +
      '<div class="home-hero-title">' +
        '<div class="home-eyebrow">首页 · 学习目录</div>' +
        '<h1 class="home-title">高等数学</h1>' +
        '<div class="home-hero-line"><b>学生题库</b> · <b>' + total + ' 道题</b> · <b>' + notesTotal + ' 篇知识点</b> · <b>' + (typeof rules !== 'undefined' ? rules.length : 15) + ' 条规律</b></div>' +
        '<div class="home-hero-note">先看手册，再选入口；今天学什么，从这里一眼看清。</div>' +
        '<div class="home-summary-strip">' +
          '<span class="home-summary-chip"><b>' + pct + '%</b> 已掌握 ' + mastered + '/' + total + '</span>' +
          '<span class="home-summary-chip warn"><b>' + wrongCount + '</b> 错题</span>' +
          '<span class="home-summary-chip"><b>' + due + '</b> 今日待复习</span>' +
          '<span class="home-summary-chip gold"><b>' + userNotes + '</b> 条笔记</span>' +
        '</div>' +
      '</div>' +
      homeChestHtml() +
      '<a class="home-daily" href="' + dailyHref + '" aria-label="每日挑战">' +
        '<span class="home-daily-top"><span class="home-daily-title">每日挑战</span><span class="home-daily-lv">Lv.' + dailyLv + '</span></span>' +
        '<span class="home-daily-q">' + dailyTitle + '</span>' +
        '<span class="home-daily-sub">今天这道难题，敢不敢来试试？<br>自想 3 分钟，再看分步提示。</span>' +
        '<span class="home-daily-btn">开战 →</span>' +
        '<span class="home-daily-stamp" aria-hidden="true">今日<br>挑战</span>' +
      '</a>' +
    '</section>' +
    continueCardHtml() +
    '<div class="home-grid-head"><div><span class="home-grid-title">学习入口</span><span class="home-grid-sub">从最需要的开始</span></div><span class="home-grid-count">共 6 个入口</span></div>' +
    '<div class="home-grid">' + homeEntryCardsHtml(mastered, total, pct, due, notesTotal, chapterCount, wrongCount, uploadCount, userNotes) + '</div>' +
    '<div class="home-moved-row">' +
      '<section class="home-moved-card home-mybox" aria-label="我的题匣">' +
        '<div class="home-moved-head"><span class="home-moved-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-3.2L6 20V5a1 1 0 0 1 1-1z"/><path d="M9.5 8.5l5 5M14.5 8.5l-5 5"/></svg></span><div><div class="home-moved-title">我的题匣</div><div class="home-moved-sub">错题、收藏和上传的题都在这里</div></div><span class="home-moved-tag">移自目录</span></div>' +
        '<div class="home-moved-links">' + linksHtml(myBoxLinks) + '</div>' +
      '</section>' +
      '<section class="home-moved-card home-otherbox" aria-label="其他">' +
        '<div class="home-moved-head"><span class="home-moved-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/></svg></span><div><div class="home-moved-title">其他</div><div class="home-moved-sub">图谱、考试、练习与设置</div></div><span class="home-moved-tag">移自目录</span></div>' +
        '<div class="home-moved-links">' + linksHtml(otherLinks) + '</div>' +
      '</section>' +
    '</div>' +
    '<div class="home-battle-wrap">' + progressBattleHtml(mastered, total) + '</div>' +
  '</div>';

  const chestBtn = document.getElementById('home-chest-btn');
  if (chestBtn) chestBtn.addEventListener('click', function () {
    const wrap = document.getElementById('home-chest-wrap');
    if (wrap && !wrap.classList.contains('is-open')) {
      wrap.classList.add('is-open');
      const cta = document.getElementById('home-chest-cta');
      if (cta) cta.textContent = '金光已开启 · 进入秘籍手册 →';
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () { location.hash = '#/about'; }, reduce ? 60 : 520);
    } else {
      location.hash = '#/about';
    }
  });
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
  const masteryCounts = { unknown: 0, fuzzy: 0, mastered: 0, pending: 0 };
  questions.forEach(function (q) {
    const m = masteryOf(q.id);
    if (m === 'unknown' || m === 'fuzzy' || m === 'mastered' || m === 'pending') masteryCounts[m] += 1;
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
    '<option value="pending"' + (state.q.mastery === 'pending' ? ' selected' : '') + '>待验证（' + (masteryCounts.pending || 0) + '）</option>' +
    '<option value="unknown"' + (state.q.mastery === 'unknown' ? ' selected' : '') + '>不会（' + masteryCounts.unknown + '）</option>' +
    '<option value="fuzzy"' + (state.q.mastery === 'fuzzy' ? ' selected' : '') + '>不太熟（' + masteryCounts.fuzzy + '）</option>' +
    '<option value="mastered"' + (state.q.mastery === 'mastered' ? ' selected' : '') + '>会了（' + masteryCounts.mastered + '）</option>';
  const sortOptions = '<option value="asc"' + (state.q.sort !== 'desc' ? ' selected' : '') + '>难易程度排序</option>' +
    '<option value="desc"' + (state.q.sort === 'desc' ? ' selected' : '') + '>由难到易</option>';
  app.innerHTML = hero('高职高专 / 专升本 · 高等数学', '《高等数学》学生题库', totalQuestions + ' 道题' + (uploadCount ? '（内置 ' + questions.length + ' 道 + 我的上传 ' + uploadCount + ' 道）' : '') + '，内置题答案与详细解析点击展开；配套 ' + DATA.notes.length + ' 篇知识点讲解笔记。') +
    continueCardHtml() +
    (typeof collectReminderHtml === 'function' ? collectReminderHtml() : '') +
    (typeof collectQuickLinkHtml === 'function' ? collectQuickLinkHtml() : '') +
    todayCardHtml() +
    '<section class="toolbar" aria-label="题目筛选">' +
      '<div class="toolbar-row">' +
        '<select id="q-chapter" aria-label="按章节筛选">' + chapterOptions + '</select>' +
        '<select id="q-level" aria-label="按难度等级筛选">' + levelOptions + '</select>' +
        '<select id="q-mastery" aria-label="按掌握度筛选">' + masteryOptions + '</select>' +
        '<select id="q-sort" aria-label="题目排序">' + sortOptions + '</select>' +
      '</div>' +
      '<div class="q-type-row">' +
        '<div class="chips" id="q-types" aria-label="按题型筛选">' + tyChips + '</div>' +
        '<div class="q-type-actions">' +
          '<button type="button" class="btn" id="q-expand">' + (state.q.expanded ? '收起全部答案' : '展开全部答案') + '</button>' +
          '<button type="button" class="btn" id="q-reset">重置筛选</button>' +
        '</div>' +
      '</div>' +
      '<p class="shortcut-hint">快捷键：<kbd>/</kbd> 或 <kbd>Ctrl</kbd>+<kbd>K</kbd> 聚焦侧栏搜索 · <kbd>Enter</kbd>（聚焦题目时）展开答案 · <kbd>A</kbd> 全部答案 · <kbd>Esc</kbd> 关闭侧栏/抽屉</p>' +
    '</section>' +
    '<p class="result-bar" id="q-result"></p>' +
    '<div class="q-list" id="q-list"></div>';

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
    state.q.sort = e.target.value || 'asc';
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
    const chSel = document.getElementById('q-chapter'); if (chSel) chSel.value = '';
    const lvSel = document.getElementById('q-level'); if (lvSel) lvSel.value = '';
    const mSel = document.getElementById('q-mastery'); if (mSel) mSel.value = '';
    const sortSel = document.getElementById('q-sort'); if (sortSel) sortSel.value = 'asc';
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
  if (typeof preparePracticeListRestore === 'function') preparePracticeListRestore();
  updateQuestionList();
  window.scrollTo(0, 0);
  if (typeof finishPracticeListRestore === 'function') finishPracticeListRestore();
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
  {
    const sign = state.q.sort === 'desc' ? -1 : 1;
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
  if (state.q.sort === 'asc') filters.push('排序：难易程度');
  if (state.q.sort === 'desc') filters.push('排序：由难到易');
  if (state.q.search.trim()) filters.push('关键词：「' + state.q.search.trim() + '」');
  const bankUploadCount = uploadsAsQuestions().length;
  bar.innerHTML = '共 <strong>' + bankTotalQuestions() + '</strong> 道题' + (bankUploadCount ? '（内置 ' + questions.length + ' + 我的上传 ' + bankUploadCount + '）' : '') + '，当前显示 <strong>' + shown.length + '</strong> / ' + items.length + ' 道' +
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
  const pNav = typeof practiceNavInfo === 'function' ? practiceNavInfo(id) : null;
  const backHref = pNav ? escapeHtml(pNav.contextHash) : '#/questions';
  const practiceNavHtml = pNav
    ? '<div class="practice-nav" aria-label="练习队列导航">' +
        '<button type="button" class="btn practice-prev" data-practice-step="-1" data-practice-step-qid="' + escapeHtml(id) + '"' + (pNav.prevId ? '' : ' disabled') + '>← 上一题</button>' +
        '<span class="practice-nav-info">连续练习 · 第 ' + (pNav.index + 1) + ' / ' + pNav.total + ' 题<span class="practice-nav-label">' + escapeHtml(pNav.label) + '</span></span>' +
        '<button type="button" class="btn practice-next" data-practice-step="1" data-practice-step-qid="' + escapeHtml(id) + '"' + (pNav.nextId ? '' : ' disabled') + '>下一题 →</button>' +
      '</div>'
    : '';
  app.innerHTML = '<div class="detail">' +
    '<a class="back-link" href="' + backHref + '"' + (pNav ? ' data-practice-back="1"' : '') + '>← 返回题库</a>' +
    '<section class="tri-nav" aria-label="知识位置导航">' +
      '<div class="tri-row"><span class="tri-label">所属规律</span><div class="tri-links">' + ruleHtml + '</div></div>' +
      '<div class="tri-row"><span class="tri-label">相关知识点</span><div class="tri-links">' + kpHtml + '</div></div>' +
      '<div class="tri-row"><span class="tri-label">前置知识</span><div class="tri-links">' + preHtml + '</div></div>' +
    '</section>' +
    practiceNavHtml +
    '<div class="q-list">' + questionCard(q, { focus: true, open: true, hint: true, detail: true }) + '</div>' +
    '</div>';
  bindAnswerDetails(app);
  window.scrollTo(0, 0);
  startReading('question', id);
}

// ---------- 知识点笔记页 ----------
function renderNotesView() {
  const query = readHashQuery();
  state.n.chapter = query.ch || '';
  state.n.part = query.part || '';
  state.n.search = query.q || '';
  state.n.category = query.cat || '';
  state.n.limit = 24;
  const cats = DATA.stats.categories;
  const chapters = DATA.stats.chapters || [];
  const noteChCount = {};
  notes.forEach(function (n) {
    const c = n.chapter || n.part || '其他';
    noteChCount[c] = (noteChCount[c] || 0) + 1;
  });
  const chapterLabels = {};
  chapters.forEach(function (c, i) {
    chapterLabels[c.name] = typeof sidebarChapterTitle === 'function' ? sidebarChapterTitle(c.name, i) : c.name;
  });
  const catChips = '<button type="button" class="chip" data-cat="">全部<span class="count">' + notes.length + '</span></button>' +
    cats.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) +
        '<span class="count">' + c.count + '</span></button>';
    }).join('');
  const chapterOptions = '<option value="">全部章节</option>' + chapters.filter(function (c) {
    return (noteChCount[c.name] || 0) > 0;
  }).map(function (c) {
    return '<option value="' + escapeHtml(c.name) + '"' + (state.n.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(chapterLabels[c.name] || c.name) + '（' + noteChCount[c.name] + '）</option>';
  }).join('');
  app.innerHTML = hero('概念 · 方法 · 案例', '知识点讲解笔记', DATA.notes.length + ' 篇知识点笔记，来自《高等数学总结》及《上学期内容》补充，每篇包含核心内容、数形结合、例题与易错提醒。') +
    '<section class="toolbar" aria-label="笔记筛选">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="n-search" type="search" placeholder="搜索知识点标题、摘要、正文、标签…" value="' + escapeHtml(state.n.search) + '" aria-label="搜索知识点"></div>' +
        '<select id="n-chapter" aria-label="按章节筛选">' + chapterOptions + '</select>' +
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
  document.getElementById('n-chapter').addEventListener('change', function (e) {
    state.n.chapter = e.target.value || '';
    state.n.part = '';
    state.n.limit = 24;
    try { history.replaceState(null, '', '#/notes' + (state.n.chapter ? '?ch=' + encodeURIComponent(state.n.chapter) : '')); } catch (err) {}
    updateNoteList();
    renderSidebar(parseRoute());
  });
  document.getElementById('n-reset').addEventListener('click', function () {
    state.n.search = '';
    state.n.category = '';
    state.n.part = '';
    state.n.chapter = '';
    state.n.limit = 24;
    search.value = '';
    const chapterSel = document.getElementById('n-chapter');
    if (chapterSel) chapterSel.value = '';
    try { history.replaceState(null, '', '#/notes'); } catch (err) {}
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

function notesChapterLabel(ch) {
  const chapters = DATA.stats.chapters || [];
  const idx = chapters.findIndex(function (c) { return c.name === ch; });
  return typeof sidebarChapterTitle === 'function' ? sidebarChapterTitle(ch, idx) : ch;
}

function filteredNotes() {
  const s = state.n.search.trim().toLowerCase();
  return notes.filter(function (n) {
    if (state.n.category && n.category !== state.n.category) return false;
    const nChapter = n.chapter || n.part || '';
    if (state.n.chapter && nChapter !== state.n.chapter) return false;
    if (state.n.part && (n.part || '') !== state.n.part) return false;
    if (!s) return true;
    const hay = [n.title, n.category, n.chapter || n.part || '', n.part || '', n.section || '', (n.tags || []).join(' '), stripTags(n.summary_html), searchExtra('notes', n.id)].join(' ').toLowerCase();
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
  if (state.n.chapter) filters.push('章节：' + (typeof notesChapterLabel === 'function' ? notesChapterLabel(state.n.chapter) : state.n.chapter));
  if (state.n.part) filters.push('主题：' + state.n.part);
  if (state.n.search.trim()) filters.push('关键词：「' + state.n.search.trim() + '」');
  bar.innerHTML = '共 <strong>' + notes.length + '</strong> 篇笔记，当前显示 <strong>' + shown.length + '</strong> / ' + items.length + ' 篇' +
    (filters.length ? ' · ' + escapeHtml(filters.join(' / ')) : '');
  if (!items.length) {
    list.innerHTML = '<div class="empty-state"><strong>没有找到匹配的知识点笔记</strong>试试换一个关键词，或点击「重置筛选」查看全部笔记。</div>';
    return;
  }
  const partOrder = (DATA.stats.chapters || []).map(function (p) { return p.name; });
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
      '<h2 class="notes-part-title"><span>' + escapeHtml(notesChapterLabel(g.part)) + '</span><span class="notes-part-count">' + g.total + ' 篇</span></h2>' +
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
    out.push({ href: '#/q/' + encodeURIComponent(q.id), title: q.title || q.id, meta: q.chapter || '', kind: '内置', qid: q.id, isUpload: false });
  }
  (n.related_questions || []).forEach(addBuiltIn);
  questions.forEach(function (q) {
    if ((q.kps || []).indexOf(n.id) !== -1) addBuiltIn(q.id);
  });
  uploadItems.forEach(function (it) {
    if (!it || it.kpId !== n.id || !uploadIsApproved(it)) return;
    const key = 'upload:' + it.id;
    if (seen[key]) return;
    seen[key] = true;
    out.push({ href: '#/upload/' + encodeURIComponent(it.id), title: it.title || '未命名错题', meta: '我的上传', kind: '上传', qid: '', isUpload: true });
  });
  return out;
}
function noteRelatedStatus(it) {
  if (it.isUpload) return { state: 'review', label: '上传题 · 待复习' };
  const label = masteryLabel(it.qid) || '未做';
  return { state: progressStateOf(it.qid), label: label };
}
function noteRelatedEntryHtml(n) {
  const items = noteRelatedQuestions(n);
  const links = items.slice(0, 6).map(function (it) {
    const st = noteRelatedStatus(it);
    return '<div class="note-related-row">' +
      '<a class="note-related-link" href="' + escapeHtml(it.href) + '">' +
        '<span class="note-related-link-title">' + escapeHtml(it.title) + '</span>' +
        '<span class="note-related-link-meta">' + escapeHtml(it.meta || it.kind) + '</span>' +
        '<span class="note-related-status progress-label ' + escapeHtml(st.state) + '">' + escapeHtml(st.label) + '</span>' +
      '</a>' +
    '</div>';
  }).join('');
  return '<section class="note-related-entry" aria-label="相关题目">' +
    '<div class="note-related-head">' +
      '<div><p class="note-related-eyebrow">相关题目</p><h2>共 ' + items.length + ' 道</h2></div>' +
      '<span class="note-related-tip">' + (items.length ? '点击题目可直接进入练习' : '暂无相关题目') + '</span>' +
    '</div>' +
    (links ? '<div class="note-related-links">' + links + '</div>' : '') +
    '<p class="note-related-desc">' + (items.length
      ? '根据相关知识点、笔记原有关联和你的上传题自动汇总，点开题目可查看答案与解析。'
      : '这篇笔记暂时没有关联题目。在题目里关联这篇笔记，或上传题目时选择它，这里就会出现。') + '</p>' +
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
    '<div id="note-pilot-graph" class="ig-slot"></div>' +
    '<div class="detail-body" id="note-detail-body">' + bodyHtml + '</div>' +
    relatedPanel(n) +
    noteRelatedEntryHtml(n) +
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
    var igMounted = null;
    var mountGraph = function () {
      if (!igSlot.isConnected || document.getElementById('note-pilot-graph') !== igSlot) return;
      ensureGraphLibs().then(function (ok) {
        if (ok === false || !igSlot.isConnected || document.getElementById('note-pilot-graph') !== igSlot) return;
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
    mountGraph();
    noteGraphCleanup = function () {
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
  const query = readHashQuery();
  const chFilter = query.ch || '';
  const chOrder = (DATA.stats.chapters || []).map(function (c) { return c.name; });
  const visibleRules = chFilter ? rules.filter(function (r) { return r.chapter === chFilter; }) : rules;
  const groups = [];
  const groupByCh = {};
  visibleRules.forEach(function (r) {
    const ch = r.chapter || '其他';
    if (!groupByCh[ch]) { groupByCh[ch] = { chapter: ch, items: [] }; groups.push(groupByCh[ch]); }
    groupByCh[ch].items.push(r);
  });
  groups.sort(function (a, b) {
    const ai = chOrder.indexOf(a.chapter); const bi = chOrder.indexOf(b.chapter);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  app.innerHTML = hero('解题方法 · 同类题型规律', '同类题型规律', '把同一类题目的做题思路归纳成 ' + rules.length + ' 条规律，先看识别信号和通用步骤，再对照相关题目练习。') +
    (chFilter ? '<p class="result-bar">当前章节：<strong>' + escapeHtml(notesChapterLabel(chFilter)) + '</strong> · <a href="#/rules">查看全部规律</a></p>' : '') +
    (groups.length ? groups.map(function (g) {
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
    }).join('') : '<div class="empty-state"><strong>本章节暂无同类题型规律</strong>点击「查看全部规律」浏览其他章节，或先到题目与知识点中学习。</div>');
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

function renderMaterialsView() {
  const pdf = encodeURI('materials/高等数学（全）.pdf');
  app.innerHTML = hero('原始资料 · 教材 PDF', '原始资料', '课程配套教材《高等数学（全）》PDF，可在线阅读，也可以下载保存到本机。') +
    '<section class="materials-card" aria-label="原始资料 PDF">' +
      '<div class="materials-icon" aria-hidden="true">PDF</div>' +
      '<div class="materials-info">' +
        '<span class="materials-kicker">原始资料 · 教材</span>' +
        '<h3>高等数学（全）</h3>' +
        '<p>高等数学完整教材 PDF，包含教材正文与常用公式等原始内容，适合课后查阅、复印或在电子设备上做笔记。</p>' +
        '<div class="materials-meta"><span>PDF 文档</span><span>约 23 MB</span><span>仅用于学习查阅</span></div>' +
        '<div class="materials-actions">' +
          '<a class="btn primary" href="' + pdf + '" target="_blank" rel="noopener">在线查看 PDF →</a>' +
          '<a class="btn" href="' + pdf + '" download="高等数学（全）.pdf">下载 PDF</a>' +
          '<a class="btn" href="#/questions">返回题库</a>' +
        '</div>' +
      '</div>' +
    '</section>';
  window.scrollTo(0, 0);
}
