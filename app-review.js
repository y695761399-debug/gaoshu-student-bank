/* 学习闭环/今日复习与错题列表模块 */
'use strict';

// ---------- 学习闭环 / 今日复习 ----------
let reviewListLimit = 8;
let wrongViewMode = 'list';
function reviewDueMeta(info) {
  if (info.mastery === 'unknown') return '不会 · 待巩固';
  if (info.mastery === 'fuzzy') return '不太熟 · 再巩固';
  if (!info.mastery) return '错题集 · 待复习';
  if (info.overdueDays > 0) return '到期复习 · 已过 ' + info.overdueDays + ' 天';
  return '到期复习 · 今天';
}
function renderReviewView() {
  const query = readHashQuery();
  const filterCh = (query.ch && DATA.stats.chapters && DATA.stats.chapters.some(function (c) { return c.name === query.ch; })) ? query.ch : '';
  const allDue = dueReviewItems();
  const due = filterCh ? dueReviewItems(filterCh) : allDue;
  const dueCount = due.length;
  const dueMastered = due.filter(function (it) { return it.info.mastery === 'mastered'; }).length;
  const unmastered = dueCount - dueMastered;
  const todayCount = reviewedTodayCount();
  const weak = weakChapterList(6);
  const kps = reviewKnowledgePoints(due, 4);
  const shown = due.slice(0, reviewListLimit);
  const weakHtml = weak.length
    ? weak.map(function (w) {
        return '<a class="weak-chip' + (filterCh === w.name ? ' is-active' : '') + '" href="#/review?ch=' + encodeURIComponent(w.name) + '">' +
          escapeHtml(w.name) + ' <span>' + w.count + ' 道待巩固</span></a>';
      }).join('')
    : '<span class="weak-none">暂无薄弱章节。做题并标记「不会 / 不太熟」或加入错题集后，这里会提醒你。</span>';
  let queueHtml = '';
  if (!dueCount) {
    queueHtml = '<div class="empty-state review-empty"><strong>' + (filterCh ? '这个章节暂时没有要复习的题' : '今天没有到期的复习') + '</strong>' +
      '<p>' + (filterCh ? '可以清除章节筛选，或去题库看看本章其他题目。' : '做几道题并标记「会了 / 不太熟 / 不会」，这里就会按间隔重复安排复习。') + '</p>' +
      '<div class="review-empty-actions">' +
        (filterCh ? '<a class="btn" href="#/review">查看全部复习</a>' : '') +
        '<a class="btn' + (filterCh ? '' : ' primary') + '" href="#/questions">去题库做题 →</a>' +
        '<a class="btn" href="#/quiz">随机练习</a>' +
      '</div>' +
    '</div>';
  } else {
    queueHtml = shown.map(function (it) {
      const hint = it.info.rec
        ? '上次间隔 ' + (it.info.interval || 1) + ' 天' + (it.info.reviewCount ? ' · 已复习 ' + it.info.reviewCount + ' 次' : '')
        : '尚未安排复习，先标记一次掌握度';
      return '<div class="review-queue-item">' +
        '<div class="review-queue-meta"><span class="review-due-tag ' + escapeHtml(it.info.mastery || 'wrong') + '">' + escapeHtml(reviewDueMeta(it.info)) + '</span>' +
          '<span class="review-due-hint">' + escapeHtml(hint) + '</span></div>' +
        questionCard(it.q, { open: false }) +
      '</div>';
    }).join('');
    if (dueCount > shown.length) {
      const more = Math.min(8, dueCount - shown.length);
      queueHtml += '<div class="review-more-wrap"><button type="button" class="btn" data-review-more="1">再显示 ' + more + ' 道</button>' +
        '<span class="review-more-note">还有 ' + (dueCount - shown.length) + ' 道待复习</span></div>';
    } else {
      queueHtml += '<p class="review-queue-end">今日清单已全部显示 · 标记「会了」后会自动把下一次复习时间往后排。</p>';
    }
  }
  const weakNotes = {};
  due.forEach(function (it) {
    if (it.info.mastery === 'mastered') return;
    (it.q.kps || []).forEach(function (k) { weakNotes[k] = (weakNotes[k] || 0) + 1; });
  });
  const weakChMap = {};
  weak.forEach(function (w) { weakChMap[w.name] = 1; });
  const uploads = uploadItems.filter(function (it) { return uploadIsApproved(it); }).slice().sort(function (a, b) {
    const ar = ((a.kpId && weakNotes[a.kpId]) ? 1 : 0) + (weakChMap[a.chapter] ? 1 : 0);
    const br = ((b.kpId && weakNotes[b.kpId]) ? 1 : 0) + (weakChMap[b.chapter] ? 1 : 0);
    if (ar !== br) return br - ar;
    return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
  });
  const uploadHtml = uploads.length
    ? '<div class="review-upload-list">' + uploads.slice(0, 4).map(function (it) {
        return '<a class="review-upload-item" href="#/upload/' + encodeURIComponent(it.id) + '">' +
          '<div class="review-upload-main"><strong>' + escapeHtml(it.title || '未命名错题') + '</strong>' +
            '<span>' + escapeHtml(it.chapter || '未分类') + (it.kpTitle || (it.kpId && noteById[it.kpId]) ? ' · ' + escapeHtml(it.kpTitle || noteById[it.kpId].title) : '') + '</span></div>' +
          '<span class="review-upload-go">看题 →</span>' +
        '</a>';
      }).join('') + '</div>'
    : '<p class="review-empty-tip">还没有已入库的上传题。拍照收进收题箱并确认入库后，会在这里回看并串起相关题。</p>';
  const kpHtml = kps.length
    ? '<div class="review-kp-grid">' + kps.map(function (kp) {
        return '<article class="review-kp-card">' +
          '<div class="review-kp-top"><a class="review-kp-title" href="#/note/' + encodeURIComponent(kp.note.id) + '">' + escapeHtml(kp.note.title) + '</a>' +
            '<span class="review-kp-count">' + kp.weakCount + ' 道待巩固</span></div>' +
          '<p class="review-kp-meta">' +
            (kp.dueCount ? kp.dueCount + ' 道在今日清单' : '相关题不在今日清单') +
            (kp.uploadCount ? ' · 我的上传 ' + kp.uploadCount + ' 道' : '') +
          '</p>' +
          '<div class="review-kp-questions">' +
            (kp.questions.length
              ? kp.questions.map(function (q) {
                  return '<a class="review-kp-q" href="#/q/' + encodeURIComponent(q.id) + '"><span>' + escapeHtml(q.title) + '</span><small>' + escapeHtml(q.type) + ' · ' + escapeHtml(q.chapter) + '</small></a>';
                }).join('')
              : '<span class="review-kp-none">相关题都在今日清单里，或已经标记为会了。</span>') +
          '</div>' +
          '<a class="review-kp-more" href="#/note/' + encodeURIComponent(kp.note.id) + '">打开知识点笔记 →</a>' +
        '</article>';
      }).join('') + '</div>'
    : '<div class="empty-state review-empty"><strong>暂无知识点推荐</strong><p>给题目标记「不会 / 不太熟」，或上传题目并关联知识点后，这里会自动出现相关题推荐。</p></div>';
  app.innerHTML = hero('学习闭环 · 间隔重复', '今日复习',
    filterCh
      ? '当前只看「' + filterCh + '」的待复习题。'
      : '把不会、不太熟、错题和到期需要回看的题放在一起；标记后会按 1 / 3 / 7 天逐步拉长复习间隔。') +
    '<section class="review-page">' +
      (filterCh ? '<div class="review-filter-bar"><span>当前章节：<strong>' + escapeHtml(filterCh) + '</strong></span><a class="btn" href="#/review">查看全部章节</a></div>' : '') +
      '<div class="review-stats">' +
        '<div class="review-stat due"><span>今日待复习</span><strong>' + dueCount + '</strong><small>当前范围</small></div>' +
        '<div class="review-stat weak"><span>待巩固</span><strong>' + unmastered + '</strong><small>不会 / 不太熟 / 错题</small></div>' +
        '<div class="review-stat done"><span>今日已复习</span><strong>' + todayCount + '</strong><small>道题</small></div>' +
        '<div class="review-stat chapters"><span>薄弱章节</span><strong>' + weak.length + '</strong><small>个</small></div>' +
      '</div>' +
      (typeof weakPracticeSectionHtml === 'function' ? weakPracticeSectionHtml() : '') +
      '<section class="review-section" aria-label="薄弱章节提醒">' +
        '<div class="review-section-head"><div><p class="review-eyebrow">薄弱章节提醒</p><h2>先把这些章节补一补</h2></div>' +
          (filterCh ? '<a class="today-more" href="#/review">清除章节筛选 →</a>' : '<a class="today-more" href="#/questions">去题库 →</a>') +
        '</div>' +
        '<div class="progress-weak review-weak"><span class="progress-weak-title">待巩固</span>' + weakHtml + '</div>' +
      '</section>' +
      '<section class="review-section" aria-label="今日待复习题目">' +
        '<div class="review-section-head"><div><p class="review-eyebrow">今日清单</p><h2>' + (filterCh ? '「' + escapeHtml(filterCh) + '」待复习' : '今日待复习') + ' <span class="review-count">' + dueCount + ' 道</span></h2>' +
          '<p class="review-section-desc">按「不会 → 不太熟 → 错题 → 到期已掌握」排序；标记「会了」后，这道题会安排到下一次复习。</p></div>' +
          '<div class="review-head-actions"><a class="today-more" href="#/wrong">错题集 →</a><a class="today-more" href="#/uploads">上传题 →</a></div>' +
        '</div>' +
        queueHtml +
      '</section>' +
      '<section class="review-section" aria-label="按知识点推荐相关题">' +
        '<div class="review-section-head"><div><p class="review-eyebrow">按知识点推荐</p><h2>先补这些知识点，再做相关题</h2>' +
          '<p class="review-section-desc">根据待复习题关联的知识点和上传题整理；推荐题优先选择还没掌握、且不在今日清单里的相关题。</p></div>' +
          '<a class="today-more" href="#/notes">知识点笔记 →</a>' +
        '</div>' +
        kpHtml +
      '</section>' +
      '<section class="review-section" aria-label="上传题回看">' +
        '<div class="review-section-head"><div><p class="review-eyebrow">上传题回看</p><h2>把拍照错题也串起来</h2>' +
          '<p class="review-section-desc">优先显示与你薄弱章节 / 薄弱知识点相关的上传题；点击可查看题目图片、答案图片和自己的思路。</p></div>' +
          '<a class="today-more" href="#/uploads">全部上传题 →</a>' +
        '</div>' +
        uploadHtml +
      '</section>' +
    '</section>';
  window.scrollTo(0, 0);
}

