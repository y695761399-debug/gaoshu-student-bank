/* 主入口模块：应用级事件绑定与启动 */
'use strict';

function renderKeepingScroll() {
  const x = window.scrollX || 0;
  const y = window.scrollY || 0;
  render();
  if (window.scrollX !== x || window.scrollY !== y) window.scrollTo(x, y);
  requestAnimationFrame(function () { window.scrollTo(x, y); });
}

function render() {
  if (window.__GAOSHU_BOOT_ERROR__) return;
  const routeForDeps = parseRoute();
  if (missingRouteDependencies(routeForDeps).length) {
    ensureRouteReady(routeForDeps).then(function (ok) {
      if (!ok) {
        app.innerHTML = '<div class="empty-state"><strong>页面模块加载失败</strong>请检查网络后刷新页面重试。</div>';
        return;
      }
      render();
    });
    return;
  }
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
  if (typeof closeHintMenus === 'function') closeHintMenus();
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
  document.body.classList.toggle('home-page', r.name === 'home');
  if (r.name === 'home') {
    document.title = '首页 · 《高等数学》学生题库';
    renderHomeView();
  } else if (r.name === 'question') {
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
  } else if (r.name === 'review') {
    document.title = '今日复习 · 《高等数学》学生题库';
    renderReviewView();
  } else if (r.name === 'wrong') {
    document.title = '错题集 · 《高等数学》学生题库';
    renderWrongView();
  } else if (r.name === 'wrongPractice') {
    document.title = '错题重练 · 《高等数学》学生题库';
    renderWrongPractice();
  } else if (r.name === 'collect') {
    document.title = '收题箱 · 《高等数学》学生题库';
    renderCollectView();
  } else if (r.name === 'submit') {
    document.title = '新题投喂 · 《高等数学》学生题库';
    if (typeof renderSubmitView === 'function') renderSubmitView();
    else app.innerHTML = '<div class="empty-state"><strong>投稿模块尚未加载</strong></div>';
  } else if (r.name === 'uploads') {
    document.title = '上传错题 · 《高等数学》学生题库';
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
    document.title = '错题与收藏 · 《高等数学》学生题库';
    renderWrongView();
  } else if (r.name === 'quiz') {
    document.title = '随机练习 · 《高等数学》学生题库';
    renderQuizView();
  } else if (r.name === 'notebook') {
    try { history.replaceState(null, '', '#/wrong'); } catch (e) {}
    document.title = '错题与收藏 · 《高等数学》学生题库';
    setActiveNav('wrong');
    renderSidebar(parseRoute());
    renderWrongView();
  } else if (r.name === 'paper') {
    document.title = '我的纸质笔记 · 《高等数学》学生题库';
    if (typeof renderPaperNotesView === 'function') renderPaperNotesView();
    else app.innerHTML = '<div class="empty-state"><strong>纸质笔记模块尚未加载</strong></div>';
  } else if (r.name === 'game') {
    document.title = '奥特曼能量站 · 《高等数学》学生题库';
    if (typeof renderGameView === 'function') renderGameView();
    else app.innerHTML = '<div class="empty-state"><strong>学习乐园模块尚未加载</strong></div>';
  } else if (r.name === 'about') {
    document.title = '题库使用说明 · 《高等数学》学生题库';
    renderAbout();
  } else if (r.name === 'materials') {
    document.title = '原始资料 · 《高等数学》学生题库';
    renderMaterialsView();
  } else if (r.name === 'data') {
    document.title = '数据管理 · 《高等数学》学生题库';
    renderDataView();
  } else if (r.name === 'ai') {
    document.title = 'AI 识题设置 · 《高等数学》学生题库';
    renderAiSettings();
    setActiveNav(r.name);
  } else {
    document.title = '《高等数学》学生题库';
    applyQuestionQueryFromHash();
    renderQuestionsView();
  }
  refreshNoteDrawer(false);
  typesetMath(app);
  if (typeof initProgressBattle === 'function') initProgressBattle();
  if (r.name === 'question' && typeof initQuestionDetailPlus === 'function') initQuestionDetailPlus(r.id);
  if (r.name === 'paper' && typeof paperBindPage === 'function') paperBindPage();
  updateMobileResumeBar();
  if (typeof enhanceStudyV2 === 'function') enhanceStudyV2(r);
}

