/* 公共题库投稿与本地投稿审核
 * 全部逻辑在浏览器本地运行：导出提交包、生成 GitHub Issue 预填、导入审核、导出待发布 JSON。
 * 注意：不要在这里直接向 GitHub 上传文件或调用第三方服务。
 */
'use strict';

const SUBMIT_REPO = 'y695761399-debug/gaoshu-student-bank';
const SUBMIT_REVIEW_DB = 'gaoshu_submission_review_v1';
const SUBMIT_REVIEW_STORE = 'items';
const SUBMIT_BUNDLE_KIND = 'gaoshu-submission';
const SUBMIT_APPROVED_KIND = 'gaoshu-approved-submissions';
const SUBMIT_MAX_BUNDLE_ITEMS = 200;

let submitState = { selected: null };
let submitReviewItems = [];
let submitReviewLoaded = false;
let submitReviewLoadPromise = null;
let submitReviewNotice = '';

/* ---------- 基础工具 ---------- */
function submitEscape(s) { return escapeHtml(String(s == null ? '' : s)); }
function submitFormatTime(ts) {
  const n = Number(ts) || 0;
  if (!n) return '';
  try { return new Date(n).toLocaleString('zh-CN', { hour12: false }); }
  catch (e) { return ''; }
}
function submitStatusText(status) {
  if (status === 'pending') return '待整理';
  if (status === 'review') return '待审核';
  if (status === 'approved') return '已入库';
  return '未分类';
}
function submitSourceItems() {
  return (typeof uploadItems !== 'undefined' && Array.isArray(uploadItems)) ? uploadItems.slice().sort(sortUploadItems) : [];
}
function submitSelectedItems() {
  const all = submitSourceItems();
  if (submitState.selected === null) return all;
  const selected = submitState.selected || {};
  return all.filter(function (it) { return !!selected[it.id]; });
}
function submitSourceCount() { return submitSourceItems().length; }
function submitShareLink() {
  const base = location.href.split('#')[0];
  return base + '#/submit';
}
function submitPickItems(ids) {
  const wanted = {};
  (ids || []).forEach(function (id) { wanted[String(id)] = true; });
  submitState.selected = {};
  submitSourceItems().forEach(function (it) { submitState.selected[it.id] = !!wanted[it.id]; });
}
function submitHasSelection() { return submitSelectedItems().length > 0; }

function submitEntryBannerHtml() {
  if (!submitSourceCount()) return '';
  return '<div class="submit-entry-bar">' +
    '<div><strong>好题也想让同学做到？</strong><span>把收题箱里的题整理成提交包，发给维护者审核后就能进入公共题库。</span></div>' +
    '<a class="btn" href="#/submit">打开公共投稿 →</a>' +
  '</div>';
}

function showSubmitToast(message, isError) {
  let el = document.getElementById('submit-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'submit-toast';
    el.className = 'submit-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.toggle('is-error', !!isError);
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(function () { el.classList.remove('show'); }, 3600);
}

function submitDownloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { try { a.remove(); } catch (e) {} URL.revokeObjectURL(url); }, 1500);
}
function submitDateStamp() {
  const d = new Date();
  function p(n) { return String(n).padStart(2, '0'); }
  return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
}

