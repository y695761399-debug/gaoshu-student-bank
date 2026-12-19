/* 护眼与外观设置
 * 自动按本地时间在 19:00–次日 7:00 切换护眼配色；可手动选择自动 / 白天 / 护眼，
 * 支持系统深色跟随、护眼色温与亮度三档。全部保存在本机浏览器。
 */
'use strict';

const THEME_PREFS_KEY = 'gaoshu_theme_prefs_v1';
const THEME_DEFAULTS = Object.freeze({ mode: 'auto', systemDark: true, warmth: 'warm', dim: 'standard' });
const THEME_WARMTH = {
  soft: { label: '柔和', rgb: [150, 118, 74], alpha: 0.14 },
  warm: { label: '暖黄', rgb: [134, 92, 42], alpha: 0.20 },
  deep: { label: '深暖', rgb: [112, 64, 20], alpha: 0.27 }
};
const THEME_DIM = {
  standard: { label: '标准', factor: 0.8 },
  dark: { label: '稍暗', factor: 1.0 },
  darker: { label: '更暗', factor: 1.3 }
};
const THEME_NIGHT_START = 19;
const THEME_NIGHT_END = 7;

let themeWired = false;
let themePanelOpen = false;
let themeTimer = null;

function themeNormalize(raw) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  return {
    mode: (src.mode === 'auto' || src.mode === 'day' || src.mode === 'eye') ? src.mode : THEME_DEFAULTS.mode,
    systemDark: src.systemDark !== false,
    warmth: THEME_WARMTH[src.warmth] ? src.warmth : THEME_DEFAULTS.warmth,
    dim: THEME_DIM[src.dim] ? src.dim : THEME_DEFAULTS.dim
  };
}

function themeReadPrefs() {
  try {
    const raw = localStorage.getItem(THEME_PREFS_KEY);
    return themeNormalize(raw ? JSON.parse(raw) : null);
  } catch (e) {
    return themeNormalize(null);
  }
}

function themeSavePrefs(prefs) {
  try {
    localStorage.setItem(THEME_PREFS_KEY, JSON.stringify(themeNormalize(prefs)));
  } catch (e) {}
}

function themeIsNightTime(date) {
  const h = (date || new Date()).getHours();
  return h >= THEME_NIGHT_START || h < THEME_NIGHT_END;
}

function themeSystemDark() {
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

function themeResolve(prefs, now, systemDark) {
  const night = themeIsNightTime(now);
  if (prefs.mode === 'eye') return { eye: true, night: night, reason: 'manual-eye' };
  if (prefs.mode === 'day') return { eye: false, night: night, reason: 'manual-day' };
  if (night) return { eye: true, night: true, reason: 'night' };
  if (prefs.systemDark && systemDark) return { eye: true, night: false, reason: 'system' };
  return { eye: false, night: false, reason: 'day' };
}

function themeStatusText(prefs, resolved) {
  if (prefs.mode === 'day') return '手动 · 白天正常显示';
  if (prefs.mode === 'eye') return '手动 · 护眼模式已开启';
  if (resolved.reason === 'night') return '自动 · 夜间护眼（19:00–次日 7:00）';
  if (resolved.reason === 'system') return '自动 · 已跟随系统深色模式';
  return '自动 · 当前为白天，正常显示';
}

function themeBlendHex(base, rgb, alpha) {
  const c = base.map(function (v, i) { return Math.round(v * (1 - alpha) + rgb[i] * alpha); });
  return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
}

function themeMetaColor(prefs, resolved) {
  if (!resolved.eye) return '#f6f2e9';
  const w = THEME_WARMTH[prefs.warmth] || THEME_WARMTH.warm;
  const d = THEME_DIM[prefs.dim] || THEME_DIM.standard;
  return themeBlendHex([246, 242, 233], w.rgb, Math.min(0.45, w.alpha * d.factor));
}

function themeUpdateToggle(prefs, resolved) {
  const toggle = document.getElementById('theme-settings-toggle');
  if (!toggle) return;
  const icon = document.getElementById('theme-toggle-icon');
  const active = resolved.eye;
  toggle.classList.toggle('is-eye', active);
  toggle.setAttribute('aria-label', active ? '打开护眼与外观设置（当前护眼开启）' : '打开护眼与外观设置（当前白天显示）');
  toggle.title = '护眼与外观 · ' + themeStatusText(prefs, resolved);
  if (icon) icon.textContent = active ? '☾' : '☀';
}

function themeUpdatePanel(prefs, resolved) {
  const panel = document.getElementById('theme-panel');
  if (!panel) return;
  panel.querySelectorAll('[data-theme-mode]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-mode') === prefs.mode ? 'true' : 'false');
  });
  panel.querySelectorAll('[data-theme-warmth]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-warmth') === prefs.warmth ? 'true' : 'false');
  });
  panel.querySelectorAll('[data-theme-dim]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-dim') === prefs.dim ? 'true' : 'false');
  });
  const sys = document.getElementById('theme-system-dark');
  if (sys) {
    sys.checked = prefs.systemDark;
    sys.disabled = prefs.mode !== 'auto';
  }
  const sysWrap = sys && sys.closest('.theme-switch');
  if (sysWrap) sysWrap.classList.toggle('disabled', prefs.mode !== 'auto');
  const status = document.getElementById('theme-status-text');
  if (status) status.textContent = themeStatusText(prefs, resolved);
}

