/* AI 识题模块：个人本地配置、图片识别、匹配已有知识点/题库并生成思路与解析 */
'use strict';

const AI_CONFIG_KEY = 'gaoshu_ai_config_v1';
const AI_REQUEST_TIMEOUT = 120000;
const AI_MAX_TOKENS = 2400;
let aiConfigCache = null;
let aiRunInProgress = false;
let aiLastError = '';
let aiTestRunning = false;

function normalizeAiEndpoint(raw) {
  const url = String(raw == null ? '' : raw).trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) return '';
  return url;
}
function aiChatUrl(endpoint) {
  let url = normalizeAiEndpoint(endpoint);
  if (!url) return '';
  if (/\/chat\/completions\/?$/i.test(url)) return url.replace(/\/+$/, '');
  return url.replace(/\/+$/, '') + '/chat/completions';
}
function loadAiConfig() {
  if (aiConfigCache) return aiConfigCache;
  const cfg = { endpoint: '', model: '', apiKey: '' };
  try {
    const raw = JSON.parse(localStorage.getItem(AI_CONFIG_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      cfg.endpoint = normalizeAiEndpoint(raw.endpoint);
      cfg.model = String(raw.model || '').trim().slice(0, 120);
      cfg.apiKey = String(raw.apiKey || '').trim().slice(0, 500);
    }
  } catch (e) {}
  aiConfigCache = cfg;
  return cfg;
}
function saveAiConfig(cfg) {
  aiConfigCache = {
    endpoint: normalizeAiEndpoint(cfg.endpoint),
    model: String(cfg.model || '').trim().slice(0, 120),
    apiKey: String(cfg.apiKey || '').trim().slice(0, 500)
  };
  try { localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(aiConfigCache)); } catch (e) {}
}
function clearAiConfig() {
  aiConfigCache = { endpoint: '', model: '', apiKey: '' };
  try { localStorage.removeItem(AI_CONFIG_KEY); } catch (e) {}
}
function aiIsConfigured() {
  const cfg = loadAiConfig();
  return !!(aiChatUrl(cfg.endpoint) && cfg.model && cfg.apiKey);
}
function aiEscape(s) { return escapeHtml(s); }
function aiSafeText(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max || 20000);
}
function aiResolveChapter(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s) return '';
  const chapters = DATA.stats.chapters || [];
  const exact = chapters.find(function (c) { return c.name === s; });
  if (exact) return exact.name;
  const fuzzy = chapters.find(function (c) {
    return s.indexOf(c.name) >= 0 || (s.length >= 2 && c.name.indexOf(s) >= 0);
  });
  return fuzzy ? fuzzy.name : '';
}
function aiResolveConfidence(v) {
  let n = Number(v);
  if (!isFinite(n)) return 0;
  if (n > 1 && n <= 100) n = n / 100;
  if (n < 0) n = 0;
  if (n > 1) n = 1;
  return Math.round(n * 100) / 100;
}
function sanitizeUploadAi(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = aiSafeText(raw.title, 100);
  const questionText = aiSafeText(raw.questionText, 12000);
  const answer = aiSafeText(raw.answer, 6000);
  const analysis = aiSafeText(raw.analysis, 20000);
  const thought = aiSafeText(raw.thought, 12000);
  let chapter = aiResolveChapter(raw.chapter);
  const kpIds = [];
  const rawKp = [raw.kpId].concat(Array.isArray(raw.kpIds) ? raw.kpIds : []);
  rawKp.forEach(function (id) {
    if (typeof id !== 'string' || !noteById[id]) return;
    const n = noteById[id];
    if (!chapter && n.chapter && uploadAllowedChapter(n.chapter)) chapter = n.chapter;
    if (chapter && n.chapter && n.chapter !== chapter) return;
    if (kpIds.indexOf(id) < 0 && kpIds.length < 8) kpIds.push(id);
  });
  const kpId = kpIds[0] || '';
  const tags = [];
  splitUploadTags(raw.tags).forEach(function (t) {
    t = String(t == null ? '' : t).trim().slice(0, 24);
    if (t && tags.indexOf(t) < 0 && tags.length < 12) tags.push(t);
  });
  const matchedQuestionIds = [];
  const rawMatched = Array.isArray(raw.matchedQuestionIds) ? raw.matchedQuestionIds : [];
  rawMatched.forEach(function (id) {
    if (typeof id === 'string' && qById[id] && matchedQuestionIds.indexOf(id) < 0 && matchedQuestionIds.length < 8) {
      matchedQuestionIds.push(id);
    }
  });
  const confidence = aiResolveConfidence(raw.confidence);
  const model = aiSafeText(raw.model, 80);
  const generatedAt = Number(raw.generatedAt) || Date.now();
  if (!title && !questionText && !answer && !analysis && !thought && !kpId && !matchedQuestionIds.length) return null;
  return {
    title: title, questionText: questionText, answer: answer, analysis: analysis, thought: thought,
    chapter: chapter, kpId: kpId, kpIds: kpIds, tags: tags,
    matchedQuestionIds: matchedQuestionIds, confidence: confidence, model: model, generatedAt: generatedAt
  };
}
function aiParseJson(text) {
  let s = String(text == null ? '' : text).trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  let obj = null;
  try { obj = JSON.parse(s); } catch (e) {
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try { obj = JSON.parse(s.slice(start, end + 1)); } catch (e2) {}
    }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('AI 返回内容不是有效 JSON：' + s.slice(0, 160));
  }
  if (obj.result && typeof obj.result === 'object' && !Array.isArray(obj.result)) obj = obj.result;
  return obj;
}
function aiNormalizeAnalysis(raw, model) {
  if (!raw || typeof raw !== 'object') throw new Error('AI 返回结果为空');
  const obj = {
    title: raw.title || raw.recognized_title || '',
    questionText: raw.question_text || raw.questionText || '',
    answer: raw.answer || raw.final_answer || '',
    analysis: raw.analysis || raw.explanation || '',
    thought: raw.thought || raw.thinking || '',
    chapter: raw.chapter || '',
    kpId: raw.kp_id || raw.kpId || '',
    kpIds: raw.kp_ids || raw.kpIds || [],
    tags: raw.tags || [],
    matchedQuestionIds: raw.matched_question_ids || raw.matchedQuestionIds || [],
    confidence: raw.confidence,
    model: aiSafeText(model, 80),
    generatedAt: Date.now()
  };
  const out = sanitizeUploadAi(obj);
  if (!out) throw new Error('AI 返回结果缺少题目识别或解析内容');
  return out;
}
function aiExtractContent(data) {
  const choice = data && data.choices && data.choices[0];
  const msg = choice && choice.message;
  let content = msg && msg.content;
  if (Array.isArray(content)) {
    content = content.map(function (p) {
      if (typeof p === 'string') return p;
      return (p && (p.text || p.content)) || '';
    }).join('');
  }
  if (!content && msg && msg.reasoning_content) content = msg.reasoning_content;
  if (typeof content !== 'string' || !content.trim()) throw new Error('AI 接口没有返回内容');
  return content;
}
async function aiRequest(cfg, payload, timeoutMs) {
  const url = aiChatUrl(cfg.endpoint);
  if (!url) throw new Error('AI 接口地址无效，请到“AI 设置”检查');
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, timeoutMs || AI_REQUEST_TIMEOUT);
  let resp;
  try {
    resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
      body: JSON.stringify(Object.assign({ stream: false }, payload)),
      signal: controller.signal
    });
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('AI 请求超时，请稍后重试或更换更快的接口');
    throw new Error('无法连接 AI 接口：可能是网络不通、接口地址错误或浏览器 CORS 限制。' + (err && err.message ? '（' + err.message + '）' : ''));
  } finally {
    clearTimeout(timer);
  }
  const text = await resp.text();
  if (!resp.ok) {
    let detail = text.slice(0, 400);
    try {
      const j = JSON.parse(text);
      if (j && j.error) detail = j.error.message || j.error.code || detail;
    } catch (e) {}
    throw new Error('AI 接口返回错误 ' + resp.status + '：' + detail);
  }
  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error('AI 接口返回的不是 JSON 响应'); }
  return aiExtractContent(data);
}

