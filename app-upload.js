/* 我的错题/个人错题本模块 */
'use strict';

// ---------- 我的错题 / 个人错题本（通过统一数据层 IndexedDB 保存） ----------
const UPLOAD_MAX_IMAGES = 4;
const UPLOAD_MAX_DIM = 1600;
const UPLOAD_IMAGE_MAX_CHARS = 4 * 1024 * 1024;
let uploadItems = [];
let uploadsLoaded = false;
let uploadsError = '';
let uploadsLoadPromise = null;
let uploadFormActive = false;
let uploadDraft = emptyUploadDraft();
let uploadEditingId = '';
let uploadListState = { search: '', chapter: '' };
let uploadChapterTouched = false;
let uploadAutoHintTimer = null;
let uploadListNotice = '';

function emptyUploadDraft() {
  return { title: '', chapter: '', kpId: '', tagsText: '', thought: '', questionImages: [], answerImages: [], ai: null };
}
function newUploadId() {
  return 'up_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}
function splitUploadTags(raw) {
  if (Array.isArray(raw)) {
    return raw.map(function (t) { return String(t == null ? '' : t).trim(); }).filter(Boolean);
  }
  return String(raw == null ? '' : raw).split(/[，,、;；\s]+/).map(function (t) { return t.trim(); }).filter(Boolean);
}
function uploadAllowedChapter(ch) {
  const names = (DATA.stats.chapters || []).map(function (c) { return c.name; });
  return names.indexOf(ch) >= 0 ? ch : '';
}
function normalizeUploadText(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/[^0-9a-z\u4e00-\u9fff]+/g, '');
}
// 自动匹配章节：先按关联知识点（最可靠），再用标题、标签、思路中的关键词和知识点标题综合打分
const UPLOAD_CHAPTER_RULES = (function () {
  const groups = [
    ['预备知识', ['预备知识', '平面直角坐标系', '直角坐标系', '三角函数', '正弦量', '相量', '复数', '欧拉公式', '复数的三角形式', '复数的指数形式', '复数的代数形式', '复数的模', '共轭复数', '向量', '平面向量', '向量的概念', '向量的线性运算', '向量线性运算', '向量的模', '方向余弦', '方向角', '向量与三角函数']],
    ['函数与极限', ['函数与极限', '函数极限', '数列极限', '极限', '无穷小', '无穷大', '无穷小量', '无穷大量', '等价无穷小', '连续', '连续性', '间断', '间断点', '零点定理', '介值定理', '初等函数', '复合函数', '反函数', '定义域', '值域', '奇偶性', '奇偶', '奇函数', '偶函数', '周期函数', '函数的概念', '函数的性质', '两个重要极限', '重要极限', '单调有界', '极限计算', '极限概念', '极限存在', '分段函数', '分段函数连续性']],
    ['导数与微分', ['导数与微分', '导数', '求导', '微分', '高阶导数', '隐函数', '隐函数求导', '参数方程', '参数方程求导', '对数求导', '对数求导法', '莱布尼茨', '泰勒级数', '泰勒公式', '泰勒', '麦克劳林级数', '麦克劳林', '切线', '法线', '变化率', '导数概念', '导数的概念', '可导', '可导与连续', '连续与可导', '导数计算', '微分形式不变性']],
    ['导数的应用', ['导数的应用', '导数应用', '洛必达法则', '洛必达', '单调性', '单调区间', '函数的单调性', '极值', '极值点', '最大值', '最小值', '最值', '凹凸性', '凹凸', '拐点', '渐近线', '函数作图', '不等式证明', '证明不等式', '函数性态', '单调']],
    ['不定积分', ['不定积分', '原函数', '凑微分', '换元积分法', '换元积分', '分部积分法', '分部积分', '积分公式', '基本积分公式', '直接积分法', '直接积分', '第一类换元', '第二类换元', '不定积分的分部积分法', '不定积分分部积分法', '不定积分的分部积分', '不定积分分部积分', '不定积分的换元积分法', '不定积分换元积分法', '不定积分的换元积分', '不定积分换元积分', '不定积分的换元法', '不定积分换元法', '不定积分的凑微分', '不定积分凑微分', '原函数与不定积分', '原函数存在定理']],
    ['定积分及其应用', ['定积分及其应用', '定积分', '积分上限函数', '变限积分', '变上限积分', '变下限积分', '微积分基本定理', '牛顿-莱布尼茨', '牛顿莱布尼茨', '广义积分', '反常积分', '瑕积分', '曲边梯形', '旋转体', '旋转体体积', '平面图形面积', '图形面积', '水压力', '变力做功', '做功', '引力', '微元法', '对称区间', '定积分的应用', '定积分应用', '定积分分部积分法', '定积分的分部积分法', '定积分分部积分', '定积分的分部积分', '定积分换元积分法', '定积分的换元积分法', '定积分换元积分', '定积分的换元积分', '定积分换元法', '定积分的换元法', '定积分求面积', '定积分求体积', '积分中值定理', '定积分的近似计算', '定积分近似', '定积分近似计算', '反常积分收敛性判别法', '反常积分收敛性判别', '反常积分判敛', '广义积分判敛', '判敛尺度']],
    ['微分方程', ['微分方程', '常微分方程', '可分离变量', '可分离变量的微分方程', '齐次方程', '齐次微分方程', '一阶线性', '一阶线性微分方程', '一阶微分方程', '二阶微分方程', '二阶常系数', '二阶常系数线性微分方程', '二阶常系数线性齐次微分方程', '二阶常系数线性齐次微分方程', '特征方程', '初值问题', '通解', '特解', '降阶', '可降阶']],
    ['无穷级数', ['无穷级数', '级数', '幂级数', '函数项级数', '常数项级数', '正项级数', '交错级数', '傅里叶', '傅里叶级数', '收敛半径', '收敛区间', '收敛域', '绝对收敛', '条件收敛', '狄利克雷', '级数敛散性', '数项级数', '调和级数', '几何级数']],
    ['拉普拉斯变换', ['拉普拉斯变换', '拉普拉斯逆变换', '拉氏变换', '拉氏逆变换', '拉普拉斯', '拉氏']],
    ['线性代数', ['线性代数', '行列式', '行列式的定义', '行列式的性质', '克莱姆', '克莱姆法则', '矩阵', '矩阵的概念', '矩阵的运算', '矩阵方程', '逆矩阵', '矩阵的逆', '伴随矩阵', '矩阵的秩', '初等变换', '线性方程组', '线性方程组的解法', '齐次线性方程组', '非齐次线性方程组', '特征值', '特征向量', '高斯消元', '高斯消元法']],
    ['书上没有的知识点', ['多元函数', '多元函数微分学', '多元函数微分', '多元微积分', '多元积分', '偏导数', '偏微分', '偏微分方程', '全微分', '全导数', '方向导数', '梯度', '散度', '旋度', '重积分', '二重积分', '三重积分', '多重积分', '曲线积分', '曲面积分', '对弧长的曲线积分', '对坐标的曲线积分', '对面积的曲面积分', '对坐标的曲面积分', '格林公式', '高斯公式', '斯托克斯公式', '斯托克斯', '空间解析几何', '空间直角坐标系', '空间曲线', '空间直线', '空间平面', '平面束', '两平面的夹角', '平面夹角', '两直线夹角', '直线与平面的夹角', '点法式方程', '截距式方程', '平面的一般方程', '旋转曲面', '柱面', '二次曲面', '球面', '锥面', '空间向量', '数量积', '向量积', '混合积', '点积', '叉积', '外积', '向量的夹角', '向量夹角', '微分中值定理', '中值定理', '罗尔定理', '罗尔', '拉格朗日中值定理', '拉格朗日', '柯西中值定理', '柯西', '夹逼准则', '海涅定理', '斯托茨定理', '斯托茨', '点火公式', '华里士', '定积分的近似计算', '定积分近似', '定积分近似计算', '欧拉方程', '反常积分收敛性判别法', '反常积分收敛性判别', '反常积分判敛', '广义积分判敛', '判敛尺度', '拉普拉斯方程']]
  ];
  const list = [];
  groups.forEach(function (g) {
    g[1].forEach(function (term) {
      const norm = normalizeUploadText(term);
      if (!norm) return;
      list.push({ term: norm, label: term, chapter: g[0], weight: Math.min(6, Math.max(2, norm.length)) });
    });
  });
  list.sort(function (a, b) { return b.term.length - a.term.length; });
  return list;
})();
let UPLOAD_NOTE_TITLE_RULES = null;
function uploadNoteTitleRules() {
  if (UPLOAD_NOTE_TITLE_RULES) return UPLOAD_NOTE_TITLE_RULES;
  const seen = {};
  const list = [];
  (DATA.notes || []).forEach(function (n) {
    const norm = normalizeUploadText(n.title);
    if (!norm || norm.length < 2 || !uploadAllowedChapter(n.chapter)) return;
    const key = n.chapter + '\n' + norm;
    if (seen[key]) return;
    seen[key] = true;
    list.push({ term: norm, label: n.title, chapter: n.chapter, weight: Math.min(6, Math.max(2, norm.length)) });
  });
  list.sort(function (a, b) { return b.term.length - a.term.length; });
  UPLOAD_NOTE_TITLE_RULES = list;
  return UPLOAD_NOTE_TITLE_RULES;
}
function collectUploadChapterScores(text, rules) {
  let work = text;
  const scores = {}, reasons = {};
  rules.forEach(function (r) {
    if (work.indexOf(r.term) < 0) return;
    work = work.split(r.term).join(' ');
    scores[r.chapter] = (scores[r.chapter] || 0) + r.weight;
    if (!reasons[r.chapter]) reasons[r.chapter] = [];
    if (reasons[r.chapter].indexOf(r.label) < 0) reasons[r.chapter].push(r.label);
  });
  return { scores: scores, reasons: reasons };
}
function autoMatchUploadChapter(opts) {
  const o = opts || {};
  const kp = o.kpId && noteById[o.kpId] ? noteById[o.kpId] : null;
  if (kp && uploadAllowedChapter(kp.chapter)) {
    return { chapter: kp.chapter, score: 99, reasons: ['关联知识点“' + kp.title + '”'] };
  }
  const text = normalizeUploadText([o.title || '', (o.tags || []).join(' '), o.thought || ''].join(' '));
  if (!text) return { chapter: '', score: 0, reasons: [] };
  const kw = collectUploadChapterScores(text, UPLOAD_CHAPTER_RULES);
  const nt = collectUploadChapterScores(text, uploadNoteTitleRules());
  const scores = {}, reasons = {};
  [kw, nt].forEach(function (res) {
    Object.keys(res.scores).forEach(function (ch) {
      scores[ch] = (scores[ch] || 0) + res.scores[ch];
      reasons[ch] = (reasons[ch] || []).concat(res.reasons[ch] || []);
    });
  });
  const ranked = Object.keys(scores).map(function (ch) {
    return { chapter: ch, score: scores[ch], reasons: reasons[ch] || [] };
  }).sort(function (a, b) { return b.score - a.score; });
  if (!ranked.length) return { chapter: '', score: 0, reasons: [] };
  const top = ranked[0];
  const second = ranked[1];
  if (top.score < 2 || (second && top.score <= second.score)) return { chapter: '', score: 0, reasons: [] };
  return { chapter: top.chapter, score: top.score, reasons: top.reasons.slice(0, 4) };
}
function sanitizeUploadImages(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (im) {
    if (!im || typeof im !== 'object') return;
    const url = typeof im.dataUrl === 'string' ? im.dataUrl : (typeof im.src === 'string' ? im.src : '');
    if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(url)) return;
    if (url.length > UPLOAD_IMAGE_MAX_CHARS) return;
    out.push({
      dataUrl: url,
      name: String(im.name || '图片').slice(0, 80),
      width: Math.max(0, Number(im.width) || 0),
      height: Math.max(0, Number(im.height) || 0)
    });
  });
  return out.slice(0, UPLOAD_MAX_IMAGES);
}
function uploadIsApproved(it) {
  return !it || (it.status !== 'pending' && it.status !== 'review');
}
function sanitizeUploadItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title == null ? '' : raw.title).trim().slice(0, 100);
  const thought = String(raw.thought == null ? '' : raw.thought).slice(0, 20000);
  const q = sanitizeUploadImages(raw.questionImages);
  const a = sanitizeUploadImages(raw.answerImages);
  if (!title && !thought.trim() && !q.length && !a.length) return null;
  let kpId = (typeof raw.kpId === 'string' && noteById[raw.kpId]) ? raw.kpId : '';
  let chapter = uploadAllowedChapter(String(raw.chapter == null ? '' : raw.chapter));
  if (!chapter && kpId) chapter = uploadAllowedChapter(String(noteById[kpId].chapter || ''));
  const tags = [];
  splitUploadTags(raw.tags).forEach(function (t) {
    t = String(t == null ? '' : t).trim().slice(0, 24);
    if (t && tags.indexOf(t) < 0 && tags.length < 12) tags.push(t);
  });
  const created = Number(raw.createdAt) || Date.now();
  const id = (typeof raw.id === 'string' && /^[A-Za-z0-9_-]{6,80}$/.test(raw.id)) ? raw.id : newUploadId();
  const ai = (typeof sanitizeUploadAi === 'function') ? sanitizeUploadAi(raw.ai) : null;
  const rawStatus = raw.status;
  const status = (rawStatus === 'pending' || rawStatus === 'review' || rawStatus === 'approved') ? rawStatus : 'approved';
  const statusAt = Number(raw.statusAt) || created;
  const sourceQuestionId = (typeof raw.sourceQuestionId === 'string' && raw.sourceQuestionId && qById[raw.sourceQuestionId]) ? raw.sourceQuestionId : '';
  return {
    id: id, title: title || '未命名错题', chapter: chapter, kpId: kpId, kpTitle: kpId ? noteTitle(kpId) : '',
    tags: tags, thought: thought, questionImages: q, answerImages: a, ai: ai,
    status: status, statusAt: statusAt, sourceQuestionId: sourceQuestionId,
    createdAt: created, updatedAt: Number(raw.updatedAt) || created
  };
}
function sortUploadItems(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); }
// 把本地上传题转换为“主题库”可用的伪题目对象，便于列表、筛选、搜索和目录统一展示
function uploadsAsQuestions() {
  return uploadItems.filter(uploadIsApproved).map(function (it) {
    return {
      id: 'upload:' + it.id,
      uploadId: it.id,
      isUpload: true,
      title: it.title || '未命名错题',
      chapter: it.chapter || '未分类',
      type: '上传题',
      difficulty: '我的上传',
      difficulty_level: 5,
      score: 0,
      tags: it.tags || [],
      kps: (it.kpId && noteById[it.kpId]) ? [it.kpId] : [],
      question_html: '',
      answer_html: '',
      rule: '',
      upload: it
    };
  });
}
function bankTotalQuestions() { return questions.length + uploadItems.filter(uploadIsApproved).length; }
function bankTotalTypes() { return (DATA.stats.types || []).length + (uploadItems.filter(uploadIsApproved).length ? 1 : 0); }
function uploadErrText(err) {
  const s = String((err && err.message) || err || '');
  if (/quota|quotaexceeded|disk|空间/i.test(s)) return '浏览器本地存储空间不足，请删除旧的上传题或减少图片后重试';
  return s || '浏览器本地存储不可用';
}
function ensureUploadsLoaded() {
  if (uploadsLoaded) return Promise.resolve(uploadItems);
  if (uploadsLoadPromise) return uploadsLoadPromise;
  uploadsLoadPromise = STORAGE.uploads.getAll().then(function (list) {
    uploadItems = list.map(sanitizeUploadItem).filter(Boolean).sort(sortUploadItems);
    uploadsError = '';
    uploadsLoaded = true;
    uploadsLoadPromise = null;
    return uploadItems;
  }).catch(function (err) {
    uploadItems = [];
    uploadsError = uploadErrText(err);
    uploadsLoaded = true;
    uploadsLoadPromise = null;
    return uploadItems;
  });
  return uploadsLoadPromise;
}
function compressUploadFile(file) {
  return new Promise(function (resolve, reject) {
    if (!file || !/^image\//i.test(file.type || '')) { reject(new Error('请选择图片文件')); return; }
    if (file.size > 30 * 1024 * 1024) { reject(new Error('图片超过 30MB，请压缩后再上传')); return; }
    const reader = new FileReader();
    reader.onerror = function () { reject(new Error('读取图片失败')); };
    reader.onload = function () {
      const img = new Image();
      img.onerror = function () { reject(new Error('浏览器无法识别该图片格式，请换 JPG / PNG / WebP 或截图后上传')); };
      img.onload = function () {
        try {
          let w = img.naturalWidth || img.width || 0;
          let h = img.naturalHeight || img.height || 0;
          if (!w || !h) throw new Error('图片尺寸无效');
          const scale = Math.min(1, UPLOAD_MAX_DIM / Math.max(w, h));
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('图片压缩失败');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          if (dataUrl.length > 900 * 1024) dataUrl = canvas.toDataURL('image/jpeg', 0.68);
          if (dataUrl.length > UPLOAD_IMAGE_MAX_CHARS) dataUrl = canvas.toDataURL('image/jpeg', 0.5);
          if (dataUrl.length > UPLOAD_IMAGE_MAX_CHARS) throw new Error('图片压缩后仍然过大，请裁剪或换一张图片');
          resolve({ dataUrl: dataUrl, name: String(file.name || '图片').slice(0, 80), width: w, height: h });
        } catch (e) { reject(e); }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
function handleUploadFiles(kind, input) {
  const files = Array.prototype.slice.call(input.files || []);
  if (!files.length) return;
  const targetList = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
  const room = UPLOAD_MAX_IMAGES - targetList.length;
  if (room <= 0) { setUploadStatus(kind, '每类最多上传 ' + UPLOAD_MAX_IMAGES + ' 张图片'); input.value = ''; return; }
  const take = files.slice(0, room);
  const draftRef = uploadDraft;
  let idx = 0, failed = 0, lastError = '';
  function finish() {
    input.value = '';
    if (draftRef !== uploadDraft) return;
    if (!failed) setUploadStatus(kind, '已添加 ' + take.length + ' 张（已压缩）');
    else setUploadStatus(kind, '已添加 ' + (take.length - failed) + ' 张，失败 ' + failed + ' 张' + (lastError ? '：' + lastError : ''));
    renderUploadImagePreviews();
    updateUploadImageRequireHint();
  }
  function next() {
    if (draftRef !== uploadDraft) return;
    if (idx >= take.length) { finish(); return; }
    const f = take[idx++];
    setUploadStatus(kind, '正在压缩图片 ' + idx + ' / ' + take.length + '…');
    compressUploadFile(f).then(function (img) {
      if (draftRef !== uploadDraft) return;
      const list = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
      if (list.length < UPLOAD_MAX_IMAGES) list.push(img);
      next();
    }).catch(function (err) {
      failed += 1;
      lastError = uploadErrText(err);
      next();
    });
  }
  next();
}
function setUploadStatus(kind, text) {
  const el = document.getElementById(kind === 'answer' ? 'up-a-status' : 'up-q-status');
  if (el) el.textContent = text || '';
}
function uploadImagePreviewsHtml(list, kind) {
  if (!list || !list.length) return '<span class="upload-hint-inline">还没有图片</span>';
  return list.map(function (im, i) {
    return '<span class="upload-preview"><img src="' + escapeHtml(im.dataUrl) + '" alt="已选图片 ' + (i + 1) + '"><button type="button" class="upload-preview-remove" data-upload-remove="' + kind + ':' + i + '" aria-label="移除图片 ' + (i + 1) + '">×</button></span>';
  }).join('');
}
function renderUploadImagePreviews() {
  const qEl = document.getElementById('up-q-previews');
  const aEl = document.getElementById('up-a-previews');
  if (qEl) qEl.innerHTML = uploadImagePreviewsHtml(uploadDraft.questionImages, 'question');
  if (aEl) aEl.innerHTML = uploadImagePreviewsHtml(uploadDraft.answerImages, 'answer');
}
function removeUploadImage(kind, idx) {
  const list = kind === 'answer' ? uploadDraft.answerImages : uploadDraft.questionImages;
  if (!list || idx < 0 || idx >= list.length) return;
  list.splice(idx, 1);
  renderUploadImagePreviews();
  updateUploadImageRequireHint();
  setUploadStatus(kind, '已移除图片');
}
function uploadChapterOptionsHtml(selected) {
  const chapters = DATA.stats.chapters || [];
  return '<option value="">未分类</option>' + chapters.map(function (c) {
    return '<option value="' + escapeHtml(c.name) + '"' + (selected === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
  }).join('');
}
function uploadChapterFilterOptionsHtml(selected) {
  const chapters = DATA.stats.chapters || [];
  return chapters.map(function (c) {
    return '<option value="' + escapeHtml(c.name) + '"' + (selected === c.name ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
  }).join('') + '<option value="__none__"' + (selected === '__none__' ? ' selected' : '') + '>未分类</option>';
}
function uploadKpOptionsHtml(chapter, selectedKp) {
  const list = notes.filter(function (n) { return !chapter || n.chapter === chapter; }).slice();
  list.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'zh-Hans-CN'); });
  return '<option value="">不关联知识点</option>' + list.map(function (n) {
    return '<option value="' + escapeHtml(n.id) + '"' + (selectedKp === n.id ? ' selected' : '') + '>' + escapeHtml(n.title) + '</option>';
  }).join('');
}
function uploadImagePickerHtml(kind, label, list) {
  const inputId = kind === 'question' ? 'up-q-files' : 'up-a-files';
  const statusId = kind === 'question' ? 'up-q-status' : 'up-a-status';
  const previewId = kind === 'question' ? 'up-q-previews' : 'up-a-previews';
  return '<div class="upload-field upload-image-field"><span>' + escapeHtml(label) + ' <em>（最多 ' + UPLOAD_MAX_IMAGES + ' 张，自动压缩）</em></span>' +
    '<div class="upload-picker"><label class="btn upload-file-btn" for="' + inputId + '">＋ 选择图片</label><input id="' + inputId + '" class="upload-file-input" type="file" accept="image/*" multiple>' +
    '<span class="upload-status" id="' + statusId + '"></span></div>' +
    '<div class="upload-previews" id="' + previewId + '">' + uploadImagePreviewsHtml(list, kind) + '</div>' +
  '</div>';
}
function setUploadFormStatus(text, kind) {
  const el = document.getElementById('up-form-status');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'upload-form-status' + (kind ? ' ' + kind : '');
}
function uploadTitleText() {
  const t = String((uploadDraft && uploadDraft.title) || '').trim();
  return t === '未命名错题' ? '' : t;
}
function uploadDraftHasText() {
  return !!(uploadTitleText() || String((uploadDraft && uploadDraft.thought) || '').trim());
}
function uploadDraftHasImages() {
  return !!(uploadDraft && (((uploadDraft.questionImages || []).length) || ((uploadDraft.answerImages || []).length)));
}
function updateUploadImageRequireHint() {
  if (!uploadFormActive) return;
  const hasImages = uploadDraftHasImages();
  const hasText = uploadDraftHasText();
  const saveBtn = document.getElementById('up-save');
  if (saveBtn) saveBtn.disabled = hasImages && !hasText;
  const el = document.getElementById('up-image-require');
  if (!el) return;
  el.hidden = !hasImages;
  if (!hasImages) return;
  el.className = 'upload-require-hint ' + (hasText ? 'ok' : 'bad');
  el.textContent = hasText
    ? '已上传图片：已填写' + (uploadTitleText() ? '题目标题' : '我的思路') + '，保存时会用来自动匹配章节。'
    : '已上传图片：请至少填写「题目标题」或「我的思路」，否则不能保存（图片本身不参与文字匹配）。';
}
function uploadNotFoundHtml(msg) {
  return '<div class="empty-state"><strong>' + escapeHtml(msg) + '</strong><p>回到“我的错题”查看其他记录。</p><a class="btn primary" href="#/uploads">返回我的错题</a></div>';
}
function renderUploadFormBody(editing) {
  uploadFormActive = true;
  const wrongMode = !editing && typeof readHashQuery === 'function' && readHashQuery().mode === 'wrong';
  const backHref = editing ? '#/upload/' + encodeURIComponent(uploadEditingId) : (wrongMode ? '#/wrong' : '#/submit');
  app.innerHTML = hero(wrongMode ? '上传错题 · 错题集存档' : (editing ? '编辑上传题' : '上传新题 · 公共题库投稿'), editing ? '编辑上传题' : (wrongMode ? '上传错题' : '上传新题'), wrongMode
    ? '把不会的题拍照或写文字上传，保存后直接加入错题集，支持三色批注、错因和便签。数据只保存在当前浏览器。'
    : '把好题或新题拍照上传，写下题目和思路；保存后进入收题箱，维护者审核通过后进入总题库。数据只保存在当前浏览器。') +
    '<section class="detail upload-form-page">' +
      '<a class="back-link" href="' + backHref + '">← 返回</a>' +
      '<form id="upload-form" class="upload-form" autocomplete="off">' +
        '<label class="upload-field"><span>题目标题 <em>（标题和思路至少填一项）</em></span><input id="up-title" type="text" maxlength="100" placeholder="例如：用等价无穷小求极限" value="' + escapeHtml(uploadDraft.title) + '"></label>' +
        '<div class="upload-form-row">' +
          '<div class="upload-field upload-chapter-field"><span>所属章节</span><div class="upload-chapter-row"><select id="up-chapter">' + uploadChapterOptionsHtml(uploadDraft.chapter) + '</select><button type="button" class="btn" id="up-auto-chapter">自动匹配章节</button></div><div class="upload-match-hint" id="up-match-hint" aria-live="polite"></div></div>' +
          '<label class="upload-field"><span>关联知识点</span><select id="up-kp">' + uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId) + '</select></label>' +
        '</div>' +
        '<label class="upload-field"><span>标签 <em>（用逗号或空格分隔）</em></span><input id="up-tags" type="text" maxlength="200" placeholder="例如：极限, 等价无穷小, 计算" value="' + escapeHtml(uploadDraft.tagsText) + '"></label>' +
        '<div class="upload-form-row">' +
          uploadImagePickerHtml('question', '题目图片', uploadDraft.questionImages) +
          uploadImagePickerHtml('answer', '答案 / 解析图片', uploadDraft.answerImages) +
        '</div>' +
        '<div class="upload-require-hint" id="up-image-require" hidden aria-live="polite"></div>' +
        '<label class="upload-field"><span>我的思路 <em>（标题和思路至少填一项；上传图片时用标题/思路自动匹配章节）</em></span><textarea id="up-thought" rows="7" maxlength="20000" placeholder="先写自己的解题思路，再上传答案图片或补充文字…">' + escapeHtml(uploadDraft.thought) + '</textarea></label>' +
        (typeof uploadAiPanelHtml === 'function' ? uploadAiPanelHtml() : '') +
        '<div class="upload-form-actions">' +
          '<button type="button" class="btn primary" id="up-save">' + (editing ? '保存修改' : (wrongMode ? '保存到错题集' : '保存并提交审核')) + '</button>' +
          '<a class="btn" href="' + backHref + '">取消</a>' +
          '<span class="upload-form-status" id="up-form-status" aria-live="polite"></span>' +
        '</div>' +
      '</form>' +
    '</section>';
  window.scrollTo(0, 0);
}
function renderUploadFormView(editingId) {
  if (!uploadsLoaded) {
    app.innerHTML = '<div class="empty-state"><strong>正在读取我的错题…</strong></div>';
    ensureUploadsLoaded().then(function () {
      const r = parseRoute();
      if (r.name === 'uploadNew' || r.name === 'uploadEdit') render();
    });
    return;
  }
  let item = null;
  if (editingId) {
    item = uploadItems.find(function (it) { return it.id === editingId; });
    if (!item) { uploadFormActive = false; app.innerHTML = uploadNotFoundHtml('要编辑的上传题不存在'); return; }
  }
  uploadEditingId = item ? item.id : '';
  uploadDraft = item ? {
    title: item.title === '未命名错题' ? '' : (item.title || ''), chapter: item.chapter || '', kpId: item.kpId || '',
    tagsText: (item.tags || []).join('，'), thought: item.thought || '',
    questionImages: (item.questionImages || []).slice(0, UPLOAD_MAX_IMAGES),
    answerImages: (item.answerImages || []).slice(0, UPLOAD_MAX_IMAGES),
    ai: item.ai || null
  } : emptyUploadDraft();
  uploadChapterTouched = !!(item && item.chapter);
  renderUploadFormBody(!!item);
  updateUploadAutoHint();
  updateUploadImageRequireHint();
}
function uploadMatchForDraft(overrideKp) {
  return autoMatchUploadChapter({
    title: uploadDraft.title,
    thought: uploadDraft.thought,
    tags: splitUploadTags(uploadDraft.tagsText),
    kpId: overrideKp === undefined ? uploadDraft.kpId : overrideKp
  });
}
function updateUploadAutoHint() {
  if (!uploadFormActive) return;
  const hint = document.getElementById('up-match-hint');
  if (!hint) return;
  const res = uploadMatchForDraft();
  if (!res.chapter) {
    hint.innerHTML = uploadDraft.chapter ? '当前章节：<strong>' + escapeHtml(uploadDraft.chapter) + '</strong>（自动匹配不明显，可手动确认）' : '暂未匹配到明显章节，可手动选择；不选会归入“未分类”。';
    return;
  }
  const reason = res.reasons && res.reasons.length ? '（' + escapeHtml(res.reasons.join('、')) + '）' : '';
  if (uploadDraft.chapter && uploadDraft.chapter !== res.chapter) {
    hint.innerHTML = '自动建议：<strong>' + escapeHtml(res.chapter) + '</strong>' + reason + '<button type="button" class="btn upload-apply-match" id="up-apply-match" data-upload-chapter="' + escapeHtml(res.chapter) + '">采用建议</button>';
  } else {
    hint.innerHTML = '已自动匹配：<strong>' + escapeHtml(res.chapter) + '</strong>' + reason;
  }
}
function scheduleUploadAutoHint() {
  if (uploadAutoHintTimer) clearTimeout(uploadAutoHintTimer);
  uploadAutoHintTimer = setTimeout(function () { uploadAutoHintTimer = null; applyUploadAutoMatch(false); }, 260);
}
function applyUploadAutoMatch(explicit) {
  if (!uploadFormActive) return;
  const res = uploadMatchForDraft();
  if (res.chapter && (explicit || !uploadChapterTouched)) {
    if (uploadDraft.chapter !== res.chapter) {
      uploadDraft.chapter = res.chapter;
      const chSel = document.getElementById('up-chapter');
      if (chSel) chSel.value = uploadDraft.chapter;
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
    }
    if (explicit) uploadChapterTouched = true;
  } else if (!res.chapter && !uploadChapterTouched && uploadDraft.chapter) {
    uploadDraft.chapter = '';
    const chSel = document.getElementById('up-chapter');
    if (chSel) chSel.value = '';
    const kpSel = document.getElementById('up-kp');
    if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
  }
  updateUploadAutoHint();
}
function saveUploadForm() {
  if (!uploadFormActive) return;
  const draft = uploadDraft;
  const wrongMode = !uploadEditingId && typeof readHashQuery === 'function' && readHashQuery().mode === 'wrong';
  if (!uploadDraftHasText()) {
    setUploadFormStatus(uploadDraftHasImages() ? '已上传图片：请至少填写题目标题或我的思路，用于自动匹配章节' : '请至少填写题目标题或我的思路', 'bad');
    const focusEl = document.getElementById('up-title');
    if (focusEl) focusEl.focus();
    return;
  }
  if (!uploadAllowedChapter(draft.chapter) && !uploadChapterTouched) {
    const auto = uploadMatchForDraft();
    if (auto.chapter) draft.chapter = auto.chapter;
  }
  const existing = uploadEditingId ? uploadItems.find(function (it) { return it.id === uploadEditingId; }) : null;
  const now = Date.now();
  const item = sanitizeUploadItem({
    id: existing ? existing.id : undefined,
    title: draft.title, chapter: draft.chapter, kpId: draft.kpId,
    tags: splitUploadTags(draft.tagsText), thought: draft.thought,
    questionImages: draft.questionImages, answerImages: draft.answerImages, ai: draft.ai || null,
    status: existing ? (existing.status || 'approved') : 'pending',
    statusAt: existing ? (Number(existing.statusAt) || existing.createdAt || now) : now,
    sourceQuestionId: existing ? (existing.sourceQuestionId || '') : '',
    createdAt: existing ? existing.createdAt : now, updatedAt: now
  });
  if (!item) { setUploadFormStatus('请至少填写题目标题或我的思路', 'bad'); return; }
  if (wrongMode) {
    const nowW = Date.now();
    const qid = 'wrongup_' + nowW;
    const qImgsHtml = (draft.questionImages || []).map(function (im, i) { return '<figure class="public-sub-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="上传错题图片 ' + (i + 1) + '" loading="lazy"></figure>'; }).join('');
    const aImgsHtml = (draft.answerImages || []).map(function (im, i) { return '<figure class="public-sub-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="上传答案图片 ' + (i + 1) + '" loading="lazy"></figure>'; }).join('');
    const thoughtHtml = draft.thought ? escapeHtml(draft.thought).replace(/\n/g, '<br>') : '';
    const titleW = (draft.title || '').trim() || ('上传错题 ' + new Date(nowW).toLocaleDateString('zh-CN'));
    const customQ = {
      id: qid, title: titleW, chapter: draft.chapter || '补充内容', type: '上传错题',
      difficulty: '上传题', difficulty_level: 5, score: 5, tags: splitUploadTags(draft.tagsText),
      kps: draft.kpId ? [draft.kpId] : [],
      question_html: '<div class="public-sub-question">' + qImgsHtml + (thoughtHtml && !qImgsHtml ? '<p>' + thoughtHtml + '</p>' : '') + '</div>',
      answer_html: aImgsHtml || '<p class="public-sub-empty">暂无答案图片，可在错题集里补充自己的想法。</p>',
      explanation_html: '<p class="public-sub-note">这是你上传的错题，暂无标准解析；可以在错题集里补充便签与批注。</p>',
      think_html: thoughtHtml || '', rule: '', correct: '', isCustomWrong: true
    };
    const storedMap = STORAGE.get('customWrong', {}) || {};
    storedMap[qid] = customQ;
    STORAGE.set('customWrong', storedMap);
    qById[qid] = customQ;
    loadWrongSet();
    if (wrongSet.indexOf(qid) < 0) wrongSet.push(qid);
    saveWrongSet();
    if (typeof addToNotebook === 'function') addToNotebook(qid, { reason: '上传错题', note: draft.thought || '' });
    const reviewItem = sanitizeUploadItem({
      id: qid, title: titleW, chapter: customQ.chapter, kpId: draft.kpId, tags: customQ.tags,
      thought: draft.thought, questionImages: draft.questionImages, answerImages: draft.answerImages,
      status: 'pending', createdAt: nowW, updatedAt: nowW
    });
    const rec = { key: 'wrongupload:' + qid, item: reviewItem, reviewStatus: 'pending', reviewNote: '', importedAt: nowW, updatedAt: nowW, filename: '上传错题（隐藏审核）' };
    const endpoint = window.GAOSHU_ADMIN_REVIEW_ENDPOINT || '';
    if (endpoint) {
      try {
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'wrong-upload', record: rec, question: customQ }) }).catch(function () {});
      } catch (e) {}
    }
    if (typeof loadAppModule === 'function') {
      loadAppModule('submit').then(function () {
        if (typeof submitSaveReviewRecords === 'function') return submitSaveReviewRecords([rec], '上传错题隐藏审核');
      }).catch(function () {});
    }
    uploadFormActive = false;
    if (location.hash === '#/wrong') render(); else location.hash = '#/wrong';
    return;
  }
  setUploadFormStatus('正在保存到本机…');
  STORAGE.uploads.putMany([item]).then(function () {
    if (uploadsError) uploadsError = '';
    const idx = uploadItems.findIndex(function (it) { return it.id === item.id; });
    if (idx >= 0) uploadItems[idx] = item; else uploadItems.push(item);
    uploadItems.sort(sortUploadItems);
    uploadFormActive = false;
    const target = '#/upload/' + encodeURIComponent(item.id);
    if (location.hash === target) render(); else location.hash = target;
  }).catch(function (err) {
    setUploadFormStatus('保存失败：' + uploadErrText(err), 'bad');
  });
}
function formatUploadTime(ts) {
  const d = new Date(Number(ts) || 0);
  if (isNaN(d.getTime())) return '';
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function uploadCardHtml(it, opts) {
  const inBank = !!(opts && opts.inBank);
  const imgs = [];
  (it.questionImages || []).forEach(function (im) { imgs.push({ im: im, label: '题目' }); });
  (it.answerImages || []).forEach(function (im) { imgs.push({ im: im, label: '答案' }); });
  const thumbs = imgs.slice(0, 3).map(function (x) {
    return '<span class="upload-thumb" title="' + x.label + '图片"><img src="' + escapeHtml(x.im.dataUrl) + '" alt="上传图片"></span>';
  }).join('');
  const tags = (it.tags || []).slice(0, 8).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join('');
  const thought = String(it.thought || '').replace(/\s+/g, ' ').trim();
  const collectSt = (typeof collectStatusOf === 'function') ? collectStatusOf(it) : (uploadIsApproved(it) ? 'approved' : (it.status || 'pending'));
  const statusBadge = (collectSt !== 'approved') ? '<span class="badge collect-status collect-st-' + collectSt + '">' + (typeof collectStatusText === 'function' ? collectStatusText(collectSt) : collectSt) + '</span>' : '';
  return '<article class="upload-card">' +
    '<div class="upload-card-main">' +
      '<div class="upload-card-meta">' + (inBank ? '<span class="badge type upload-my-badge">我的上传</span>' : '') + (it.ai ? '<span class="badge type upload-ai-badge">AI 解析</span>' : '') + statusBadge + '<span class="badge chapter">' + escapeHtml(it.chapter || '未分类') + '</span>' + (it.kpId ? '<span class="badge type">' + escapeHtml(noteTitle(it.kpId)) + '</span>' : '') + '<span class="upload-time">' + escapeHtml(formatUploadTime(it.updatedAt)) + '</span></div>' +
      '<h3 class="upload-card-title"><a href="#/upload/' + encodeURIComponent(it.id) + '">' + escapeHtml(it.title || '未命名错题') + '</a></h3>' +
      (thought ? '<p class="upload-card-thought">' + escapeHtml(thought.slice(0, 120)) + (thought.length > 120 ? '…' : '') + '</p>' : '<p class="upload-card-thought upload-thought-empty">还没有写思路</p>') +
      (tags ? '<div class="upload-card-tags">' + tags + '</div>' : '') +
    '</div>' +
    '<div class="upload-card-side">' +
      (thumbs ? '<div class="upload-thumb-strip">' + thumbs + (imgs.length > 3 ? '<span class="upload-thumb-more">+' + (imgs.length - 3) + '</span>' : '') + '</div>' : '') +
      '<div class="upload-card-actions"><a class="btn primary" href="#/upload/' + encodeURIComponent(it.id) + '">查看与相似题</a>' +
        (!inBank ? '<button type="button" class="btn" data-upload-submit="' + escapeHtml(it.id) + '">投稿</button>' : '') +
        '<a class="btn" href="#/upload/' + encodeURIComponent(it.id) + '/edit">编辑</a><button type="button" class="btn" data-upload-delete="' + escapeHtml(it.id) + '">删除</button></div>' +
    '</div>' +
  '</article>';
}
function updateUploadList() {
  const listEl = document.getElementById('upload-list');
  const bar = document.getElementById('up-result');
  if (!listEl) return;
  const q = uploadListState.search.trim().toLowerCase();
  const chapter = uploadListState.chapter;
  const items = uploadItems.filter(function (it) {
    if (chapter === '__none__') { if (it.chapter) return false; }
    else if (chapter && it.chapter !== chapter) return false;
    if (!q) return true;
    const hay = [it.title, it.chapter, (it.tags || []).join(' '), it.thought, it.kpTitle].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  });
  if (bar) bar.innerHTML = '共 <strong>' + uploadItems.length + '</strong> 道上传题，当前显示 <strong>' + items.length + '</strong> 道';
  if (!items.length) {
    listEl.innerHTML = '<div class="empty-state"><strong>' + (uploadItems.length ? '没有匹配的上传题' : '还没有上传过不会的题') + '</strong>' + (uploadItems.length ? '换一个关键词或筛选条件试试。' : '点击上方“＋ 上传不会的题”，拍照上传题目和答案，写下自己的思路。') + '</div>';
    return;
  }
  listEl.innerHTML = items.map(uploadCardHtml).join('');
}
function autoClassifyUnclassifiedUploads() {
  if (!uploadsLoaded) return;
  const pending = uploadItems.filter(function (it) { return !uploadAllowedChapter(it.chapter); });
  if (!pending.length) {
    uploadListNotice = '没有未分类的上传题需要自动匹配。';
    render();
    return;
  }
  const changed = [];
  pending.forEach(function (it) {
    const match = autoMatchUploadChapter({ title: it.title, thought: it.thought, tags: it.tags, kpId: it.kpId });
    if (!match.chapter) return;
    const kpOk = it.kpId && noteById[it.kpId] && noteById[it.kpId].chapter === match.chapter ? it.kpId : '';
    const next = sanitizeUploadItem(Object.assign({}, it, { chapter: match.chapter, kpId: kpOk, updatedAt: Date.now() }));
    if (next) changed.push(next);
  });
  if (!changed.length) {
    uploadListNotice = '有 ' + pending.length + ' 道未分类题没有匹配到明显章节，请打开编辑手动选择。';
    render();
    return;
  }
  STORAGE.uploads.putMany(changed).then(function () {
    if (uploadsError) uploadsError = '';
    changed.forEach(function (item) {
      const idx = uploadItems.findIndex(function (x) { return x.id === item.id; });
      if (idx >= 0) uploadItems[idx] = item; else uploadItems.push(item);
    });
    uploadItems.sort(sortUploadItems);
    uploadListNotice = '已自动匹配 ' + changed.length + ' 道上传题到章节' + (pending.length > changed.length ? '，还有 ' + (pending.length - changed.length) + ' 道请手动选择' : '') + '。';
    if (parseRoute().name === 'uploads') render();
  }).catch(function (err) {
    uploadListNotice = '自动匹配保存失败：' + uploadErrText(err);
    render();
  });
}
function renderUploadsView() {
  if (!uploadsLoaded) {
    app.innerHTML = hero('上传错题 · 仅保存在当前浏览器', '我的错题', '正在读取我的错题…') +
      '<div class="empty-state"><strong>正在读取我的错题…</strong></div>';
    ensureUploadsLoaded().then(function () {
      if (parseRoute().name === 'uploads') render();
    });
    return;
  }
  const unclassified = uploadItems.filter(function (it) { return !uploadAllowedChapter(it.chapter); }).length;
  app.innerHTML = hero('上传错题 · 仅保存在当前浏览器', '我的错题', '把不会的题拍照上传、写下自己的思路，保存后会帮你匹配现有题库里的相似题、相关知识点和同类题型规律。共 ' + uploadItems.length + ' 道上传题；有满意的题可以在顶部“我的题匣 → 新题投喂”里投稿分享给同学。') +
    '<div class="practice-entry"><a class="btn primary" href="#/upload" id="upload-new">＋ 上传不会的题</a><span class="practice-entry-tip">支持题目图片与答案图片，前端自动压缩；数据只保存在本机浏览器，不会上传到服务器</span></div>' +
    (typeof collectReminderHtml === 'function' ? collectReminderHtml() : '') +
    (typeof collectQuickLinkHtml === 'function' ? collectQuickLinkHtml() : '') +
    (unclassified ? '<div class="upload-match-banner"><span>有 <strong>' + unclassified + '</strong> 道未分类的上传题，可按标题、思路、标签和已有知识点自动匹配章节。</span><button type="button" class="btn" id="up-auto-all">自动匹配未分类题</button></div>' : '') +
    (uploadListNotice ? '<p class="upload-match-notice" id="up-match-notice">' + escapeHtml(uploadListNotice) + '</p>' : '') +
    (uploadsError ? '<p class="upload-error">读取本地上传题失败：' + escapeHtml(uploadsError) + '</p>' : '') +
    '<section class="toolbar" aria-label="上传题筛选"><div class="toolbar-row">' +
      '<div class="search-box"><input id="up-search" type="search" placeholder="搜索我的错题（标题、思路、标签）…" value="' + escapeHtml(uploadListState.search) + '" aria-label="搜索上传题"></div>' +
      '<select id="up-chapter-filter" aria-label="上传题章节"><option value="">全部章节</option>' + uploadChapterFilterOptionsHtml(uploadListState.chapter) + '</select>' +
      '<button type="button" class="btn" id="up-reset">重置筛选</button>' +
    '</div></section>' +
    '<p class="result-bar" id="up-result"></p>' +
    '<div class="upload-list" id="upload-list"></div>';
  const searchEl = document.getElementById('up-search');
  const chEl = document.getElementById('up-chapter-filter');
  const resetEl = document.getElementById('up-reset');
  if (searchEl) searchEl.addEventListener('input', function () { uploadListState.search = searchEl.value || ''; updateUploadList(); });
  if (chEl) chEl.addEventListener('change', function () { uploadListState.chapter = chEl.value || ''; updateUploadList(); });
  if (resetEl) resetEl.addEventListener('click', function () { uploadListState.search = ''; uploadListState.chapter = ''; render(); });
  updateUploadList();
  uploadListNotice = '';
  window.scrollTo(0, 0);
}
function uploadSearchText(q) {
  return [q.title, q.chapter, q.type, (q.tags || []).join(' '), (q.kps || []).map(noteTitle).join(' '), stripTags(q.question_html || '')].join(' ').toLowerCase();
}
function similarUploadQuestions(item, limit) {
  const tags = (item.tags || []).map(function (t) { return String(t).toLowerCase(); }).filter(Boolean);
  const titleParts = String(item.title || '').split(/[，。,.；;：:、\s/()（）]+/).map(function (t) { return t.trim(); }).filter(function (t) { return t.length >= 2; });
  const scored = questions.map(function (q) {
    let score = 0;
    if (item.kpId && (q.kps || []).indexOf(item.kpId) >= 0) score += 10;
    if (item.chapter && q.chapter === item.chapter) score += 2;
    const qtext = uploadSearchText(q);
    tags.forEach(function (t) { if (qtext.indexOf(t) >= 0) score += 2; });
    titleParts.forEach(function (t) { if (t.length >= 2 && qtext.indexOf(t.toLowerCase()) >= 0) score += 1; });
    if (item.title && q.title && item.title === q.title) score += 5;
    return { q: q, score: score };
  }).filter(function (x) { return x.score > 0; });
  scored.sort(function (a, b) { return b.score - a.score || (qIndex[a.q.id] || 0) - (qIndex[b.q.id] || 0); });
  return scored.slice(0, limit || 6);
}
function renderUploadDetailView(id) {
  if (!uploadsLoaded) {
    app.innerHTML = '<div class="empty-state"><strong>正在读取我的错题…</strong></div>';
    ensureUploadsLoaded().then(function () {
      const r = parseRoute();
      if (r.name === 'upload' && r.id === id) render();
    });
    return;
  }
  const item = uploadItems.find(function (it) { return it.id === id; });
  if (!item) { app.innerHTML = uploadNotFoundHtml('这条上传题不存在，可能已被删除'); return; }
  const matches = similarUploadQuestions(item, 6);
  const relatedNotes = [];
  if (item.kpId && noteById[item.kpId]) relatedNotes.push(item.kpId);
  matches.forEach(function (m) {
    (m.q.kps || []).forEach(function (nid) {
      if (noteById[nid] && relatedNotes.indexOf(nid) < 0 && relatedNotes.length < 6) relatedNotes.push(nid);
    });
  });
  const relatedRules = [];
  matches.forEach(function (m) {
    if (m.q.rule && ruleById[m.q.rule] && relatedRules.indexOf(m.q.rule) < 0 && relatedRules.length < 4) relatedRules.push(m.q.rule);
  });
  const qImgs = (item.questionImages || []).map(function (im, i) {
    return '<figure class="upload-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="题目图片 ' + (i + 1) + '"><figcaption>题目图片 ' + (i + 1) + '</figcaption></figure>';
  }).join('');
  const aImgs = (item.answerImages || []).map(function (im, i) {
    return '<figure class="upload-figure"><img src="' + escapeHtml(im.dataUrl) + '" alt="答案图片 ' + (i + 1) + '"><figcaption>答案图片 ' + (i + 1) + '</figcaption></figure>';
  }).join('');
  const tags = (item.tags || []).map(function (t) { return '<span class="upload-tag">#' + escapeHtml(t) + '</span>'; }).join('');
  const thought = String(item.thought || '');
  const meta = (typeof collectStatusBadgeHtml === 'function' ? collectStatusBadgeHtml(item) : '') +
    '<span class="badge chapter">' + escapeHtml(item.chapter || '未分类') + '</span>' +
    (item.kpId ? '<span class="badge type">' + escapeHtml(noteTitle(item.kpId)) + '</span>' : '') +
    '<span class="upload-time">保存于 ' + escapeHtml(formatUploadTime(item.updatedAt)) + '</span>' +
    (tags ? '<span class="upload-detail-tags">' + tags + '</span>' : '');
  app.innerHTML = hero('个人错题本 · 仅保存在当前浏览器', item.title || '未命名错题', '记录自己的思路，再从现有题库里找到相似题和相关解法。') +
    '<section class="detail upload-detail-page">' +
      '<div class="upload-detail-nav"><a class="back-link" href="#/uploads">← 返回我的错题</a><span class="upload-detail-actions">' +
        (typeof collectDetailActionsHtml === 'function' ? collectDetailActionsHtml(item) : '') +
        '<a class="btn" href="#/upload/' + encodeURIComponent(item.id) + '/edit">编辑</a><button type="button" class="btn" data-upload-delete="' + escapeHtml(item.id) + '">删除</button></span></div>' +
      '<div class="detail-meta upload-detail-meta">' + meta + '</div>' +
      (typeof collectDetailHintHtml === 'function' ? collectDetailHintHtml(item) : '') +
      (qImgs ? '<section class="upload-figures"><h2>题目图片</h2><div class="upload-figure-grid">' + qImgs + '</div></section>' : '') +
      (aImgs ? '<section class="upload-figures"><h2>答案 / 解析图片</h2><div class="upload-figure-grid">' + aImgs + '</div></section>' : '') +
      '<section class="upload-thought-box"><h2>我的思路</h2>' + (thought.trim() ? '<p>' + escapeHtml(thought).replace(/\n/g, '<br>') + '</p>' : '<p class="upload-thought-empty">还没有写思路，点击“编辑”补充。</p>') + '</section>' +
      (typeof uploadAiDetailHtml === 'function' ? uploadAiDetailHtml(item.ai) : '') +
      '<section class="upload-recommend"><h2>相似题目与相关解法</h2>' +
        '<p class="related-label">根据章节、关联知识点和标签，从现有 ' + questions.length + ' 道题中自动推荐。</p>' +
        (matches.length ? '<div class="upload-rec-list">' + matches.map(function (m) {
          const q = m.q;
          return '<a class="upload-rec-item" href="#/q/' + encodeURIComponent(q.id) + '"><span class="upload-rec-title">' + escapeHtml(q.title) + '</span><span class="upload-rec-meta">' + escapeHtml(q.chapter) + ' · ' + escapeHtml(q.type) + ' · Lv.' + (Number(q.difficulty_level) || 5) + '</span><span class="upload-rec-arrow">查看题目与解析 →</span></a>';
        }).join('') + '</div>' : '<div class="empty-state"><strong>暂时没有找到相似题</strong>补充章节、关联知识点或标签后再试试。</div>') +
        '<div class="upload-rec-columns">' +
          '<div><h3>相关知识点笔记</h3>' + (relatedNotes.length ? '<div class="upload-link-list">' + relatedNotes.map(function (nid) { return '<a class="kp-tag" href="#/note/' + encodeURIComponent(nid) + '">' + escapeHtml(noteTitle(nid)) + '</a>'; }).join('') + '</div>' : '<p class="upload-empty-inline">暂无相关知识点，可在“编辑”里关联。</p>') + '</div>' +
          '<div><h3>同类题型规律 / 解法思路</h3>' + (relatedRules.length ? '<div class="upload-link-list">' + relatedRules.map(function (rid) { return '<a class="kp-tag" href="#/rule/' + encodeURIComponent(rid) + '">' + escapeHtml(ruleById[rid].title || rid) + '</a>'; }).join('') + '</div>' : '<p class="upload-empty-inline">暂无匹配的同类题型规律。</p>') + '</div>' +
        '</div>' +
      '</section>' +
    '</section>';
  window.scrollTo(0, 0);
}
function handleUploadInput(e) {
  if (!uploadFormActive) return;
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'up-title') { uploadDraft.title = t.value; scheduleUploadAutoHint(); updateUploadImageRequireHint(); }
  else if (t.id === 'up-tags') { uploadDraft.tagsText = t.value; scheduleUploadAutoHint(); }
  else if (t.id === 'up-thought') { uploadDraft.thought = t.value; scheduleUploadAutoHint(); updateUploadImageRequireHint(); }
}
function handleUploadChange(e) {
  if (!uploadFormActive) return;
  const t = e.target;
  if (!t || !t.id) return;
  if (t.id === 'up-chapter') {
    uploadDraft.chapter = t.value || '';
    uploadChapterTouched = true;
    if (uploadDraft.kpId && noteById[uploadDraft.kpId] && uploadDraft.chapter && noteById[uploadDraft.kpId].chapter !== uploadDraft.chapter) uploadDraft.kpId = '';
    const kpSel = document.getElementById('up-kp');
    if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
    updateUploadAutoHint();
  } else if (t.id === 'up-kp') {
    uploadDraft.kpId = t.value || '';
    if (uploadDraft.kpId && noteById[uploadDraft.kpId] && !uploadDraft.chapter) {
      uploadDraft.chapter = uploadDraft.kpId ? (noteById[uploadDraft.kpId].chapter || '') : '';
      uploadChapterTouched = true;
      const chSel = document.getElementById('up-chapter');
      if (chSel) chSel.value = uploadDraft.chapter;
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(uploadDraft.chapter, uploadDraft.kpId);
    }
    updateUploadAutoHint();
  } else if (t.id === 'up-q-files') handleUploadFiles('question', t);
  else if (t.id === 'up-a-files') handleUploadFiles('answer', t);
}
function handleUploadClick(e) {
  if (typeof handleAiClick === 'function' && handleAiClick(e)) return true;
  const submitBtn = e.target.closest('[data-upload-submit]');
  if (submitBtn) {
    e.preventDefault();
    const id = submitBtn.getAttribute('data-upload-submit');
    if (typeof submitPickItems === 'function') submitPickItems([id]);
    location.hash = '#/submit';
    return true;
  }
  const saveBtn = e.target.closest('#up-save');
  if (saveBtn) {
    e.preventDefault();
    saveUploadForm();
    return true;
  }
  const autoBtn = e.target.closest('#up-auto-chapter');
  if (autoBtn) {
    e.preventDefault();
    applyUploadAutoMatch(true);
    return true;
  }
  const applyBtn = e.target.closest('#up-apply-match');
  if (applyBtn) {
    e.preventDefault();
    const ch = applyBtn.getAttribute('data-upload-chapter') || '';
    if (uploadAllowedChapter(ch)) {
      uploadDraft.chapter = ch;
      uploadChapterTouched = true;
      const chSel = document.getElementById('up-chapter');
      if (chSel) chSel.value = ch;
      const kpSel = document.getElementById('up-kp');
      if (kpSel) kpSel.innerHTML = uploadKpOptionsHtml(ch, uploadDraft.kpId);
      updateUploadAutoHint();
    }
    return true;
  }
  const autoAll = e.target.closest('#up-auto-all');
  if (autoAll) {
    e.preventDefault();
    autoClassifyUnclassifiedUploads();
    return true;
  }
  const del = e.target.closest('[data-upload-delete]');
  if (del) {
    e.preventDefault();
    const id = del.getAttribute('data-upload-delete');
    const it = uploadItems.find(function (x) { return x.id === id; });
    if (!it) return true;
    if (!confirm('确定删除“' + (it.title || '未命名错题') + '”吗？图片和思路会一起从当前浏览器删除。')) return true;
    STORAGE.uploads.remove(id).then(function () {
      uploadItems = uploadItems.filter(function (x) { return x.id !== id; });
      const r = parseRoute();
      if (r.name === 'upload' && r.id === id) location.hash = '#/uploads';
      else render();
    }).catch(function (err) { alert('删除失败：' + uploadErrText(err)); });
    return true;
  }
  const rm = e.target.closest('[data-upload-remove]');
  if (rm) {
    e.preventDefault();
    const spec = (rm.getAttribute('data-upload-remove') || '').split(':');
    removeUploadImage(spec[0], parseInt(spec[1], 10));
    return true;
  }
  return false;
}