function themeApply() {
  const prefs = themeReadPrefs();
  const now = new Date();
  const resolved = themeResolve(prefs, now, themeSystemDark());
  const root = document.documentElement;
  root.setAttribute('data-theme-mode', prefs.mode);
  root.setAttribute('data-eye', resolved.eye ? 'on' : 'off');
  root.setAttribute('data-eye-warmth', prefs.warmth);
  root.setAttribute('data-eye-dim', prefs.dim);
  const meta = document.getElementById('theme-color-meta');
  if (meta) meta.setAttribute('content', themeMetaColor(prefs, resolved));
  themeUpdateToggle(prefs, resolved);
  themeUpdatePanel(prefs, resolved);
  return { prefs: prefs, resolved: resolved };
}

function themeSetPrefs(patch) {
  const prefs = themeReadPrefs();
  Object.keys(patch || {}).forEach(function (k) { prefs[k] = patch[k]; });
  const next = themeNormalize(prefs);
  themeSavePrefs(next);
  return themeApply();
}

function themeOpenPanel(open, options) {
  const panel = document.getElementById('theme-panel');
  const toggle = document.getElementById('theme-settings-toggle');
  if (!panel || !toggle) return;
  themePanelOpen = !!open;
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) {
    if (typeof closeNavGroups === 'function') closeNavGroups();
    if (!options || options.focus !== false) {
      try { panel.focus({ preventScroll: true }); } catch (e) {}
    }
  } else if (options && options.restoreFocus) {
    try { toggle.focus({ preventScroll: true }); } catch (e) {}
  }
}

function initThemeSettings() {
  if (themeWired) {
    themeApply();
    return;
  }
  themeWired = true;
  const toggle = document.getElementById('theme-settings-toggle');
  const panel = document.getElementById('theme-panel');
  if (toggle) {
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      themeOpenPanel(!themePanelOpen);
    });
  }
  if (panel) {
    panel.addEventListener('click', function (e) {
      e.stopPropagation();
      const modeBtn = e.target.closest('.theme-option[data-theme-mode]');
      if (modeBtn) { themeSetPrefs({ mode: modeBtn.getAttribute('data-theme-mode') }); return; }
      const warmBtn = e.target.closest('.theme-option[data-theme-warmth]');
      if (warmBtn) { themeSetPrefs({ warmth: warmBtn.getAttribute('data-theme-warmth') }); return; }
      const dimBtn = e.target.closest('.theme-option[data-theme-dim]');
      if (dimBtn) { themeSetPrefs({ dim: dimBtn.getAttribute('data-theme-dim') }); return; }
      if (e.target.closest('#theme-panel-close')) { themeOpenPanel(false, { restoreFocus: true }); return; }
      if (e.target.closest('#theme-reset')) {
        themeSavePrefs(THEME_DEFAULTS);
        const result = themeApply();
        const status = document.getElementById('theme-status-text');
        if (status) status.textContent = '已恢复默认设置 · ' + themeStatusText(result.prefs, result.resolved);
        return;
      }
    });
  }
  const sys = document.getElementById('theme-system-dark');
  if (sys) {
    sys.addEventListener('change', function () {
      if (sys.disabled) return;
      themeSetPrefs({ systemDark: !!sys.checked });
    });
  }
  document.addEventListener('click', function (e) {
    if (!themePanelOpen) return;
    if (e.target.closest('#theme-panel') || e.target.closest('#theme-settings-toggle')) return;
    themeOpenPanel(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && themePanelOpen) themeOpenPanel(false, { restoreFocus: true });
  });
  if (window.matchMedia) {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = function () { themeApply(); };
    if (media.addEventListener) media.addEventListener('change', handler);
    else if (media.addListener) media.addListener(handler);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) themeApply(); });
  window.addEventListener('focus', function () { themeApply(); });
  window.addEventListener('pageshow', function () { themeApply(); });
  themeTimer = setInterval(function () { themeApply(); }, 60000);
  themeApply();
  window.GAOSHU_THEME = {
    key: THEME_PREFS_KEY,
    defaults: THEME_DEFAULTS,
    warmth: THEME_WARMTH,
    dim: THEME_DIM,
    isNightTime: themeIsNightTime,
    resolve: themeResolve,
    apply: themeApply,
    read: themeReadPrefs,
    save: themeSetPrefs,
    open: themeOpenPanel,
    statusText: themeStatusText
  };
}
