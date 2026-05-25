/**
 * config.js — Central configuration for VantageTube AI Frontend
 *
 * ── Port Strategy ──────────────────────────────────────────
 * Everything runs on http://localhost:8000 (FastAPI serves frontend too):
 *   /           → Landing page (index.html)
 *   /auth.html  → Auth page
 *   /pages/*    → All inner pages
 *   /api/*      → REST API
 *   /api/docs   → Swagger UI
 *
 * For pure frontend dev (no backend):
 *   Run: python -m http.server 5050 (in /frontend folder)
 *   Set MOCK_MODE: true
 * ───────────────────────────────────────────────────────────
 */

const CONFIG = {
  /* ── Mode: set false when backend is running ──────────── */
  MOCK_MODE: false,

  /* ── API base (same origin — no port conflict) ────────── */
  API_BASE: '/api',

  /* ── Storage Keys ─────────────────────────────────────── */
  TOKEN_KEY:   'vt_access_token',
  REFRESH_KEY: 'vt_refresh_token',
  USER_KEY:    'vt_user',

  /* ── Page Routes (absolute paths, served by FastAPI) ──── */
  PATHS: {
    landing:   '/',
    auth:      '/auth.html',
    dashboard: '/pages/dashboard.html',
    channel:   '/pages/channel.html',
    analyzer:  '/pages/analyzer.html',
    generator: '/pages/generator.html',
    thumbnail: '/pages/thumbnail.html',
    trending:  '/pages/trending.html',
    profile:   '/pages/profile.html',
    settings:  '/pages/settings.html',
  },

  /* ── Public pages (no auth required) ─────────────────── */
  PUBLIC_PAGES: ['index.html', 'auth.html', 'oauth-callback.html', ''],

  /* ── App Info ─────────────────────────────────────────── */
  APP_NAME: 'VantageTube AI',
  VERSION:  '1.0.0',
};

/* ── Dev override: if running on 5050 (pure frontend dev) ── */
if (window.location.port === '5050') {
  CONFIG.MOCK_MODE = true;
  CONFIG.API_BASE  = 'http://localhost:8000/api';
  // Resolve relative paths for file:// or 5050 server
  const root = (() => {
    const p = window.location.pathname;
    if (p.includes('/pages/')) return p.substring(0, p.lastIndexOf('/pages/') + 1);
    return p.substring(0, p.lastIndexOf('/') + 1);
  })();
  CONFIG.PATHS = {
    landing:   root + 'index.html',
    auth:      root + 'auth.html',
    dashboard: root + 'pages/dashboard.html',
    channel:   root + 'pages/channel.html',
    analyzer:  root + 'pages/analyzer.html',
    generator: root + 'pages/generator.html',
    thumbnail: root + 'pages/thumbnail.html',
    trending:  root + 'pages/trending.html',
    profile:   root + 'pages/profile.html',
    settings:  root + 'pages/settings.html',
  };
}
