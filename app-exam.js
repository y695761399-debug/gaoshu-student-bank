/* 模拟考试与错题集模块 */
'use strict';

// ---------- 模拟考试与错题集（统一数据层保存） ----------
let examSession = null;
let examHistory = [];
let examTimerId = null;
let wrongSet = [];
const wrongState = { search: '', chapter: '', type: '', sort: 'weak' };
const favState = { search: '', chapter: '' };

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
    const mini = btn.classList.contains('wrong-mini');
    const label = on ? (mini ? '移出错题集' : '★ 已在错题集') : (mini ? '加入错题集' : '☆ 加入错题集');
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = mini ? (on ? '✓' : '+') : label;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  });
}
function toggleWrong(id, opts) {
  if (!qById[id]) return;
  const was = isWrong(id);
  const i = wrongSet.indexOf(id);
  if (i >= 0) {
    wrongSet.splice(i, 1);
    const nb = typeof notebookEntryOf === 'function' ? notebookEntryOf(id) : null;
    const hasWork = nb && ((nb.strokes && nb.strokes.length) || nb.note || nb.reason);
    if (!hasWork && typeof removeFromNotebook === 'function') removeFromNotebook(id);
  } else {
    wrongSet.push(id);
    if (typeof addToNotebook === 'function') addToNotebook(id);
  }
  saveWrongSet();
  const r = parseRoute();
  if (r.name === 'wrong' || r.name === 'wrongPractice') render();
  else {
    updateWrongButtons();
    renderSidebar(r);
  }
  if (!(opts && opts.silent) && typeof showCollectToast === 'function') {
    showCollectToast(was ? '已移出错题集' : '已加入错题集', '撤销', function () { toggleWrong(id, { silent: true }); });
  }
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
  if (wrong && wrongSet.indexOf(id) < 0) {
    wrongSet.push(id);
    if (typeof addToNotebook === 'function') addToNotebook(id);
  }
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


function renderExamView() {
  if (examSession && examSession.status === 'running') renderExamRunning();
  else renderExamSetup();
}