/* ---------- Markdown / Issue ---------- */
function submissionMarkdownForItems(items, forIssue) {
  const lines = [];
  lines.push('## 题目提交');
  lines.push('');
  lines.push('请维护者审核。' + (forIssue ? '请把导出的提交包 .zip（包含 submission.json、图片和说明）拖入本 Issue 正文或评论中。' : '提交包内包含 submission.json、图片和本说明。'));
  lines.push('');
  if (!items.length) {
    lines.push('（还没有选择题目。请先在投稿页勾选要提交的题，或直接在这里填写题目内容、思路并上传图片。）');
    return lines.join('\n');
  }
  const maxThought = forIssue ? 700 : 4000;
  items.forEach(function (it, idx) {
    const qCount = (it.questionImages || []).length;
    const aCount = (it.answerImages || []).length;
    lines.push('### 第 ' + (idx + 1) + ' 题：' + (it.title || '未命名错题'));
    lines.push('');
    lines.push('- 章节：' + (it.chapter || '未分类'));
    if (it.kpId && typeof noteTitle === 'function') lines.push('- 知识点：' + noteTitle(it.kpId));
    if (it.tags && it.tags.length) lines.push('- 标签：' + it.tags.join('、'));
    lines.push('- 题目图片：' + qCount + ' 张；答案图片：' + aCount + ' 张（文件在提交包 images/ 目录）');
    if (it.sourceQuestionId) lines.push('- 来源题目：' + it.sourceQuestionId);
    lines.push('- 提交ID：' + it.id);
    lines.push('- 当前状态：' + submitStatusText(it.status));
    const thought = String(it.thought || '').trim();
    if (thought) {
      lines.push('');
      lines.push('**我的思路 / 备注**：' + (thought.length > maxThought ? thought.slice(0, maxThought) + '…' : thought));
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  });
  return lines.join('\n');
}
function buildSubmissionIssueUrl(items) {
  const selected = items || submitSelectedItems();
  const title = selected.length === 1 ? ('[题目提交] ' + (selected[0].title || '未命名错题')) : ('[题目提交] ' + (selected.length || 0) + ' 道题');
  let body = submissionMarkdownForItems(selected, true);
  if (body.length > 4800) body = body.slice(0, 4800) + '\n\n（内容较长，请在 Issue 中同时上传提交包 .zip。）';
  return 'https://github.com/' + SUBMIT_REPO + '/issues/new?labels=' + encodeURIComponent('题目提交,待审核') +
    '&title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
}
function submissionIssuesUrl() {
  return 'https://github.com/' + SUBMIT_REPO + '/issues?q=' + encodeURIComponent('is:issue label:题目提交');
}

/* ---------- 提交包（stored ZIP） ---------- */
const SUBMIT_CRC_TABLE = (function () {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function submitCrc32(u8) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) crc = SUBMIT_CRC_TABLE[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function submitImageExt(mime) {
  if (/png/i.test(mime)) return 'png';
  if (/webp/i.test(mime)) return 'webp';
  if (/gif/i.test(mime)) return 'gif';
  return 'jpg';
}
function submitDataUrlToBytes(url) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,(.*)$/i.exec(String(url || ''));
  if (!m) return null;
  const bin = atob(m[2]);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return { bytes: u8, mime: 'image/' + (m[1].toLowerCase() === 'jpg' ? 'jpeg' : m[1].toLowerCase()) };
}
function submitBytesToDataUrl(bytes, mime) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return 'data:' + (mime || 'image/jpeg') + ';base64,' + btoa(bin);
}
function submitMimeFromName(name) {
  const n = String(name || '').toLowerCase();
  if (/\.png$/.test(n)) return 'image/png';
  if (/\.webp$/.test(n)) return 'image/webp';
  if (/\.gif$/.test(n)) return 'image/gif';
  return 'image/jpeg';
}
function submitBuildLocalHeader(nameBytes, data, crc, dosTime, dosDate) {
  const h = new Uint8Array(30 + nameBytes.length);
  const dv = new DataView(h.buffer);
  dv.setUint32(0, 0x04034b50, true);
  dv.setUint16(4, 20, true);
  dv.setUint16(6, 0x0800, true);
  dv.setUint16(8, 0, true);
  dv.setUint16(10, dosTime, true);
  dv.setUint16(12, dosDate, true);
  dv.setUint32(14, crc, true);
  dv.setUint32(18, data.length, true);
  dv.setUint32(22, data.length, true);
  dv.setUint16(26, nameBytes.length, true);
  dv.setUint16(28, 0, true);
  h.set(nameBytes, 30);
  return h;
}
function submitBuildCentralHeader(nameBytes, data, crc, dosTime, dosDate, offset) {
  const h = new Uint8Array(46 + nameBytes.length);
  const dv = new DataView(h.buffer);
  dv.setUint32(0, 0x02014b50, true);
  dv.setUint16(4, 20, true);
  dv.setUint16(6, 20, true);
  dv.setUint16(8, 0x0800, true);
  dv.setUint16(10, 0, true);
  dv.setUint16(12, dosTime, true);
  dv.setUint16(14, dosDate, true);
  dv.setUint32(16, crc, true);
  dv.setUint32(20, data.length, true);
  dv.setUint32(24, data.length, true);
  dv.setUint16(28, nameBytes.length, true);
  dv.setUint16(30, 0, true);
  dv.setUint16(32, 0, true);
  dv.setUint16(34, 0, true);
  dv.setUint16(36, 0, true);
  dv.setUint32(38, 0, true);
  dv.setUint32(42, offset, true);
  h.set(nameBytes, 46);
  return h;
}
function submitBuildStoredZip(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((now.getSeconds() / 2) & 31);
  const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
  const chunks = [];
  const central = [];
  let offset = 0;
  files.forEach(function (f) {
    const nameBytes = enc.encode(f.name);
    const data = (f.data instanceof Uint8Array) ? f.data : enc.encode(String(f.data));
    const crc = submitCrc32(data);
    const local = submitBuildLocalHeader(nameBytes, data, crc, dosTime, dosDate);
    chunks.push(local, data);
    central.push(submitBuildCentralHeader(nameBytes, data, crc, dosTime, dosDate, offset));
    offset += local.length + data.length;
  });
  const cdStart = offset;
  let cdSize = 0;
  central.forEach(function (c) { chunks.push(c); cdSize += c.length; });
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdStart, true);
  ev.setUint16(20, 0, true);
  chunks.push(eocd);
  return new Blob(chunks, { type: 'application/zip' });
}
function buildSubmissionFiles(items) {
  const files = [];
  const manifestItems = [];
  items.forEach(function (it, idx) {
    const item = {
      id: it.id, title: it.title, chapter: it.chapter, kpId: it.kpId || '', kpTitle: it.kpTitle || '',
      tags: it.tags || [], thought: it.thought || '', status: it.status || '', sourceQuestionId: it.sourceQuestionId || '',
      createdAt: it.createdAt || 0, updatedAt: it.updatedAt || 0, ai: it.ai || null,
      questionImages: [], answerImages: []
    };
    ['questionImages', 'answerImages'].forEach(function (kind) {
      const prefix = idx + 1 < 10 ? '0' + (idx + 1) : String(idx + 1);
      (it[kind] || []).forEach(function (im, n) {
        const parsed = submitDataUrlToBytes(im && im.dataUrl);
        if (!parsed) return;
        const ext = submitImageExt(parsed.mime);
        const name = 'images/item-' + prefix + '-' + (kind === 'questionImages' ? 'q' : 'a') + (n + 1) + '.' + ext;
        files.push({ name: name, data: parsed.bytes });
        item[kind].push({ file: name, name: (im && im.name) || ('图片 ' + (n + 1)), width: Number(im && im.width) || 0, height: Number(im && im.height) || 0 });
      });
    });
    manifestItems.push(item);
  });
  const manifest = {
    kind: SUBMIT_BUNDLE_KIND, version: 1, exportedAt: Date.now(),
    note: '本文件由《高等数学》学生题库投稿功能生成；审核通过后由维护者导入发布。',
    items: manifestItems
  };
  files.push({ name: 'submission.json', data: JSON.stringify(manifest, null, 2) });
  files.push({ name: '提交说明.md', data: submissionMarkdownForItems(items, false) });
  return { files: files, manifest: manifest };
}
function buildSubmissionZipBlob(items) {
  const packed = buildSubmissionFiles(items || []);
  return submitBuildStoredZip(packed.files);
}
function exportSubmissionPackage() {
  const selected = submitSelectedItems();
  if (!selected.length) { showSubmitToast('请先至少选择一道题', true); return; }
  const blob = buildSubmissionZipBlob(selected);
  submitDownloadBlob(blob, '高数错题提交-' + submitDateStamp() + '.zip');
  showSubmitToast('已生成提交包（' + selected.length + ' 道题），请发给维护者或上传到 GitHub Issue');
}

