/**
 * config.js — Central configuration for VantageTube AI Frontend
 *
 * Production: Frontend hosted on static host (Vercel/Netlify/GitHub Pages)
 *             Backend running at https://vantagetube-ai-backend.vercel.app
 */

const CONFIG = {
  /* ── Mode ─────────────────────────────────────────────── */
  MOCK_MODE: false,

  /* ── API base — Vercel backend ────────────────────────── */
  API_BASE: 'https://vantagetube-ai-backend.vercel.app/api',

  /* ── Storage Keys ─────────────────────────────────────── */
  TOKEN_KEY:   'vt_access_token',
  REFRESH_KEY: 'vt_refresh_token',
  USER_KEY:    'vt_user',

  /* ── Page Routes ──────────────────────────────────────── */
  PATHS: {
    landing:   '/index.html',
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
  PUBLIC_PAGES: ['index.html', 'auth.html', 'oauth-callback.html', 'auth-callback.html', ''],

  /* ── App Info ─────────────────────────────────────────── */
  APP_NAME: 'VantageTube AI',
  VERSION:  '1.0.0',
};

/* ── Dev override: localhost pe kaam karne ke liye ────────── */
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
  // Local dev me bhi same Vercel backend use karo (ya change karo local ke liye)
  CONFIG.API_BASE = 'https://vantagetube-ai-backend.vercel.app/api';

  // Agar pure frontend dev (port 5050) — mock mode on
  if (window.location.port === '5050') {
    CONFIG.MOCK_MODE = true;
  }
}