const AI_SYSTEM_PROMPT = [
  '你是高等数学（高职高专/专升本《应用高等数学》）教学助手。',
  '任务：识别用户上传的题目图片（或文字），在已有知识点和题库中寻找最匹配的条目，并给出清晰、严谨、适合学生复习的解题思路与解析。',
  '严格要求：',
  '1. 只能使用用户提供的章节列表、知识点列表（ID｜标题｜章节）、题库题目列表（ID｜标题｜章节｜题型）；不要编造不存在的 ID。',
  '2. chapter 必须从章节列表中一字不差选取；无法判断时填空字符串。',
  '3. 优先把最相关的知识点 ID 填到 kp_id；其他相关知识点填到 kp_ids；没有匹配就留空。',
  '4. matched_question_ids 填题库中确实相似的题目 ID；没有就填 []。',
  '5. analysis 是完整解析，包含关键步骤和公式；thought 是拿到这类题的解题思路/方法总结；answer 写最终答案（不确定可留空）。',
  '6. 公式使用 LaTeX，行内用 $...$，行间用 $$...$$。',
  '7. 只输出一个 JSON 对象，不要输出 Markdown 代码块、解释或多余文字。',
  'JSON 字段：title（简短标题）, question_text（识别出的题干）, answer, analysis, thought, chapter, kp_id, kp_ids（数组）, tags（字符串数组）, matched_question_ids（数组）, confidence（0 到 1 的小数）。'
].join('\n');