function init() {
  if (window.__GAOSHU_BOOT_ERROR__) return;
  // 题干 HTML 可能随首屏并行预载，进入应用时合并到题目对象
  if (window.GAOSHU_QUESTION_HTML && typeof mergeQuestionHtml === 'function') mergeQuestionHtml();
  if (!location.hash) {
    try { history.replaceState(null, '', '#/home'); } catch (e) { location.hash = '#/home'; }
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
  window.addEventListener('scroll', debounce(function () {
    captureReadPosition();
    if (typeof updatePracticeListScroll === 'function') updatePracticeListScroll();
  }, 180), { passive: true });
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
  loadPracticeSession();
  initNotesDrawer();
  initNavGroups();
  if (typeof initThemeSettings === 'function') initThemeSettings();
  initKeyboardShortcuts();
  app.addEventListener('input', handleUploadInput);
  app.addEventListener('change', handleUploadChange);
  app.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'upload-form') { e.preventDefault(); saveUploadForm(); }
  });
  app.addEventListener('click', function (e) {
    if (handleUploadClick(e)) return;
    if (typeof handleCollectClick === 'function' && handleCollectClick(e)) return;
    if (typeof handleSubmitClick === 'function' && handleSubmitClick(e)) return;
    const qOpen = e.target.closest('[data-q-open]');
    if (qOpen) {
      e.preventDefault();
      const qid = qOpen.getAttribute('data-q-open');
      if (qid) {
        const routeNow = parseRoute();
        if (routeNow.name === 'quiz' && typeof startPracticeFromQuiz === 'function') startPracticeFromQuiz(qid);
        else if (typeof startPracticeFromList === 'function') startPracticeFromList(qid);
        location.hash = '#/q/' + encodeURIComponent(qid);
      }
      return;
    }
    const pStep = e.target.closest('[data-practice-step]');
    if (pStep) {
      e.preventDefault();
      const qid = pStep.getAttribute('data-practice-step-qid') || '';
      const nid = typeof practiceStep === 'function' ? practiceStep(qid, Number(pStep.getAttribute('data-practice-step')) || 0) : '';
      if (nid) location.hash = '#/q/' + encodeURIComponent(nid);
      return;
    }
    const pBack = e.target.closest('[data-practice-back]');
    if (pBack) {
      const href = pBack.getAttribute('href') || '#/questions';
      if (location.hash === href) { e.preventDefault(); render(); }
      return;
    }
    const progressOpen = e.target.closest('[data-progress-modal-open]');
    if (progressOpen) {
      e.preventDefault();
      openProgressModal();
      return;
    }
    const reviewMore = e.target.closest('[data-review-more]');
    if (reviewMore) {
      e.preventDefault();
      reviewListLimit += 8;
      render();
      const queue = document.querySelector('.review-section[aria-label="今日待复习题目"]');
      if (queue) queue.scrollIntoView({ block: 'start' });
      return;
    }
    const resumeClear = e.target.closest('#resume-clear, #mobile-resume-clear');
    if (resumeClear) {
      e.preventDefault();
      if (resumeClear.id === 'resume-clear') {
        if (resumeClear.dataset.erasing) return;
        resumeClear.dataset.erasing = '1';
        const card = resumeClear.closest('.resume-card');
        if (card) card.classList.add('is-erasing');
        resumeClear.classList.add('is-erasing');
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(function () {
          clearLastView();
          render();
        }, reduce ? 60 : 720);
        return;
      }
      clearLastView();
      render();
      return;
    }
    const resumeGo = e.target.closest('.resume-go');
    if (resumeGo) {
      e.preventDefault();
      if (resumeGo.dataset.navigating) return;
      resumeGo.dataset.navigating = '1';
      resumeGo.classList.add('is-clashing');
      const href = resumeGo.getAttribute('href') || '';
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () {
        if (href) window.location.hash = href;
      }, reduce ? 60 : 660);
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
    const formulaCard = e.target.closest('[data-formula-card]');
    if (formulaCard) {
      e.preventDefault();
      openFormulaCard(formulaCard.getAttribute('data-formula-card'));
      return;
    }
    const cheat = e.target.closest('[data-cheat-qid]');
    if (cheat) {
      e.preventDefault();
      openCheatForQuestion(cheat.getAttribute('data-cheat-qid'));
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
        renderKeepingScroll();
      } else {
        if ((val === 'mastered' || val === 'fuzzy' || val === 'unknown') && masteryOf(id) === val) {
          clearQuestionProgress(id);
        } else if (val === 'mastered' || val === 'fuzzy' || val === 'unknown') recordMastery(id, val);
        else recordQuestionResult(id, val === 'correct');
        renderKeepingScroll();
      }
    }
  });
  if (sidebarEl) {
    sidebarEl.addEventListener('click', function (e) {
      const pathAnchor = e.target.closest('#sidebar a[href^="#/"]');
      if (pathAnchor) {
        if (typeof requestOpenNavPath === 'function') requestOpenNavPath();
        const sameHash = pathAnchor.getAttribute('href') === location.hash;
        if (sameHash && !pathAnchor.matches('[data-side-all-questions],[data-side-all-notes]')) {
          e.preventDefault();
          // 等本次点击的 document 级关闭逻辑执行完，再渲染并打开顶部路径菜单
          setTimeout(function () { renderSidebar(parseRoute()); }, 0);
          return;
        }
      }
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
        const wasOpen = !!sideState.expanded[key];
        sideState.expanded[key] = !wasOpen;
        renderSidebar(parseRoute());
        return;
      }
      const chName = e.target.closest('[data-side-chapter-name]');
      if (chName) {
        const ch = chName.getAttribute('data-side-chapter-name') || '';
        if (ch) sideState.expanded['ch:' + ch] = true;
        if (chName.getAttribute('href') === location.hash) {
          e.preventDefault();
          renderSidebar(parseRoute());
          return;
        }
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
        if (state.n.chapter !== undefined) state.n.chapter = '';
        if (location.hash === '#/notes') render();
        else location.hash = '#/notes';
        closeMobileNav();
        return;
      }
      const sideEntry = e.target.closest('[data-side-entry]');
      if (sideEntry) {
        rememberSideEntry(
          sideEntry.getAttribute('data-side-entry-ch') || '',
          sideEntry.getAttribute('data-side-entry') || 'notes'
        );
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
    sidebarEl.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'side-search-form') {
        e.preventDefault();
        const input = e.target.querySelector('input');
        handleSideSearch(input ? input.value : '');
      }
    });
  }
  updateNavToggle();
  if (typeof initPlusGlobal === 'function') initPlusGlobal();
  window.addEventListener('hashchange', render);
  // 等本地上传题就绪后再首次渲染，保证“主题库”首屏就包含已上传的题目
  ensureUploadsLoaded().then(function () {
    renderSidebar(parseRoute());
    render();
  });
  // 首屏渲染完成并让用户先看到内容后，再预取答案与笔记正文，避免和首屏抢带宽/主线程
  setTimeout(function () {
    ensureAnswersLoaded();
    ensureNotesBodyLoaded();
  }, 1500);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