function wrongTabsHtml(active) {
  return '<div class="wrong-tabs" role="tablist" aria-label="错题与收藏">' +
    '<a class="wrong-tab' + (active === 'wrong' ? ' active' : '') + '" role="tab" aria-selected="' + (active === 'wrong' ? 'true' : 'false') + '" href="#/wrong"><span aria-hidden="true">✗</span> 错题集 <b>' + wrongSet.length + '</b></a>' +
    '<a class="wrong-tab' + (active === 'favs' ? ' active' : '') + '" role="tab" aria-selected="' + (active === 'favs' ? 'true' : 'false') + '" href="#/wrong?tab=favs"><span aria-hidden="true">★</span> 我的收藏 <b>' + favSet.length + '</b></a>' +
  '</div>';
}

function updateFavsMergedList() {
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

function renderFavsInWrong(wq) {
  favState.chapter = wq.ch || '';
  const all = favSet.map(function (id) { return qById[id]; }).filter(Boolean).reverse();
  const chapters = DATA.stats.chapters || [];
  const favChCount = {};
  all.forEach(function (q) { favChCount[q.chapter || '未分类'] = (favChCount[q.chapter || '未分类'] || 0) + 1; });
  const chapterOptions = '<option value="">全部章节</option>' + chapters.filter(function (c) {
    return (favChCount[c.name] || 0) > 0 || favState.chapter === c.name;
  }).map(function (c, i) {
    const label = typeof sidebarChapterTitle === 'function' ? sidebarChapterTitle(c.name, i) : c.name;
    return '<option value="' + escapeHtml(c.name) + '"' + (favState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(label) + '（' + (favChCount[c.name] || 0) + '）</option>';
  }).join('');
  const hashFor = function (extra) {
    const parts = [];
    if (extra && extra.ch) parts.push('ch=' + encodeURIComponent(extra.ch));
    return '#/wrong?tab=favs' + (parts.length ? '&' + parts.join('&') : '');
  };
  app.innerHTML = hero('错题与收藏', '我的收藏', all.length
    ? '已收藏 ' + all.length + ' 道题，随时可以回来集中练习；在题目卡片底部点击“☆ 收藏”即可添加。'
    : '还没有收藏题目。在任意题目卡片底部点击“☆ 收藏”，把想稍后再做的题目集中到这里。') +
    wrongTabsHtml('favs') +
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
      updateFavsMergedList();
    });
    search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
  }
  const chSel = document.getElementById('fav-chapter');
  if (chSel) chSel.addEventListener('change', function () {
    favState.chapter = chSel.value || '';
    try { history.replaceState(null, '', hashFor({ ch: favState.chapter })); } catch (e) {}
    updateFavsMergedList();
    renderSidebar(parseRoute());
  });
  const reset = document.getElementById('fav-reset');
  if (reset) reset.addEventListener('click', function () {
    favState.search = '';
    favState.chapter = '';
    if (search) search.value = '';
    if (chSel) chSel.value = '';
    try { history.replaceState(null, '', hashFor({})); } catch (e) {}
    updateFavsMergedList();
    renderSidebar(parseRoute());
  });
  updateFavsMergedList();
}

