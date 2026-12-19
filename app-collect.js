/* 收题箱模块：只收题（阶段 A）+ AI 识别/解析接口预留（阶段 B） */
'use strict';

const COLLECT_REMINDER_KEY = 'gaoshu_collect_reminder_v1';
const collectState = { tab: 'pending' };
const collectAiHooks = { recognize: null, solve: null };
if (typeof window !== 'undefined') window.GAOSHU_COLLECT_AI_HOOKS = collectAiHooks;
let collectToastTimer = null;
let collectDrawerDraft = null;

// ---------- 状态 ----------
function collectStatusOf(item) {
  const s = item && item.status;
  return (s === 'pending' || s === 'review' || s === 'approved') ? s : 'approved';
}
function collectStatusText(status) {
  return status === 'pending' ? '待整理' : (status === 'review' ? '待审核' : '已入库');
}
function collectStatusBadgeHtml(item) {
  const s = collectStatusOf(item);
  return '<span class="badge collect-status collect-st-' + s + '">' + collectStatusText(s) + '</span>';
}
function collectPendingItems() {
  return uploadItems.filter(function (it) { return collectStatusOf(it) === 'pending'; });
}
function collectReviewItems() {
  return uploadItems.filter(function (it) { return collectStatusOf(it) === 'review'; });
}
function collectApprovedItems() {
  return uploadItems.filter(function (it) { return collectStatusOf(it) === 'approved'; });
}
function collectPendingCount() { return collectPendingItems().length; }
function collectReviewCount() { return collectReviewItems().length; }
function collectApprovedCount() { return collectApprovedItems().length; }

// ---------- 提示 / 撤销 ----------
function showCollectToast(message, actionLabel, actionFn) {
  const el = document.getElementById('collect-toast') || (function () {
    const d = document.createElement('div');
    d.id = 'collect-toast';
    d.className = 'collect-toast';
    d.setAttribute('role', 'status');
    document.body.appendChild(d);
    return d;
  })();
  el.innerHTML = '<span class="collect-toast-msg">' + escapeHtml(message) + '</span>' +
    (actionLabel ? '<button type="button" class="collect-toast-action">' + escapeHtml(actionLabel) + '</button>' : '') +
    '<button type="button" class="collect-toast-close" aria-label="关闭提示">×</button>';
  el.classList.add('show');
  const act = el.querySelector('.collect-toast-action');
  if (act && actionFn) act.addEventListener('click', function () { el.classList.remove('show'); actionFn(); });
  const close = el.querySelector('.collect-toast-close');
  if (close) close.addEventListener('click', function () { el.classList.remove('show'); });
  clearTimeout(collectToastTimer);
  collectToastTimer = setTimeout(function () { el.classList.remove('show'); }, 4600);
}

// ---------- 状态流转 ----------
function collectChangeStatus(id, target) {
  const item = uploadItems.find(function (it) { return it.id === id; });
  if (!item) return;
  const allowed = { pending: 'pending', review: 'review', approve: 'approved', approved: 'approved' };
  const nextStatus = allowed[target];
  if (!nextStatus) return;
  const now = Date.now();
  const next = sanitizeUploadItem(Object.assign({}, item, {
    status: nextStatus, statusAt: now, updatedAt: now
  }));
  if (!next) { showCollectToast('保存失败：内容无效'); return; }
  STORAGE.uploads.putMany([next]).then(function () {
    if (uploadsError) uploadsError = '';
    const idx = uploadItems.findIndex(function (it) { return it.id === id; });
    if (idx >= 0) uploadItems[idx] = next; else uploadItems.push(next);
    uploadItems.sort(sortUploadItems);
    render();
    const label = nextStatus === 'approved' ? '已入库，计入题库与相关题' : (nextStatus === 'review' ? '已移入待审核' : '已退回待整理');
    showCollectToast(label);
  }).catch(function (err) {
    showCollectToast('状态保存失败：' + uploadErrText(err));
  });
}

