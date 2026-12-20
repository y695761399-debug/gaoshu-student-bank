/* 收藏、错题重练与随机练习模块（按需加载） */
'use strict';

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
      '<div class="practice-progress">第 ' + (st.index + 1) + ' / ' + total + ' 题' + (q.isUpload ? '' : '<button type="button" class="wrong-mini' + (isWrong(q.id) ? ' active' : '') + '" data-wrong-toggle="' + escapeHtml(q.id) + '" aria-pressed="' + (isWrong(q.id) ? 'true' : 'false') + '" title="' + (isWrong(q.id) ? '移出错题集' : '加入错题集') + '" aria-label="' + (isWrong(q.id) ? '移出错题集' : '加入错题集') + '">' + (isWrong(q.id) ? '✓' : '+') + '</button>') + '</div>' +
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
