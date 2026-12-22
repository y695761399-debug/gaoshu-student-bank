/* 统一本地数据层
 * 所有学习数据（localStorage + IndexedDB）都通过 GAOSHU_STORAGE 读写。
 * - 当前数据版本：v2（localStorage 键使用 *_v2；旧版 *_v1 自动迁移）
 * - IndexedDB：gaoshu_uploads_v1，版本 2，items 存上传题（含图片），meta 存数据结构版本
 * - 负责：版本迁移、数据结构修复、容量统计/错误事件、分类导出、分类清理、全部快照
 * - 后续接入多端同步时，只需实现 exportAll()/importAll() 的远端适配层
 */
(function () {
  'use strict';

  const APP = 'gaoshu-student-bank';
  const SCHEMA_VERSION = 2;
  const META_KEY = 'gaoshu_storage_meta_v1';
  const DB_NAME = 'gaoshu_uploads_v1';
  const DB_VERSION = 3;
  const DB_ITEMS = 'items';
  const DB_META = 'meta';
  const DB_PAPER = 'paper_notes';

  const KEYS = {
    notes: 'gaoshu_user_notes_v2',
    progress: 'gaoshu_progress_v2',
    favorites: 'gaoshu_fav_v2',
    wrong: 'gaoshu_wrong_v2',
    examHistory: 'gaoshu_exam_history_v2',
    activeExam: 'gaoshu_exam_active_v2',
    lastView: 'gaoshu_last_view_v2',
    readPositions: 'gaoshu_read_positions_v2',
    notebook: 'gaoshu_notebook_v2',
    game: 'gaoshu_game_v2',
    customWrong: 'gaoshu_custom_wrong_questions_v2',
    practiceSession: 'gaoshu_practice_session_v2'
  };
  const LEGACY_KEYS = {
    notes: 'gaoshu_user_notes_v1',
    progress: 'gaoshu_progress_v1',
    favorites: 'gaoshu_fav_v1',
    wrong: 'gaoshu_wrong_set_v1',
    examHistory: 'gaoshu_exam_history_v1',
    activeExam: 'gaoshu_exam_active_v1',
    lastView: 'gaoshu_last_view_v1',
    readPositions: 'gaoshu_read_positions_v1',
    notebook: 'gaoshu_notebook_v1',
    game: 'gaoshu_game_v1'
  };

  const SECTIONS = [
    { id: 'notes', label: '我的笔记', unit: '篇', desc: '写在题目、知识点、题型规律详情页或通用页面的个人笔记。', local: ['notes'], dataKeys: ['notes'] },
    { id: 'progress', label: '学习进度与掌握度', unit: '条', desc: '每道题的练习次数、最近结果、掌握度标记（会了 / 不太熟 / 不会）与今日复习计划（复习间隔、到期时间、复习次数）。', local: ['progress'], dataKeys: ['progress'] },
    { id: 'favorites', label: '我的收藏', unit: '条', desc: '收藏 / 稍后再做的题目。', local: ['favorites'], dataKeys: ['favorites'] },
    { id: 'wrong', label: '错题集', unit: '条', desc: '手动加入或模拟考试、错题重练产生的错题。', local: ['wrong'], dataKeys: ['wrongSet'] },
    { id: 'exams', label: '模拟考试', unit: '条', desc: '模拟考试历史记录和正在进行的考试进度。', local: ['examHistory', 'activeExam'], dataKeys: ['examHistory', 'activeExam'] },
    { id: 'resume', label: '学习位置', unit: '条', desc: '上次学习位置、继续学习卡片、连续练习队列，以及题目/笔记/规律的阅读滚动位置。', local: ['lastView', 'readPositions', 'practiceSession'], dataKeys: ['lastView', 'readPositions', 'practiceSession'] },
    { id: 'uploads', label: '我的错题（含图片）', unit: '道', desc: '个人错题本里的上传题文字、题目图片、答案图片、思路和标签。', idb: true, dataKeys: ['uploads'] },
    { id: 'notebook', label: '电子错题本', unit: '条', desc: '收进电子错题本的题目、三色批注、荧光笔、错因、知识点和便签。', local: ['notebook'], dataKeys: ['notebook'] },
    { id: 'paper', label: '纸质笔记', unit: '篇', desc: '拍照上传的纸质笔记图片、标题、章节、标签、文字和 OCR 内容。', idb: true, dataKeys: ['paperNotes'] },
    { id: 'game', label: '奥特曼能量', unit: '条', desc: '能量星、炸弹、连击、章节 Boss 与徽章等游戏化学习数据。', local: ['game'], dataKeys: ['game'] }
  ];
  const SECTION_BY_ID = {};
  const SECTION_BY_LOCAL = {};
  SECTIONS.forEach(function (s) {
    SECTION_BY_ID[s.id] = s;
    (s.local || []).forEach(function (n) { SECTION_BY_LOCAL[n] = s.id; });
  });

  let lastError = null;
  let migrationInfo = { from: 1, to: SCHEMA_VERSION, migratedAt: 0, repaired: [], quarantined: [], errors: [] };
  let dbPromise = null;
  let dbSchemaMigrated = false;

  function isObject(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }
  function isQuotaError(err) {
    if (!err) return false;
    const name = String(err.name || '');
    const msg = String(err.message || '');
    return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || err.code === 22 || err.code === 1014 || /quota|exceeded|storage.*full|空间不足/i.test(msg);
  }
  function reportError(sectionId, err) {
    const quota = isQuotaError(err);
    const detail = {
      section: sectionId || '',
      quota: quota,
      at: Date.now(),
      message: quota
        ? '浏览器本地存储空间不足。请到「数据管理」导出备份，然后清理旧的上传题或不需要的数据。'
        : '本地数据保存失败：' + (err && err.message ? err.message : '未知错误')
    };
    lastError = detail;
    try {
      window.dispatchEvent(new CustomEvent('gaoshu-storage-error', { detail: detail }));
    } catch (e) {}
    return detail;
  }
  function byteSizeOfString(s) {
    try { return new Blob([String(s)]).size; } catch (e) { return String(s).length; }
  }
  function formatBytes(n) {
    const v = Number(n) || 0;
    if (v < 1024) return v + ' B';
    if (v < 1024 * 1024) return (v / 1024).toFixed(v < 10240 ? 1 : 0) + ' KB';
    if (v < 1024 * 1024 * 1024) return (v / 1024 / 1024).toFixed(v < 10 * 1024 * 1024 ? 2 : 1) + ' MB';
    return (v / 1024 / 1024 / 1024).toFixed(2) + ' GB';
  }

  function readMetaRaw() {
    try {
      const raw = localStorage.getItem(META_KEY);
      const obj = raw ? JSON.parse(raw) : null;
      return isObject(obj) ? obj : {};
    } catch (e) { return {}; }
  }
  function getMeta() {
    const m = readMetaRaw();
    return {
      schemaVersion: Number(m.schemaVersion) || 1,
      createdAt: Number(m.createdAt) || 0,
      migratedAt: Number(m.migratedAt) || 0,
      updatedAt: isObject(m.updatedAt) ? m.updatedAt : {},
      migration: isObject(m.migration) ? m.migration : null,
      storageKey: META_KEY
    };
  }
  function writeMeta(m) {
    try { localStorage.setItem(META_KEY, JSON.stringify(m)); return true; }
    catch (e) { return false; }
  }
  function touchLocal(sectionId, name) {
    const m = readMetaRaw();
    if (!isObject(m.updatedAt)) m.updatedAt = {};
    const now = Date.now();
    m.updatedAt = m.updatedAt || {};
    if (name) m.updatedAt[name] = now;
    if (sectionId === 'uploads') m.updatedAt.uploads = now;
    if (sectionId === 'paper') m.updatedAt.paper = now;
    if (sectionId && SECTION_BY_ID[sectionId] && SECTION_BY_ID[sectionId].local) {
      SECTION_BY_ID[sectionId].local.forEach(function (n) { m.updatedAt[n] = now; });
    }
    if (!m.schemaVersion) m.schemaVersion = SCHEMA_VERSION;
    if (!m.createdAt) m.createdAt = now;
    writeMeta(m);
  }

  function readLocalRaw(name) {
    try {
      const raw = localStorage.getItem(KEYS[name]);
      if (raw != null) return raw;
      const legacy = localStorage.getItem(LEGACY_KEYS[name]);
      return legacy != null ? legacy : null;
    } catch (e) { return null; }
  }
  function get(name, fallback) {
    const raw = readLocalRaw(name);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); }
    catch (e) { reportError(SECTION_BY_LOCAL[name] || name, e); return fallback; }
  }
  function set(name, value) {
    const sectionId = SECTION_BY_LOCAL[name] || name;
    try {
      const raw = JSON.stringify(value);
      localStorage.setItem(KEYS[name], raw);
      try { localStorage.removeItem(LEGACY_KEYS[name]); } catch (e) {}
      touchLocal(sectionId, name);
      return true;
    } catch (e) {
      reportError(sectionId, e);
      return false;
    }
  }
  function remove(name) {
    const sectionId = SECTION_BY_LOCAL[name] || name;
    try {
      localStorage.removeItem(KEYS[name]);
      try { localStorage.removeItem(LEGACY_KEYS[name]); } catch (e) {}
      touchLocal(sectionId, name);
      return true;
    } catch (e) {
      reportError(sectionId, e);
      return false;
    }
  }

  function normalizeValue(name, value) {
    if (name === 'notes' || name === 'progress' || name === 'readPositions') {
      if (!isObject(value)) return { value: {}, changed: true };
      return { value: value, changed: false };
    }
    if (name === 'favorites' || name === 'wrong') {
      if (!Array.isArray(value)) return { value: [], changed: true };
      const seen = {}, out = [];
      value.forEach(function (x) {
        if (typeof x === 'string' && x && !seen[x]) { seen[x] = true; out.push(x); }
      });
      return { value: out, changed: out.length !== value.length };
    }
    if (name === 'examHistory') {
      if (!Array.isArray(value)) return { value: [], changed: true };
      return { value: value, changed: false };
    }
    if (name === 'activeExam') {
      if (value == null) return { value: null, changed: false };
      if (!isObject(value)) return { value: null, changed: true };
      return { value: value, changed: false };
    }
    if (name === 'lastView') {
      if (value == null) return { value: null, changed: false };
      if (!isObject(value)) return { value: null, changed: true };
      return { value: value, changed: false };
    }
    return { value: value, changed: false };
  }

  function migrateLocal() {
    const info = { from: 1, to: SCHEMA_VERSION, migratedAt: 0, repaired: [], quarantined: [], errors: [] };
    try {
      const meta = readMetaRaw();
      const from = Number(meta.schemaVersion) || 1;
      info.from = from;
      let hasLegacy = false;
      Object.keys(LEGACY_KEYS).some(function (name) {
        try { if (localStorage.getItem(LEGACY_KEYS[name]) != null) { hasLegacy = true; return true; } } catch (e) {}
        return false;
      });
      let hasNew = false;
      Object.keys(KEYS).some(function (name) {
        try { if (localStorage.getItem(KEYS[name]) != null) { hasNew = true; return true; } } catch (e) {}
        return false;
      });
      if (from >= SCHEMA_VERSION && !hasLegacy) {
        info.migratedAt = Number(meta.migratedAt) || 0;
        migrationInfo = Object.assign({}, info, { migrated: false });
        return migrationInfo;
      }
      if (!hasLegacy && !hasNew && !meta.migration) {
        // 全新浏览器：只初始化元信息，不显示“从 v1 迁移”的提示。
        const freshNow = Date.now();
        writeMeta({
          schemaVersion: SCHEMA_VERSION,
          createdAt: Number(meta.createdAt) || freshNow,
          migratedAt: 0,
          updatedAt: isObject(meta.updatedAt) ? meta.updatedAt : {},
          migration: null
        });
        info.from = SCHEMA_VERSION;
        info.migratedAt = 0;
        info.migrated = false;
        migrationInfo = info;
        return migrationInfo;
      }
      let checksum = 0;
      Object.keys(KEYS).forEach(function (name) {
        let newRaw = null, oldRaw = null;
        try {
          newRaw = localStorage.getItem(KEYS[name]);
          oldRaw = localStorage.getItem(LEGACY_KEYS[name]);
        } catch (e) { info.errors.push(name + ': ' + e.message); return; }
        if (newRaw == null && oldRaw == null) return;
        let sourceRaw = newRaw != null ? newRaw : oldRaw;
        let parsed = null, sourceOk = false;
        try { parsed = JSON.parse(sourceRaw); sourceOk = true; } catch (e) {}
        if (!sourceOk && newRaw != null && oldRaw != null && oldRaw !== newRaw) {
          try { parsed = JSON.parse(oldRaw); sourceOk = true; sourceRaw = oldRaw; } catch (e) {}
        }
        if (!sourceOk) {
          const recKey = 'gaoshu_recovery_' + name + '_' + Date.now();
          try {
            if (sourceRaw != null) localStorage.setItem(recKey, sourceRaw);
            localStorage.removeItem(KEYS[name]);
            localStorage.removeItem(LEGACY_KEYS[name]);
          } catch (e) {}
          info.quarantined.push({ key: name, recoveryKey: recKey });
          return;
        }
        const norm = normalizeValue(name, parsed);
        if (norm.changed) info.repaired.push(name);
        try {
          const raw = JSON.stringify(norm.value);
          if (newRaw !== raw) localStorage.setItem(KEYS[name], raw);
          if (oldRaw != null) localStorage.removeItem(LEGACY_KEYS[name]);
          checksum += raw.length;
        } catch (e) {
          info.errors.push(name + ': ' + (e && e.message ? e.message : '写入失败'));
        }
      });
      const now = Date.now();
      info.migratedAt = now;
      info.migrated = true;
      const nextMeta = {
        schemaVersion: SCHEMA_VERSION,
        createdAt: Number(meta.createdAt) || now,
        migratedAt: now,
        updatedAt: isObject(meta.updatedAt) ? meta.updatedAt : {},
        migration: { from: from, to: SCHEMA_VERSION, at: now, repaired: info.repaired, quarantined: info.quarantined.length, errors: info.errors.length }
      };
      writeMeta(nextMeta);
      migrationInfo = Object.assign({}, info, { migrated: true });
      return migrationInfo;
    } catch (e) {
      info.errors.push(String(e && e.message ? e.message : e));
      migrationInfo = Object.assign({}, info, { migrated: false });
      return migrationInfo;
    }
  }

  /* ---------- IndexedDB：上传题（含图片） ---------- */
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!('indexedDB' in window)) { reject(new Error('当前浏览器不支持本地 IndexedDB 存储')); return; }
      let req;
      try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
      req.onupgradeneeded = function (e) {
        const db = req.result;
        const tx = req.transaction;
        if (!db.objectStoreNames.contains(DB_ITEMS)) db.createObjectStore(DB_ITEMS, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(DB_META)) db.createObjectStore(DB_META, { keyPath: 'key' });
        if (!db.objectStoreNames.contains(DB_PAPER)) db.createObjectStore(DB_PAPER, { keyPath: 'id' });
        try {
          if (tx && tx.objectStoreNames.contains(DB_META)) {
            tx.objectStore(DB_META).put({
              key: 'schema',
              value: DB_VERSION,
              appSchema: SCHEMA_VERSION,
              fromVersion: e.oldVersion || 0,
              migratedAt: Date.now()
            });
          }
        } catch (err) {}
      };
      req.onsuccess = function () {
        const db = req.result;
        db.onversionchange = function () {
          try { db.close(); } catch (e) {}
          dbPromise = null;
          reportError('uploads', new Error('本地数据被其他标签页升级，请刷新页面'));
        };
        dbSchemaMigrated = true;
        resolve(db);
      };
      req.onerror = function () { reject(req.error || new Error('无法打开本地 IndexedDB 存储')); };
      req.onblocked = function () { reject(new Error('本地存储被其他标签页占用，请关闭其他标签页或刷新后重试')); };
    });
    dbPromise.catch(function () { dbPromise = null; });
    return dbPromise;
  }
  function withStore(storeName, mode, fn) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        let tx;
        try { tx = db.transaction(storeName, mode); }
        catch (e) { reject(e); return; }
        const store = tx.objectStore(storeName);
        let result;
        try { result = fn(store, tx); }
        catch (e) { reject(e); return; }
        tx.oncomplete = function () { resolve(result); };
        tx.onerror = function () { reject(tx.error || new Error('本地 IndexedDB 操作失败')); };
        tx.onabort = function () { reject(tx.error || new Error('本地 IndexedDB 操作被中止')); };
      });
    });
  }
  const uploads = {
    getAll: function () {
      return withStore(DB_ITEMS, 'readonly', function (store) {
        const req = store.getAll();
        req.onsuccess = function () { if (req.result) uploads._lastResult = req.result; };
      }).then(function () {
        const list = Array.isArray(uploads._lastResult) ? uploads._lastResult : [];
        uploads._lastResult = [];
        return list;
      }).catch(function (err) {
        uploads._lastResult = [];
        reportError('uploads', err);
        throw err;
      });
    },
    putMany: function (list) {
      const items = Array.isArray(list) ? list : [];
      return withStore(DB_ITEMS, 'readwrite', function (store) {
        items.forEach(function (it) { store.put(it); });
      }).then(function () {
        touchLocal('uploads');
        return items.length;
      }).catch(function (err) {
        reportError('uploads', err);
        throw err;
      });
    },
    remove: function (id) {
      return withStore(DB_ITEMS, 'readwrite', function (store) {
        store.delete(id);
      }).then(function () {
        touchLocal('uploads');
        return true;
      }).catch(function (err) {
        reportError('uploads', err);
        throw err;
      });
    },
    clear: function () {
      return withStore(DB_ITEMS, 'readwrite', function (store) {
        store.clear();
      }).then(function () {
        touchLocal('uploads');
        return true;
      }).catch(function (err) {
        reportError('uploads', err);
        throw err;
      });
    },
    _lastResult: []
  };
  const paperNotes = {
    getAll: function () {
      return withStore(DB_PAPER, 'readonly', function (store) {
        const req = store.getAll();
        req.onsuccess = function () { if (req.result) paperNotes._lastResult = req.result; };
      }).then(function () {
        const list = Array.isArray(paperNotes._lastResult) ? paperNotes._lastResult : [];
        paperNotes._lastResult = [];
        return list;
      }).catch(function (err) {
        paperNotes._lastResult = [];
        reportError('paper', err);
        throw err;
      });
    },
    putMany: function (list) {
      const items = Array.isArray(list) ? list : [];
      return withStore(DB_PAPER, 'readwrite', function (store) {
        items.forEach(function (it) { store.put(it); });
      }).then(function () {
        touchLocal('paper');
        return items.length;
      }).catch(function (err) {
        reportError('paper', err);
        throw err;
      });
    },
    remove: function (id) {
      return withStore(DB_PAPER, 'readwrite', function (store) { store.delete(id); }).then(function () {
        touchLocal('paper');
        return true;
      }).catch(function (err) {
        reportError('paper', err);
        throw err;
      });
    },
    clear: function () {
      return withStore(DB_PAPER, 'readwrite', function (store) { store.clear(); }).then(function () {
        touchLocal('paper');
        return true;
      }).catch(function (err) {
        reportError('paper', err);
        throw err;
      });
    },
    _lastResult: []
  };

  function init() {
    let localMigration = migrationInfo;
    try {
      localMigration = migrateLocal();
    } catch (e) {
      reportError('', e);
    }
    return openDb().then(function () {
      return { ok: true, migration: localMigration, db: true };
    }).catch(function (err) {
      return { ok: false, migration: localMigration, db: false, error: reportError('uploads', err) };
    });
  }

  function readLocalData() {
    const out = {};
    Object.keys(KEYS).forEach(function (name) {
      const fallback = (name === 'notes' || name === 'progress' || name === 'readPositions' || name === 'game') ? {} :
        ((name === 'favorites' || name === 'wrong' || name === 'examHistory' || name === 'notebook') ? [] : null);
      out[name] = get(name, fallback);
    });
    return out;
  }
  function localDataToBackup(data) {
    return {
      notes: data.notes || {},
      progress: data.progress || {},
      favorites: data.favorites || [],
      wrongSet: data.wrong || [],
      examHistory: data.examHistory || [],
      activeExam: data.activeExam || null,
      lastView: data.lastView || null,
      readPositions: data.readPositions || {},
      practiceSession: data.practiceSession || null,
      notebook: data.notebook || [],
      game: data.game || {}
    };
  }
  function exportAll() {
    return Promise.all([
      uploads.getAll().catch(function () { return []; }),
      paperNotes.getAll().catch(function () { return []; })
    ]).then(function (lists) {
      const list = lists[0], paperList = lists[1];
      const data = localDataToBackup(readLocalData());
      data.uploads = list;
      data.paperNotes = paperList;
      return {
        app: APP,
        kind: 'full-backup',
        version: 5,
        schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        data: data
      };
    });
  }
  function exportSection(sectionId) {
    const sec = SECTION_BY_ID[sectionId];
    if (!sec) return Promise.reject(new Error('未知的数据类别'));
    const base = { app: APP, kind: 'section-backup', version: 5, schemaVersion: SCHEMA_VERSION, section: sectionId, label: sec.label, exportedAt: new Date().toISOString(), data: {} };
    if (sectionId === 'uploads') {
      return uploads.getAll().then(function (list) { base.data.uploads = list; return base; });
    }
    if (sectionId === 'paper') {
      return paperNotes.getAll().then(function (list) { base.data.paperNotes = list; return base; });
    }
    const data = localDataToBackup(readLocalData());
    sec.dataKeys.forEach(function (k) { base.data[k] = data[k]; });
    return Promise.resolve(base);
  }
  function clearSection(sectionId) {
    const sec = SECTION_BY_ID[sectionId];
    if (!sec) return Promise.reject(new Error('未知的数据类别'));
    if (sectionId === 'uploads') {
      return uploads.clear().then(function () { return { ok: true, section: sectionId }; }).catch(function (err) { return { ok: false, section: sectionId, error: lastError || reportError(sectionId, err) }; });
    }
    if (sectionId === 'paper') {
      return paperNotes.clear().then(function () { return { ok: true, section: sectionId }; }).catch(function (err) { return { ok: false, section: sectionId, error: lastError || reportError(sectionId, err) }; });
    }
    try {
      sec.local.forEach(function (name) {
        localStorage.removeItem(KEYS[name]);
        localStorage.removeItem(LEGACY_KEYS[name]);
      });
      touchLocal(sectionId);
      return Promise.resolve({ ok: true, section: sectionId });
    } catch (e) {
      const detail = reportError(sectionId, e);
      return Promise.resolve({ ok: false, section: sectionId, error: detail });
    }
  }
  function clearAll() {
    try {
      SECTIONS.forEach(function (sec) {
        (sec.local || []).forEach(function (name) {
          localStorage.removeItem(KEYS[name]);
          localStorage.removeItem(LEGACY_KEYS[name]);
        });
      });
    } catch (e) {
      return Promise.resolve({ ok: false, error: reportError('', e) });
    }
    return Promise.all([uploads.clear(), paperNotes.clear()]).then(function () {
      try {
        const m = readMetaRaw();
        m.updatedAt = {};
        writeMeta(m);
      } catch (e) {}
      return { ok: true };
    }).catch(function (err) {
      return { ok: false, error: lastError || reportError('uploads', err) };
    });
  }

  function countAndBytesLocal() {
    const data = readLocalData();
    const counts = {
      notes: Object.keys(data.notes || {}).filter(function (k) { const n = data.notes[k]; return n && String(n.text || '').trim(); }).length,
      progress: Object.keys(data.progress || {}).length,
      favorites: Array.isArray(data.favorites) ? data.favorites.length : 0,
      wrong: Array.isArray(data.wrong) ? data.wrong.length : 0,
      exams: (Array.isArray(data.examHistory) ? data.examHistory.length : 0) + (data.activeExam && data.activeExam.status === 'running' ? 1 : 0),
      resume: (data.lastView ? 1 : 0) + Object.keys(data.readPositions || {}).length,
      notebook: Array.isArray(data.notebook) ? data.notebook.length : 0,
      game: (data.game && typeof data.game === 'object') ? 1 : 0
    };
    const result = {};
    SECTIONS.forEach(function (sec) {
      let bytes = 0;
      if (!sec.idb) {
        (sec.local || []).forEach(function (name) {
          try {
            const raw = localStorage.getItem(KEYS[name]) || localStorage.getItem(LEGACY_KEYS[name]) || '';
            bytes += byteSizeOfString(raw) + byteSizeOfString(KEYS[name]);
          } catch (e) {}
        });
      }
      result[sec.id] = { count: counts[sec.id] || 0, bytes: bytes };
    });
    return result;
  }
  function inspect() {
    return Promise.all([
      uploads.getAll().catch(function () { return []; }),
      paperNotes.getAll().catch(function () { return []; })
    ]).then(function (lists) {
      const list = lists[0], paperList = lists[1];
      const map = countAndBytesLocal();
      let uploadBytes = 0;
      let imageCount = 0;
      try {
        uploadBytes = byteSizeOfString(JSON.stringify(list));
        list.forEach(function (it) { imageCount += ((it.questionImages || []).length + (it.answerImages || []).length); });
      } catch (e) {}
      map.uploads = { count: list.length, bytes: uploadBytes, imageCount: imageCount };
      let paperBytes = 0, paperImageCount = 0;
      try {
        paperBytes = byteSizeOfString(JSON.stringify(paperList));
        paperList.forEach(function (it) { paperImageCount += Array.isArray(it.images) ? it.images.length : 0; });
      } catch (e) {}
      map.paper = { count: paperList.length, bytes: paperBytes, imageCount: paperImageCount };
      const sections = SECTIONS.map(function (sec) {
        const v = map[sec.id] || { count: 0, bytes: 0 };
        const meta = getMeta();
        let updatedAt = 0;
        (sec.local || []).forEach(function (name) { updatedAt = Math.max(updatedAt, Number(meta.updatedAt && meta.updatedAt[name]) || 0); });
        if (sec.id === 'uploads') updatedAt = Number(meta.updatedAt && meta.updatedAt.uploads) || 0;
        if (sec.id === 'paper') updatedAt = Number(meta.updatedAt && meta.updatedAt.paper) || 0;
        return { id: sec.id, label: sec.label, desc: sec.desc, unit: sec.unit, count: v.count, bytes: v.bytes, imageCount: v.imageCount || 0, updatedAt: updatedAt };
      });
      const totalAppBytes = sections.reduce(function (a, s) { return a + s.bytes; }, 0);
      let origin = { usage: null, quota: null };
      let estimatePromise = Promise.resolve(origin);
      try {
        if (navigator.storage && navigator.storage.estimate) {
          estimatePromise = navigator.storage.estimate().then(function (est) {
            return { usage: Number(est.usage) || 0, quota: Number(est.quota) || 0 };
          }).catch(function () { return origin; });
        }
      } catch (e) {}
      return estimatePromise.then(function (est) {
        return {
          schemaVersion: SCHEMA_VERSION,
          meta: getMeta(),
          migration: migrationInfo,
          sections: sections,
          totalAppBytes: totalAppBytes,
          originUsage: est.usage,
          originQuota: est.quota,
          lastError: lastError
        };
      });
    });
  }

  window.GAOSHU_STORAGE = {
    APP: APP,
    SCHEMA_VERSION: SCHEMA_VERSION,
    META_KEY: META_KEY,
    KEYS: KEYS,
    LEGACY_KEYS: LEGACY_KEYS,
    SECTIONS: SECTIONS,
    get: get,
    set: set,
    remove: remove,
    init: init,
    migrate: migrateLocal,
    getMeta: getMeta,
    getMigrationInfo: function () { return migrationInfo; },
    getLastError: function () { return lastError; },
    clearLastError: function () { lastError = null; },
    uploads: uploads,
    paperNotes: paperNotes,
    exportAll: exportAll,
    exportSection: exportSection,
    clearSection: clearSection,
    clearAll: clearAll,
    inspect: inspect,
    formatBytes: formatBytes,
    readLocalData: readLocalData
  };

  // 尽早执行 localStorage 迁移，保证 app.js 启动时读到 v2 数据
  try { migrateLocal(); } catch (e) {}
})();