/* ---------- 读取 zip（stored + deflate-raw） ---------- */
async function submitReadZipEntries(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('不是有效的 zip 文件');
  const total = dv.getUint16(eocd + 10, true);
  const cdSize = dv.getUint32(eocd + 12, true);
  const cdOffset = dv.getUint32(eocd + 16, true);
  if (total > 500 || cdOffset + cdSize > bytes.length) throw new Error('zip 目录损坏');
  const dec = new TextDecoder('utf-8');
  const out = {};
  let p = cdOffset;
  for (let n = 0; n < total; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('zip 中央目录无效');
    const method = dv.getUint16(p + 10, true);
    const compSize = dv.getUint32(p + 20, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extraLen = dv.getUint16(p + 30, true);
    const commentLen = dv.getUint16(p + 32, true);
    const localOffset = dv.getUint32(p + 42, true);
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    if (dv.getUint32(localOffset, true) !== 0x04034b50) throw new Error('zip 条目头无效：' + name);
    const lNameLen = dv.getUint16(localOffset + 26, true);
    const lExtraLen = dv.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const comp = bytes.subarray(dataStart, dataStart + compSize);
    let data;
    if (method === 0) data = comp;
    else if (method === 8) {
      if (typeof DecompressionStream === 'undefined') throw new Error('当前浏览器不支持解压 deflate 格式的 zip，请使用投稿页导出的 zip 或直接发送 .json');
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Blob([comp]).stream().pipeThrough(ds);
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else throw new Error('不支持的 zip 压缩方式：' + method);
    out[name] = data;
  }
  return out;
}
function readFileBytes(file) {
  return new Promise(function (resolve, reject) {
    const fr = new FileReader();
    fr.onload = function () { resolve(new Uint8Array(fr.result)); };
    fr.onerror = function () { reject(fr.error || new Error('读取文件失败')); };
    fr.readAsArrayBuffer(file);
  });
}
function submitJsonBytesToObject(bytes) {
  const text = new TextDecoder('utf-8').decode(bytes);
  return JSON.parse(text);
}
function submitNormalizeBundleObject(obj, zipEntries, filename) {
  if (!obj || typeof obj !== 'object') throw new Error('提交包内容为空');
  const rawItems = Array.isArray(obj) ? obj : (Array.isArray(obj.items) ? obj.items : null);
  if (!rawItems) throw new Error('提交包缺少 items 列表');
  if (rawItems.length > SUBMIT_MAX_BUNDLE_ITEMS) throw new Error('提交包题目过多（上限 ' + SUBMIT_MAX_BUNDLE_ITEMS + ' 道）');
  const kind = obj.kind || '';
  const defaultStatus = kind === SUBMIT_APPROVED_KIND ? 'approved' : 'pending';
  const files = zipEntries || {};
  const out = [];
  rawItems.forEach(function (raw, idx) {
    if (!raw || typeof raw !== 'object') return;
    function imagesOf(list) {
      const imgs = [];
      (Array.isArray(list) ? list : []).forEach(function (entry) {
        if (!entry || typeof entry !== 'object' || imgs.length >= 4) return;
        let dataUrl = typeof entry.dataUrl === 'string' ? entry.dataUrl : '';
        if (!dataUrl && entry.file && files[entry.file]) {
          const bytes = files[entry.file];
          if (bytes.length <= 4 * 1024 * 1024) dataUrl = submitBytesToDataUrl(bytes, entry.mime || submitMimeFromName(entry.file));
        }
        if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(dataUrl)) return;
        imgs.push({ dataUrl: dataUrl, name: String(entry.name || '').slice(0, 80), width: Number(entry.width) || 0, height: Number(entry.height) || 0 });
      });
      return imgs;
    }
    const item = sanitizeUploadItem({
      id: raw.id || ('sub_' + Date.now() + '_' + idx),
      title: raw.title, chapter: raw.chapter, kpId: raw.kpId, tags: raw.tags, thought: raw.thought,
      questionImages: imagesOf(raw.questionImages), answerImages: imagesOf(raw.answerImages),
      status: defaultStatus === 'approved' ? 'approved' : 'pending', ai: raw.ai || null,
      sourceQuestionId: raw.sourceQuestionId || '', createdAt: raw.createdAt, updatedAt: raw.updatedAt
    });
    if (!item) return;
    if (!item.title && !String(item.thought || '').trim() && !(item.questionImages || []).length) return;
    let key = 'submission:' + item.id;
    let suffix = 1;
    while (out.some(function (x) { return x.key === key; })) { suffix += 1; key = 'submission:' + item.id + '_' + suffix; }
    out.push({ key: key, item: item, reviewStatus: defaultStatus, reviewNote: '', importedAt: Date.now(), updatedAt: Date.now(), filename: filename || '' });
  });
  return out;
}
function submitParseBundleBytes(bytes, filename) {
  const isZip = bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (isZip) {
    return submitReadZipEntries(bytes).then(function (entries) {
      if (!entries['submission.json']) throw new Error('zip 中没有 submission.json，无法识别提交包');
      const obj = submitJsonBytesToObject(entries['submission.json']);
      return { entries: entries, obj: obj };
    });
  }
  return Promise.resolve({ entries: {}, obj: submitJsonBytesToObject(bytes) });
}
function importSubmissionFile(file) {
  return readFileBytes(file).then(function (bytes) {
    return submitParseBundleBytes(bytes, file.name);
  }).then(function (parsed) {
    const records = submitNormalizeBundleObject(parsed.obj, parsed.entries, file.name);
    return submitSaveReviewRecords(records, file.name);
  });
}
function importSubmissionArrayBuffer(buffer, filename) {
  return submitParseBundleBytes(new Uint8Array(buffer), filename || '').then(function (parsed) {
    const records = submitNormalizeBundleObject(parsed.obj, parsed.entries, filename || '');
    return submitSaveReviewRecords(records, filename || '');
  });
}

/* ---------- 本地审核 IndexedDB ---------- */
function submitOpenReviewDb() {
  return new Promise(function (resolve, reject) {
    if (typeof indexedDB === 'undefined') { reject(new Error('当前浏览器不支持本地审核存储（IndexedDB）')); return; }
    const req = indexedDB.open(SUBMIT_REVIEW_DB, 1);
    req.onupgradeneeded = function () {
      const db = req.result;
      if (!db.objectStoreNames.contains(SUBMIT_REVIEW_STORE)) db.createObjectStore(SUBMIT_REVIEW_STORE, { keyPath: 'key' });
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error || new Error('打开本地审核存储失败')); };
  });
}
function submitReviewStore(mode) {
  return submitOpenReviewDb().then(function (db) {
    return db.transaction(SUBMIT_REVIEW_STORE, mode).objectStore(SUBMIT_REVIEW_STORE);
  });
}
function ensureSubmissionReviewLoaded() {
  if (submitReviewLoaded) return Promise.resolve(submitReviewItems);
  if (submitReviewLoadPromise) return submitReviewLoadPromise;
  submitReviewLoadPromise = submitOpenReviewDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(SUBMIT_REVIEW_STORE, 'readonly');
      const rq = tx.objectStore(SUBMIT_REVIEW_STORE).getAll();
      rq.onsuccess = function () {
        submitReviewItems = (rq.result || []).sort(function (a, b) { return (Number(b.importedAt) || 0) - (Number(a.importedAt) || 0); });
        submitReviewLoaded = true;
        resolve(submitReviewItems);
      };
      rq.onerror = function () { reject(rq.error || new Error('读取审核记录失败')); };
    });
  }).catch(function (err) {
    submitReviewLoadPromise = null;
    throw err;
  });
  return submitReviewLoadPromise;
}
function submitSaveReviewRecords(records, filename) {
  return ensureSubmissionReviewLoaded().then(function () {
    return submitOpenReviewDb();
  }).then(function (db) {
    return new Promise(function (resolve, reject) {
      const tx = db.transaction(SUBMIT_REVIEW_STORE, 'readwrite');
      const store = tx.objectStore(SUBMIT_REVIEW_STORE);
      let added = 0, updated = 0;
      records.forEach(function (rec) {
        const existing = submitReviewItems.find(function (x) { return x.key === rec.key; });
        const toSave = existing ? Object.assign({}, rec, { reviewStatus: existing.reviewStatus, reviewNote: existing.reviewNote, importedAt: existing.importedAt }) : rec;
        if (existing) updated += 1; else added += 1;
        store.put(toSave);
      });
      tx.oncomplete = function () {
        submitReviewLoaded = false;
        submitReviewLoadPromise = null;
        return ensureSubmissionReviewLoaded().then(function () {
          resolve({ added: added, updated: updated, total: submitReviewItems.length, filename: filename || '' });
        });
      };
      tx.onerror = function () { reject(tx.error || new Error('保存审核记录失败')); };
    });
  });
}
function submitUpdateReviewRecord(key, patch) {
  return ensureSubmissionReviewLoaded().then(function () {
    const rec = submitReviewItems.find(function (x) { return x.key === key; });
    if (!rec) throw new Error('找不到这条投稿');
    Object.assign(rec, patch, { updatedAt: Date.now() });
    return submitOpenReviewDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(SUBMIT_REVIEW_STORE, 'readwrite');
        tx.objectStore(SUBMIT_REVIEW_STORE).put(rec);
        tx.oncomplete = function () { resolve(rec); };
        tx.onerror = function () { reject(tx.error || new Error('更新审核状态失败')); };
      });
    });
  });
}
function submitDeleteReviewRecord(key) {
  return ensureSubmissionReviewLoaded().then(function () {
    return submitOpenReviewDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(SUBMIT_REVIEW_STORE, 'readwrite');
        tx.objectStore(SUBMIT_REVIEW_STORE).delete(key);
        tx.oncomplete = function () {
          submitReviewItems = submitReviewItems.filter(function (x) { return x.key !== key; });
          resolve();
        };
        tx.onerror = function () { reject(tx.error || new Error('删除审核记录失败')); };
      });
    });
  });
}
function submitApprovedExportObject() {
  const approved = submitReviewItems.filter(function (rec) { return rec.reviewStatus === 'approved'; }).map(function (rec) { return rec.item; });
  return { kind: SUBMIT_APPROVED_KIND, version: 1, exportedAt: Date.now(), exportedBy: 'gaoshu-student-bank-review', items: approved };
}
function submitDownloadApprovedJson() {
  if (!submitReviewItems.some(function (rec) { return rec.reviewStatus === 'approved'; })) {
    showSubmitToast('还没有审核通过的投稿可以导出', true);
    return;
  }
  const obj = submitApprovedExportObject();
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  submitDownloadBlob(blob, '高数公共投稿-待发布-' + submitDateStamp() + '.json');
  showSubmitToast('已导出 ' + obj.items.length + ' 道审核通过的投稿，请交给维护者发布', false);
}
function submitDuplicateLabels(rec) {
  const labels = [];
  const norm = function (s) { return String(s || '').trim().toLowerCase().replace(/[\s，。,.；;：:、()（）【】\[\]《》“”"'!?？!]+/g, ''); };
  const title = norm(rec.item.title);
  if (!title) return labels;
  if (submitSourceItems().some(function (it) { return norm(it.title) === title; })) labels.push('与本地上传题标题相同');
  if (questions.some(function (q) { return !q.isPublicSubmission && norm(q.title) === title; })) labels.push('与题库已有题标题相同');
  if (submitReviewItems.some(function (other) { return other.key !== rec.key && norm(other.item.title) === title; })) labels.push('与其他投稿标题相同');
  return labels;
}

/* ---------- 公共投稿页面 ---------- */
function submitItemCardHtml(it, checked) {
  const qCount = (it.questionImages || []).length;
  const aCount = (it.answerImages || []).length;
  const thumb = (it.questionImages && it.questionImages[0] && it.questionImages[0].dataUrl) || (it.answerImages && it.answerImages[0] && it.answerImages[0].dataUrl) || '';
  const tags = (it.tags || []).slice(0, 5).map(function (t) { return '<span class="tag">#' + submitEscape(t) + '</span>'; }).join('');
  return '<label class="submit-pick-card' + (checked ? ' selected' : '') + '">' +
    '<input type="checkbox" data-submit-check="' + submitEscape(it.id) + '"' + (checked ? ' checked' : '') + ' aria-label="选择 ' + submitEscape(it.title || '未命名错题') + '">' +
    (thumb ? '<img src="' + submitEscape(thumb) + '" alt="题目缩略图" loading="lazy">' : '<span class="submit-pick-placeholder">无图</span>') +
    '<span class="submit-pick-main">' +
      '<strong>' + submitEscape(it.title || '未命名错题') + '</strong>' +
      '<span class="submit-pick-meta"><span class="badge chapter">' + submitEscape(it.chapter || '未分类') + '</span>' +
        '<span class="badge">' + submitEscape(submitStatusText(it.status)) + '</span>' +
        '<span>题目图 ' + qCount + ' · 答案图 ' + aCount + '</span></span>' +
      (it.thought ? '<span class="submit-pick-thought">' + submitEscape(String(it.thought).slice(0, 90)) + (it.thought.length > 90 ? '…' : '') + '</span>' : '') +
      (tags ? '<span class="submit-pick-tags">' + tags + '</span>' : '') +
    '</span>' +
    '<a class="btn" href="#/upload/' + encodeURIComponent(it.id) + '" onclick="event.stopPropagation()">查看</a>' +
  '</label>';
}
function renderSubmitShareView() {
  if (typeof uploadsLoaded === 'undefined' || !uploadsLoaded) {
    app.innerHTML = hero('新题投喂 · 公共投稿', '新题投喂', '正在读取你的收题箱和上传题…') +
      '<section class="detail"><div class="empty-state"><strong>正在读取我的错题…</strong></div></section>';
    ensureUploadsLoaded().then(function () { if (parseRoute().name === 'submit') render(); });
    return;
  }
  const all = submitSourceItems();
  const selected = submitSelectedItems();
  const selectedIds = {};
  selected.forEach(function (it) { selectedIds[it.id] = true; });
  const listHtml = all.length
    ? all.map(function (it) { return submitItemCardHtml(it, !!selectedIds[it.id]); }).join('')
    : '<div class="empty-state"><strong>还没有可以提交的题</strong><p>先在“我的错题”或“收题箱”里保存题目，再回来生成提交包。</p><div class="empty-actions"><a class="btn primary" href="#/uploads">去上传题目</a><a class="btn" href="#/collect">去收题箱</a></div></div>';
  app.innerHTML = hero('新题投喂 · 公共投稿', '新题投喂', '把不会的题分享给更多同学：先在这里选择题目，生成提交包并附到 GitHub Issue，维护者审核后就会进入公共题库。题目图片只在导出/上传时由你手动发送，本页面不会自动上传。') +
    '<section class="submit-page" aria-label="公共题库投稿">' +
      '<div class="submit-guide-card">' +
        '<div><span class="submit-step-no">01</span><div><strong>选择题目</strong><p>可提交收题箱、待审核或已入库的上传题；默认全选。</p></div></div>' +
        '<div><span class="submit-step-no">02</span><div><strong>生成提交包</strong><p>导出 .zip（题目 JSON + 图片 + 说明），或复制 Markdown。</p></div></div>' +
        '<div><span class="submit-step-no">03</span><div><strong>发给维护者</strong><p>打开 GitHub 提交页，或把 .zip 通过微信/QQ 发给维护者。</p></div></div>' +
      '</div>' +
      '<div class="submit-share-card">' +
        '<div><strong>投稿链接</strong><span>把下面的链接发给同学，他们打开就能提交自己的题：</span></div>' +
        '<code id="submit-share-link">' + submitEscape(submitShareLink()) + '</code>' +
        '<button type="button" class="btn" data-submit-share="1">复制投稿链接</button>' +
        '<a class="btn" href="' + submitEscape(submissionIssuesUrl()) + '" target="_blank" rel="noopener">查看 GitHub 提交记录</a>' +
      '</div>' +
      '<div class="submit-panel">' +
        '<div class="submit-panel-head"><h2>1. 选择要提交的题</h2>' +
          (all.length ? '<div class="submit-toolbar"><button type="button" class="btn" data-submit-select-all="1">全选</button><button type="button" class="btn" data-submit-select-none="1">清空</button><span class="submit-selected-count" id="submit-selected-count">已选 ' + selected.length + ' / ' + all.length + ' 道</span></div>' : '') +
        '</div>' +
        (all.length ? '<div class="submit-pick-list" id="submit-pick-list">' + listHtml + '</div>' : listHtml) +
      '</div>' +
      '<div class="submit-panel submit-actions-panel">' +
        '<h2>2. 生成并发送</h2>' +
        '<p class="related-label">提交包包含 `submission.json`（标题、章节、标签、思路、图片引用）、`images/` 图片文件和 `提交说明.md`，不会自动联网。</p>' +
        '<div class="submit-action-buttons">' +
          '<button type="button" class="btn btn-primary" data-submit-export="1">导出提交包 .zip</button>' +
          '<button type="button" class="btn" data-submit-copy="1">复制题目信息</button>' +
          '<button type="button" class="btn" data-submit-github="1">打开 GitHub 提交页</button>' +
        '</div>' +
        '<p class="submit-note">GitHub 提交页会预填标题、标签和题目摘要；图片较多时，请把导出的 .zip 直接拖进 Issue 正文或评论。若不方便使用 GitHub，把 .zip 发给维护者，由维护者在“数据管理 → 公共投稿审核”中导入。</p>' +
        '<div class="submit-maintainer-links"><a href="#/data">进入数据管理 → 公共投稿审核</a><a href="https://github.com/' + SUBMIT_REPO + '/issues" target="_blank" rel="noopener">打开 GitHub Issues</a></div>' +
      '</div>' +
    '</section>';
  window.scrollTo(0, 0);
  if (typeof collectEntryBannerHtml === 'function') { /* reserved */ }
}

function renderSubmitView() {
  const q = typeof readHashQuery === 'function' ? readHashQuery() : {};
  if (q.view === 'share') { renderSubmitShareView(); return; }
  if (q.mode === 'wrong') {
    try { history.replaceState(null, '', '#/upload?mode=wrong'); } catch (e) {}
    if (typeof renderUploadFormView === 'function') renderUploadFormView('');
    return;
  }
  if (q.mode === 'new') {
    try { history.replaceState(null, '', '#/upload?mode=new'); } catch (e) {}
    if (typeof renderUploadFormView === 'function') renderUploadFormView('');
    return;
  }
  app.innerHTML = hero('上传 · 错题与新题', '上传', '在这里选择上传类型：错题会直接保存到错题集，新题会进入收题箱等待审核；审核通过后进入总题库。') +
    '<section class="upload-hub">' +
      '<a class="upload-hub-card wrong" href="#/upload?mode=wrong">' +
        '<span class="upload-hub-ico">📕</span>' +
        '<strong>上传错题</strong>' +
        '<p>拍照或写文字上传不会的题，保存后直接加入错题集，支持三色批注、错因和便签。</p>' +
        '<span class="upload-hub-go">上传错题 →</span>' +
      '</a>' +
      '<a class="upload-hub-card new" href="#/upload?mode=new">' +
        '<span class="upload-hub-ico">📘</span>' +
        '<strong>上传新题</strong>' +
        '<p>把好题/新题分享给题库，先存入收题箱，维护者审核通过后进入总题库。</p>' +
        '<span class="upload-hub-go">上传新题 →</span>' +
      '</a>' +
    '</section>' +
    '<section class="upload-hub-links">' +
      '<a class="btn" href="#/uploads">我的上传 / 收题箱</a>' +
      '<a class="btn" href="#/submit?view=share">新题投喂（分享给同学）</a>' +
      '<a class="btn" href="#/wrong">返回错题集</a>' +
    '</section>';
  window.scrollTo(0, 0);
}
function updateSubmitSelectionUi() {
  const all = submitSourceItems();
  const selected = submitSelectedItems();
  const map = {};
  selected.forEach(function (it) { map[it.id] = true; });
  document.querySelectorAll('[data-submit-check]').forEach(function (cb) {
    const on = !!map[cb.getAttribute('data-submit-check')];
    cb.checked = on;
    const card = cb.closest('.submit-pick-card');
    if (card) card.classList.toggle('selected', on);
  });
  const count = document.getElementById('submit-selected-count');
  if (count) count.textContent = '已选 ' + selected.length + ' / ' + all.length + ' 道';
}
function handleSubmitClick(e) {
  const t = e.target;
  if (!t || typeof t.closest !== 'function') return false;
  const exportBtn = t.closest('[data-submit-export]');
  if (exportBtn) { e.preventDefault(); exportSubmissionPackage(); return true; }
  const copyBtn = t.closest('[data-submit-copy]');
  if (copyBtn) {
    e.preventDefault();
    const selected = submitSelectedItems();
    if (!selected.length) { showSubmitToast('请先至少选择一道题', true); return true; }
    const text = submissionMarkdownForItems(selected, true);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showSubmitToast('已复制 ' + selected.length + ' 道题的 Markdown 信息'); }, function () { showSubmitToast('复制失败，请手动选择文本复制', true); });
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showSubmitToast('已复制 ' + selected.length + ' 道题的 Markdown 信息'); }
      catch (err) { showSubmitToast('复制失败，请手动选择文本复制', true); }
      finally { ta.remove(); }
    }
    return true;
  }
  const githubBtn = t.closest('[data-submit-github]');
  if (githubBtn) {
    e.preventDefault();
    const selected = submitSelectedItems();
    if (!selected.length) { showSubmitToast('请先至少选择一道题，再打开提交页', true); return true; }
    window.open(buildSubmissionIssueUrl(selected), '_blank', 'noopener');
    return true;
  }
  const shareBtn = t.closest('[data-submit-share]');
  if (shareBtn) {
    e.preventDefault();
    const link = submitShareLink();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(function () { showSubmitToast('已复制投稿链接'); }, function () { showSubmitToast('复制失败，请手动复制链接', true); });
    } else { showSubmitToast('请手动复制：' + link, true); }
    return true;
  }
  const allBtn = t.closest('[data-submit-select-all]');
  if (allBtn) { e.preventDefault(); submitState.selected = null; updateSubmitSelectionUi(); return true; }
  const noneBtn = t.closest('[data-submit-select-none]');
  if (noneBtn) { e.preventDefault(); submitState.selected = {}; updateSubmitSelectionUi(); return true; }
  const cb = t.closest('[data-submit-check]');
  if (cb) {
    if (submitState.selected === null) {
      submitState.selected = {};
      submitSourceItems().forEach(function (it) { submitState.selected[it.id] = true; });
    }
    submitState.selected[cb.getAttribute('data-submit-check')] = cb.checked;
    updateSubmitSelectionUi();
    return true;
  }
  return false;
}