function collectStatusButtonsHtml(it) {
  const id = escapeHtml(it.id);
  const s = collectStatusOf(it);
  if (s === 'pending') {
    return '<button type="button" class="btn primary" data-collect-action="approve" data-collect-id="' + id + '">确认入库</button>' +
      '<button type="button" class="btn" data-collect-action="review" data-collect-id="' + id + '">移入待审核</button>';
  }
  if (s === 'review') {
    return '<button type="button" class="btn primary" data-collect-action="approve" data-collect-id="' + id + '">通过入库</button>' +
      '<button type="button" class="btn" data-collect-action="pending" data-collect-id="' + id + '">退回待整理</button>';
  }
  return '<button type="button" class="btn" data-collect-action="pending" data-collect-id="' + id + '">移出核心题库</button>';
}
function collectDetailActionsHtml(item) { return collectStatusButtonsHtml(item); }
function collectDetailHintHtml(item) {
  const s = collectStatusOf(item);
  if (s === 'approved') return '<p class="collect-detail-hint">已入库：会计入题库、相关题和今日复习。</p>';
  return '<p class="collect-detail-hint collect-detail-pending">当前在收题箱（' + collectStatusText(s) + '），尚未计入题库；确认入库后才会出现在题库和相关题中。</p>';
}

// ---------- 提醒（满 10 道或满 7 天，提示一次） ----------
function collectReadReminderSeen() {
  try { return localStorage.getItem(COLLECT_REMINDER_KEY) || ''; } catch (e) { return ''; }
}
function collectWriteReminderSeen(sig) {
  try { localStorage.setItem(COLLECT_REMINDER_KEY, sig || ''); } catch (e) {}
}
function collectReminderInfo() {
  const pending = collectPendingItems();
  if (!pending.length) return null;
  let oldest = Date.now();
  pending.forEach(function (it) {
    const t = Number(it.createdAt) || Number(it.updatedAt) || Date.now();
    if (t < oldest) oldest = t;
  });
  const ageDays = Math.max(0, Math.floor((Date.now() - oldest) / 86400000));
  const byCount = pending.length >= 10;
  const byAge = ageDays >= 7;
  if (!byCount && !byAge) return null;
  const sig = (byCount ? 'count' : 'age') + ':' + new Date(oldest).toISOString().slice(0, 10);
  return { count: pending.length, ageDays: ageDays, byCount: byCount, byAge: byAge, sig: sig };
}
function collectReminderHtml() {
  const info = collectReminderInfo();
  if (!info || collectReadReminderSeen() === info.sig) return '';
  const detail = info.byCount
    ? '收题箱里攒了 <strong>' + info.count + '</strong> 道待整理的题'
    : '收题箱里最早的题已经放了 <strong>' + info.ageDays + '</strong> 天';
  return '<section class="collect-reminder" aria-label="收题箱提醒">' +
    '<div class="collect-reminder-main"><p class="collect-reminder-eyebrow">收题箱提醒</p>' +
    '<p class="collect-reminder-text">' + detail + '。可以统一过一遍，确认后再入库。</p></div>' +
    '<div class="collect-reminder-actions"><a class="btn primary" href="#/collect" data-collect-reminder-go="1">去收题箱</a>' +
    '<button type="button" class="btn" data-collect-dismiss="1">知道了</button></div>' +
  '</section>';
}
function collectRememberReminder() {
  const info = collectReminderInfo();
  if (info) collectWriteReminderSeen(info.sig);
}
function collectQuickLinkHtml() {
  const pending = collectPendingCount();
  const review = collectReviewCount();
  if (!pending && !review) return '';
  return '<div class="collect-box-banner"><span>收题箱：<strong>' + pending + '</strong> 道待整理' +
    (review ? ' · <strong>' + review + '</strong> 道待审核' : '') +
    '</span><a class="btn primary" href="#/collect">去收题箱整理</a></div>';
}

