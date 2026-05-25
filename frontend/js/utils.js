/**
 * utils.js — Shared utility functions
 * VantageTube AI
 */

const Utils = {
  /* ── Number / Date Formatting ─────────────────────────── */
  formatNumber(n) {
    if (n === null || n === undefined) return '—';
    n = Number(n);
    if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'B';
    if (n >= 1_000_000)     return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1_000)         return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    return n.toLocaleString();
  },

  formatDuration(seconds) {
    if (!seconds) return '0:00';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    return `${m}:${String(s).padStart(2,'0')}`;
  },

  formatTimeAgo(dateStr) {
    if (!dateStr) return '—';
    const diff = (Date.now() - new Date(dateStr)) / 1000;
    if (diff < 60)     return 'Just now';
    if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400)  return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    if (diff < 2592000)return `${Math.floor(diff / 604800)}w ago`;
    if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
    return `${Math.floor(diff / 31536000)}y ago`;
  },

  formatDate(dateStr, opts = {}) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...opts });
  },

  formatPercent(n, decimals = 1) {
    if (n === null || n === undefined) return '—';
    return `${Number(n).toFixed(decimals)}%`;
  },

  formatWatchTime(minutes) {
    if (!minutes) return '—';
    if (minutes < 60) return `${Math.round(minutes)}m`;
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h >= 1000) return `${Utils.formatNumber(h)}h`;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  },

  /* ── Toast Notifications ──────────────────────────────── */
  _ensureContainer() {
    let c = document.getElementById('toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'toast-container';
      document.body.appendChild(c);
    }
    return c;
  },

  toast(message, type = 'info', title = null, duration = 4000) {
    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    const defaultTitles = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };
    const container = Utils._ensureContainer();

    const el = document.createElement('div');
    el.className = `toast ${type} animate-fade-in`;
    el.innerHTML = `
      <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
      <div class="toast-body">
        <div class="toast-title">${title || defaultTitles[type]}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button class="toast-close" onclick="this.closest('.toast').remove()">✕</button>
    `;
    container.appendChild(el);

    if (duration > 0) {
      setTimeout(() => {
        el.classList.add('removing');
        el.addEventListener('animationend', () => el.remove());
      }, duration);
    }
    return el;
  },

  /* ── Clipboard ────────────────────────────────────────── */
  async copyToClipboard(text, successMsg = 'Copied to clipboard!') {
    try {
      await navigator.clipboard.writeText(text);
      Utils.toast(successMsg, 'success', null, 2000);
      return true;
    } catch {
      Utils.toast('Failed to copy', 'error', null, 2000);
      return false;
    }
  },

  /* ── Debounce / Throttle ──────────────────────────────── */
  debounce(fn, delay = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  },

  throttle(fn, limit = 200) {
    let last = 0;
    return (...args) => {
      const now = Date.now();
      if (now - last >= limit) { last = now; fn(...args); }
    };
  },

  /* ── DOM Helpers ──────────────────────────────────────── */
  $(selector, parent = document) { return parent.querySelector(selector); },
  $$(selector, parent = document) { return [...parent.querySelectorAll(selector)]; },

  show(el) { if (el) el.style.display = ''; },
  hide(el) { if (el) el.style.display = 'none'; },

  setText(selector, text) {
    const el = typeof selector === 'string' ? document.getElementById(selector) : selector;
    if (el) el.textContent = text ?? '—';
  },

  setHTML(selector, html) {
    const el = typeof selector === 'string' ? document.getElementById(selector) : selector;
    if (el) el.innerHTML = html ?? '';
  },

  setProgress(barId, percent, labelId = null) {
    const bar = document.getElementById(barId);
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    if (labelId) Utils.setText(labelId, `${Math.round(percent)}%`);
  },

  /* ── Loading Skeletons ────────────────────────────────── */
  showSkeleton(containerId, rows = 3) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = Array(rows).fill(`
      <div style="display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--border);">
        <div class="skeleton skeleton-box" style="width:64px;height:36px;flex-shrink:0;"></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
          <div class="skeleton skeleton-text" style="width:70%;"></div>
          <div class="skeleton skeleton-text" style="width:40%;"></div>
        </div>
        <div class="skeleton skeleton-text" style="width:60px;"></div>
      </div>
    `).join('');
  },

  /* ── Trend Arrow ──────────────────────────────────────── */
  trendHTML(value, suffix = '%') {
    if (value === null || value === undefined) return '<span class="text-muted">—</span>';
    const up = value >= 0;
    const arrow = up ? '↑' : '↓';
    const cls   = up ? 'text-success' : 'text-error';
    return `<span class="${cls}">${arrow} ${Math.abs(value).toFixed(1)}${suffix}</span>`;
  },

  /* ── Score Badge ──────────────────────────────────────── */
  scoreBadge(score) {
    if (score >= 80) return `<span class="badge badge-success">${score}</span>`;
    if (score >= 60) return `<span class="badge badge-warning">${score}</span>`;
    return `<span class="badge badge-error">${score}</span>`;
  },

  /* ── URL Params ───────────────────────────────────────── */
  getParam(name) { return new URLSearchParams(window.location.search).get(name); },

  /* ── Local/Session Storage helpers ───────────────────── */
  store: {
    get(key, parse = false) {
      const v = localStorage.getItem(key);
      if (!v) return null;
      if (parse) { try { return JSON.parse(v); } catch { return null; } }
      return v;
    },
    set(key, value) {
      if (typeof value === 'object') localStorage.setItem(key, JSON.stringify(value));
      else localStorage.setItem(key, value);
    },
    remove(key) { localStorage.removeItem(key); },
    clear()     { localStorage.clear(); },
  },

  /* ── Truncate text ────────────────────────────────────── */
  truncate(str, max = 60) {
    if (!str) return '';
    return str.length > max ? str.slice(0, max) + '…' : str;
  },
};
