/* 学习体验 V2：新手引导、掌握度验证辅助、提问/报错入口、同类练习、打印与备份、移动工具栏 */
'use strict';

(function () {
  const ONBOARD_KEY = 'gaoshu_study_onboarding_seen_v2';
  const ASK_KEY = 'gaoshu_study_question_drafts_v2';
  const REPORT_KEY = 'gaoshu_study_reports_v2';
  const FONT_KEY = 'gaoshu_study_font_v2';
  const AI_OFF = true; // 当前版本尚未接入 AI 模型：同类题不足时只显示“待接入模型”说明

  function v2Esc(s) {
    return typeof escapeHtml === 'function' ? escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s);
  }
  function v2PlainText(html) {
    const d = document.createElement('div');
    d.innerHTML = String(html || '');
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function v2StorageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const val = JSON.parse(raw);
      return val == null ? fallback : val;
    } catch (e) { return fallback; }
  }
  function v2StorageSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }
  function v2Toast(msg) {
    if (typeof plusToast === 'function') { plusToast(msg); return; }
    alert(msg);
  }
  function v2Modal(html, cls) {
    const wrap = document.createElement('div');
    wrap.className = 'study-v2-modal ' + (cls || '');
    wrap.innerHTML = '<div class="study-v2-dialog" role="dialog" aria-modal="true"><button type="button" class="study-v2-close" aria-label="关闭">×</button>' + html + '</div>';
    const host = document.body || document.getElementById('app');
    host.appendChild(wrap);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('.study-v2-close')) {
        wrap.remove();
        document.body.classList.remove('study-v2-modal-open');
      }
    });
    document.body.classList.add('study-v2-modal-open');
    return wrap;
  }

  /* ---------- 新手引导 ---------- */
  function onboardingSeen() { return localStorage.getItem(ONBOARD_KEY) === '1'; }
  function markOnboardingSeen() { try { localStorage.setItem(ONBOARD_KEY, '1'); } catch (e) {} }
  function showOnboarding(force) {
    if (!force && onboardingSeen()) return;
    document.querySelectorAll('.study-onboarding').forEach(function (x) { x.remove(); });
    const steps = [
      { t: '欢迎来到高数题库', c: '这里不只有题目：175 道题、167 篇知识点、15 条同类规律，还有错题本和学习进度。', tags: ['题库', '知识点', '同类规律'] },
      { t: '学习闭环：先做，再验证', c: '自己点“会了”只是“待验证”，真正做对一次才算“已掌握”。首页会每天帮你把该复习的题捡起来。', tags: ['自评', '做对后验证', '今日复习'] },
      { t: '卡住时，先要提示', c: '题卡右上角「提示」可以先看考点和思路；还有公式「作弊器」、同类题加练和错题本批注。', tags: ['提示', '公式卡', '同类题'] },
      { t: '学习工具都在这里', c: '错题本支持三色批注和便签，错题可打印成小卷或公式卡；有疑问可以点「我要提问」先记下草稿。', tags: ['错题本', '打印', '我要提问'] },
      { t: '快捷键与手机端', c: '按 / 或 Ctrl+K 搜索；聚焦题目按 Enter 展开答案；Esc 关闭弹层。手机端底部有字号与回顶工具栏。', tags: ['/', 'Enter', 'Esc'] }
    ];
    let idx = 0;
    const overlay = document.createElement('div');
    overlay.className = 'study-onboarding';
    overlay.innerHTML = '<div class="study-onboarding-box">' +
      '<button type="button" class="study-onboarding-x" aria-label="关闭">×</button>' +
      '<div class="study-onboarding-dots">' + steps.map(function (_, i) { return '<span data-dot="' + i + '"></span>'; }).join('') + '</div>' +
      '<div class="study-onboarding-body"></div>' +
      '<div class="study-onboarding-foot">' +
        '<button type="button" class="btn" data-onb-prev hidden>上一步</button>' +
        '<span class="study-onboarding-step"></span>' +
        '<button type="button" class="btn btn-primary" data-onb-next>下一步</button>' +
      '</div>' +
    '</div>';
    document.body.appendChild(overlay);
    function paint() {
      const s = steps[idx];
      overlay.querySelector('.study-onboarding-body').innerHTML =
        '<div class="study-onboarding-kicker">新手引导</div>' +
        '<h2>' + v2Esc(s.t) + '</h2>' +
        '<p>' + v2Esc(s.c) + '</p>' +
        '<div class="study-onboarding-tags">' + s.tags.map(function (t) { return '<span>' + v2Esc(t) + '</span>'; }).join('') + '</div>';
      overlay.querySelectorAll('.study-onboarding-dots span').forEach(function (d, i) { d.classList.toggle('active', i === idx); });
      overlay.querySelector('.study-onboarding-step').textContent = (idx + 1) + ' / ' + steps.length;
      overlay.querySelector('[data-onb-prev]').hidden = idx === 0;
      overlay.querySelector('[data-onb-next]').textContent = idx === steps.length - 1 ? '我已了解，开始学习' : '下一步';
    }
    function close() { markOnboardingSeen(); overlay.remove(); }
    overlay.querySelector('.study-onboarding-x').addEventListener('click', close);
    overlay.querySelector('[data-onb-prev]').addEventListener('click', function () { if (idx > 0) { idx -= 1; paint(); } });
    overlay.querySelector('[data-onb-next]').addEventListener('click', function () {
      if (idx < steps.length - 1) { idx += 1; paint(); } else close();
    });
    paint();
  }

  /* ---------- 我要提问（占位） ---------- */
  function openAskDialog(context, original) {
    const drafts = v2StorageGet(ASK_KEY, []);
    const existingIdx = drafts.findIndex(function (x) { return x && x.context === (context || '通用疑问'); });
    const existing = existingIdx >= 0 ? drafts[existingIdx] : null;
    const modal = v2Modal(
      '<div class="study-v2-kicker">我要提问</div>' +
      '<h3>先记下这次疑问</h3>' +
      '<p class="study-v2-desc">正式匿名/老师问答功能会在后续方案中单独提供；当前先把问题保存在本机，之后可继续补充。</p>' +
      '<div class="study-ask-context">' + v2Esc(context || '通用疑问') + '</div>' +
      (original ? '<div class="study-ask-original"><b>原题：</b>' + v2Esc(original) + '</div>' : '') +
      (existing ? '<p class="study-v2-desc">已找到这道题的草稿，继续修改后保存会更新原草稿。</p>' : '') +
      '<textarea class="study-v2-textarea" id="study-ask-text" rows="5" placeholder="写下你卡在哪一步、试过什么、希望得到什么解释……"></textarea>' +
      '<div class="study-v2-actions"><button type="button" class="btn" data-study-v2-dismiss>稍后再写</button><button type="button" class="btn btn-primary" id="study-ask-save">保存草稿</button></div>',
      'study-ask-modal'
    );
    if (existing) modal.querySelector('#study-ask-text').value = existing.text || '';
    modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('#study-ask-save').addEventListener('click', function () {
      const text = modal.querySelector('#study-ask-text').value.trim();
      if (!text) { v2Toast('先写一点问题内容'); return; }
      const rec = { text: text, context: context || '', original: original || (existing && existing.original) || '', at: Date.now() };
      if (existingIdx >= 0) drafts[existingIdx] = rec; else drafts.push(rec);
      v2StorageSet(ASK_KEY, drafts.slice(-50));
      v2Toast('草稿已保存在本机');
      modal.remove(); document.body.classList.remove('study-v2-modal-open');
    });
  }

  /* ---------- 报错入口 ---------- */
  function openReportDialog(qid) {
    const q = typeof qById !== 'undefined' ? qById[qid] : null;
    const title = q ? q.title : qid;
    const modal = v2Modal(
      '<div class="study-v2-kicker">题目报错</div>' +
      '<h3>' + v2Esc(title) + '</h3>' +
      '<p class="study-v2-desc">把题目、答案、解析或配图的问题记下来，保存在本机，后续统一处理。</p>' +
      (q ? '<div class="study-report-question"><b>原题：</b>' + v2Esc(v2PlainText(q.question || q.question_html || '')) + '</div>' : '') +
      '<label class="study-v2-label">问题类型</label>' +
      '<select class="study-v2-select" id="study-report-type"><option value="题目错误">题目错误</option><option value="答案错误">答案错误</option><option value="解析错误">解析错误</option><option value="公式错误">公式错误</option><option value="选项错误">选项错误</option><option value="其他">其他</option></select>' +
      '<textarea class="study-v2-textarea" id="study-report-text" rows="4" placeholder="请描述具体哪里不对、应该是什么……"></textarea>' +
      '<div class="study-v2-actions"><button type="button" class="btn" data-study-v2-dismiss>取消</button><button type="button" class="btn btn-primary" id="study-report-save">提交报错记录</button></div>',
      'study-report-modal'
    );
    modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('#study-report-save').addEventListener('click', function () {
      const text = modal.querySelector('#study-report-text').value.trim();
      if (!text) { v2Toast('请填写具体问题'); return; }
      const list = v2StorageGet(REPORT_KEY, []);
      const record = { qid: qid, title: title, type: modal.querySelector('#study-report-type').value, text: text, at: Date.now() };
      list.push(record);
      v2StorageSet(REPORT_KEY, list.slice(-100));
      const summary = '【高数题库报错】\n题目：' + title + '\n类型：' + record.type + '\n说明：' + record.text + '\n时间：' + new Date(record.at).toLocaleString();
      const box = modal.querySelector('.study-report-result');
      if (!box) {
        const done = document.createElement('div');
        done.className = 'study-report-result';
        done.innerHTML = '<p class="study-report-ok">反馈已记录到本机，可复制发给管理员或导出反馈文件。</p>' +
          '<textarea class="study-v2-textarea" id="study-report-copy-text" rows="4" readonly>' + v2Esc(summary) + '</textarea>' +
          '<div class="study-v2-actions"><button type="button" class="btn" id="study-report-copy">复制反馈内容</button>' +
          '<button type="button" class="btn" id="study-report-export">导出反馈文件</button></div>';
        modal.querySelector('.study-v2-dialog').appendChild(done);
        done.querySelector('#study-report-copy').addEventListener('click', function () {
          const ta = done.querySelector('#study-report-copy-text');
          ta.select();
          let copied = false;
          try { copied = document.execCommand('copy'); } catch (e) {}
          if (!copied && navigator.clipboard) { navigator.clipboard.writeText(summary).catch(function () {}); copied = true; }
          v2Toast(copied ? '反馈内容已复制' : '请手动复制文本框内容');
        });
        done.querySelector('#study-report-export').addEventListener('click', function () {
          const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = '高数题库报错反馈-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
      }
      v2Toast('反馈已记录');
    });
  }

  /* ---------- 同类题练习（本地推荐 + AI 占位） ---------- */
  function similarQuestionsFor(qid, limit) {
    const q = typeof qById !== 'undefined' ? qById[qid] : null;
    if (!q) return [];
    const max = limit || 2;
    const pool = (typeof questions !== 'undefined' ? questions : []).filter(function (x) {
      return x && x.id !== qid && !x.isUpload && (typeof masteryOf !== 'function' || masteryOf(x.id) !== 'mastered');
    });
    function keyOf(x) { return x.rule || ''; }
    function kpsOf(x) { return Array.isArray(x.kps) ? x.kps : []; }
    const picked = [];
    function add(list) { list.forEach(function (x) { if (picked.length < max && !picked.some(function (y) { return y.id === x.id; })) picked.push(x); }); }
    if (keyOf(q)) add(pool.filter(function (x) { return keyOf(x) === keyOf(q); }));
    const qkps = kpsOf(q);
    if (picked.length < max && qkps.length) add(pool.filter(function (x) {
      return kpsOf(x).some(function (k) { return qkps.indexOf(k) >= 0; });
    }));
    if (picked.length < max) add(pool.filter(function (x) {
      return Math.abs((Number(x.level) || 0) - (Number(q.level) || 0)) <= 1;
    }));
    if (picked.length < max) add(pool);
    return picked.slice(0, max);
  }
  function openSimilarDialog(qid) {
    const list = similarQuestionsFor(qid, 2);
    const q = typeof qById !== 'undefined' ? qById[qid] : null;
    if (!list.length) {
      const modal = v2Modal('<div class="study-v2-kicker">同类题</div><h3>题库里暂时没有合适的同类题</h3><p class="study-v2-desc">可以点右侧「AI 变式题」入口，后续接入模型后会按同类规律生成 2–3 道变式题，仅放个人练习并标注待审核。</p><button type="button" class="btn btn-primary" data-study-v2-dismiss>知道了</button>', 'study-similar-modal');
      modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
      modal.querySelector('.study-v2-close').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
      return;
    }
    const cards = list.map(function (x) { return typeof questionCard === 'function' ? questionCard(x, {}) : ''; }).join('');
    const modal = v2Modal(
      '<div class="study-v2-kicker">再来 2 道同类题</div>' +
      '<h3>' + v2Esc(q ? q.title : '同类练习') + ' · 同类加练</h3>' +
      '<p class="study-v2-desc">按同规律 → 同知识点 → 相近难度挑选，优先未掌握的题；做完后答对才算验证已掌握。</p>' +
      '<div class="study-similar-list">' + cards + '</div>' +
      '<div class="study-similar-ai"><button type="button" class="btn" disabled title="当前版本尚未接入 AI 模型">AI 变式题（待接入模型）</button><span>' + (AI_OFF ? '后续接入模型后开通：题量不足时生成 2–3 道变式题，仅放个人练习、标注待审核。' : '') + '</span></div>' +
      '<div class="study-v2-actions"><button type="button" class="btn" data-study-v2-dismiss>关闭</button></div>',
      'study-similar-modal'
    );
    modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('.study-v2-close').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    const listEl = modal.querySelector('.study-similar-list');
    if (typeof bindAnswerDetails === 'function') bindAnswerDetails(listEl);
    if (typeof typesetMath === 'function') typesetMath(listEl);
  }
  function shouldShowSimilar(qid) {
    if (!qid) return false;
    try {
      if (typeof isWrong === 'function' && isWrong(qid)) return true;
      if (typeof wrongSet !== 'undefined' && Array.isArray(wrongSet) && wrongSet.indexOf(qid) >= 0) return true;
      const nb = v2StorageGet('gaoshu_notebook_v2', []);
      if (Array.isArray(nb) && nb.some(function (x) { return x && x.qid === qid; })) return true;
      if (typeof masteryOf === 'function') {
        const m = masteryOf(qid);
        if (m === 'unknown' || m === 'fuzzy') return true;
      }
    } catch (e) {}
    return false;
  }
  function refreshSimilarButtons() {
    document.querySelectorAll('[data-study-similar]').forEach(function (b) {
      const qid = b.getAttribute('data-study-similar');
      b.hidden = !shouldShowSimilar(qid);
    });
  }

  /* ---------- 打印错题小卷 / 公式卡 ---------- */
  function buildPrintHtml(opts) {
    const chapters = opts.chapters || [];
    const kps = opts.kps || [];
    let questionsToPrint = (typeof questions !== 'undefined' ? questions : []).filter(function (q) {
      const isW = (typeof isWrong === 'function' && isWrong(q.id)) || (typeof wrongSet !== 'undefined' && wrongSet.indexOf(q.id) >= 0);
      const isF = typeof favSet !== 'undefined' && favSet.indexOf(q.id) >= 0;
      if (!(isW || isF)) return false;
      if (opts.onlyChapters && chapters.length && chapters.indexOf(q.chapter) < 0) return false;
      if (opts.onlyKps && kps.length) {
        const qk = Array.isArray(q.kps) ? q.kps : [];
        if (!qk.some(function (k) { return kps.indexOf(k) >= 0; })) return false;
      }
      return true;
    });
    const nbList = v2StorageGet('gaoshu_notebook_v2', []);
    const nbMap = {};
    (Array.isArray(nbList) ? nbList : []).forEach(function (n) { if (n && n.qid) nbMap[n.qid] = n; });
    function activityTs(qid) {
      const n = nbMap[qid];
      if (n) return Number(n.updatedAt || n.createdAt) || 0;
      try { if (typeof progressMap !== 'undefined' && progressMap[qid]) return Number(progressMap[qid].lastReviewAt) || 0; } catch (e) {}
      return 0;
    }
    if (opts.timeDays && Number(opts.timeDays) > 0) {
      const minTs = Date.now() - Number(opts.timeDays) * 86400000;
      questionsToPrint = questionsToPrint.filter(function (q) { return activityTs(q.id) >= minTs; });
    }
    if (opts.order === 'levelAsc') questionsToPrint.sort(function (a, b) { return (Number(a.level) || 0) - (Number(b.level) || 0); });
    else if (opts.order === 'levelDesc') questionsToPrint.sort(function (a, b) { return (Number(b.level) || 0) - (Number(a.level) || 0); });
    else if (opts.order === 'newest') questionsToPrint.sort(function (a, b) { return activityTs(b.id) - activityTs(a.id); });
    const cards = [];
    if (opts.formulaCards && typeof notes !== 'undefined') {
      notes.forEach(function (n) {
        if (!n || !/口袋卡/.test(n.title || '')) return;
        if (opts.onlyChapters && chapters.length && chapters.indexOf(n.chapter) < 0) return;
        if (Array.isArray(opts.cardIds) && opts.cardIds.length && opts.cardIds.indexOf(n.id) < 0) return;
        cards.push(n);
      });
    }
    let html = '<div class="study-print-doc"><h1>' + (opts.onlyFormula ? '公式口袋卡' : '错题小卷') + '</h1><div class="study-print-meta">生成时间：' + v2Esc(new Date().toLocaleString()) + ' · 范围：' + (opts.onlyChapters && chapters.length ? v2Esc(chapters.join('、')) : (opts.onlyKps && kps.length ? '知识点：' + v2Esc(kps.join('、')) : '全部范围')) + '</div>';
    const orderText = { original: '原错题顺序', levelAsc: '由易到难', levelDesc: '由难到易', newest: '最近加入优先' };
    const timeText = opts.timeDays ? ('最近 ' + opts.timeDays + ' 天内') : '全部时间';
    html += '<div class="study-print-meta">题目顺序：' + v2Esc(orderText[opts.order] || '原错题顺序') + ' · 时间范围：' + v2Esc(timeText) + ' · 每页 ' + v2Esc(String(Math.max(1, Number(opts.perPage) || 4))) + ' 题</div>';
    let answerHtml = '';
    if (!opts.onlyFormula) {
      html += '<div class="study-print-section-head"><h2>题目复习</h2><span>共 ' + v2Esc(String(questionsToPrint.length)) + ' 道</span></div>';
      if (!questionsToPrint.length) html += '<p>当前范围内没有错题/收藏。</p>';
      const qSections = [];
      questionsToPrint.forEach(function (q, i) {
        let sec = '<section class="study-print-q"><h3>' + (i + 1) + '. ' + v2Esc(q.title) + '</h3><div class="study-print-meta">' + v2Esc(q.chapter) + ' · ' + v2Esc(q.type) + ' · Lv.' + v2Esc(q.level || '') + '</div>' +
          '<div class="study-print-body">' + (q.isUpload ? (q.question_html || '') : (q.type === '选择题' ? (typeof choiceOptionsHtml === 'function' ? choiceOptionsHtml(q) : (q.question_html || '')) : (q.question_html || ''))) + '</div>';
        if (opts.blankSpace) sec += '<div class="study-print-lines">' + Array(6).join('<div></div>') + '</div>';
        const ansInner = '<strong>答案：</strong>' + (q.answer_html || v2Esc(q.answer || '')) + (opts.analysis ? '<div class="study-print-analysis"><strong>解析：</strong>' + (q.analysis_html || v2Esc(q.analysis || '')) + '</div>' : '');
        if (opts.answers && !opts.answersSeparate) sec += '<div class="study-print-answer">' + ansInner + '</div>';
        if (opts.answers && opts.answersSeparate) answerHtml += '<div class="study-print-ans-item"><h3>' + (i + 1) + '. ' + v2Esc(q.title) + '</h3><div class="study-print-answer">' + ansInner + '</div></div>';
        sec += '</section>';
        qSections.push(sec);
      });
      const perPage = Math.max(1, Math.min(12, Number(opts.perPage) || 4));
      for (let i = 0; i < qSections.length; i += perPage) {
        html += '<div class="study-print-page">' + qSections.slice(i, i + perPage).join('') + '</div>';
      }
      if (opts.answers && opts.answersSeparate && answerHtml) html += '<div class="study-print-answer-page"><h2>参考答案与解析</h2>' + answerHtml + '</div>';
    }
    if (opts.formulaCards && cards.length) {
      html += '<div class="study-print-card-page"><h2>公式口袋卡</h2><div class="study-print-cards-grid">';
      cards.forEach(function (n) {
        html += '<section class="study-print-card"><h3>' + v2Esc(n.title || n.id) + '</h3><div>' + (n.body_html || v2Esc(n.summary || '')) + '</div></section>';
      });
      html += '</div></div>';
    }
    html += '</div>';
    return html;
  }
  function openPrintDialog() {
    const allChapters = [];
    (typeof questions !== 'undefined' ? questions : []).forEach(function (q) { if (q.chapter && allChapters.indexOf(q.chapter) < 0) allChapters.push(q.chapter); });
    const kpMap = {};
    (typeof questions !== 'undefined' ? questions : []).forEach(function (q) {
      const isW = (typeof isWrong === 'function' && isWrong(q.id)) || (typeof wrongSet !== 'undefined' && wrongSet.indexOf(q.id) >= 0);
      const isF = typeof favSet !== 'undefined' && favSet.indexOf(q.id) >= 0;
      if (!(isW || isF) || !Array.isArray(q.kps)) return;
      q.kps.forEach(function (k) { kpMap[k] = (typeof noteTitle === 'function' && noteTitle(k)) || k; });
    });
    const allKps = Object.keys(kpMap);
    const allCards = (typeof notes !== 'undefined' && Array.isArray(notes) ? notes : []).filter(function (n) { return n && /口袋卡/.test(n.title || ''); });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('gaoshu_study_print_opts_v2') || '{}'); } catch (e) {}
    const modal = v2Modal(
      '<div class="study-print-scroll">' +
      '<div class="study-v2-kicker">打印中心</div>' +
      '<h3>打印错题小卷 / 公式卡</h3>' +
      '<p class="study-v2-desc">建议使用浏览器“打印 → 另存为 PDF”。默认优先输出 PDF。</p>' +
      '<div class="study-print-options">' +
        '<label><input type="radio" name="study-print-scope" value="all" checked> 全部错题范围</label>' +
        '<label><input type="radio" name="study-print-scope" value="chapters"> 按章节勾选（期末范围可自行勾选）</label>' +
        (allKps.length ? '<label><input type="radio" name="study-print-scope" value="kps"> 按知识点勾选</label>' : '') +
      '</div>' +
      '<div class="study-print-chapters">' + allChapters.map(function (ch) { return '<label><input type="checkbox" value="' + v2Esc(ch) + '"> ' + v2Esc(ch) + '</label>'; }).join('') + '</div>' +
      (allKps.length ? '<div class="study-print-kps">' + allKps.map(function (k) { return '<label><input type="checkbox" value="' + v2Esc(k) + '"> ' + v2Esc(kpMap[k]) + '</label>'; }).join('') + '</div>' : '') +
      '<div class="study-print-row">' +
        '<label>时间范围 <select class="study-v2-select" id="study-print-time"><option value="0">全部时间</option><option value="7">最近 7 天</option><option value="30">最近 30 天</option></select></label>' +
        '<label>题目顺序 <select class="study-v2-select" id="study-print-order"><option value="original">原错题顺序</option><option value="levelAsc">由易到难</option><option value="levelDesc">由难到易</option><option value="newest">最近加入优先</option></select></label>' +
        '<label>每页题数 <select class="study-v2-select" id="study-print-perpage"><option value="2">2 题/页</option><option value="4" selected>4 题/页</option><option value="6">6 题/页</option><option value="8">8 题/页</option></select></label>' +
      '</div>' +
      (allCards.length ? '<div class="study-print-card-picks"><div class="study-print-card-picks-title">选择要打印的公式卡（不勾选则打印全部）：</div>' + allCards.map(function (n) { return '<label><input type="checkbox" value="' + v2Esc(n.id) + '"> ' + v2Esc(n.title || n.id) + '</label>'; }).join('') + '</div>' : '') +
      '<div class="study-print-checks">' +
        '<label><input type="checkbox" id="study-print-blank" checked> 留答题空白</label>' +
        '<label><input type="checkbox" id="study-print-answers" checked> 附带答案</label>' +
        '<label><input type="checkbox" id="study-print-analysis" checked> 附带解析</label>' +
        '<label><input type="checkbox" id="study-print-separate"> 答案单独成页</label>' +
        '<label><input type="checkbox" id="study-print-cards" checked> 附带公式口袋卡</label>' +
        '<label><input type="checkbox" id="study-print-formula-only"> 只打印公式口袋卡</label>' +
      '</div>' +
      '</div>' +
      '<div class="study-v2-actions study-print-actions"><button type="button" class="btn" data-study-v2-dismiss>取消</button><button type="button" class="btn btn-primary" id="study-print-go">打印 / 保存 PDF</button></div>',
      'study-print-modal'
    );
    // 记住上次打印选项
    if (saved.scope) {
      const sr = modal.querySelector('input[name="study-print-scope"][value="' + saved.scope + '"]');
      if (sr) sr.checked = true;
    }
    ['blank', 'answers', 'analysis', 'separate', 'cards', 'formula-only'].forEach(function (k) {
      const el = modal.querySelector('#study-print-' + k);
      if (el && typeof saved[k] === 'boolean') el.checked = saved[k];
    });
    if (saved.time && modal.querySelector('#study-print-time')) modal.querySelector('#study-print-time').value = String(saved.time);
    if (saved.order && modal.querySelector('#study-print-order')) modal.querySelector('#study-print-order').value = saved.order;
    if (saved.perPage && modal.querySelector('#study-print-perpage')) modal.querySelector('#study-print-perpage').value = String(saved.perPage);
    if (Array.isArray(saved.cardIds) && allCards.length) {
      modal.querySelectorAll('.study-print-card-picks input').forEach(function (x) { x.checked = false; });
      saved.cardIds.forEach(function (id) {
        modal.querySelectorAll('.study-print-card-picks input').forEach(function (x) { if (x.value === id) x.checked = true; });
      });
    }
    (saved.chapters || []).forEach(function (ch) {
      const el = modal.querySelector('.study-print-chapters input[value="' + ch.replace(/"/g, '\\"') + '"]');
      if (el) el.checked = true;
    });
    (saved.kps || []).forEach(function (k) {
      const el = modal.querySelector('.study-print-kps input[value="' + k.replace(/"/g, '\\"') + '"]');
      if (el) el.checked = true;
    });
    modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('.study-v2-close').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('#study-print-go').addEventListener('click', async function () {
      const scope = modal.querySelector('input[name="study-print-scope"]:checked').value;
      const chapters = scope === 'chapters' ? Array.from(modal.querySelectorAll('.study-print-chapters input:checked')).map(function (x) { return x.value; }) : [];
      const kps = scope === 'kps' ? Array.from(modal.querySelectorAll('.study-print-kps input:checked')).map(function (x) { return x.value; }) : [];
      if (scope === 'chapters' && !chapters.length) { v2Toast('请至少勾选一个章节'); return; }
      if (scope === 'kps' && !kps.length) { v2Toast('请至少勾选一个知识点'); return; }
      const onlyFormula = modal.querySelector('#study-print-formula-only').checked;
      const cardIds = Array.from(modal.querySelectorAll('.study-print-card-picks input:checked')).map(function (x) { return x.value; });
      const opts = {
        onlyChapters: scope === 'chapters', chapters: chapters,
        onlyKps: scope === 'kps', kps: kps,
        blankSpace: modal.querySelector('#study-print-blank').checked,
        answers: modal.querySelector('#study-print-answers').checked,
        analysis: modal.querySelector('#study-print-analysis').checked,
        answersSeparate: modal.querySelector('#study-print-separate').checked,
        formulaCards: modal.querySelector('#study-print-cards').checked || onlyFormula,
        onlyFormula: onlyFormula,
        timeDays: Number(modal.querySelector('#study-print-time').value) || 0,
        order: modal.querySelector('#study-print-order').value || 'original',
        perPage: Number(modal.querySelector('#study-print-perpage').value) || 4,
        cardIds: cardIds
      };
      try {
        localStorage.setItem('gaoshu_study_print_opts_v2', JSON.stringify({
          scope: scope, chapters: chapters, kps: kps,
          blank: opts.blankSpace, answers: opts.answers, analysis: opts.analysis,
          separate: opts.answersSeparate, cards: modal.querySelector('#study-print-cards').checked, 'formula-only': onlyFormula,
          time: opts.timeDays, order: opts.order, perPage: opts.perPage, cardIds: cardIds
        }));
      } catch (e) {}
      if (typeof ensureAnswersLoaded === 'function') { try { await ensureAnswersLoaded(); } catch (e) {} }
      if (opts.formulaCards && typeof ensureNotesBodyLoaded === 'function') { try { await ensureNotesBodyLoaded(); } catch (e) {} }
      document.querySelectorAll('.study-print-area').forEach(function (x) { x.remove(); });
      const area = document.createElement('div');
      area.className = 'study-print-area';
      area.innerHTML = buildPrintHtml(opts);
      document.body.appendChild(area);
      modal.remove(); document.body.classList.remove('study-v2-modal-open');
      if (typeof typesetMath === 'function') typesetMath(area);
      window.setTimeout(function () { window.print(); }, 150);
    });
    return modal;
  }

  /* ---------- 备份工具：轻量 JSON / 完整 ZIP / 导入预览 ---------- */
  function v2DownloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }
  function v2DateStr() {
    const d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  }
  function v2CollectExtras() {
    return {
      onboardingSeen: onboardingSeen(),
      reports: v2StorageGet(REPORT_KEY, []),
      askDrafts: v2StorageGet(ASK_KEY, []),
      font: localStorage.getItem(FONT_KEY) || '',
      printOpts: v2StorageGet('gaoshu_study_print_opts_v2', {}),
      layer: localStorage.getItem(LAYER_KEY) || '',
      theme: v2StorageGet('gaoshu_theme_prefs_v1', null)
    };
  }
  function v2ApplyExtras(extras, overwrite) {
    if (!extras || typeof extras !== 'object') return;
    function mergeList(key, incoming) {
      if (!Array.isArray(incoming) || !incoming.length) return;
      if (overwrite) { v2StorageSet(key, incoming.slice(-100)); return; }
      const cur = v2StorageGet(key, []);
      const seen = {};
      (Array.isArray(cur) ? cur : []).forEach(function (x) { seen[JSON.stringify(x)] = true; });
      incoming.forEach(function (x) { const k = JSON.stringify(x); if (!seen[k]) { cur.push(x); seen[k] = true; } });
      v2StorageSet(key, cur.slice(-100));
    }
    try {
      if (overwrite) {
        if (extras.onboardingSeen) localStorage.setItem(ONBOARD_KEY, '1');
        else localStorage.removeItem(ONBOARD_KEY);
        v2StorageSet(REPORT_KEY, Array.isArray(extras.reports) ? extras.reports.slice(-100) : []);
        v2StorageSet(ASK_KEY, Array.isArray(extras.askDrafts) ? extras.askDrafts.slice(-100) : []);
        if (extras.font) localStorage.setItem(FONT_KEY, extras.font); else localStorage.removeItem(FONT_KEY);
        if (extras.layer) localStorage.setItem(LAYER_KEY, extras.layer); else localStorage.removeItem(LAYER_KEY);
        if (extras.printOpts && Object.keys(extras.printOpts).length) v2StorageSet('gaoshu_study_print_opts_v2', extras.printOpts);
        else localStorage.removeItem('gaoshu_study_print_opts_v2');
        if (extras.theme) v2StorageSet('gaoshu_theme_prefs_v1', extras.theme); else localStorage.removeItem('gaoshu_theme_prefs_v1');
        return;
      }
      if (extras.onboardingSeen) localStorage.setItem(ONBOARD_KEY, '1');
      mergeList(REPORT_KEY, extras.reports);
      mergeList(ASK_KEY, extras.askDrafts);
      if (extras.font) { localStorage.setItem(FONT_KEY, extras.font); }
      if (extras.layer) { localStorage.setItem(LAYER_KEY, extras.layer); }
      if (extras.printOpts && Object.keys(extras.printOpts).length) v2StorageSet('gaoshu_study_print_opts_v2', overwrite ? extras.printOpts : Object.assign({}, v2StorageGet('gaoshu_study_print_opts_v2', {}), extras.printOpts));
      if (extras.theme) v2StorageSet('gaoshu_theme_prefs_v1', overwrite ? extras.theme : Object.assign({}, v2StorageGet('gaoshu_theme_prefs_v1', {}), extras.theme));
    } catch (e) {}
  }
  function v2MapDeep(v, fn) {
    if (typeof v === 'string') return fn(v);
    if (Array.isArray(v)) return v.map(function (x) { return v2MapDeep(x, fn); });
    if (v && typeof v === 'object') {
      const out = {};
      Object.keys(v).forEach(function (k) { out[k] = v2MapDeep(v[k], fn); });
      return out;
    }
    return v;
  }
  function v2IsDataImage(s) { return typeof s === 'string' && /^data:image\//i.test(s); }
  function v2DataUrlToBytes(url) {
    const m = /^data:([^;,]+)?;base64,(.*)$/i.exec(url);
    if (!m) return null;
    try {
      const bin = atob(m[2]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { mime: m[1] || 'image/png', bytes: bytes };
    } catch (e) { return null; }
  }
  function v2BytesToDataUrl(bytes, mime) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    return 'data:' + (mime || 'image/png') + ';base64,' + btoa(bin);
  }
  function v2ExtFromMime(mime) {
    const m = String(mime || '').toLowerCase();
    if (m.indexOf('jpeg') >= 0 || m.indexOf('jpg') >= 0) return 'jpg';
    if (m.indexOf('webp') >= 0) return 'webp';
    if (m.indexOf('gif') >= 0) return 'gif';
    if (m.indexOf('svg') >= 0) return 'svg';
    return 'png';
  }
  function v2MimeFromName(name) {
    if (/\.jpg$/i.test(name)) return 'image/jpeg';
    if (/\.webp$/i.test(name)) return 'image/webp';
    if (/\.gif$/i.test(name)) return 'image/gif';
    if (/\.svg$/i.test(name)) return 'image/svg+xml';
    return 'image/png';
  }
  function v2CountDataImages(v) {
    let n = 0;
    (function walk(x) {
      if (v2IsDataImage(x)) n++;
      else if (Array.isArray(x)) x.forEach(walk);
      else if (x && typeof x === 'object') Object.keys(x).forEach(function (k) { walk(x[k]); });
    })(v);
    return n;
  }
  function v2Crc32(u8) {
    if (!v2Crc32.table) {
      const table = [];
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c >>> 0;
      }
      v2Crc32.table = table;
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) crc = v2Crc32.table[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function v2MakeZip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const centrals = [];
    let offset = 0;
    const now = new Date();
    const dosTime = ((now.getHours() & 31) << 11) | ((now.getMinutes() & 63) << 5) | ((Math.floor(now.getSeconds() / 2)) & 31);
    const dosDate = (((now.getFullYear() - 1980) & 127) << 9) | (((now.getMonth() + 1) & 15) << 5) | (now.getDate() & 31);
    files.forEach(function (f) {
      const name = enc.encode(f.name);
      const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data || []);
      const crc = v2Crc32(data);
      const local = new Uint8Array(30 + name.length);
      const dv = new DataView(local.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true);
      dv.setUint16(8, 0, true); dv.setUint16(10, dosTime, true); dv.setUint16(12, dosDate, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, data.length, true); dv.setUint32(22, data.length, true);
      dv.setUint16(26, name.length, true); dv.setUint16(28, 0, true);
      local.set(name, 30);
      parts.push(local, data);
      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint16(12, dosTime, true); cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
      central.set(name, 46);
      centrals.push(central);
      offset += local.length + data.length;
    });
    const centralSize = centrals.reduce(function (s, c) { return s + c.length; }, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
    return new Blob(parts.concat(centrals, [eocd]), { type: 'application/zip' });
  }
  function v2Unzip(buf) {
    const u8 = new Uint8Array(buf);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('不是有效的 ZIP 文件');
    const count = dv.getUint16(eocd + 10, true);
    const cdOffset = dv.getUint32(eocd + 16, true);
    let p = cdOffset;
    const map = new Map();
    const dec = new TextDecoder();
    for (let i = 0; i < count; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP 目录损坏');
      const method = dv.getUint16(p + 10, true);
      const compSize = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true);
      const extraLen = dv.getUint16(p + 30, true);
      const commentLen = dv.getUint16(p + 32, true);
      const localOff = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      if (method !== 0) throw new Error('仅支持未压缩的 ZIP 备份');
      if (dv.getUint32(localOff, true) !== 0x04034b50) throw new Error('ZIP 文件头损坏');
      const lnLen = dv.getUint16(localOff + 26, true);
      const leLen = dv.getUint16(localOff + 28, true);
      const start = localOff + 30 + lnLen + leLen;
      map.set(name, u8.subarray(start, start + compSize));
    }
    return map;
  }
  async function v2BuildBackupPayload() {
    if (typeof STORAGE === 'undefined' || !STORAGE.exportAll) throw new Error('当前环境不支持备份导出');
    const payload = await STORAGE.exportAll();
    payload.data = payload.data || {};
    payload.data.extras = v2CollectExtras();
    return payload;
  }
  function v2BackupSummary(data) {
    const d = data || {};
    return [
      ['错题', Array.isArray(d.wrongSet) ? d.wrongSet.length : 0],
      ['收藏', Array.isArray(d.favorites) ? d.favorites.length : 0],
      ['我的笔记', d.notes && typeof d.notes === 'object' ? Object.keys(d.notes).length : 0],
      ['电子错题本', Array.isArray(d.notebook) ? d.notebook.length : 0],
      ['考试记录', Array.isArray(d.examHistory) ? d.examHistory.length : 0],
      ['上传题', Array.isArray(d.uploads) ? d.uploads.length : 0],
      ['纸质笔记', Array.isArray(d.paperNotes) ? d.paperNotes.length : 0],
      ['内嵌图片', v2CountDataImages(d)]
    ];
  }
  async function v2ExportBackup(kind) {
    const payload = await v2BuildBackupPayload();
    const stamp = v2DateStr();
    if (kind === 'zip') {
      const imgFiles = [];
      let seq = 0;
      const stripped = v2MapDeep(payload, function (s) {
        if (!v2IsDataImage(s)) return s;
        const parsed = v2DataUrlToBytes(s);
        if (!parsed) return '';
        const ext = v2ExtFromMime(parsed.mime);
        const name = 'images/img-' + String(++seq).padStart(4, '0') + '.' + ext;
        imgFiles.push({ name: name, data: parsed.bytes });
        return 'zipimg:' + name;
      });
      const manifest = new TextEncoder().encode(JSON.stringify({
        ...stripped, backupFormat: 'study-v2-zip', imagePrefix: 'zipimg:'
      }, null, 2));
      const files = [{ name: 'backup.json', data: manifest }].concat(imgFiles);
      v2DownloadBlob(v2MakeZip(files), '高数学习数据-完整-' + stamp + '.zip');
      return { kind: 'zip', images: imgFiles.length };
    }
    const light = v2MapDeep(payload, function (s) { return v2IsDataImage(s) ? '' : s; });
    v2DownloadBlob(new Blob([JSON.stringify(light, null, 2)], { type: 'application/json' }), '高数学习数据-轻量-' + stamp + '.json');
    return { kind: 'json', images: 0 };
  }
  async function v2ParseImportFile(file) {
    const buf = await file.arrayBuffer();
    const head = new Uint8Array(buf, 0, Math.min(4, buf.byteLength));
    let payload = null;
    let zipImages = 0;
    if (head.length >= 4 && head[0] === 0x50 && head[1] === 0x4B) {
      const map = v2Unzip(buf);
      const jsonBytes = map.get('backup.json');
      if (!jsonBytes) throw new Error('ZIP 中缺少 backup.json');
      payload = JSON.parse(new TextDecoder().decode(jsonBytes));
      zipImages = Array.from(map.keys()).filter(function (k) { return k.indexOf('images/') === 0; }).length;
      payload = v2MapDeep(payload, function (s) {
        if (s.indexOf('zipimg:') !== 0) return s;
        const bytes = map.get(s.slice(7));
        if (!bytes) return '';
        return v2BytesToDataUrl(bytes, v2MimeFromName(s));
      });
    } else {
      const text = new TextDecoder().decode(new Uint8Array(buf));
      payload = JSON.parse(text);
    }
    if (!payload || payload.kind !== 'full-backup' || !payload.data || typeof payload.data !== 'object') {
      throw new Error('这不是完整的 V2 学习数据备份（需要 full-backup 格式）');
    }
    return { payload: payload, zipImages: zipImages };
  }
  function v2ShowImportPreview(parsed) {
    const payload = parsed.payload, data = payload.data;
    const when = payload.exportedAt ? new Date(payload.exportedAt).toLocaleString() : '未记录';
    const rows = v2BackupSummary(data).map(function (r) {
      return '<div class="study-import-row"><span>' + v2Esc(r[0]) + '</span><b>' + v2Esc(String(r[1])) + '</b></div>';
    }).join('');
    const modal = v2Modal(
      '<div class="study-v2-kicker">导入备份</div>' +
      '<h3>先确认将导入的数据</h3>' +
      '<p class="study-v2-desc">导出时间：' + v2Esc(when) + ' ｜ 文件包含 ' + v2Esc(String(parsed.zipImages || 0)) + ' 张图片文件</p>' +
      '<div class="study-import-preview">' + rows + '</div>' +
      '<div class="study-import-mode">' +
        '<label><input type="radio" name="study-import-mode" value="merge" checked> <b>合并导入</b><small>保留当前数据，按较新的记录覆盖，收藏/错题取并集；重复图片只保留一份。</small></label>' +
        '<label><input type="radio" name="study-import-mode" value="overwrite"> <b>覆盖导入</b><small>先自动导出当前备份，再用这份备份替换全部学习数据。</small></label>' +
      '</div>' +
      '<div class="study-v2-actions"><button type="button" class="btn" data-study-v2-dismiss>取消</button><button type="button" class="btn btn-primary" id="study-import-confirm">确认导入</button></div>',
      'study-import-modal'
    );
    modal.querySelector('[data-study-v2-dismiss]').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    modal.querySelector('.study-v2-close').addEventListener('click', function () { modal.remove(); document.body.classList.remove('study-v2-modal-open'); });
    const okBtn = modal.querySelector('#study-import-confirm');
    okBtn.addEventListener('click', async function () {
      const mode = modal.querySelector('input[name="study-import-mode"]:checked').value;
      okBtn.disabled = true; okBtn.textContent = '导入中…';
      try {
        if (mode === 'overwrite') {
          await v2ExportBackup('json');
          const cleared = await STORAGE.clearAll();
          if (cleared && cleared.ok === false) throw new Error('清空当前数据失败');
          try {
            if (typeof uploadsLoaded !== 'undefined') uploadsLoaded = false;
            if (typeof uploadsLoadPromise !== 'undefined') uploadsLoadPromise = null;
            if (typeof uploadItems !== 'undefined' && Array.isArray(uploadItems)) uploadItems = [];
          } catch (e) {}
          try { if (typeof reloadLearningState === 'function') reloadLearningState(); } catch (e) {}
          v2ApplyExtras(data.extras, true);
        } else {
          v2ApplyExtras(data.extras, false);
        }
        if (typeof applyImportedData === 'function') await applyImportedData(data, 'all');
        else throw new Error('当前页面未加载数据导入模块');
        if (typeof reloadLearningState === 'function') reloadLearningState();
        try { if (typeof applyTheme === 'function') applyTheme(); } catch (e) {}
        try {
          const savedFont = localStorage.getItem(FONT_KEY) || '';
          document.body.classList.remove('study-font-sm', 'study-font-lg', 'study-font-xl');
          if (savedFont === 'sm' || savedFont === 'lg' || savedFont === 'xl') document.body.classList.add('study-font-' + savedFont);
        } catch (e) {}
        modal.remove(); document.body.classList.remove('study-v2-modal-open');
        v2Toast(mode === 'overwrite' ? '覆盖导入完成' : '合并导入完成');
        if (typeof render === 'function') { try { render(); } catch (e) {} }
      } catch (err) {
        okBtn.disabled = false; okBtn.textContent = '确认导入';
        alert('导入失败：' + (err && err.message ? err.message : '未知错误'));
      }
    });
  }

  /* ---------- 备份中心增强 ---------- */
  function injectBackupCenter() {
    // 数据管理页异步加载，等导出按钮出现后再插入，避免被后续 innerHTML 覆盖
    if (!document.getElementById('data-page-export-all')) {
      if (document.querySelector('.data-page')) {
        clearTimeout(window.__studyBackupTimer);
        window.__studyBackupTimer = setTimeout(injectBackupCenter, 200);
      }
      return;
    }
    const host = document.getElementById('app');
    if (!host || host.querySelector('.study-backup-center')) return;
    const first = host.firstElementChild;
    if (!first) return;
    const box = document.createElement('section');
    box.className = 'study-backup-center';
    box.innerHTML = '<div><strong>学习数据完整备份中心</strong><span>支持轻量 JSON、含图片的完整 ZIP、导入前预览，以及合并 / 覆盖两种导入方式。</span></div>' +
      '<div class="study-backup-meta" id="study-backup-meta"></div>' +
      '<div class="study-backup-actions">' +
        '<button type="button" class="btn" id="study-backup-export-light">导出轻量 JSON</button>' +
        '<button type="button" class="btn btn-primary" id="study-backup-export">导出完整 ZIP（含图片）</button>' +
        '<button type="button" class="btn" id="study-backup-import">导入备份（先预览）</button>' +
        '<input type="file" id="study-backup-file" accept="application/json,.json,application/zip,.zip" hidden>' +
      '</div>';
    if (first.className && /hero|detail|data-page/.test(first.className)) first.insertAdjacentElement('afterend', box);
    else host.insertBefore(box, first);
    const meta = box.querySelector('#study-backup-meta');
    if (meta) {
      let wrongN = 0, favN = 0, noteN = 0, nbN = 0, examN = 0;
      try { wrongN = (typeof wrongSet !== 'undefined' && wrongSet.length) || 0; } catch (e) {}
      try { favN = (typeof favSet !== 'undefined' && favSet.length) || 0; } catch (e) {}
      try { noteN = Object.keys(v2StorageGet('gaoshu_user_notes_v2', {}) || {}).length; } catch (e) {}
      try { nbN = v2StorageGet('gaoshu_notebook_v2', []).length; } catch (e) {}
      try { examN = v2StorageGet('gaoshu_exam_history_v2', []).length; } catch (e) {}
      const last = localStorage.getItem('gaoshu_study_last_backup_v2') || '尚未导出';
      meta.textContent = '当前本机：错题 ' + wrongN + ' · 收藏 ' + favN + ' · 我的笔记 ' + noteN + ' · 电子错题本 ' + nbN + ' · 考试记录 ' + examN + ' ｜ 上次导出：' + last;
    }
    function rememberExport(tag) {
      const line = new Date().toLocaleString() + '（' + tag + '）';
      try { localStorage.setItem('gaoshu_study_last_backup_v2', line); } catch (e) {}
      if (meta) meta.textContent = meta.textContent.replace(/上次导出：.*$/, '上次导出：' + line);
    }
    box.querySelector('#study-backup-export').addEventListener('click', async function () {
      try { await v2ExportBackup('zip'); rememberExport('完整 ZIP'); v2Toast('完整 ZIP 备份已导出'); }
      catch (err) { alert('导出失败：' + (err && err.message ? err.message : '未知错误')); }
    });
    box.querySelector('#study-backup-export-light').addEventListener('click', async function () {
      try { await v2ExportBackup('json'); rememberExport('轻量 JSON'); v2Toast('轻量 JSON 备份已导出'); }
      catch (err) { alert('导出失败：' + (err && err.message ? err.message : '未知错误')); }
    });
    box.querySelector('#study-backup-import').addEventListener('click', function () { box.querySelector('#study-backup-file').click(); });
    box.querySelector('#study-backup-file').addEventListener('change', async function (e) {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        const parsed = await v2ParseImportFile(f);
        v2ShowImportPreview(parsed);
      } catch (err) {
        alert('读取备份失败：' + (err && err.message ? err.message : '未知错误'));
      }
    });
  }

  /* ---------- 移动端底部工具栏 ---------- */
  function injectMobileBar() {
    if (document.getElementById('study-mobile-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'study-mobile-bar';
    bar.className = 'study-mobile-bar';
    bar.innerHTML = '<button type="button" data-study-mobile="nav">目录</button><button type="button" data-study-mobile="filter">筛选</button><button type="button" data-study-mobile="top">回顶部</button><button type="button" data-study-mobile="font-sm">A-</button><button type="button" data-study-mobile="font-lg">A+</button>';
    document.body.appendChild(bar);
    const saved = localStorage.getItem(FONT_KEY);
    if (saved === 'sm' || saved === 'lg' || saved === 'xl') document.body.classList.add('study-font-' + saved);
  }
  function updateMobileActions(route) {
    let holder = document.getElementById('study-mobile-actions');
    const r = route || (typeof parseRoute === 'function' ? parseRoute() : { name: '' });
    let qid = '';
    if (r && r.name === 'question') {
      const card = document.querySelector('.q-card[id^="q-"]');
      if (card) qid = card.id.slice(2);
      if (!qid) {
        const sm = document.querySelector('[data-study-similar]');
        if (sm) qid = sm.getAttribute('data-study-similar');
      }
    }
    if (!qid) { if (holder) holder.remove(); document.body.classList.remove('study-has-mobile-actions'); return; }
    document.body.classList.add('study-has-mobile-actions');
    if (!holder) {
      holder = document.createElement('div');
      holder.id = 'study-mobile-actions';
      holder.className = 'study-mobile-actions';
      document.body.appendChild(holder);
    }
    const faved = typeof isFav === 'function' ? isFav(qid) : false;
    const wrong = typeof isWrong === 'function' ? isWrong(qid) : false;
    holder.innerHTML = '<button type="button" data-study-mobile-act="fav" data-mqid="' + v2Esc(qid) + '">' + (faved ? '★ 已收藏' : '☆ 收藏') + '</button>' +
      '<button type="button" data-study-mobile-act="wrong" data-mqid="' + v2Esc(qid) + '">' + (wrong ? '✓ 已收错题' : '+ 收进错题') + '</button>' +
      '<button type="button" data-study-mobile-act="next" data-mqid="' + v2Esc(qid) + '">下一题 →</button>';
  }
  const AI_VARIANT_KEY = 'gaoshu_ai_variant_config_v1';
  function initAiVariantPlaceholder() {
    let cfg = v2StorageGet(AI_VARIANT_KEY, {});
    if (!cfg || typeof cfg !== 'object') cfg = {};
    cfg.ai_variant_enabled = false;
    cfg.schema_version = 1;
    v2StorageSet(AI_VARIANT_KEY, cfg);
    window.STUDY_AI_VARIANT_SCHEMA = {
      id: '', source_qid: '', rule: '', knowledge: [], difficulty: '',
      content: '', answer: '', explanation: '', source: 'ai', status: 'ai-draft', createdAt: 0
    };
  }

  /* ---------- 题目元数据（来源/真题/频率/建议用时） ---------- */
  function injectQuestionMeta(card, qid) {
    if (!card || !qid || card.querySelector('.study-meta-strip')) return;
    const q = typeof qById !== 'undefined' ? qById[qid] : null;
    if (!q) return;
    const source = q.source || q.source_note || q.book || '未标注';
    const realRaw = (q.isReal !== undefined ? q.isReal : (q.is_real !== undefined ? q.is_real : q.real));
    const real = realRaw === true ? '是' : (realRaw === false ? '否' : '未标注');
    const freq = q.examFreq || q.frequency || q.exam_frequency || q.freq || q.heat || '未标注';
    const time = q.suggestTime || q.suggest_time || q.duration || q.timeSpend || q.time_spend || '未标注';
    const strip = document.createElement('div');
    strip.className = 'study-meta-strip';
    strip.setAttribute('aria-label', '题目元数据');
    strip.innerHTML = '<span><b>来源</b>' + v2Esc(source) + '</span>' +
      '<span><b>是否真题</b>' + v2Esc(real) + '</span>' +
      '<span><b>考试频率</b>' + v2Esc(freq) + '</span>' +
      '<span><b>建议用时</b>' + v2Esc(time) + '</span>';
    const body = card.querySelector('.q-body');
    if (body) body.insertAdjacentElement('beforebegin', strip);
    else card.appendChild(strip);
  }

  /* ---------- 分层解析：精简版 / 完整版 ---------- */
  const LAYER_KEY = 'gaoshu_study_answer_layer_v2';
  function applyLayerMode(mode) {
    const host = document.getElementById('detail-plus');
    if (!host) return;
    const want = mode === 'basic' ? 'basic' : 'standard';
    const existing = host.querySelector('.plain-toggle-btn[data-plain-version="' + want + '"]');
    if (existing && !existing.classList.contains('is-active')) existing.click();
    host.querySelectorAll('.study-layer-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-layer-mode') === want);
    });
    try { localStorage.setItem(LAYER_KEY, want); } catch (e) {}
  }
  function initLayerBar() {
    const host = document.getElementById('detail-plus');
    if (!host) return;
    const plain = host.querySelector('.plus-plain-card');
    if (!plain) { setTimeout(initLayerBar, 250); return; }
    if (host.querySelector('.study-layer-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'study-layer-bar';
    bar.innerHTML = '<span>解析显示</span>' +
      '<button type="button" class="study-layer-btn" data-layer-mode="basic">精简版</button>' +
      '<button type="button" class="study-layer-btn" data-layer-mode="standard">完整版</button>' +
      '<small>默认展示核心结论与思路；完整版含详细步骤、易错点等</small>';
    plain.parentNode.insertBefore(bar, plain);
    const saved = localStorage.getItem(LAYER_KEY) || 'basic';
    applyLayerMode(saved);
    bar.addEventListener('click', function (e) {
      const b = e.target.closest('[data-layer-mode]');
      if (b) applyLayerMode(b.getAttribute('data-layer-mode'));
    });
  }

  /* ---------- 公式放大层 / 离线提示 ---------- */
  function openFormulaZoom(katexEl) {
    document.querySelectorAll('.study-formula-zoom').forEach(function (x) { x.remove(); });
    const overlay = document.createElement('div');
    overlay.className = 'study-formula-zoom';
    overlay.innerHTML = '<div class="study-formula-zoom-box"><button type="button" class="study-formula-zoom-close" aria-label="关闭">×</button><div class="study-formula-zoom-content"></div><small>双击公式或点击关闭返回</small></div>';
    overlay.querySelector('.study-formula-zoom-content').appendChild(katexEl.cloneNode(true));
    document.body.appendChild(overlay);
    function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    overlay.addEventListener('click', function (e) { if (e.target === overlay || e.target.closest('.study-formula-zoom-close')) close(); });
    document.addEventListener('keydown', onKey);
  }
  function initFormulaZoom() {
    if (window.__gaoshuFormulaZoomBound) return;
    window.__gaoshuFormulaZoomBound = true;
    let lastTap = 0;
    document.addEventListener('dblclick', function (e) {
      const k = e.target.closest('.katex-display .katex, .katex-display');
      if (!k) return;
      e.preventDefault();
      openFormulaZoom(k.closest('.katex-display') || k);
    });
    document.addEventListener('touchend', function (e) {
      const k = e.target.closest && e.target.closest('.katex-display .katex, .katex-display');
      if (!k) return;
      const now = Date.now();
      if (now - lastTap < 360) { e.preventDefault(); openFormulaZoom(k.closest('.katex-display') || k); }
      lastTap = now;
    }, { passive: false });
  }
  function initOfflineIndicator() {
    function update() {
      let bar = document.getElementById('study-offline-banner');
      if (navigator.onLine) { if (bar) bar.remove(); return; }
      if (!bar) {
        bar = document.createElement('div');
        bar.id = 'study-offline-banner';
        bar.className = 'study-offline-banner';
        bar.textContent = '当前离线：已显示浏览器缓存内容，恢复网络后可继续同步与提交。';
        document.body.appendChild(bar);
      }
    }
    if (!window.__gaoshuOfflineBound) {
      window.__gaoshuOfflineBound = true;
      window.addEventListener('online', update);
      window.addEventListener('offline', update);
    }
    update();
  }

  /* ---------- 页面增强入口 ---------- */
  function enhanceStudyV2(route) {
    if (window.__GAOSHU_STUDY_V2_PRINTING__) return;
    injectMobileBar();
    initAiVariantPlaceholder();
    if (!onboardingSeen()) showOnboarding(false);
    initFormulaZoom();
    initOfflineIndicator();
    const r = route || (typeof parseRoute === 'function' ? parseRoute() : { name: '' });
    const host = document.getElementById('app');
    if (!host) return;
    // 路由切换时清理遗留的 V2 弹窗，避免锁滚动
    document.querySelectorAll('.study-v2-modal, .study-similar-modal, .study-formula-zoom').forEach(function (x) { x.remove(); });
    document.body.classList.remove('study-v2-modal-open');
    // 所有题卡加“报错”入口
    host.querySelectorAll('.q-card').forEach(function (card) {
      const tools = card.querySelector('.q-head-tools');
      if (!tools) return;
      let qid = '';
      const cheat = card.querySelector('.cheat-btn[data-cheat-qid]');
      if (cheat) qid = cheat.getAttribute('data-cheat-qid');
      if (!qid) {
        const prog = card.querySelector('[data-progress-qid]');
        if (prog) qid = prog.getAttribute('data-progress-qid');
      }
      if (!qid) return;
      injectQuestionMeta(card, qid);
      if (card.querySelector('.study-report-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'study-report-btn';
      btn.setAttribute('data-study-report', qid);
      btn.title = '这道题有问题？点此报错';
      btn.textContent = '报错';
      tools.insertBefore(btn, tools.querySelector('.badges') || null);
    });
    // 题目详情页：提问 + 同类题 + AI 占位
    if (r.name === 'question') {
      const card = host.querySelector('.q-card');
      if (card && !card.querySelector('.study-question-tools')) {
        const qid = card.id && card.id.indexOf('q-') === 0 ? card.id.slice(2) : '';
        injectQuestionMeta(card, qid);
        const box = document.createElement('div');
        box.className = 'study-question-tools';
        box.innerHTML = '<button type="button" class="btn" data-study-ask="' + v2Esc(qid) + '">我要提问</button>' +
          '<button type="button" class="btn" data-study-similar="' + v2Esc(qid) + '"' + (shouldShowSimilar(qid) ? '' : ' hidden') + '>再来 2 道同类题</button>' +
          '<button type="button" class="btn" disabled title="当前版本尚未接入 AI 模型">AI 变式题（待接入模型）</button>';
        card.appendChild(box);
      }
      refreshSimilarButtons();
      initLayerBar();
    }
    updateMobileActions(r);
    // 笔记详情页：我要提问
    if (r.name === 'note') {
      const back = host.querySelector('.back-link');
      if (back && !host.querySelector('.study-note-ask-bar')) {
        const bar = document.createElement('div');
        bar.className = 'study-note-ask-bar';
        bar.innerHTML = '<button type="button" class="btn" data-study-ask="知识点笔记">我要提问</button>';
        back.insertAdjacentElement('afterend', bar);
      }
    }
    // 错题集/收藏页：打印按钮
    if (r.name === 'wrong' || r.name === 'favs' || r.name === 'wrongPractice') {
      if (!host.querySelector('.study-print-bar')) {
        const bar = document.createElement('div');
        bar.className = 'study-print-bar';
        bar.innerHTML = '<button type="button" class="btn btn-primary" data-study-print>打印错题小卷 / 公式卡</button>';
        const anchor = host.querySelector('.wrong-head') || host.querySelector('.hero') || host.querySelector('.page-head') || host.firstElementChild;
        if (anchor) anchor.insertAdjacentElement('afterend', bar); else host.prepend(bar);
      }
    }
    // 数据管理页：备份中心
    if (r.name === 'data') injectBackupCenter();
    // 使用说明页：重新查看新手引导
    if (r.name === 'about') {
      const cover = host.querySelector('.guide-cover');
      if (cover && !cover.querySelector('.study-onboard-again')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn study-onboard-again';
        btn.textContent = '重新查看新手引导';
        btn.addEventListener('click', function () { showOnboarding(true); });
        cover.appendChild(btn);
      }
    }
  }
  window.enhanceStudyV2 = enhanceStudyV2;

  // 全局事件：新功能按钮（使用 document 委托，不影响现有 #app 事件）
  document.addEventListener('click', function (e) {
    const ask = e.target.closest('[data-study-ask]');
    if (ask) {
      const ctx = ask.getAttribute('data-study-ask') || '';
      const titleEl = document.querySelector('.q-title, .note-title, .note-detail h1');
      let original = '';
      if (ctx && typeof qById !== 'undefined' && qById[ctx]) {
        const q = qById[ctx];
        original = q.title + '：' + v2PlainText(q.question || q.question_html || '');
      }
      openAskDialog((titleEl ? titleEl.textContent.trim() + ' · ' : '') + (ctx || '通用疑问'), original);
      return;
    }
    const report = e.target.closest('[data-study-report]');
    if (report) { openReportDialog(report.getAttribute('data-study-report')); return; }
    const similar = e.target.closest('[data-study-similar]');
    if (similar) { openSimilarDialog(similar.getAttribute('data-study-similar')); return; }
    const printBtn = e.target.closest('[data-study-print]');
    if (printBtn) { openPrintDialog(); return; }
    const mobAct = e.target.closest('[data-study-mobile-act]');
    if (mobAct) {
      const act = mobAct.getAttribute('data-study-mobile-act');
      const qid = mobAct.getAttribute('data-mqid') || '';
      if (act === 'fav' && qid && typeof toggleFav === 'function') toggleFav(qid);
      else if (act === 'wrong' && qid && typeof toggleWrong === 'function') toggleWrong(qid, { silent: true });
      else if (act === 'next' && qid && typeof questions !== 'undefined') {
        const idx = questions.findIndex(function (q) { return q && q.id === qid; });
        if (idx >= 0 && questions.length > 1) {
          const next = questions[(idx + 1) % questions.length];
          location.hash = '#/q/' + encodeURIComponent(next.id);
        }
      }
      setTimeout(function () { updateMobileActions(); refreshSimilarButtons(); }, 30);
      return;
    }
    const mob = e.target.closest('[data-study-mobile]');
    if (mob) {
      const kind = mob.getAttribute('data-study-mobile');
      if (kind === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      else if (kind === 'filter') {
        const target = document.querySelector('.toolbar');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (kind === 'nav') {
        document.body.classList.toggle('nav-open');
        if (typeof updateNavToggle === 'function') updateNavToggle();
      } else {
        const levels = ['sm', 'md', 'lg', 'xl'];
        const stored = localStorage.getItem(FONT_KEY) || 'md';
        let idx = levels.indexOf(stored);
        if (idx < 0) idx = 1;
        idx = Math.max(0, Math.min(levels.length - 1, idx + (kind === 'font-lg' ? 1 : -1)));
        const mode = levels[idx];
        document.body.classList.remove('study-font-sm', 'study-font-lg', 'study-font-xl');
        if (mode !== 'md') document.body.classList.add('study-font-' + mode);
        try { localStorage.setItem(FONT_KEY, mode); } catch (err) {}
      }
    }
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-progress], [data-wrong-toggle], .wrong-top, [data-notebook-add]')) {
      setTimeout(function () { refreshSimilarButtons(); updateMobileActions(); }, 60);
    }
  });
  // 页面加载后若 app-main 已在之前渲染完成，补做一次增强
  window.addEventListener('load', function () {
    setTimeout(function () {
      if (typeof enhanceStudyV2 === 'function' && document.getElementById('app') && document.getElementById('app').innerHTML) {
        enhanceStudyV2(typeof parseRoute === 'function' ? parseRoute() : { name: '' });
      }
    }, 300);
  });
  // 首次访问强制引导：保证 app-main 启动后再弹
  window.addEventListener('load', function () {
    setTimeout(function () { if (!onboardingSeen()) showOnboarding(false); }, 500);
  });
})();