// ---------- 收题箱页面 ----------
function collectAiStubHtml() {
  return '<section class="collect-ai-stub" aria-label="AI 接口预留">' +
    '<div class="collect-ai-stub-main"><p class="collect-ai-eyebrow">阶段 B 接口预留</p>' +
    '<h2>AI 识别题干 / 生成解析</h2>' +
    '<p>当前阶段只收题，不会自动调用任何 AI 服务。等接入后：「识别题干」只读取图片并回填文字，确认后再「生成解析」；每一步都要你点头，不会直接改题库。</p></div>' +
    '<div class="collect-ai-stub-actions">' +
      '<button type="button" class="btn" data-collect-ai="recognize">识别题干（预留）</button>' +
      '<button type="button" class="btn" data-collect-ai="solve">生成解析（预留）</button>' +
    '</div>' +
  '</section>';
}
function collectRunAiStub(kind) {
  const fn = collectAiHooks[kind];
  if (typeof fn === 'function') { fn(''); return; }
  showCollectToast((kind === 'recognize' ? 'AI 识别' : 'AI 解析') + '接口已预留，阶段 B 接入后才会调用；当前版本不会联网。');
}
function collectEmptyHtml(tab) {
  if (tab === 'pending') {
    return '<div class="empty-state"><strong>收题箱是空的</strong>做题时点题目旁「+」一键收错题，或点题目页底部「拍照收集」，不会的题先收进来。' +
      '<div class="collect-empty-actions"><a class="btn primary" href="#/uploads">去上传题目</a><a class="btn" href="#/questions">去题库</a></div></div>';
  }
  if (tab === 'review') {
    return '<div class="empty-state"><strong>没有待审核的题</strong>可以从「待整理」里点「移入待审核」，再在这里确认是否入库。</div>';
  }
  return '<div class="empty-state"><strong>还没有入库的上传题</strong>审核通过后会进入核心题库，并出现在相关题和今日复习里。</div>';
}
function collectCardHtml(it) {
  const s = collectStatusOf(it);
  const thought = String(it.thought || '').replace(/\s+/g, ' ').trim();
  const tags = (it.tags || []).slice(0, 8).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join('');
  const imgs = [];
  (it.questionImages || []).forEach(function (im) { imgs.push({ im: im, label: '题目' }); });
  (it.answerImages || []).forEach(function (im) { imgs.push({ im: im, label: '答案' }); });
  const thumbs = imgs.slice(0, 4).map(function (x) {
    return '<span class="collect-card-thumb" title="' + x.label + '图片"><img src="' + escapeHtml(x.im.dataUrl) + '" alt="上传图片" loading="lazy"></span>';
  }).join('');
  return '<article class="collect-card" data-collect-id="' + escapeHtml(it.id) + '" data-collect-state="' + s + '">' +
    '<div class="collect-card-head">' +
      '<span class="badge chapter">' + escapeHtml(it.chapter || '未分类') + '</span>' +
      (it.kpId ? '<span class="badge type">' + escapeHtml(noteTitle(it.kpId)) + '</span>' : '') +
      collectStatusBadgeHtml(it) +
      '<span class="upload-time">' + escapeHtml(formatUploadTime(it.createdAt || it.updatedAt)) + '</span>' +
    '</div>' +
    '<h3 class="collect-card-title"><a href="#/upload/' + encodeURIComponent(it.id) + '">' + escapeHtml(it.title || '未命名错题') + '</a></h3>' +
    (thought ? '<p class="collect-card-thought">' + escapeHtml(thought.slice(0, 160)) + (thought.length > 160 ? '…' : '') + '</p>' : '<p class="collect-card-thought upload-thought-empty">还没有写思路</p>') +
    (tags ? '<div class="upload-card-tags">' + tags + '</div>' : '') +
    (thumbs ? '<div class="collect-card-images">' + thumbs + (imgs.length > 4 ? '<span class="collect-card-more">+' + (imgs.length - 4) + '</span>' : '') + '</div>' : '') +
    '<div class="collect-card-actions">' +
      '<a class="btn" href="#/upload/' + encodeURIComponent(it.id) + '">查看</a>' +
      '<a class="btn" href="#/upload/' + encodeURIComponent(it.id) + '/edit">编辑</a>' +
      collectStatusButtonsHtml(it) +
      '<button type="button" class="btn" data-upload-delete="' + escapeHtml(it.id) + '">删除</button>' +
    '</div>' +
  '</article>';
}
function renderCollectView() {
  if (!uploadsLoaded) {
    app.innerHTML = '<div class="empty-state"><strong>正在读取我的错题…</strong></div>';
    ensureUploadsLoaded().then(function () {
      if (parseRoute().name === 'collect') render();
    });
    return;
  }
  const counts = { pending: collectPendingCount(), review: collectReviewCount(), approved: collectApprovedCount() };
  const tab = collectState.tab || 'pending';
  const items = tab === 'pending' ? collectPendingItems() : (tab === 'review' ? collectReviewItems() : collectApprovedItems());
  const tabs = [['pending', '待整理'], ['review', '待审核'], ['approved', '已入库']].map(function (x) {
    return '<button type="button" class="chip' + (tab === x[0] ? ' active' : '') + '" data-collect-tab="' + x[0] + '" role="tab" aria-selected="' + (tab === x[0] ? 'true' : 'false') + '">' + x[1] + '<span class="count">' + counts[x[0]] + '</span></button>';
  }).join('');
  app.innerHTML = hero('收题箱 · 只收题模式', '收题箱', '先把不会的题拍照收进来，不急着处理；攒够一批再统一整理。确认入库后才会进入题库、相关题和今日复习。') +
    '<section class="collect-page" aria-label="收题箱">' +
      (typeof submitEntryBannerHtml === 'function' ? submitEntryBannerHtml() : '') +
      '<div class="collect-tabs" role="tablist" aria-label="收题箱分类">' + tabs + '</div>' +
      '<p class="result-bar">当前分类共 <strong>' + items.length + '</strong> 道 · 待整理 ' + counts.pending + ' · 待审核 ' + counts.review + ' · 已入库 ' + counts.approved + '</p>' +
      (items.length ? '<div class="collect-list">' + items.map(collectCardHtml).join('') + '</div>' : collectEmptyHtml(tab)) +
      collectAiStubHtml() +
    '</section>';
  window.scrollTo(0, 0);
}