function renderWrongView() {
  const wq = readHashQuery();
  const isFavTab = parseRoute().name === 'favs' || wq.tab === 'favs';
  if (isFavTab) { renderFavsInWrong(wq); return; }
  if (typeof syncWrongNotebook === 'function') syncWrongNotebook();
  wrongState.chapter = wq.ch || '';
  const chapters = DATA.stats.chapters || [];
  const types = DATA.stats.types || [];
  const all = wrongSet.map(function (id) { return qById[id]; }).filter(Boolean);
  app.innerHTML = hero('错题复习', '我的错题集', all.length
    ? '已收集 ' + all.length + ' 道错题；做题时答错的题目会自动加入，也可以随时手动加入或移除。支持三色批注、错因、便签和知识点关联。'
    : '还没有错题。做题时答错的题目会自动加入，也可以在题目卡片底部手动加入。') +
    wrongTabsHtml('wrong') +
    '<div class="practice-entry">' +
      (all.length ? '<a class="btn primary" href="#/wrong/practice?fresh=1" id="start-wrong-practice">重新做一遍错题（' + all.length + ' 题）→</a>' : '') +
      '<a class="btn' + (all.length ? '' : ' primary') + '" href="#/submit?mode=wrong" id="upload-entry-wrong">＋ 上传错题</a>' +
      '<span class="practice-entry-tip">' + (all.length ? '按错题集随机出题，答对后可选择移出错题集；收藏、上传错题可一键进入对应列表' : '把不会的题拍照上传，写下自己的思路，直接加入错题集') + '</span>' +
    '</div>' +
    '<section class="toolbar" aria-label="错题筛选">' +
      '<div class="toolbar-row">' +
        '<div class="search-box"><input id="wrong-search" type="search" placeholder="搜索我的错题…" value="' + escapeHtml(wrongState.search) + '" aria-label="搜索错题"></div>' +
        '<select id="wrong-chapter" aria-label="错题章节"><option value="">全部章节</option>' + chapters.map(function (c) { return '<option value="' + escapeHtml(c.name) + '"' + (wrongState.chapter === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '（' + c.count + '）</option>'; }).join('') + '</select>' +
        '<select id="wrong-type" aria-label="错题题型"><option value="">全部题型</option>' + types.map(function (t) { return '<option value="' + escapeHtml(t.name) + '"' + (wrongState.type === t.name ? ' selected' : '') + '>' + escapeHtml(t.name) + '（' + t.count + '）</option>'; }).join('') + '</select>' +
        '<select id="wrong-sort" aria-label="错题复习排序"><option value="weak"' + (wrongState.sort === 'weak' ? ' selected' : '') + '>薄弱优先（不会 → 不太熟）</option><option value="recent"' + (wrongState.sort === 'recent' ? ' selected' : '') + '>最近复习优先</option></select>' +
        '<button type="button" class="btn" id="wrong-reset">重置筛选</button>' +
        '<button type="button" class="btn' + (wrongViewMode === 'kp' ? ' primary' : '') + '" id="wrong-view-toggle" aria-pressed="' + (wrongViewMode === 'kp' ? 'true' : 'false') + '">' + (wrongViewMode === 'kp' ? '按题目查看' : '按知识点查看') + '</button>' +
      '</div>' +
    '</section>' +
    '<p class="result-bar" id="wrong-result"></p>' +
    '<div class="q-list nb-list" id="notebook-list"></div>';
  const search = document.getElementById('wrong-search');
  const chSel = document.getElementById('wrong-chapter');
  const tySel = document.getElementById('wrong-type');
  const sortSel = document.getElementById('wrong-sort');
  const reset = document.getElementById('wrong-reset');
  if (search) {
    search.addEventListener('input', function () { wrongState.search = search.value || ''; if (wrongState.search.trim()) ensureSearchIndexLoaded(); updateWrongList(); });
    search.addEventListener('focus', function () { ensureSearchIndexLoaded(); });
  }
  if (chSel) chSel.addEventListener('change', function () {
    wrongState.chapter = chSel.value || '';
    try { history.replaceState(null, '', '#/wrong' + (wrongState.chapter ? '?ch=' + encodeURIComponent(wrongState.chapter) : '')); } catch (e) {}
    updateWrongList();
  });
  if (tySel) tySel.addEventListener('change', function () { wrongState.type = tySel.value || ''; updateWrongList(); });
  if (sortSel) sortSel.addEventListener('change', function () { wrongState.sort = sortSel.value || 'weak'; updateWrongList(); });
  if (reset) reset.addEventListener('click', function () {
    wrongState.search = '';
    wrongState.chapter = '';
    wrongState.type = '';
    wrongState.sort = 'weak';
    try { history.replaceState(null, '', '#/wrong'); } catch (e) {}
    render();
  });
  const viewToggle = document.getElementById('wrong-view-toggle');
  if (viewToggle) viewToggle.addEventListener('click', function () { wrongViewMode = wrongViewMode === 'kp' ? 'list' : 'kp'; render(); });
  if (typeof notebookBindPage === 'function') notebookBindPage();
  updateWrongList();
}

function wrongKnowledgeGroups(items) {
  const noteRank = {};
  notes.forEach(function (n, i) { noteRank[n.id] = i; });
  const map = {};
  const groups = [];
  items.forEach(function (q) {
    let kps = (q.kps || []).filter(function (id) { return noteById[id]; });
    if (!kps.length) kps = [''];
    kps.forEach(function (kp) {
      if (!map[kp]) { map[kp] = { id: kp, items: [] }; groups.push(map[kp]); }
      map[kp].items.push(q);
    });
  });
  groups.sort(function (a, b) {
    if (!a.id) return 1;
    if (!b.id) return -1;
    const ar = noteRank[a.id] != null ? noteRank[a.id] : 9999;
    const br = noteRank[b.id] != null ? noteRank[b.id] : 9999;
    return ar - br;
  });
  return groups;
}

function wrongKnowledgeHtml(items) {
  const groups = wrongKnowledgeGroups(items);
  return '<div class="wrong-kp-list">' + groups.map(function (g) {
    const head = g.id
      ? '<a class="wrong-kp-title" href="#/note/' + encodeURIComponent(g.id) + '">' + escapeHtml(noteTitle(g.id)) + '</a>'
      : '<strong class="wrong-kp-title">未关联知识点</strong>';
    const rows = g.items.map(function (q) {
      const st = progressStateOf(q.id);
      const label = masteryLabel(q.id) || '未做';
      return '<a class="wrong-kp-item" href="#/q/' + encodeURIComponent(q.id) + '">' +
        '<span class="wrong-kp-item-title">' + escapeHtml(q.title || q.id) + '</span>' +
        '<span class="progress-label ' + escapeHtml(st) + '">' + escapeHtml(label) + '</span>' +
        '<span class="wrong-kp-item-meta">' + escapeHtml(q.chapter || '') + (q.type ? ' · ' + escapeHtml(q.type) : '') + '</span>' +
      '</a>';
    }).join('');
    return '<section class="wrong-kp-group">' +
      '<div class="wrong-kp-head">' + head + '<span class="wrong-kp-count">' + g.items.length + ' 道错题</span></div>' +
      '<div class="wrong-kp-items">' + rows + '</div>' +
    '</section>';
  }).join('') + '</div>';
}

function updateWrongList() {
  const list = document.getElementById('notebook-list');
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
  if (wrongViewMode === 'kp') {
    const groupCount = wrongKnowledgeGroups(items).filter(function (g) { return g.id; }).length;
    if (bar) bar.innerHTML = '共 <strong>' + all.length + '</strong> 道错题，当前显示 <strong>' + items.length + '</strong> 道 · 按 <strong>' + groupCount + '</strong> 个知识点查看';
    if (!items.length) {
      list.innerHTML = '<div class="empty-state"><strong>' + (all.length ? '没有匹配的错题' : '错题集还是空的') + '</strong>' + (all.length ? '换一个关键词或筛选条件试试。' : '做题、模拟考试时答错的题目会自动收集到这里。') + '</div>';
      return;
    }
    list.innerHTML = wrongKnowledgeHtml(items);
    return;
  }
  if (bar) bar.innerHTML = '共 <strong>' + all.length + '</strong> 道错题，当前显示 <strong>' + items.length + '</strong> 道';
  if (!items.length) {
    list.innerHTML = '<div class="empty-state"><strong>' + (all.length ? '没有匹配的错题' : '错题集还是空的') + '</strong>' + (all.length ? '换一个关键词或筛选条件试试。' : '做题、模拟考试时答错的题目会自动收集到这里。') + '</div>';
    return;
  }
  syncWrongNotebook();
  list.innerHTML = items.map(function (item) {
    const entry = notebookEntryOf(item.id) || { qid: item.id };
    return notebookEntryHtml(entry);
  }).join('');
  if (typeof notebookInitCanvases === 'function') notebookInitCanvases(list);
  bindAnswerDetails(list);
  typesetMath(list, true);
}