/* ---------- 数据管理：公共投稿审核面板 ---------- */
function submitReviewImageHtml(images, kind) {
  const list = images || [];
  if (!list.length) return '<span class="subreview-noimg">无' + kind + '图</span>';
  return list.map(function (im, i) {
    return '<img src="' + submitEscape(im.dataUrl) + '" alt="' + kind + '图片 ' + (i + 1) + '" loading="lazy">';
  }).join('');
}
function submitReviewCardHtml(rec) {
  const it = rec.item || {};
  const status = rec.reviewStatus || 'pending';
  const statusText = status === 'approved' ? '已通过' : (status === 'rejected' ? '已退回' : '待审核');
  const dup = submitDuplicateLabels(rec);
  return '<article class="subreview-card status-' + submitEscape(status) + '" data-subreview-card="' + submitEscape(rec.key) + '">' +
    '<div class="subreview-head">' +
      '<div><span class="subreview-status ' + submitEscape(status) + '">' + statusText + '</span>' +
        '<h3>' + submitEscape(it.title || '未命名错题') + '</h3>' +
        '<p class="subreview-meta"><span class="badge chapter">' + submitEscape(it.chapter || '未分类') + '</span>' +
          (it.kpTitle ? '<span class="badge type">' + submitEscape(it.kpTitle) + '</span>' : '') +
          '<span>导入于 ' + submitEscape(submitFormatTime(rec.importedAt)) + '</span></p></div>' +
      '<div class="subreview-actions">' +
        (status !== 'approved' ? '<button type="button" class="btn btn-primary" data-subreview-action="approved" data-subreview-key="' + submitEscape(rec.key) + '">通过</button>' : '') +
        (status !== 'rejected' ? '<button type="button" class="btn" data-subreview-action="rejected" data-subreview-key="' + submitEscape(rec.key) + '">退回</button>' : '') +
        (status !== 'pending' ? '<button type="button" class="btn" data-subreview-action="pending" data-subreview-key="' + submitEscape(rec.key) + '">移回待审核</button>' : '') +
        '<button type="button" class="btn data-clear-btn" data-subreview-action="delete" data-subreview-key="' + submitEscape(rec.key) + '">删除</button>' +
      '</div>' +
    '</div>' +
    (dup.length ? '<p class="subreview-warn">可能重复：' + submitEscape(dup.join('；')) + '</p>' : '') +
    (it.thought ? '<p class="subreview-thought">' + submitEscape(String(it.thought).slice(0, 500)) + (it.thought.length > 500 ? '…' : '') + '</p>' : '') +
    (it.tags && it.tags.length ? '<p class="subreview-tags">' + it.tags.map(function (tag) { return '<span class="tag">#' + submitEscape(tag) + '</span>'; }).join('') + '</p>' : '') +
    '<div class="subreview-images">' +
      '<div><strong>题目图片</strong><div class="subreview-thumbs">' + submitReviewImageHtml(it.questionImages, '题目') + '</div></div>' +
      '<div><strong>答案图片</strong><div class="subreview-thumbs">' + submitReviewImageHtml(it.answerImages, '答案') + '</div></div>' +
    '</div>' +
    (rec.reviewNote ? '<p class="subreview-note">审核意见：' + submitEscape(rec.reviewNote) + '</p>' : '') +
    (rec.filename ? '<p class="subreview-file">来源文件：' + submitEscape(rec.filename) + '</p>' : '') +
  '</article>';
}
function renderSubmissionReviewPanel() {
  const slot = document.getElementById('submission-review-slot');
  if (!slot) return;
  const counts = { pending: 0, approved: 0, rejected: 0 };
  submitReviewItems.forEach(function (rec) { if (counts[rec.reviewStatus] != null) counts[rec.reviewStatus] += 1; });
  const approvedCount = counts.approved;
  slot.innerHTML = '<section class="submission-review-panel" id="submission-review-panel" aria-label="公共投稿审核">' +
    '<div class="subreview-panel-head">' +
      '<div><h2>公共投稿审核</h2><p>导入同学发来的提交包（.zip 或 .json），在本地审核；点“通过”后，导出待发布 JSON 交给维护者发布到公共题库。</p></div>' +
      '<div class="subreview-panel-actions">' +
        '<button type="button" class="btn btn-primary" id="subreview-import-btn">导入提交包</button>' +
        '<button type="button" class="btn" id="subreview-export-btn">导出已通过（' + approvedCount + '）</button>' +
        '<input type="file" id="subreview-file" accept=".zip,.json,application/zip,application/json" hidden>' +
      '</div>' +
    '</div>' +
    (submitReviewNotice ? '<p class="data-page-notice">' + submitEscape(submitReviewNotice) + '</p>' : '') +
    '<p class="subreview-counts">本地审核区共 ' + submitReviewItems.length + ' 条 · 待审核 ' + counts.pending + ' · 已通过 ' + counts.approved + ' · 已退回 ' + counts.rejected + '</p>' +
    (submitReviewItems.length
      ? '<div class="subreview-list">' + submitReviewItems.map(submitReviewCardHtml).join('') + '</div>'
      : '<div class="empty-state"><strong>还没有导入提交包</strong><p>可从 GitHub Issue 下载同学上传的 .zip，或接收微信/QQ 发来的提交包后，点“导入提交包”。</p></div>') +
    '<p class="subreview-footnote">审核通过只代表“本地记下通过意见”，不会自动发布；需要把“导出已通过”得到的 JSON 交给维护者，在 tools 中运行 publish_submissions.py 后重新部署。</p>' +
  '</section>';
  const fileInput = document.getElementById('subreview-file');
  const importBtn = document.getElementById('subreview-import-btn');
  const exportBtn = document.getElementById('subreview-export-btn');
  if (importBtn && fileInput) importBtn.addEventListener('click', function () { fileInput.value = ''; fileInput.click(); });
  if (fileInput) fileInput.addEventListener('change', function () {
    const f = fileInput.files && fileInput.files[0];
    if (!f) return;
    submitReviewNotice = '正在导入 ' + f.name + '…';
    renderSubmissionReviewPanel();
    importSubmissionFile(f).then(function (res) {
      submitReviewNotice = '已导入 ' + f.name + '：新增 ' + res.added + ' 条' + (res.updated ? '、更新 ' + res.updated + ' 条' : '') + '。';
      renderSubmissionReviewPanel();
      showSubmitToast(submitReviewNotice);
    }).catch(function (err) {
      submitReviewNotice = '导入失败：' + (err && err.message ? err.message : '未知错误');
      renderSubmissionReviewPanel();
      showSubmitToast(submitReviewNotice, true);
    });
  });
  if (exportBtn) exportBtn.addEventListener('click', submitDownloadApprovedJson);
  slot.querySelectorAll('[data-subreview-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const key = btn.getAttribute('data-subreview-key');
      const action = btn.getAttribute('data-subreview-action');
      if (action === 'delete') {
        if (!confirm('确定删除这条本地审核记录吗？不会删除提交包文件，也不会影响主题库。')) return;
        submitDeleteReviewRecord(key).then(function () { submitReviewNotice = '已删除 1 条本地审核记录。'; renderSubmissionReviewPanel(); }).catch(function (err) { showSubmitToast(err.message || '删除失败', true); });
        return;
      }
      if (action === 'rejected') {
        const note = prompt('退回原因（可选，会显示在审核记录里）', '');
        if (note === null) return;
        submitUpdateReviewRecord(key, { reviewStatus: 'rejected', reviewNote: String(note).slice(0, 500) }).then(function () { submitReviewNotice = '已标记为退回。'; renderSubmissionReviewPanel(); }).catch(function (err) { showSubmitToast(err.message || '更新失败', true); });
        return;
      }
      submitUpdateReviewRecord(key, { reviewStatus: action }).then(function () {
        submitReviewNotice = action === 'approved' ? '已标记为通过；记得导出“已通过”JSON。' : '已移回待审核。';
        renderSubmissionReviewPanel();
      }).catch(function (err) { showSubmitToast(err.message || '更新失败', true); });
    });
  });
}
function initSubmissionReviewPanel() {
  const slot = document.getElementById('submission-review-slot');
  if (!slot) return;
  if (!slot.innerHTML.trim()) slot.innerHTML = '<div class="empty-state"><strong>正在读取本地审核记录…</strong></div>';
  ensureSubmissionReviewLoaded().then(function () {
    if (parseRoute().name !== 'data') return;
    renderSubmissionReviewPanel();
  }).catch(function (err) {
    slot.innerHTML = '<div class="empty-state"><strong>读取审核记录失败</strong><p>' + submitEscape(err && err.message ? err.message : '未知错误') + '</p></div>';
  });
}