// ---------- 拍照收集抽屉 ----------
function collectImagePickerHtml(kind, label, list) {
  const inputId = kind === 'question' ? 'cd-q-files' : 'cd-a-files';
  const previews = (list || []).map(function (im, i) {
    return '<span class="collect-thumb"><img src="' + escapeHtml(im.dataUrl) + '" alt="已添加图片"><button type="button" data-cd-remove="' + kind + ':' + i + '" aria-label="移除图片">×</button></span>';
  }).join('');
  return '<div class="collect-image-field"><span>' + escapeHtml(label) + ' <em>（最多 ' + UPLOAD_MAX_IMAGES + ' 张，自动压缩）</em></span>' +
    '<div class="collect-picker"><label class="btn" for="' + inputId + '">＋ 拍照 / 选图</label>' +
    '<input id="' + inputId + '" class="upload-file-input" type="file" accept="image/*" multiple>' +
    '<span class="collect-image-count">' + ((list && list.length) ? ('已添加 ' + list.length + ' 张') : '') + '</span></div>' +
    '<div class="collect-thumbs">' + previews + '</div></div>';
}
function ensureCollectDrawer() {
  if (document.getElementById('collect-drawer')) return;
  const el = document.createElement('div');
  el.id = 'collect-drawer';
  el.className = 'collect-drawer';
  el.hidden = true;
  el.innerHTML = '<div class="collect-drawer-backdrop" data-cd-close="1"></div>' +
    '<section class="collect-sheet" role="dialog" aria-modal="true" aria-label="拍照收集"><div id="cd-body"></div></section>';
  document.body.appendChild(el);
  el.addEventListener('click', handleCollectDrawerClick);
  el.addEventListener('input', handleCollectDrawerInput);
  el.addEventListener('change', handleCollectDrawerChange);
}
function collectDraftFromQuestion(qid) {
  const q = qById[qid] || (typeof uploadsAsQuestions === 'function' ? uploadsAsQuestions().find(function (it) { return it.id === qid; }) : null) || null;
  let kpId = '';
  if (q && q.kps && q.kps.length) {
    for (let i = 0; i < q.kps.length; i++) {
      if (noteById[q.kps[i]]) { kpId = q.kps[i]; break; }
    }
  }
  return {
    qid: q ? q.id : '',
    sourceTitle: q ? q.title : '',
    title: q ? q.title : '',
    chapter: q ? (uploadAllowedChapter(q.chapter) || '') : '',
    kpId: kpId,
    tagsText: q && q.tags ? q.tags.join('，') : '',
    thought: '',
    questionImages: [],
    answerImages: [],
    saving: false
  };
}
function openCollectDrawer(qid) {
  collectDrawerDraft = collectDraftFromQuestion(qid || '');
  ensureCollectDrawer();
  renderCollectDrawer();
  const el = document.getElementById('collect-drawer');
  if (el) el.hidden = false;
  document.body.classList.add('collect-drawer-open');
}
function closeCollectDrawer(force) {
  if (!force && collectDrawerDraft && collectDrawerDraft.saving) return;
  const el = document.getElementById('collect-drawer');
  if (el) el.hidden = true;
  document.body.classList.remove('collect-drawer-open');
  collectDrawerDraft = null;
}
function setCollectDrawerStatus(text, kind) {
  const el = document.getElementById('cd-status');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'collect-drawer-status' + (kind ? ' ' + kind : '');
}
function renderCollectDrawer() {
  const d = collectDrawerDraft;
  const body = document.getElementById('cd-body');
  if (!d || !body) return;
  const tagHint = d.tagsText ? '' : '例如：极限, 等价无穷小, 计算';
  body.innerHTML =
    '<div class="collect-sheet-head">' +
      '<div><p class="collect-drawer-eyebrow">收题箱 · 拍照收集</p><h2>先收进来，稍后统一整理</h2></div>' +
      '<button type="button" class="collect-drawer-close" data-cd-close="1" aria-label="关闭拍照收集">×</button>' +
    '</div>' +
    (d.sourceTitle ? '<p class="collect-drawer-context">收集自：' + escapeHtml(d.sourceTitle) + '</p>' : '<p class="collect-drawer-context">把不会的题拍下来，先收进收题箱。</p>') +
    '<div class="collect-drawer-form">' +
      '<label class="collect-field"><span>题目标题 <em>（标题和思路至少填一项）</em></span><input id="cd-title" type="text" maxlength="100" placeholder="例如：用等价无穷小求极限" value="' + escapeHtml(d.title) + '"></label>' +
      '<div class="collect-two">' +
        '<label class="collect-field"><span>所属章节 <em>（保存后自动匹配）</em></span><select id="cd-chapter">' + uploadChapterOptionsHtml(d.chapter) + '</select></label>' +
        '<label class="collect-field"><span>关联知识点</span><select id="cd-kp">' + uploadKpOptionsHtml(d.chapter, d.kpId) + '</select></label>' +
      '</div>' +
      '<label class="collect-field"><span>标签 <em>（用逗号或空格分隔）</em></span><input id="cd-tags" type="text" maxlength="200" placeholder="' + tagHint + '" value="' + escapeHtml(d.tagsText) + '"></label>' +
      '<div class="collect-image-grid">' +
        collectImagePickerHtml('question', '题目图片', d.questionImages) +
        collectImagePickerHtml('answer', '答案 / 解析图片', d.answerImages) +
      '</div>' +
      '<div class="collect-drawer-status" id="cd-status" aria-live="polite"></div>' +
      '<label class="collect-field"><span>我的思路 <em>（标题和思路至少填一项；上传图片时用标题/思路匹配章节）</em></span><textarea id="cd-thought" rows="3" maxlength="20000" placeholder="先写一句自己的思路，比如：看到 0/0 型，先用等价无穷小替换…">' + escapeHtml(d.thought) + '</textarea></label>' +
      '<p class="collect-drawer-note">保存后先进入收题箱，不会立即计入题库，也不会自动调用 AI；在收题箱里确认入库后才进入题库、相关题和今日复习。</p>' +
      '<div class="collect-drawer-actions">' +
        '<button type="button" class="btn primary" id="cd-save">保存到收题箱</button>' +
        '<button type="button" class="btn" data-cd-close="1">取消</button>' +
      '</div>' +
    '</div>';
}
function handleCollectDrawerInput(e) {
  if (!collectDrawerDraft) return;
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'cd-title') collectDrawerDraft.title = t.value;
  else if (t.id === 'cd-tags') collectDrawerDraft.tagsText = t.value;
  else if (t.id === 'cd-thought') collectDrawerDraft.thought = t.value;
}
function handleCollectDrawerChange(e) {
  if (!collectDrawerDraft) return;
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'cd-chapter') {
    collectDrawerDraft.chapter = t.value || '';
    if (collectDrawerDraft.kpId && noteById[collectDrawerDraft.kpId] &&
        collectDrawerDraft.chapter && noteById[collectDrawerDraft.kpId].chapter !== collectDrawerDraft.chapter) {
      collectDrawerDraft.kpId = '';
    }
    renderCollectDrawer();
  } else if (t.id === 'cd-kp') {
    collectDrawerDraft.kpId = t.value || '';
    if (collectDrawerDraft.kpId && noteById[collectDrawerDraft.kpId] && !collectDrawerDraft.chapter) {
      collectDrawerDraft.chapter = uploadAllowedChapter(noteById[collectDrawerDraft.kpId].chapter || '');
    }
    renderCollectDrawer();
  } else if (t.id === 'cd-q-files') {
    handleCollectDrawerFiles('question', t);
  } else if (t.id === 'cd-a-files') {
    handleCollectDrawerFiles('answer', t);
  }
}
function handleCollectDrawerFiles(kind, input) {
  const d = collectDrawerDraft;
  if (!d) return;
  const files = Array.prototype.slice.call(input.files || []);
  if (!files.length) return;
  const key = kind === 'question' ? 'questionImages' : 'answerImages';
  const list = d[key];
  const remain = UPLOAD_MAX_IMAGES - list.length;
  if (remain <= 0) { setCollectDrawerStatus('最多添加 ' + UPLOAD_MAX_IMAGES + ' 张图片', 'bad'); return; }
  const picked = files.slice(0, remain);
  setCollectDrawerStatus('正在压缩图片…');
  Promise.all(picked.map(function (f) { return compressUploadFile(f); })).then(function (res) {
    if (!collectDrawerDraft) return;
    res.forEach(function (im) { if (collectDrawerDraft[key].length < UPLOAD_MAX_IMAGES) collectDrawerDraft[key].push(im); });
    renderCollectDrawer();
  }).catch(function (err) {
    setCollectDrawerStatus(String((err && err.message) || err || '图片处理失败'), 'bad');
  });
}
function handleCollectDrawerClick(e) {
  if (!collectDrawerDraft) return;
  const close = e.target.closest('[data-cd-close]');
  if (close) { e.preventDefault(); closeCollectDrawer(); return; }
  const rm = e.target.closest('[data-cd-remove]');
  if (rm) {
    e.preventDefault();
    const spec = (rm.getAttribute('data-cd-remove') || '').split(':');
    const key = spec[0] === 'answer' ? 'answerImages' : 'questionImages';
    const idx = parseInt(spec[1], 10);
    if (collectDrawerDraft[key] && idx >= 0 && idx < collectDrawerDraft[key].length) {
      collectDrawerDraft[key].splice(idx, 1);
      renderCollectDrawer();
    }
    return;
  }
  const save = e.target.closest('#cd-save');
  if (save) {
    e.preventDefault();
    saveCollectDrawer();
  }
}
function saveCollectDrawer() {
  const d = collectDrawerDraft;
  if (!d || d.saving) return;
  const title = String(d.title || '').trim();
  const thought = String(d.thought || '').trim();
  const hasImages = (d.questionImages || []).length || (d.answerImages || []).length;
  if (!title && !thought) {
    setCollectDrawerStatus(hasImages ? '已上传图片：请至少填写题目标题或我的思路，否则不能保存（图片本身不参与文字匹配）。' : '请至少填写题目标题或我的思路', 'bad');
    const t = document.getElementById('cd-title');
    if (t) t.focus();
    return;
  }
  let chapter = uploadAllowedChapter(d.chapter);
  if (!chapter && d.kpId && noteById[d.kpId]) chapter = uploadAllowedChapter(noteById[d.kpId].chapter || '');
  const item = sanitizeUploadItem({
    title: title, chapter: chapter, kpId: d.kpId,
    tags: splitUploadTags(d.tagsText), thought: thought,
    questionImages: d.questionImages, answerImages: d.answerImages,
    status: 'pending', statusAt: Date.now(),
    sourceQuestionId: d.qid || '',
    createdAt: Date.now(), updatedAt: Date.now()
  });
  if (!item) { setCollectDrawerStatus('内容无效，请检查标题或思路', 'bad'); return; }
  d.saving = true;
  const btn = document.getElementById('cd-save');
  if (btn) { btn.disabled = true; btn.textContent = '正在保存…'; }
  setCollectDrawerStatus('正在收进收题箱…');
  STORAGE.uploads.putMany([item]).then(function () {
    if (uploadsError) uploadsError = '';
    const idx = uploadItems.findIndex(function (it) { return it.id === item.id; });
    if (idx >= 0) uploadItems[idx] = item; else uploadItems.push(item);
    uploadItems.sort(sortUploadItems);
    if (collectDrawerDraft) collectDrawerDraft.saving = false;
    closeCollectDrawer(true);
    const r = parseRoute();
    if (r.name === 'questions' || r.name === 'collect' || r.name === 'uploads') render();
    else renderSidebar(r);
    showCollectToast('已收进收题箱，待整理 ' + collectPendingCount() + ' 道', '去收题箱', function () {
      location.hash = '#/collect';
    });
  }).catch(function (err) {
    if (collectDrawerDraft) collectDrawerDraft.saving = false;
    if (btn) { btn.disabled = false; btn.textContent = '保存到收题箱'; }
    setCollectDrawerStatus('保存失败：' + uploadErrText(err), 'bad');
  });
}