function aiCatalogText() {
  const chapters = (DATA.stats.chapters || []).map(function (c) { return c.name; }).join('、');
  const noteLines = (DATA.notes || []).map(function (n) {
    return n.id + '｜' + n.title + '｜' + (n.chapter || n.part || '');
  }).join('\n');
  const qLines = (DATA.questions || []).map(function (q) {
    return q.id + '｜' + q.title + '｜' + q.chapter + '｜' + q.type;
  }).join('\n');
  return '【可用章节】\n' + chapters + '\n\n【知识点列表（ID｜标题｜章节）】\n' + noteLines + '\n\n【题库题目列表（ID｜标题｜章节｜题型）】\n' + qLines;
}
function aiBuildUserPrompt() {
  const title = uploadTitleText();
  const thought = String(uploadDraft.thought || '').trim();
  const tags = splitUploadTags(uploadDraft.tagsText);
  const chapters = uploadDraft.chapter || '（未选择）';
  const kp = uploadDraft.kpId && noteById[uploadDraft.kpId] ? noteById[uploadDraft.kpId].title : '（未选择）';
  return [
    '请识别我上传的题目，并完成匹配与解析。',
    '我目前填写的信息：',
    '- 题目标题：' + (title || '（空）'),
    '- 我的思路：' + (thought || '（空）'),
    '- 我的标签：' + (tags.length ? tags.join('、') : '（空）'),
    '- 我已选章节：' + chapters,
    '- 我已选知识点：' + kp,
    '',
    '下面是当前知识库的章节、知识点和题库题目列表，请只从中选择：',
    aiCatalogText(),
    '',
    '请严格按系统要求返回 JSON。'
  ].join('\n');
}
function aiBuildMessages() {
  const parts = [{ type: 'text', text: aiBuildUserPrompt() }];
  const qimgs = (uploadDraft && uploadDraft.questionImages) || [];
  const aimgs = (uploadDraft && uploadDraft.answerImages) || [];
  qimgs.forEach(function (im, i) {
    parts.push({ type: 'text', text: '【题目图片 ' + (i + 1) + '】' });
    parts.push({ type: 'image_url', image_url: { url: im.dataUrl } });
  });
  aimgs.forEach(function (im, i) {
    parts.push({ type: 'text', text: '【答案 / 解析图片 ' + (i + 1) + '，仅供参考】' });
    parts.push({ type: 'image_url', image_url: { url: im.dataUrl } });
  });
  return [
    { role: 'system', content: AI_SYSTEM_PROMPT },
    { role: 'user', content: parts }
  ];
}
function aiStatusClass() {
  if (aiLastError) return 'upload-ai-status bad';
  if (aiRunInProgress) return 'upload-ai-status';
  return aiIsConfigured() ? 'upload-ai-status' : 'upload-ai-status warn';
}
function aiStatusText() {
  if (aiRunInProgress) return 'AI 正在识别图片、匹配知识点和题库，并生成思路与解析，请稍候…';
  if (aiLastError) return aiLastError;
  if (!aiIsConfigured()) return '尚未配置 AI：请点“AI 设置”填写接口地址、模型和 API Key；不配置也可以手动保存上传题。';
  const cfg = loadAiConfig();
  return '已配置模型：' + cfg.model + '。图片和填写内容会发送到你配置的 AI 接口；生成内容仅供参考，请核对后保存。';
}
function aiMatchedQuestionsHtml(ids) {
  const links = (ids || []).map(function (id) { return qById[id]; }).filter(Boolean).map(function (q) {
    return '<a class="kp-tag" href="#/q/' + encodeURIComponent(q.id) + '">' + escapeHtml(q.title) + '</a>';
  }).join(' ');
  return links || '<span class="upload-empty-inline">没有匹配到已有题目</span>';
}
function aiTagsHtml(tags) {
  return (tags || []).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join(' ');
}
function aiTextBlockHtml(title, text) {
  if (!text) return '';
  return '<div class="upload-ai-block"><h3>' + escapeHtml(title) + '</h3><div class="upload-ai-text">' + escapeHtml(text).replace(/\n/g, '<br>') + '</div></div>';
}
function aiResultCardHtml(ai, full) {
  const chapter = escapeHtml(ai.chapter || '未分类');
  const kp = ai.kpId && noteById[ai.kpId]
    ? '<a class="kp-tag" href="#/note/' + encodeURIComponent(ai.kpId) + '">' + escapeHtml(noteTitle(ai.kpId)) + '</a>'
    : '<span class="upload-empty-inline">未关联</span>';
  const tags = aiTagsHtml(ai.tags);
  const confidence = ai.confidence ? '<span>置信度 ' + Math.round(ai.confidence * 100) + '%</span>' : '';
  const model = ai.model ? '<span>' + escapeHtml(ai.model) + '</span>' : '';
  const details = full
    ? aiTextBlockHtml('AI 识别题目', ai.questionText) +
      aiTextBlockHtml('AI 解题思路', ai.thought) +
      aiTextBlockHtml('AI 解析', ai.analysis) +
      aiTextBlockHtml('AI 答案', ai.answer)
    : '<details class="upload-ai-details" open><summary>AI 识别题目</summary>' + (ai.questionText ? '<div class="upload-ai-text">' + escapeHtml(ai.questionText).replace(/\n/g, '<br>') + '</div>' : '<p class="upload-ai-empty">未识别出题干</p>') + '</details>' +
      (ai.thought ? '<details class="upload-ai-details" open><summary>AI 解题思路</summary><div class="upload-ai-text">' + escapeHtml(ai.thought).replace(/\n/g, '<br>') + '</div></details>' : '') +
      (ai.analysis ? '<details class="upload-ai-details"><summary>AI 解析</summary><div class="upload-ai-text">' + escapeHtml(ai.analysis).replace(/\n/g, '<br>') + '</div></details>' : '') +
      (ai.answer ? '<details class="upload-ai-details"><summary>AI 答案</summary><div class="upload-ai-text">' + escapeHtml(ai.answer).replace(/\n/g, '<br>') + '</div></details>' : '');
  return '<div class="upload-ai-result-card">' +
    '<div class="upload-ai-result-head"><strong>AI 识别与解析</strong><span>' + model + ' ' + confidence + '</span></div>' +
    '<div class="upload-ai-meta"><span>章节：</span><span class="badge chapter">' + chapter + '</span><span>知识点：</span>' + kp + '</div>' +
    (tags ? '<div class="upload-ai-tags">' + tags + '</div>' : '') +
    details +
    '<div class="upload-ai-meta"><span>关联题目：</span>' + aiMatchedQuestionsHtml(ai.matchedQuestionIds) + '</div>' +
    '<p class="upload-ai-note">AI 生成内容仅供参考，请核对公式、步骤和答案后再保存；保存后会随上传题一起保存在本机。</p>' +
  '</div>';
}
function uploadAiResultHtml() {
  if (aiRunInProgress) return '<p class="upload-ai-empty">AI 正在处理，请稍候…</p>';
  if (aiLastError) return '<p class="upload-ai-note">' + escapeHtml(aiLastError) + '</p>';
  const ai = uploadDraft && uploadDraft.ai;
  return ai ? aiResultCardHtml(ai, false) : '<p class="upload-ai-empty">上传题目图片或填写标题/思路后，点击“AI 识题与匹配”。</p>';
}
function uploadAiPanelHtml() {
  return '<section class="upload-ai-panel" id="up-ai-panel" aria-label="AI 识题与解析">' +
    '<div class="upload-ai-head"><div><h2>AI 识题与解析</h2><p class="upload-ai-desc">使用你配置的多模态 AI：识别图片题目、匹配已有知识点与题库，并生成解题思路和解析。未配置时仍可手动保存。</p></div>' +
      '<div class="upload-ai-actions"><button type="button" class="btn primary" id="up-ai-run"' + (aiRunInProgress ? ' disabled' : '') + '>' + (aiRunInProgress ? 'AI 识别中…' : 'AI 识题与匹配') + '</button><a class="btn" href="#/ai">AI 设置</a></div></div>' +
    '<div class="' + aiStatusClass() + '" id="up-ai-status" aria-live="polite">' + escapeHtml(aiStatusText()) + '</div>' +
    '<div id="up-ai-result">' + uploadAiResultHtml() + '</div>' +
  '</section>';
}
function uploadAiDetailHtml(ai) {
  if (!ai) return '';
  return '<section class="upload-ai-section"><h2>AI 识别与解析</h2>' + aiResultCardHtml(ai, true) + '</section>';
}
function updateUploadAiPanel() {
  const btn = document.getElementById('up-ai-run');
  if (btn) {
    btn.disabled = aiRunInProgress;
    btn.textContent = aiRunInProgress ? 'AI 识别中…' : 'AI 识题与匹配';
  }
  const st = document.getElementById('up-ai-status');
  if (st) {
    st.className = aiStatusClass();
    st.textContent = aiStatusText();
  }
  const res = document.getElementById('up-ai-result');
  if (res) {
    res.innerHTML = uploadAiResultHtml();
    try { typesetMath(res); } catch (e) {}
  }
}
function applyAiToDraft(ai) {
  uploadDraft.ai = ai;
  if (ai.title && !uploadTitleText()) {
    uploadDraft.title = ai.title;
    const t = document.getElementById('up-title');
    if (t) t.value = ai.title;
  }
  if (ai.chapter && (!uploadDraft.chapter || !uploadChapterTouched)) {
    uploadDraft.chapter = ai.chapter;
    uploadChapterTouched = true;
    const sel = document.getElementById('up-chapter');
    if (sel) sel.value = ai.chapter;
    const kpSel = document.getElementById('up-kp');
    if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
  }
  if (ai.kpId && noteById[ai.kpId]) {
    const kpChapter = noteById[ai.kpId].chapter || '';
    const chapterOk = !uploadDraft.chapter || !kpChapter || uploadDraft.chapter === kpChapter;
    const currentKpOk = uploadDraft.kpId && noteById[uploadDraft.kpId] && (!uploadDraft.chapter || noteById[uploadDraft.kpId].chapter === uploadDraft.chapter);
    if (chapterOk && !currentKpOk) {
      uploadDraft.kpId = ai.kpId;
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.value = ai.kpId;
    }
  }
  if (ai.tags && ai.tags.length) {
    const merged = splitUploadTags(uploadDraft.tagsText);
    ai.tags.forEach(function (t) { if (merged.indexOf(t) < 0 && merged.length < 12) merged.push(t); });
    uploadDraft.tagsText = merged.join('，');
    const el = document.getElementById('up-tags');
    if (el) el.value = uploadDraft.tagsText;
  }
  uploadDraft.ai = ai;
  updateUploadAutoHint();
  updateUploadImageRequireHint();
  updateUploadAiPanel();
}
async function runUploadAi() {
  if (aiRunInProgress) return;
  if (!aiIsConfigured()) {
    aiLastError = '请先到“AI 设置”填写接口地址、模型和 API Key。';
    updateUploadAiPanel();
    return;
  }
  if (!uploadDraftHasText() && !uploadDraftHasImages()) {
    aiLastError = '请先上传题目图片，或至少填写题目标题/我的思路，再使用 AI 识题。';
    updateUploadAiPanel();
    return;
  }
  const draftRef = uploadDraft;
  const cfg = loadAiConfig();
  aiRunInProgress = true;
  aiLastError = '';
  updateUploadAiPanel();
  try {
    const content = await aiRequest(cfg, {
      model: cfg.model,
      messages: aiBuildMessages(),
      max_tokens: AI_MAX_TOKENS
    });
    if (draftRef !== uploadDraft || !uploadFormActive) return;
    const parsed = aiParseJson(content);
    const ai = aiNormalizeAnalysis(parsed, cfg.model);
    applyAiToDraft(ai);
  } catch (err) {
    if (draftRef !== uploadDraft || !uploadFormActive) return;
    aiLastError = (err && err.message) ? err.message : 'AI 识题失败，请稍后重试';
  } finally {
    aiRunInProgress = false;
    if (draftRef === uploadDraft && uploadFormActive) updateUploadAiPanel();
  }
}
function handleAiClick(e) {
  const runBtn = e.target.closest('#up-ai-run');
  if (runBtn) {
    e.preventDefault();
    runUploadAi();
    return true;
  }
  return false;
}
function aiReadSettingsForm() {
  const endpointEl = document.getElementById('ai-endpoint');
  const modelEl = document.getElementById('ai-model');
  const keyEl = document.getElementById('ai-key');
  return {
    endpoint: normalizeAiEndpoint(endpointEl ? endpointEl.value : ''),
    model: modelEl ? String(modelEl.value || '').trim() : '',
    apiKey: keyEl ? String(keyEl.value || '').trim() : ''
  };
}
function aiFormStatus(text, kind) {
  const el = document.getElementById('ai-config-status');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'upload-form-status' + (kind ? ' ' + kind : '');
}
function bindAiSettings() {
  const form = document.getElementById('ai-config-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const cfg = aiReadSettingsForm();
      if (!aiChatUrl(cfg.endpoint)) { aiFormStatus('请填写以 http:// 或 https:// 开头的接口地址', 'bad'); return; }
      if (!cfg.model) { aiFormStatus('请填写模型名', 'bad'); return; }
      if (!cfg.apiKey) { aiFormStatus('请填写 API Key', 'bad'); return; }
      saveAiConfig(cfg);
      aiFormStatus('已保存到当前浏览器。现在可以回到“上传不会的题”使用 AI 识题。', 'ok');
    });
  }
  const toggle = document.getElementById('ai-key-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      const el = document.getElementById('ai-key');
      if (!el) return;
      const show = el.type === 'password';
      el.type = show ? 'text' : 'password';
      toggle.textContent = show ? '隐藏' : '显示';
    });
  }
  const testBtn = document.getElementById('ai-test');
  if (testBtn) {
    testBtn.addEventListener('click', async function () {
      if (aiTestRunning) return;
      const cfg = aiReadSettingsForm();
      if (!aiChatUrl(cfg.endpoint) || !cfg.model || !cfg.apiKey) {
        aiFormStatus('请先填好接口地址、模型和 API Key，再测试连接。', 'bad');
        return;
      }
      aiTestRunning = true;
      testBtn.disabled = true;
      aiFormStatus('正在测试连接（可能消耗少量 token）…');
      try {
        const text = await aiRequest(cfg, {
          model: cfg.model,
          messages: [{ role: 'user', content: '请只回复：OK' }],
          max_tokens: 24
        }, 30000);
        aiFormStatus('连接成功，模型回复：' + String(text).trim().slice(0, 80), 'ok');
      } catch (err) {
        aiFormStatus('连接失败：' + ((err && err.message) ? err.message : '未知错误'), 'bad');
      } finally {
        aiTestRunning = false;
        testBtn.disabled = false;
      }
    });
  }
  const clear = document.getElementById('ai-clear');
  if (clear) {
    clear.addEventListener('click', function () {
      if (!confirm('确定清除当前浏览器中保存的 AI 设置（地址、模型、API Key）吗？')) return;
      clearAiConfig();
      aiLastError = '';
      renderAiSettings();
    });
  }
}
function renderAiSettings() {
  const cfg = loadAiConfig();
  const configured = aiIsConfigured();
  app.innerHTML = hero('个人本地端 · API Key 只保存在当前浏览器', 'AI 识题设置', '配置任意 OpenAI 兼容的多模态模型接口后，上传题目图片即可让 AI 识别题目、匹配已有知识点与题库，并生成思路和解析。') +
    '<section class="detail upload-form-page">' +
      '<a class="back-link" href="#/uploads">← 返回我的错题</a>' +
      '<div class="ai-settings-help">' +
        '<strong>使用说明：</strong>每个学生可在这个页面填写自己的 API Key；配置只保存在当前浏览器，不会上传到题库网站，也不会进入“导出全部学习数据”的备份文件。识题时，图片和文字会由浏览器直接发送到你填写的 AI 接口，请使用支持图片输入（vision）且允许浏览器跨域请求（CORS）的 OpenAI 兼容接口。未配置 AI 时，上传题仍可手动填写和保存。' +
      '</div>' +
      '<div class="upload-ai-status ' + (configured ? '' : 'warn') + '">' + (configured ? '当前已配置：' + escapeHtml(cfg.model) : '当前尚未配置 AI') + '</div>' +
      '<form id="ai-config-form" class="upload-form ai-settings-form" autocomplete="off">' +
        '<label class="upload-field"><span>接口地址 <em>（完整 /chat/completions 地址，或只填基础地址）</em></span><input id="ai-endpoint" type="text" maxlength="300" placeholder="https://api.openai.com/v1/chat/completions" value="' + escapeHtml(cfg.endpoint) + '"></label>' +
        '<label class="upload-field"><span>模型名 <em>（必须支持图片输入）</em></span><input id="ai-model" type="text" maxlength="120" placeholder="例如 gpt-4.1-mini、gemini-2.5-flash、qwen-vl-max" value="' + escapeHtml(cfg.model) + '"></label>' +
        '<label class="upload-field"><span>API Key <em>（只保存在当前浏览器）</em></span><div class="upload-chapter-row"><input id="ai-key" type="password" maxlength="500" placeholder="sk-..." value="' + escapeHtml(cfg.apiKey) + '"><button type="button" class="btn" id="ai-key-toggle">显示</button></div></label>' +
        '<div class="upload-form-actions"><button type="submit" class="btn primary" id="ai-save">保存设置</button><button type="button" class="btn" id="ai-test">测试连接（可能消耗少量 token）</button><button type="button" class="btn" id="ai-clear">清除设置</button><span class="upload-form-status" id="ai-config-status" role="status"></span></div>' +
      '</form>' +
    '</section>';
  bindAiSettings();
  window.scrollTo(0, 0);
}
