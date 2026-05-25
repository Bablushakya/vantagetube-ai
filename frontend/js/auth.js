/**
 * auth.js — Authentication, session management, route guards
 * VantageTube AI — Phase 5 Integration
 */

const Auth = {
  /* ── State ────────────────────────────────────────────── */
  _user: null,

  /* ── Session ──────────────────────────────────────────── */
  getToken()   { return Utils.store.get(CONFIG.TOKEN_KEY); },
  getUser()    { return Utils.store.get(CONFIG.USER_KEY, true); },
  isLoggedIn() { return !!Auth.getToken(); },

  saveSession(data) {
    Utils.store.set(CONFIG.TOKEN_KEY,   data.access_token);
    Utils.store.set(CONFIG.REFRESH_KEY, data.refresh_token || '');
    Utils.store.set(CONFIG.USER_KEY,    data.user);
    Auth._user = data.user;
  },

  clearSession() {
    Utils.store.remove(CONFIG.TOKEN_KEY);
    Utils.store.remove(CONFIG.REFRESH_KEY);
    Utils.store.remove(CONFIG.USER_KEY);
    Auth._user = null;
  },

  /* ── Route Guard ──────────────────────────────────────── */
  guard() {
    const page     = window.location.pathname.split('/').pop() || 'index.html';
    const isPublic = CONFIG.PUBLIC_PAGES.some(p => page.includes(p));
    const loggedIn = Auth.isLoggedIn();

    if (!isPublic && !loggedIn) {
      window.location.href = CONFIG.PATHS.auth;
      return false;
    }
    // Already logged in on auth page → go to dashboard
    if (isPublic && loggedIn && page === 'auth.html') {
      window.location.href = CONFIG.PATHS.dashboard;
      return false;
    }
    return true;
  },

  /* ── Init sidebar/topbar user display ─────────────────── */
  initUI() {
    const user = Auth.getUser();
    if (!user) return;

    // Avatar initials or image
    const initials = (user.full_name || user.email || 'U')
      .split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    document.querySelectorAll('.avatar-btn, .user-avatar').forEach(el => {
      if (user.avatar_url) {
        el.innerHTML = `<img src="${user.avatar_url}" alt="avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
      } else {
        el.textContent = initials;
      }
    });

    document.querySelectorAll('.user-name').forEach(el => {
      el.textContent = user.full_name || user.email || 'Creator';
    });

    document.querySelectorAll('.user-plan, #sidebarPlan').forEach(el => {
      const plan = user.plan || 'free';
      el.textContent = plan.charAt(0).toUpperCase() + plan.slice(1);
    });

    // Highlight active nav link
    Auth._highlightNav();
  },

  _highlightNav() {
    const currentPage = window.location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link, .sidebar-link').forEach(link => {
      const href = (link.getAttribute('href') || '').split('/').pop().split('?')[0];
      link.classList.toggle('active', href === currentPage);
    });
  },

  /* ── Login ────────────────────────────────────────────── */
  async login(email, password, form) {
    const btn = form?.querySelector('[type="submit"], .btn-primary');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }

    try {
      const data = await API.auth.login(email, password);
      if (!data) return { ok: false, message: 'No response from server' };
      Auth.saveSession(data);
      Utils.toast('Welcome back! 🚀', 'success', null, 1500);
      setTimeout(() => window.location.href = CONFIG.PATHS.dashboard, 1200);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || 'Login failed' };
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  /* ── Register ─────────────────────────────────────────── */
  async register(email, password, fullName, form) {
    const btn = form?.querySelector('.btn-register, [type="submit"]');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }

    try {
      const data = await API.auth.register(email, password, fullName);
      if (!data) return { ok: false, message: 'No response from server' };
      Auth.saveSession(data);
      Utils.toast('Account created! Welcome to VantageTube AI 🎉', 'success');
      setTimeout(() => window.location.href = CONFIG.PATHS.dashboard, 1500);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: err?.message || 'Registration failed' };
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  /* ── Logout ───────────────────────────────────────────── */
  async logout() {
    await API.auth.logout().catch(() => {});
    Auth.clearSession();
    window.location.href = CONFIG.PATHS.auth;
  },

  /* ── Google OAuth ─────────────────────────────────────── */
  async googleLogin() {
    if (CONFIG.MOCK_MODE) {
      Auth.saveSession(MockData.auth.loginResponse);
      Utils.toast('Signed in with Google (mock mode)', 'success', null, 1500);
      setTimeout(() => window.location.href = CONFIG.PATHS.dashboard, 1200);
      return;
    }
    const data = await API.get('/auth/google');
    if (data?.auth_url) window.location.href = data.auth_url;
  },

  /* ── Handle OAuth Callback Token ─────────────────────── */
  handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    const access  = params.get('access_token');
    const refresh = params.get('refresh_token');
    if (access) {
      // Reconstruct minimal session — fetch user data after
      Utils.store.set(CONFIG.TOKEN_KEY, access);
      if (refresh) Utils.store.set(CONFIG.REFRESH_KEY, refresh);
      return true;
    }
    return false;
  },

  /* ── Password Strength ────────────────────────────────── */
  checkStrength(password) {
    let score = 0;
    if (password.length >= 8)           score++;
    if (/[A-Z]/.test(password))         score++;
    if (/[0-9]/.test(password))         score++;
    if (/[^A-Za-z0-9]/.test(password))  score++;
    return score; // 0–4
  },
};

/* ── Auto-guard + UI init on every page load ──────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (Auth.guard()) {
    Auth.initUI();
  }
});
