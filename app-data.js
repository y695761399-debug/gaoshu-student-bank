/* 学习数据导出/导入与数据管理页模块（按需加载：进入 data/about 页才加载） */
'use strict';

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
  if (sectionId === 'all') return ['notes', 'progress', 'favorites', 'wrongSet', 'examHistory', 'activeExam', 'lastView', 'readPositions', 'practiceSession', 'uploads', 'notebook', 'paperNotes', 'game'];
  const map = {
    notes: ['notes'],
    progress: ['progress'],
    favorites: ['favorites'],
    wrong: ['wrongSet'],
    exams: ['examHistory', 'activeExam'],
    resume: ['lastView', 'readPositions', 'practiceSession'],
    uploads: ['uploads'],
    notebook: ['notebook'],
    paper: ['paperNotes'],
    game: ['game']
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
  if (data.practiceSession && typeof data.practiceSession === 'object' && !Array.isArray(data.practiceSession)) {
    const ps = data.practiceSession;
    const valid = ps.version === 1 && Array.isArray(ps.queueIds) && ps.queueIds.every(function (id) { return typeof id === 'string'; });
    if (valid && (!practiceSession || (Number(ps.updatedAt) || 0) >= (Number(practiceSession.updatedAt) || 0))) {
      practiceSession = normalizePracticeSession(ps);
      savePracticeSession();
      parts.push('练习队列 1 条');
    }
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
  if (Array.isArray(data.notebook)) {
    const old = STORAGE.get('notebook', []);
    const merged = Array.isArray(old) ? old.slice() : [];
    let n = 0;
    data.notebook.forEach(function (raw) {
      if (!raw || typeof raw !== 'object' || typeof raw.qid !== 'string' || !qById[raw.qid]) return;
      const entry = {
        qid: raw.qid,
        reason: typeof raw.reason === 'string' ? raw.reason : '',
        note: typeof raw.note === 'string' ? raw.note : '',
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        strokes: Array.isArray(raw.strokes) ? raw.strokes : [],
        createdAt: Number(raw.createdAt) || Date.now(),
        updatedAt: Number(raw.updatedAt) || Date.now()
      };
      const idx = merged.findIndex(function (x) { return x && x.qid === entry.qid; });
      if (idx < 0) { merged.push(entry); n += 1; }
      else if ((Number(entry.updatedAt) || 0) >= (Number(merged[idx].updatedAt) || 0)) { merged[idx] = entry; n += 1; }
    });
    STORAGE.set('notebook', merged);
    parts.push('电子错题本 ' + n + ' 条');
  }
  if (data.game && typeof data.game === 'object' && !Array.isArray(data.game)) {
    const oldGame = STORAGE.get('game', {});
    const incomingTs = Number(data.game.updatedAt) || 0;
    const oldTs = Number(oldGame && oldGame.updatedAt) || 0;
    if (!oldTs || incomingTs >= oldTs) {
      STORAGE.set('game', data.game);
      parts.push('奥特曼能量数据 1 份');
    }
  }
  let paperSaveError = '';
  let paperSavePromise = Promise.resolve();
  if (Array.isArray(data.paperNotes)) {
    const incoming = [];
    const seenPaper = {};
    data.paperNotes.forEach(function (raw) {
      if (!raw || typeof raw !== 'object' || !raw.id || seenPaper[raw.id]) return;
      seenPaper[raw.id] = true;
      incoming.push({
        id: String(raw.id),
        title: String(raw.title || '未命名纸质笔记').slice(0, 120),
        chapter: String(raw.chapter || '').slice(0, 60),
        tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 12).map(function (x) { return String(x).slice(0, 24); }) : [],
        note: String(raw.note || '').slice(0, 20000),
        images: Array.isArray(raw.images) ? raw.images.filter(function (x) { return typeof x === 'string' && /^data:image\//.test(x); }).slice(0, 12) : [],
        ocrText: String(raw.ocrText || '').slice(0, 20000),
        createdAt: Number(raw.createdAt) || Date.now(),
        updatedAt: Number(raw.updatedAt) || Date.now()
      });
    });
    if (incoming.length) {
      paperSavePromise = STORAGE.paperNotes.putMany(incoming).then(function () {
        parts.push('纸质笔记 ' + incoming.length + ' 篇');
      }).catch(function (err) { paperSaveError = uploadErrText(err); });
    }
  }
  return Promise.all([uploadSavePromise, paperSavePromise]).then(function () {
    if (typeof reloadPlusState === 'function') reloadPlusState();
    return { parts: parts, uploadSaveError: uploadSaveError || paperSaveError, sectionId: scopeId };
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
  if (typeof reloadPlusState === 'function') reloadPlusState();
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
  app.innerHTML =
    '<article class="guide-page">' +
      '<header class="guide-cover">' +
        '<p class="guide-kicker">学生题库 · 使用手册</p>' +
        '<h1 class="guide-title">题库使用说明</h1>' +
        '<p class="guide-lead">第一次用不用全看完。先记住<strong>六个板块</strong>分别放什么，再按自己的节奏刷题、复习、收集新题。每个板块先看摘要和提醒，想深入时再展开。</p>' +
        '<p class="guide-theme-note"><strong>显示与护眼</strong>：顶部「护眼」按钮可按 19:00–次日 7:00 自动切换，也能手动选择白天 / 护眼、调整色温与夜间亮度，并可在自动模式下跟随系统深色；设置只保存在当前浏览器。</p>' +
      '</header>' +

      '<section class="guide-section" id="guide-bank">' +
        '<div class="guide-section-num" aria-hidden="true">01</div>' +
        '<div class="guide-section-body">' +
          '<h2>题库：先选题，再看解析</h2>' +
          '<p class="guide-intro">题库是主入口。先把范围缩小，再开始刷题，比漫无目的地翻页高效得多。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>先筛选，再刷题</strong>：按章节、题型、难度（Lv.1–10）和掌握度缩小范围；搜索会同时查找题干、答案、解析、做题思路、知识点和规律。</li>' +
            '<li><strong>先做，再看解析</strong>：点题目卡片或「查看答案与解析」，解析下面还有做题思路、同类题型规律和相关知识点笔记。</li>' +
            '<li><strong>当场把题收走</strong>：题卡右上角「+」可快速加入错题集和收藏；卡片底部也能加入错题集、收藏，或点「拍照收集」放进收题箱。</li>' +
            '<li><strong>标记掌握度</strong>：会了 / 不太熟 / 不会会影响今日复习、薄弱章节和学习进度；首页顶部会显示已掌握、不太熟、不会和未做的数量。</li>' +
            '<li><strong>继续上次学习</strong>：首页会记住你上次看到的题目、笔记或规律以及阅读位置；记录只保存在当前浏览器，可随时清除。</li>' +
          '</ul>' +
          '<p class="guide-tip"><strong>小提示</strong>：不确定从哪开始，就先点左侧目录选一个章节，做 5–10 道题看看自己的状态。</p>' +
        '</div>' +
      '</section>' +

      '<section class="guide-section" id="guide-review">' +
        '<div class="guide-section-num" aria-hidden="true">02</div>' +
        '<div class="guide-section-body">' +
          '<h2>今日复习：让该回看的题自己浮出来</h2>' +
          '<p class="guide-intro">今日复习会自动把需要回看的题排进清单，不用自己记日期。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>复习顺序</strong>：不会 → 不太熟 → 错题集 → 到期已掌握；标记「会了」后约 1、3、7 天再回看，之后按掌握程度逐步拉长间隔。</li>' +
            '<li><strong>补薄弱章节</strong>：页面会提示薄弱章节；点击可只看该章节的待复习题，并按相关知识点推荐题目和笔记。</li>' +
            '<li><strong>只做提醒，不自动移出</strong>：标记「会了」只改变复习计划，错题集里的题仍需要手动移出。</li>' +
          '</ul>' +
          '<p class="guide-tip"><strong>建议</strong>：每天先花 10 分钟清掉「不会」和「不太熟」，再去「练一练」。</p>' +
        '</div>' +
      '</section>' +

      '<section class="guide-section" id="guide-study">' +
        '<div class="guide-section-num" aria-hidden="true">03</div>' +
        '<div class="guide-section-body">' +
          '<h2>知识梳理：笔记、规律和图谱</h2>' +
          '<p class="guide-intro">知识梳理负责把题背后的概念、方法和结构连起来，适合做题前预习、做题后复盘。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>知识点笔记</strong>：共 ' + DATA.notes.length + ' 篇，按教材章节和小节整理；每篇有核心内容、数形结合、例题和易错提醒，可按章节或概念/方法/案例筛选，也能搜索标题、摘要、小节和正文。</li>' +
            '<li><strong>同类题型规律</strong>：共 ' + rules.length + ' 条，每条包含识别信号、通用解题步骤、常见变形、易错点和相关题目，可按章节浏览并跳回题目练习。</li>' +
            '<li><strong>知识图谱</strong>：先在「章节地图」选章节，再进入章内图谱；概念节点最大，方法第二，案例题最小。<strong>点击方法才会展开 3 道案例题</strong>（简单 1–3 分、中等 4–6 分、难点 7–10 分各一道），默认不显示；部分章节没有直接相关题时，会按难度从总题库补充。</li>' +
            '<li><strong>节点操作</strong>：点概念会弹出「打开概念页」和最多 3 道相关题；点案例题会弹出「查看题目」；双击节点也可直接打开笔记或题目。</li>' +
            '<li><strong>全部关系</strong>：如果想看知识点、题目和上传题的整体连接，可切换到「全部关系」；画布可拖动、滚轮缩放，也能搜索节点。</li>' +
          '</ul>' +
          '<p class="guide-tip"><strong>推荐顺序</strong>：先看本章图谱了解结构，再按小节读笔记和规律，最后回题库刷题。</p>' +
        '</div>' +
      '</section>' +

      '<section class="guide-section" id="guide-practice">' +
        '<div class="guide-section-num" aria-hidden="true">04</div>' +
        '<div class="guide-section-body">' +
          '<h2>练一练：模拟考试和随机练习</h2>' +
          '<p class="guide-intro">练一练用来检测阶段成果或熟悉考试节奏，不代替日常按章节练习。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>模拟考试</strong>：先选考试章节、各题型题量与每题分值、考试时长；右侧显示倒计时，计时和作答自动保存在本机，刷新页面不会丢失。交卷后选择题自动判分，计算题/证明题对照参考答案自评；成绩页会按章节分析弱项。</li>' +
            '<li><strong>随机练习</strong>：选择章节和题量（5 / 6 / 8 / 10 题）立即开始；每题可直接展开答案与解析、标记掌握度，点「换一组随机题」重新抽题。</li>' +
            '<li><strong>错题去向</strong>：模拟考试答错的选择题和未得满分的主观题会自动进入错题集，之后到「我的题匣 → 错题集」复习。</li>' +
          '</ul>' +
          '<p class="guide-tip"><strong>小提示</strong>：模拟考试时如果中间离开，回来会继续当时的考试进度。</p>' +
        '</div>' +
      '</section>' +

      '<section class="guide-section" id="guide-books">' +
        '<div class="guide-section-num" aria-hidden="true">05</div>' +
        '<div class="guide-section-body">' +
          '<h2>我的题匣：错题、收藏、上传和新题投喂</h2>' +
          '<p class="guide-intro">我的题匣放在一起管理：<strong>错题集、收藏、上传错题、新题投喂</strong>，左侧目录里还有<strong>收题箱</strong>。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>错题集</strong>：模拟考试交卷后会自动收录错题；也可以在题卡右上角「+」或底部「加入错题集」手动收集。支持按章节、题型筛选和搜索，可「重新做一遍错题」，答对后可以移出错题集。</li>' +
            '<li><strong>收藏</strong>：点题卡底部「☆ 收藏」加入；从顶部「我的题匣 → 收藏」集中查看和练习。</li>' +
            '<li><strong>上传错题</strong>：从顶部「我的题匣 → 上传错题」进入。可以拍题目图和答案/解析图（每类最多 ' + UPLOAD_MAX_IMAGES + ' 张，浏览器自动压缩），标题或思路至少填一项，可自动匹配章节、关联知识点和同类题。<strong>只有确认入库的上传题才会进入题库、搜索和相关题目</strong>；保存后还会经过“待整理 → 待审核 → 已入库”。</li>' +
            '<li><strong>收题箱</strong>：做题时点题卡底部的「拍照收集」，或从左侧目录进入。收题箱只负责先收进来，不会自动调用 AI 或改变题库；待整理达到 10 道或最早一道满 7 天时会提醒一次，确认入库后才算正式进库。</li>' +
            '<li><strong>新题投喂</strong>：从顶部「我的题匣 → 新题投喂」进入。勾选想分享的题 → <strong>生成 .zip / Markdown 提交包，或打开 GitHub 提交页</strong> → 维护者审核并发布 → 以「投稿题」进入公共题库。页面本身不自动上传，只有你手动发送的图片才会离开本机。</li>' +
          '</ul>' +
          '<p class="guide-tip"><strong>注意</strong>：上传题和收题箱里的图片、文字都只保存在当前浏览器，不会自动同步；换设备前请先到「数据管理」导出备份。</p>' +
        '</div>' +
      '</section>' +

      '<section class="guide-section" id="guide-data">' +
        '<div class="guide-section-num" aria-hidden="true">06</div>' +
        '<div class="guide-section-body">' +
          '<h2>学习数据与备份</h2>' +
          '<p class="guide-intro">所有个人学习数据都保存在<strong>当前浏览器</strong>，没有账号和云同步；换设备或清理缓存前请先导出备份。</p>' +
          '<ul class="guide-points">' +
            '<li><strong>我的笔记</strong>：点顶部「✎ 我的笔记」打开笔记栏；在题目、知识点、规律详情页写的笔记会自动对应到该页，其他页面的笔记归为“通用笔记”。输入后自动保存在本机，可搜索、删除单条或清空本页。</li>' +
            '<li><strong>数据管理</strong>：左侧目录「数据管理」可查看本地存储占用，按类别导出、导入或清空学习数据；所有数据由统一的 storage 模块管理，当前数据版本为 v2，旧版数据会自动迁移。</li>' +
            '<li><strong>一键导出全部学习数据</strong>：生成一个 JSON 备份文件，包含笔记、做题进度与掌握度、收藏、错题集、上传题（含图片）、模拟考试记录与进度、上次学习位置与阅读进度；换电脑或换浏览器后可用「导入恢复全部数据」合并恢复。</li>' +
            '<li><strong>AI 识题设置</strong>：这是可选的“个人本地端”功能。你可以在左侧「AI 识题设置」填写自己的 OpenAI 兼容接口、模型和 API Key；图片会由浏览器直接发送到你配置的第三方接口，请确认接口支持浏览器跨域并遵守其隐私和计费规则。API Key 只保存在本机，不会写入导出备份。</li>' +
            '<li><strong>手机端与快捷键</strong>：手机顶部「☰ 目录」可打开抽屉，屏幕左边缘右滑也能打开；<kbd>/</kbd> 或 <kbd>Ctrl</kbd>+<kbd>K</kbd> 聚焦搜索框，<kbd>Esc</kbd> 关闭放大图、答题卡、笔记栏或侧栏，题库页按 <kbd>A</kbd> 切换展开全部答案。</li>' +
          '</ul>' +
          '<div class="data-backup-actions">' +
            '<a class="btn" href="#/data">打开数据管理</a>' +
            '<button type="button" class="btn btn-primary" id="data-export-all">一键导出全部学习数据</button>' +
            '<button type="button" class="btn" id="data-import-all-btn">导入恢复全部数据</button>' +
            '<input type="file" id="data-import-all" accept="application/json,.json" hidden>' +
          '</div>' +
          '<p class="related-label">导出范围：我的笔记、做题进度与掌握度、收藏、错题集、我的错题（含题目与答案图片、思路、标签）、模拟考试记录与考试进度、上次学习位置与阅读进度。</p>' +
          '<h3 class="guide-subhead">当前知识库规模</h3>' +
          '<div class="about-grid">' +
            '<div class="about-box"><h3>' + questions.length + ' 道题</h3><p>含选择题 ' + (qt['选择题'] || 0) + ' 道、计算题 ' + (qt['计算题'] || 0) + ' 道、证明题 ' + (qt['证明题'] || 0) + ' 道；覆盖 ' + DATA.stats.chapters.length + ' 个章节。</p></div>' +
            '<div class="about-box"><h3>' + DATA.notes.length + ' 篇知识点笔记</h3><p>概念 ' + (nc['概念'] || 0) + ' 篇、方法 ' + (nc['方法'] || 0) + ' 篇、案例 ' + (nc['案例'] || 0) + ' 篇；源自《高等数学总结》与上学期内容补充。</p></div>' +
            '<div class="about-box"><h3>' + rules.length + ' 条同类题型规律</h3><p>覆盖全部 ' + questions.length + ' 道题，每道题都有对应规律与做题思路，便于按题型集中复习。</p></div>' +
            '<div class="about-box"><h3>离线可用</h3><p>整个网页由静态文件组成，核心学习功能不需要联网或安装软件，双击 index.html 即可打开；只有打开 GitHub 提交页时才需要联网。</p></div>' +
          '</div>' +
          '<p class="guide-footnote">注：本页面为学生版，不包含原始 PDF、系统配置与内部索引资料。</p>' +
        '</div>' +
      '</section>' +
    '</article>';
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
  initGuideAccordion();
  window.scrollTo(0, 0);
}

function initGuideAccordion() {
  const reminders = {
    'guide-bank': '不确定从哪开始，就先选一个章节做 5–10 道题看看状态。',
    'guide-review': '每天先花 10 分钟清掉「不会」和「不太熟」，再去练一练。',
    'guide-study': '先看本章图谱了解结构，再读笔记和规律，最后回题库刷题。',
    'guide-practice': '模拟考中途离开，回来会接着做；错题会自动进错题集。',
    'guide-books': '上传题和收题箱只存在当前浏览器，换设备前先导出备份。',
    'guide-data': '换设备或清理浏览器缓存前，先导出全部学习数据。'
  };
  const sections = Array.prototype.slice.call(document.querySelectorAll('.guide-section'));
  sections.forEach(function (section) {
    const body = section.querySelector('.guide-section-body');
    if (!body) return;
    const numEl = section.querySelector('.guide-section-num');
    const h2El = body.querySelector('h2');
    const introEl = body.querySelector('.guide-intro');
    const tipEl = body.querySelector('.guide-tip');
    const num = numEl ? numEl.textContent.trim() : '';
    const title = h2El ? h2El.textContent.trim() : '';
    const summaryHtml = introEl ? introEl.innerHTML : '';
    const reminder = reminders[section.id] || (tipEl ? tipEl.textContent.replace(/^[^：:]*[：:]\s*/, '') : '');
    body.id = section.id + '-body';
    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'guide-section-head';
    head.setAttribute('data-guide-toggle', '');
    head.setAttribute('aria-expanded', 'false');
    head.setAttribute('aria-controls', body.id);
    head.innerHTML =
      '<span class="guide-section-num" aria-hidden="true">' + escapeHtml(num) + '</span>' +
      '<span class="guide-section-main">' +
        '<span class="guide-section-name">' + escapeHtml(title) + '</span>' +
        '<span class="guide-intro">' + summaryHtml + '</span>' +
        '<span class="guide-remind"><strong>提醒</strong>：' + escapeHtml(reminder) + '</span>' +
      '</span>' +
      '<span class="guide-section-action"><span class="guide-toggle-text">展开详情</span><span class="guide-chevron" aria-hidden="true"></span></span>';
    if (numEl) numEl.remove();
    if (h2El) h2El.remove();
    if (introEl) introEl.remove();
    if (tipEl) tipEl.remove();
    section.insertBefore(head, body);
    body.hidden = true;
    head.addEventListener('click', function () {
      const isOpen = head.getAttribute('aria-expanded') === 'true';
      sections.forEach(function (other) {
        const otherHead = other.querySelector('.guide-section-head');
        const otherBody = other.querySelector('.guide-section-body');
        const open = !isOpen && other === section;
        if (otherHead) {
          otherHead.setAttribute('aria-expanded', open ? 'true' : 'false');
          const label = otherHead.querySelector('.guide-toggle-text');
          if (label) label.textContent = open ? '收起详情' : '展开详情';
        }
        if (otherBody) otherBody.hidden = !open;
      });
    });
  });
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
        '<div id="submission-review-slot"></div>' +
        '<p class="data-version-note">数据版本 v' + info.schemaVersion + ' · 存储模块：storage.js · 备份格式 version 4 · 旧版 v1 数据会在首次打开时自动迁移。后续接入账号/多端同步时，可直接以当前导出快照为同步格式。</p>' +
      '</section>';
    dataPageNotice = '';
    bindDataPage();
    if (typeof initSubmissionReviewPanel === 'function') initSubmissionReviewPanel();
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
  if (sectionId === 'all' || sectionId === 'resume') { loadLastView(); loadReadPositions(); loadPracticeSession(); }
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