// ---------- 全局事件 ----------
function handleCollectClick(e) {
  const open = e.target.closest('[data-collect-open]');
  if (open) {
    e.preventDefault();
    openCollectDrawer(open.getAttribute('data-collect-qid') || '');
    return true;
  }
  const go = e.target.closest('[data-collect-reminder-go]');
  if (go) { collectRememberReminder(); return false; }
  const dismiss = e.target.closest('[data-collect-dismiss]');
  if (dismiss) {
    e.preventDefault();
    collectRememberReminder();
    document.querySelectorAll('.collect-reminder').forEach(function (el) { el.remove(); });
    return true;
  }
  const tabBtn = e.target.closest('[data-collect-tab]');
  if (tabBtn) {
    e.preventDefault();
    collectState.tab = tabBtn.getAttribute('data-collect-tab') || 'pending';
    render();
    return true;
  }
  const act = e.target.closest('[data-collect-action]');
  if (act) {
    e.preventDefault();
    collectChangeStatus(act.getAttribute('data-collect-id') || '', act.getAttribute('data-collect-action') || '');
    return true;
  }
  const ai = e.target.closest('[data-collect-ai]');
  if (ai) {
    e.preventDefault();
    collectRunAiStub(ai.getAttribute('data-collect-ai') || 'recognize');
    return true;
  }
  return false;
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    const el = document.getElementById('collect-drawer');
    if (el && !el.hidden) closeCollectDrawer();
  }
});
