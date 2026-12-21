/* 图片放大、手势与键盘快捷键模块 */
'use strict';

// ---------- 配图放大 / 手势缩放 ----------
let zoomState = null;
function closeZoom() {
  if (!zoomState) return;
  try { zoomState.cleanup(); } catch (e) {}
  zoomState = null;
  document.body.classList.remove('zoom-open');
}
function openZoomElement(element, title) {
  closeZoom();
  const overlay = document.createElement('div');
  overlay.className = 'zoom-overlay';
  overlay.id = 'zoom-overlay';
  overlay.innerHTML = '<div class="zoom-toolbar"><strong>' + escapeHtml(title || '查看大图') + '</strong>' +
    '<span class="zoom-tools"><button type="button" class="btn" id="zoom-reset">重置</button>' +
    '<button type="button" class="btn" id="zoom-close" aria-label="关闭放大查看">✕ 关闭</button></span></div>' +
    '<div class="zoom-stage"><div class="zoom-inner"></div></div>' +
    '<p class="zoom-hint">双指缩放 / 滚轮缩放 · 拖动平移 · 点击空白处或按 Esc 关闭</p>';
  const inner = overlay.querySelector('.zoom-inner');
  inner.appendChild(element);
  document.body.appendChild(overlay);
  document.body.classList.add('zoom-open');
  const stage = overlay.querySelector('.zoom-stage');
  let scale = 1, tx = 0, ty = 0;
  const pointers = new Map();
  let drag = null, pinch = null;
  function applyTransform() {
    inner.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
  }
  function onWheel(e) {
    e.preventDefault();
    scale = Math.max(0.45, Math.min(6, scale * (e.deltaY < 0 ? 1.15 : 0.87)));
    applyTransform();
  }
  function onPointerDown(e) {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      pinch = { dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1, scale: scale };
      drag = null;
    } else if (pointers.size === 1 && !e.target.closest('button')) {
      drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false };
    }
  }
  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinch) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      scale = Math.max(0.45, Math.min(6, pinch.scale * dist / pinch.dist));
      applyTransform();
      e.preventDefault();
      return;
    }
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 5) drag.moved = true;
    tx = drag.tx + (e.clientX - drag.x);
    ty = drag.ty + (e.clientY - drag.y);
    applyTransform();
    if (drag.moved) e.preventDefault();
  }
  function onPointerUp(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag && !drag.moved && e.target === stage) closeZoom();
    if (pointers.size === 0) drag = null;
  }
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  overlay.querySelector('#zoom-close').addEventListener('click', closeZoom);
  overlay.querySelector('#zoom-reset').addEventListener('click', function () {
    scale = 1; tx = 0; ty = 0; applyTransform();
  });
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeZoom();
  });
  zoomState = {
    cleanup: function () {
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    }
  };
  applyTransform();
}
function openZoomSvg(svgEl, title) {
  const clone = svgEl.cloneNode(true);
  clone.removeAttribute('style');
  clone.removeAttribute('id');
  clone.classList.add('zoom-content-svg');
  openZoomElement(clone, title || '交互函数图');
}
function openZoomImg(imgEl) {
  const clone = imgEl.cloneNode(true);
  clone.removeAttribute('id');
  clone.removeAttribute('style');
  clone.classList.add('zoom-content-img');
  openZoomElement(clone, imgEl.getAttribute('alt') || '图片预览');
}

// ---------- 键盘快捷键 ----------
function isTypingTarget(t) {
  if (!t) return false;
  const tag = (t.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || !!t.isContentEditable;
}
function focusSearchShortcut() {
  if (noteState.open) {
    const ns = document.getElementById('note-search');
    if (ns) { ns.focus(); if (ns.select) ns.select(); return; }
  }
  const ids = ['q-search', 'n-search', 'wrong-search', 'fav-search', 'side-search-input'];
  for (let i = 0; i < ids.length; i++) {
    const el = document.getElementById(ids[i]);
    if (el && el.offsetParent !== null) { el.focus(); if (el.select) el.select(); return; }
  }
  const ns = document.getElementById('note-search');
  if (ns) { ns.focus(); if (ns.select) ns.select(); }
}
function initKeyboardShortcuts() {
  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented) return;
    const mod = e.ctrlKey || e.metaKey;
    if ((mod && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !mod && !e.altKey && !isTypingTarget(e.target))) {
      e.preventDefault();
      focusSearchShortcut();
      return;
    }
    if (e.key === 'Escape') {
      if (document.getElementById('zoom-overlay')) { e.preventDefault(); closeZoom(); return; }
      if (examCardOpen) { e.preventDefault(); setExamCardOpen(false); return; }
      if (noteState.open) { e.preventDefault(); setNoteDrawer(false); return; }
      if (document.body.classList.contains('nav-open')) { e.preventDefault(); closeMobileNav(); return; }
      return;
    }
    if (!mod && !e.altKey && !isTypingTarget(e.target) && (e.key === 'a' || e.key === 'A')) {
      const btn = document.getElementById('q-expand');
      if (btn) { e.preventDefault(); btn.click(); }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('q-card')) {
      const d = e.target.querySelector('details.answer');
      if (d) {
        e.preventDefault();
        d.open = !d.open;
        if (d.open) ensureAnswer(d);
      }
    }
  });
  // 触屏左右滑动：左边缘右滑打开侧栏，侧栏打开时左滑关闭
  // 顶部导航是独立的横向滚动区，从导航/页眉开始的滑动不能触发侧栏
  let touchStart = null;
  document.addEventListener('touchstart', function (e) {
    if (!isMobileNav() || e.touches.length !== 1) { touchStart = null; return; }
    const target = e.target;
    const inHeader = !!(target && target.closest && target.closest('.site-header, .main-nav'));
    touchStart = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      at: Date.now(),
      edge: e.touches[0].clientX <= 32,
      inHeader: inHeader
    };
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!touchStart) return;
    const t = e.changedTouches && e.changedTouches[0];
    if (!t) { touchStart = null; return; }
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    const start = touchStart;
    touchStart = null;
    if (start.inHeader && !document.body.classList.contains('nav-open')) return;
    if (Math.abs(dy) > 70) return;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (Date.now() - start.at > 800) return;
    if (dx > 0 && start.edge && !document.body.classList.contains('note-open') && !document.getElementById('zoom-overlay') && !examCardOpen && !document.body.classList.contains('nav-open')) {
      document.body.classList.add('nav-open');
      updateNavToggle();
    } else if (dx < 0 && document.body.classList.contains('nav-open')) {
      closeMobileNav();
    }
  }, { passive: true });
}
