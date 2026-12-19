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
        '<li>进入章节后，概念、方法、案例题按大小分层；每个方法从总题库连接 3 道案例题（简单 1-3 分、中等 4-6 分、难点 7-10 分各 1 道），案例题默认隐藏，点击方法才连出 3 条案例线。</li>' +
        '<li>部分章节题库暂无直接相关题时，案例题按难度从总题库补充。点击概念或案例题会在节点旁弹出带连线的操作浮层：概念可「打开概念页」并列出最多 3 道相关题，案例题可「查看题目」；也可以从右侧节点信息查看全部相关题。</li>' +
        '<li>拖动画布平移、滚轮缩放；单击节点查看信息，双击节点打开对应笔记或题目；也可以直接搜索知识点名称。</li>' +
        '<li>图例中蓝色为概念、绿色为方法、棕色为案例题、金色为题目；可以按类别筛选，也可切换是否显示未关联题目。</li>' +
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
        '<li>模拟考试交卷后，答错的选择题与未得满分的主观题会自动加入错题集；也可以点题目卡片左上角的“+”，在底部“☆ 加入错题集”或错题集页手动收集；点“+”加入后可立即撤销。</li>' +
        '<li>顶部“错题集”可按章节、题型筛选和搜索，并跳转到原题复习；移出错题集可在题目卡片底部点击“★ 已在错题集”。</li>' +
        '<li>点击“重新做一遍错题”进入错题重练模式：随机抽错题重新作答，提交后立即显示对错与答案解析，答对后可以选择移出错题集。</li>' +
      '</ul>' +
      '<h2>收题箱怎么用（阶段 A）</h2>' +
      '<ul class="about-list">' +
        '<li>做题时看到不会的题，可以点题目卡片底部的“拍照收集”、随机练习/错题重练题目下方的入口，或直接点左侧目录的“收题箱”，把题目拍照收进来；这一步只收集，不会自动调用 AI 或改变题库。</li>' +
        '<li>收题箱分为“待整理 → 待审核 → 已入库”。在待整理里可以查看、编辑、确认入库、移入待审核或删除；待审核里可“通过入库”或“退回待整理”。</li>' +
        '<li>只有“已入库”的题才会出现在“题库”、计入党库/章节/题型/搜索、进入相关题目和今日复习；暂存在收题箱里的题不占用内置题统计，也不会出现在学习推荐中。</li>' +
        '<li>左侧目录的“收题箱”会显示待整理数量；首页和“我的错题”页会提示待整理/待审核情况；待整理达到 10 道或最早一道满 7 天时提醒一次，点“知道了”后同一批不再反复提醒。</li>' +
        '<li>照片收题仍需填写标题或思路至少一项，否则不能保存；所有数据只保存在当前浏览器，阶段 B 的 AI 识题/生成解析接口已预留但当前版本不会联网调用。</li>' +
      '</ul>' +
      '<h2>错题投稿（上传题目 + 向公共题库投稿）怎么用</h2>' +
      '<ul class="about-list">' +
        '<li>点击顶部“题目投稿”，进入“错题投稿”页面：在“我的错题”标签上传自己的题目，在“公共投稿”标签把题目分享给同学；也可以直接打开 <code>#/uploads</code> 或 <code>#/submit</code>。</li>' +
        '<li>在“公共投稿”标签勾选想分享的上传题（默认全选），可以复制投稿链接发给同学、导出 <code>.zip</code> 提交包（题目信息 + 图片 + 说明）、复制 Markdown 题目信息，或打开已预填的 GitHub 题目提交 Issue。页面本身不自动上传、不调用 AI。</li>' +
        '<li>选择“打开 GitHub 提交页”后，请在 Issue 里把 .zip 提交包或题目图片拖入正文/评论作为附件；提交后由维护者审核。</li>' +
        '<li>维护者在“数据管理 → 公共投稿审核”中导入提交包（.zip / .json），核对图片和思路后点“通过”，再点“导出已通过”得到 JSON，并运行维护工具发布。只有发布并部署后的投稿题才会以“投稿题”题型进入公共题库；审核中的内容不会影响主题库。</li>' +
        '<li>本地审核记录保存在当前浏览器，不自动上传；需要把导出的“已通过”JSON 交给维护者。</li>' +
      '</ul>' +
      '<h2>上传不会的题怎么用</h2>' +
      '<ul class="about-list">' +
        '<li>在左侧目录的“题目投稿”或顶部“题目投稿”入口进入“我的错题”，点“＋ 上传不会的题”，或直接打开 <code>#/upload</code>，都可以进入上传页。</li>' +
        '<li>支持拍照或选择题目图片、答案 / 解析图片（每类最多 ' + UPLOAD_MAX_IMAGES + ' 张，浏览器自动压缩），填写标题或自己的思路（至少填一项；上传图片时必须填写标题或思路，否则不能保存），选择章节和关联知识点、加标签后保存到“收题箱（待整理）”。</li>' +
        '<li>填写标题、标签或思路时，会根据关键词和已有知识点自动匹配章节（优先采用关联知识点所在的章节）；也可以点“自动匹配章节”。手动选择章节后不会被自动覆盖；匹配不明显时保留“未分类”，可在“我的错题”页对已有未分类题一键自动匹配。</li>' +
        '<li>保存后打开详情页，会根据章节、关联知识点和标签，从现有 ' + questions.length + ' 道题中推荐相似题目、相关知识点笔记和同类题型规律，方便对照解法和思路。</li>' +
        '<li>确认入库后的上传题才会出现在“题库”列表、章节筛选、关键词搜索和左侧目录中，题型显示为“上传题”，未填写章节的归入“未分类”；但不计入内置题的掌握度统计，也不参与随机练习和模拟考试。在“我的错题”详情页可随时确认入库、移入待审核或移出核心题库。</li>' +
        '<li>可选 AI 识题（个人本地端）：在左侧“AI 识题设置”填写自己的 OpenAI 兼容接口地址、支持图片输入的多模态模型名和 API Key 后，上传页会出现“AI 识题与匹配”按钮。点击后由浏览器直接把题目图片发送到该接口，识别题干并尝试匹配已有章节、知识点和题库题目，同时生成解题思路与解析；结果会作为“AI 识别与解析”保存到上传题详情，可再次编辑或删除上传题。</li>' +
        '<li>上传的图片和文字（含收题箱中的待整理题）通过统一数据层保存在当前浏览器的 IndexedDB 中，不会上传到服务器，也不会自动同步到其他设备；可以在详情页编辑或删除，换设备前请用“一键导出全部学习数据”一并备份，也可以在“数据管理”中只导出 / 清理上传题。</li>' +
      '</ul>' +
      '<h2>学习进度与收藏怎么用</h2>' +
      '<ul class="about-list">' +
        '<li>题目底部有“做对了 / 做错了”按钮，记录每道题的练习次数、最近结果与最近复习时间；题库顶部显示已掌握、待复习、薄弱章节统计。</li>' +
        '<li>也可以标记掌握度「会了 / 不太熟 / 不会」；错题集默认按掌握度薄弱优先排序（不会 → 不太熟 → 其他），也支持按最近复习时间排序。</li>' +
        '<li>点击题目底部“☆ 收藏”可加入收藏 / 稍后再做，顶部“收藏”页面集中查看和练习；所有进度、收藏与错题保存在当前浏览器本地。</li>' +
      '</ul>' +
      '<h2>今日复习怎么用</h2>' +
      '<ul class="about-list">' +
        '<li>顶部“今日复习”、首页“今日先看”卡片和左侧目录的“今日复习”都会进入同一个复习页：把「不会 / 不太熟 / 错题集 / 到期需要回看」的题整理成今日清单，按「不会 → 不太熟 → 错题 → 到期已掌握」排序。</li>' +
        '<li>标记掌握度后会生成复习计划：标记「会了」后依次约 1、3、7 天再回看，之后按掌握程度逐步拉长间隔；标记「不太熟 / 不会」会在第二天继续出现在今日复习，并重新累计间隔。</li>' +
        '<li>复习页会提示薄弱章节（点击可只看该章节的待复习题），按知识点推荐相关题和笔记，并把与薄弱章节 / 知识点相关的已入库「我的错题」排在前面（待整理/待审核题不进入复习）；首页学习进度卡的“今日复习”和薄弱章节也会同步显示数量。</li>' +
        '<li>页面不会自动把题移出错题集；标记「会了」只影响复习计划，错题集仍可在错题页手动移出。复习页所有安排只保存在当前浏览器，可在“数据管理”中导出 / 导入。</li>' +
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
      '<h2>AI 识题设置与隐私</h2>' +
      '<ul class="about-list">' +
        '<li>AI 识题是“个人本地端”：每个使用者各自在“AI 识题设置”里填写自己的接口地址、模型和 API Key，共用同一个静态网址即可，不需要在本站配置服务器。</li>' +
        '<li>API Key 仅保存在当前浏览器的 localStorage 中，不会上传到题库网站，也<strong>不会</strong>写入“导出全部学习数据”的备份文件；换浏览器或换设备时需要重新填写。</li>' +
        '<li>使用 AI 识题时，题目/答案图片和填写内容会由浏览器直接发送给你填写的第三方模型接口；请确认接口允许浏览器跨域（CORS），并遵守其隐私与计费规则。</li>' +
        '<li>AI 生成内容可能出错，尤其是公式、步骤和答案；请先自行核对。未配置 AI 时，手动上传、自动匹配章节和相似题推荐仍可正常使用。</li>' +
      '</ul>' +
      '<h2>学习数据备份</h2>' +
      '<ul class="about-list">' +
        '<li>错题集、考试记录、学习进度/掌握度、收藏、我的笔记、我的错题（含图片）、上次学习位置与阅读进度都保存在当前浏览器本地，换设备或清理浏览器缓存前请先导出备份。</li>' +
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
      '<p class="related-label">导出范围：我的笔记、做题进度与掌握度、收藏、错题集、我的错题（含题目与答案图片、思路、标签）、模拟考试记录与考试进度、上次学习位置与阅读进度。</p>' +
      '<h2>知识库规模</h2>' +
      '<div class="about-grid">' +
        '<div class="about-box"><h3>' + questions.length + ' 道题</h3><p>含选择题 ' + (qt['选择题'] || 0) + ' 道、计算题 ' + (qt['计算题'] || 0) + ' 道、证明题 ' + (qt['证明题'] || 0) + ' 道；覆盖 ' + DATA.stats.chapters.length + ' 个章节。</p></div>' +
        '<div class="about-box"><h3>' + notes.length + ' 篇知识点笔记</h3><p>概念 ' + (nc['概念'] || 0) + ' 篇、方法 ' + (nc['方法'] || 0) + ' 篇、案例 ' + (nc['案例'] || 0) + ' 篇；源自《高等数学总结》与上学期内容补充。</p></div>' +
        '<div class="about-box"><h3>' + rules.length + ' 条同类题型规律</h3><p>覆盖全部 ' + questions.length + ' 道题，每道题都有对应规律与做题思路，便于按题型集中复习。</p></div>' +
        '<div class="about-box"><h3>离线可用</h3><p>整个网页由静态文件组成，核心学习功能不需要联网或安装软件，双击 index.html 即可打开；只有打开 GitHub 提交页时才需要联网。</p></div>' +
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
