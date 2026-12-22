/* 收藏、错题重练与随机练习模块（按需加载） */
'use strict';

// ---------- 收藏 / 稍后再做 ----------
function renderFavsView() {
  const fq = readHashQuery();
  favState.chapter = fq.ch || '';
  const all = favSet.map(function (id) { return qById[id]; }).filter(Boolean).reverse();
  const chapters = DATA.stats.chapters || [];
  const favChCount = {};
  all.forEach(function (q) { favChCount[q.chapter || '未分类'] = (favChCount[q.chapter || '未分类'] || 0) + 1; });
  const chapterOptions = '<option value="">全部章节</option>' + chapters.filter(function (c) {
    return (favChCount[c.name] || 0) > 0;
  }).map(function (c, i) {
    const label = typeof sidebarChapterTitle === 'function' ? sidebarChapterTitle(c.name, i) : c.name;
    return '<option value="' + escapeHtml(c.name) + '"' + (favState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(label) + '（' + favChCount[c.name] + '）</option>';
  }).join('');
  app.innerHTML = hero('收藏 / 稍后再做', '我的收藏', all.length
    ? '已收藏 ' + all.length + ' 道题，随时可以回来集中练习；在题目卡片底部点击“☆ 收藏”即可添加。'
    : '还没有收藏题目。在任意题目卡片底部点击“☆ 收藏”，把想稍后再做的题目集中到这里。') +
    '<section class="toolbar" aria-label="收藏筛选">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="fav-search" type="search" placeholder="搜索收藏的题目…" value="' + escapeHtml(favState.search) + '" aria-label="搜索收藏"></div>' +
        '<select id="fav-chapter" aria-label="收藏章节">' + chapterOptions + '</select>' +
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
  const chSel = document.getElementById('fav-chapter');
  if (chSel) chSel.addEventListener('change', function () {
    favState.chapter = chSel.value || '';
    try { history.replaceState(null, '', '#/favs' + (favState.chapter ? '?ch=' + encodeURIComponent(favState.chapter) : '')); } catch (e) {}
    updateFavList();
    renderSidebar(parseRoute());
  });
  const reset = document.getElementById('fav-reset');
  if (reset) reset.addEventListener('click', function () {
    favState.search = '';
    favState.chapter = '';
    if (search) search.value = '';
    if (chSel) chSel.value = '';
    try { history.replaceState(null, '', '#/favs'); } catch (e) {}
    updateFavList();
    renderSidebar(parseRoute());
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
    if (favState.chapter && q.chapter !== favState.chapter) return false;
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
function saveWrongPracticeSession(st) {
  if (!st || !Array.isArray(st.ids) || !st.ids.length) return;
  const ids = st.ids.filter(function (id) { return !!qById[id]; }).slice(0, 300);
  if (!ids.length) return;
  const idx = Math.max(0, Math.min(ids.length - 1, Number(st.index) || 0));
  practiceSession = {
    version: 1,
    type: 'questions',
    source: 'wrongPractice',
    contextHash: '#/wrong/practice',
    label: '错题重练',
    queueIds: ids,
    currentIndex: idx,
    currentQid: ids[idx],
    listScrollY: 0,
    limit: 24,
    extra: { wrong: st },
    updatedAt: Date.now()
  };
  savePracticeSession();
}
function restoreWrongPracticeSession() {
  const s = practiceSession;
  if (!s || s.source !== 'wrongPractice' || s.contextHash !== '#/wrong/practice' || !s.extra || !s.extra.wrong) return false;
  const st = s.extra.wrong;
  if (!st || !Array.isArray(st.ids) || !st.ids.length) return false;
  wrongPractice = st;
  return true;
}
function startWrongPractice(force) {
  const fresh = !!force || /[?&]fresh=1/.test(location.hash);
  if (!fresh && restoreWrongPracticeSession()) return;
  wrongPractice = { ids: shuffleList(wrongSet), index: 0, result: null, revealed: false, selected: '', removed: false, correctCount: 0, wrongCount: 0, log: [] };
  saveWrongPracticeSession(wrongPractice);
}
function renderWrongPractice() {
  const fresh = /[?&]fresh=1/.test(location.hash);
  if (fresh) {
    wrongPractice = null;
    startWrongPractice(true);
    try { history.replaceState(null, '', '#/wrong/practice'); } catch (err) {}
  }
  if (!wrongPractice) startWrongPractice(false);
  const st = wrongPractice;
  const total = st.ids.length;
  if (!total) {
    if (practiceSession && practiceSession.source === 'wrongPractice') clearPracticeSession();
    app.innerHTML = '<div class="detail"><a class="back-link" href="#/wrong">← 返回错题集</a>' +
      '<div class="empty-state"><strong>错题集还是空的</strong>做题或模拟考试中答错的题目会自动加入错题集，再来重新练吧。</div></div>';
    return;
  }
  if (st.index >= total) {
    if (practiceSession && practiceSession.source === 'wrongPractice') clearPracticeSession();
    app.innerHTML = hero('错题重练', '本次错题重练完成', '共练 ' + total + ' 题，答对 ' + st.correctCount + ' 题，答错 ' + st.wrongCount + ' 题；错题集剩余 ' + wrongSet.length + ' 道。') +
      '<div class="practice-entry"><button type="button" class="btn primary" id="practice-restart">再练一遍</button><a class="btn" href="#/wrong">返回错题集</a><a class="btn" href="#/questions">返回题库</a></div>';
    const restart = document.getElementById('practice-restart');
    if (restart) restart.addEventListener('click', function () {
      wrongPractice = null;
      startWrongPractice(true);
      try { history.replaceState(null, '', '#/wrong/practice'); } catch (err) {}
      render();
    });
    return;
  }
  saveWrongPracticeSession(st);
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
      '<div class="practice-nav">' +
        '<button type="button" class="btn wp-prev"' + (st.index <= 0 ? ' disabled' : '') + '>← 上一题</button>' +
        '<div class="practice-nav-info">错题重练 · 第 ' + (st.index + 1) + ' / ' + total + ' 题<br><span>答对后可移出错题集</span></div>' +
        '<button type="button" class="btn wp-next"' + (st.index + 1 >= total ? ' disabled' : '') + '>下一题 →</button>' +
      '</div>' +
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
  html += '<div class="collect-practice-footer"><button type="button" class="btn primary" data-collect-open="1" data-collect-qid="' + escapeHtml(q.id) + '">拍照收集</button><span>把不会的题先收进收题箱，稍后再统一整理；当前不会立即调用 AI。</span></div>';
  html += '</div>';
  app.innerHTML = html;
  typesetMath(app);

  app.querySelectorAll('.wp-prev, .wp-next').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      const dir = btn.classList.contains('wp-prev') ? -1 : 1;
      st.index = Math.max(0, Math.min(total - 1, st.index + dir));
      st.result = null;
      st.revealed = false;
      st.selected = '';
      st.removed = false;
      saveWrongPracticeSession(st);
      render();
    });
  });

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
        if (!isWrong(q.id)) {
          wrongSet.push(q.id); saveWrongSet();
          if (typeof addToNotebook === 'function') addToNotebook(q.id);
        }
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
        if (!isWrong(q.id)) {
          wrongSet.push(q.id); saveWrongSet();
          if (typeof addToNotebook === 'function') addToNotebook(q.id);
        }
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

// ---------- 随机练习 / 章节小测 / 薄弱专练 / 每日挑战 ----------
const quizState = { chapter: '', count: 6, ids: [], mode: 'random', reason: 'mixed', scope: '', rule: '' };
const WEAK_REASON_LABELS = { mixed: '综合薄弱', unknown: '不会', fuzzy: '不太熟', wrong: '错题', due: '今日到期' };
function quizWeakScore(q) {
  const m = masteryOf(q.id);
  let s = 0;
  if (m === 'unknown') s += 4;
  else if (m === 'fuzzy') s += 3;
  if (wrongSet.indexOf(q.id) >= 0) s += 2;
  if (reviewInfo(q.id).due) s += 1;
  return s;
}
function loadQuizSet() {
  let pool = questions.slice();
  if (quizState.mode === 'weak') {
    if (quizState.scope) pool = pool.filter(function (q) { return q.chapter === quizState.scope; });
    const reason = quizState.reason || 'mixed';
    const matched = pool.filter(function (q) {
      const m = masteryOf(q.id);
      if (reason === 'unknown') return m === 'unknown';
      if (reason === 'fuzzy') return m === 'fuzzy';
      if (reason === 'wrong') return wrongSet.indexOf(q.id) >= 0;
      if (reason === 'due') return reviewInfo(q.id).due;
      return m === 'unknown' || m === 'fuzzy' || wrongSet.indexOf(q.id) >= 0 || reviewInfo(q.id).due;
    });
    quizState.weakFallback = matched.length === 0;
    if (matched.length) pool = matched;
    else if (quizState.scope) pool = questions.filter(function (q) { return q.chapter === quizState.scope; });
    else pool = questions.slice();
    pool.sort(function (a, b) { return quizWeakScore(b) - quizWeakScore(a); });
  } else if (quizState.mode === 'daily') {
    const dq = typeof dailyChallengeQuestion === 'function' ? dailyChallengeQuestion() : null;
    pool = dq ? [dq] : [];
  } else if (quizState.mode === 'similar') {
    pool = pool.filter(function (q) { return q.rule === quizState.rule; });
  } else if (quizState.chapter) {
    pool = pool.filter(function (q) { return q.chapter === quizState.chapter; });
  }
  const copy = pool.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = copy[i]; copy[i] = copy[j]; copy[j] = t;
  }
  const n = quizState.mode === 'daily' ? 1 : Math.max(1, Math.min(Number(quizState.count) || 6, copy.length));
  quizState.ids = copy.slice(0, n).map(function (q) { return q.id; });
  if (typeof recordQuizPracticeSession === 'function') recordQuizPracticeSession();
  renderQuizList();
}
function renderQuizList() {
  const list = document.getElementById('quiz-list');
  const bar = document.getElementById('quiz-result');
  if (!list) return;
  const qs = quizState.ids.map(function (id) { return qById[id]; }).filter(Boolean);
  if (bar) {
    let scopeText = quizState.mode === 'weak'
      ? '薄弱项专练 · ' + (WEAK_REASON_LABELS[quizState.reason] || '综合薄弱') + ' · ' + (quizState.scope || '全部章节') + (quizState.weakFallback ? ' · 暂无符合项，先随机抽题' : '')
      : quizState.mode === 'daily' ? '每日挑战'
      : quizState.mode === 'similar' ? '同类加练 · ' + (ruleById[quizState.rule] ? (ruleById[quizState.rule].title || quizState.rule) : '同规律')
      : '随机练习 · ' + (quizState.chapter || '全部章节');
    bar.innerHTML = '本次抽到 <strong>' + qs.length + '</strong> 道题（' + escapeHtml(scopeText) + '）· 可直接展开答案，做对 / 做错都在题卡下方记录';
  }
  if (!qs.length) {
    list.innerHTML = '<div class="empty-state"><strong>暂时没有符合条件的题目</strong><p>' +
      (quizState.mode === 'weak' ? '可以先在题库里标记「不会 / 不太熟」或加入错题集，再来薄弱专练；或者换一个范围。' : '请换一个筛选条件试试。') +
      '</p><a class="btn" href="#/review">返回今日复习</a></div>';
    return;
  }
  list.innerHTML = qs.map(function (q) {
    const sim = q.rule ? '<button type="button" class="btn" data-similar-practice="' + escapeHtml(q.rule) + '" hidden>同类加练 →</button>' : '';
    return questionCard(q, { open: false }) +
      '<div class="quiz-check" data-quiz-check="' + escapeHtml(q.id) + '">' +
        '<span class="quiz-check-msg">做完这题，给自己打个分：</span>' +
        '<button type="button" class="btn quiz-ok" data-quiz-result="correct">✓ 做对了</button>' +
        '<button type="button" class="btn quiz-bad" data-quiz-result="wrong">✗ 做错了</button>' + sim +
      '</div>';
  }).join('');
  bindAnswerDetails(list);
  typesetMath(list, true);
  highlightQuizCurrent();
}
function highlightQuizCurrent() {
  const s = practiceSession;
  document.querySelectorAll('#quiz-list .q-card.is-practice-current').forEach(function (c) { c.classList.remove('is-practice-current'); });
  if (!s || s.source !== 'quiz' || s.contextHash !== location.hash) return null;
  const card = document.getElementById('q-' + s.currentQid);
  if (card) card.classList.add('is-practice-current');
  return card;
}
function restoreQuizListScroll() {
  const s = practiceSession;
  if (!s || s.source !== 'quiz' || s.contextHash !== location.hash) return;
  requestAnimationFrame(function () {
    setTimeout(function () {
      const card = document.getElementById('q-' + s.currentQid);
      if (!card) return;
      window.scrollTo(0, Math.max(0, Number(s.listScrollY) || 0));
      setTimeout(function () {
        const r = card.getBoundingClientRect();
        if (r.top < 70 || r.bottom > window.innerHeight - 20) card.scrollIntoView({ block: 'center' });
      }, 80);
    }, 60);
  });
}
function renderQuizView() {
  const qp = readHashQuery();
  const mode = (qp.mode === 'weak' || qp.mode === 'daily' || qp.mode === 'similar') ? qp.mode : 'random';
  const restored = (typeof restoreQuizPracticeSession === 'function' && restoreQuizPracticeSession());
  const prevMode = quizState.mode;
  if (!restored && mode !== prevMode) {
    quizState.mode = mode;
    quizState.ids = [];
    if (mode === 'random') quizState.chapter = '';
  }
  if (!restored && mode === 'weak') {
    quizState.scope = qp.scope || '';
    quizState.chapter = quizState.scope;
    quizState.reason = qp.reason || 'mixed';
    quizState.count = Math.max(1, Number(qp.count) || 8);
  } else if (!restored && mode === 'daily') {
    quizState.count = 1;
    quizState.chapter = '';
  } else if (!restored && mode === 'similar') {
    quizState.rule = qp.rule || '';
    quizState.count = Math.max(1, Number(qp.count) || 6);
  }
  const chapters = DATA.stats.chapters || [];
  const chOpts = '<option value="">全部章节</option>' + chapters.map(function (c) {
    return '<option value="' + escapeHtml(c.name) + '"' + (quizState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '（' + c.count + ' 题）</option>';
  }).join('');
  const countOpts = [5, 6, 8, 10].map(function (n) {
    return '<option value="' + n + '"' + (quizState.count === n ? ' selected' : '') + '>' + n + ' 题</option>';
  }).join('');
  const eyebrow = mode === 'weak' ? '今日复习 · 薄弱项专练' : mode === 'daily' ? '学习乐园 · 每日挑战' : mode === 'similar' ? '同类题型 · 加练提高' : '随机练习 · 章节小测';
  const title = mode === 'weak' ? '薄弱项专练' : mode === 'daily' ? '每日一题挑战' : mode === 'similar' ? '同类加练' : '随机练习 / 章节小测';
  const desc = mode === 'weak'
    ? '只从薄弱范围里抽题；做对会连续记录，连对 3 次自动巩固，做错自动加入错题集。'
    : mode === 'daily'
    ? '每天从高难题里挑一道；先自己思考，再用详情页的分步提示和白话解析。'
    : mode === 'similar'
    ? '从同一类题型规律里再抽几道，趁热把方法练成自己的。'
    : '不用正式组卷：选好章节后直接开始 5–10 题随机练习，点击某题即可查看答案与解析，并在题卡底部标记掌握程度。';
  let toolbarHtml = '';
  if (mode === 'random') {
    toolbarHtml = '<section class="toolbar quiz-toolbar" aria-label="随机练习设置"><div class="toolbar-row">' +
      '<label class="quiz-field">练习章节 <select id="quiz-chapter">' + chOpts + '</select></label>' +
      '<label class="quiz-field">本次题量 <select id="quiz-count">' + countOpts + '</select></label>' +
      '<button type="button" class="btn btn-primary" id="quiz-start">换一组随机题</button>' +
      '<a class="btn" href="#/wrong/practice?fresh=1">去错题重练</a><a class="btn" href="#/review">返回今日复习</a>' +
    '</div></section>';
  } else {
    const tagText = mode === 'weak'
      ? '范围：' + escapeHtml(quizState.scope || '全部章节') + ' · 弱项：' + escapeHtml(WEAK_REASON_LABELS[quizState.reason] || '综合薄弱') + ' · 共 ' + quizState.count + ' 题'
      : mode === 'daily' ? '今日挑战 · 每天 1 题'
      : '规律：' + escapeHtml(ruleById[quizState.rule] ? (ruleById[quizState.rule].title || quizState.rule) : '同类题') + ' · 共 ' + quizState.count + ' 题';
    toolbarHtml = '<section class="toolbar quiz-toolbar"><div class="toolbar-row"><span class="quiz-mode-note">' + tagText + '</span>' +
      '<button type="button" class="btn btn-primary" id="quiz-start">再换一组</button>' +
      '<a class="btn" href="#/review">返回今日复习</a>' +
      (mode === 'weak' ? '<a class="btn" href="#/wrong/practice?fresh=1">去错题重练</a>' : '') +
    '</div></section>';
  }
  app.innerHTML = hero(eyebrow, title, desc) + toolbarHtml +
    '<p class="result-bar" id="quiz-result"></p>' +
    '<div class="q-list" id="quiz-list"></div>';
  const chSel = document.getElementById('quiz-chapter');
  const countSel = document.getElementById('quiz-count');
  const startBtn = document.getElementById('quiz-start');
  if (chSel) chSel.addEventListener('change', function () { quizState.chapter = chSel.value || ''; quizState.scope = quizState.chapter; loadQuizSet(); });
  if (countSel) countSel.addEventListener('change', function () { quizState.count = Number(countSel.value) || 6; loadQuizSet(); });
  if (startBtn) startBtn.addEventListener('click', function () { loadQuizSet(); });
  if (!quizState.ids.length) loadQuizSet();
  else {
    if (!restored && typeof recordQuizPracticeSession === 'function') recordQuizPracticeSession();
    renderQuizList();
  }
  window.scrollTo(0, 0);
  restoreQuizListScroll();
}
