/**
 * api.js — Fetch wrapper with auth, retry, mock-mode fallback
 * VantageTube AI
 */

const API = {
  /* ── Core Request ─────────────────────────────────────── */
  async request(method, endpoint, body = null, opts = {}) {
    // Mock mode — return mock data instead of real API call
    if (CONFIG.MOCK_MODE && typeof MockData !== 'undefined') {
      return API._mockFallback(method, endpoint, body);
    }

    const token = Utils.store.get(CONFIG.TOKEN_KEY);
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    };

    const config = {
      method,
      headers,
      ...(body ? { body: JSON.stringify(body) } : {}),
    };

    try {
      const res = await fetch(`${CONFIG.API_BASE}${endpoint}`, config);

      // Token expired — try refresh
      if (res.status === 401 && !opts._retry) {
        const refreshed = await API._refreshToken();
        if (refreshed) return API.request(method, endpoint, body, { ...opts, _retry: true });
        Auth.logout();
        return null;
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        let message;
        if (Array.isArray(data.detail)) {
          // Pydantic v2 validation errors — detail is an array of {loc, msg, type}
          message = data.detail
            .map(e => e.msg.replace(/^Value error,\s*/i, ''))
            .join(' • ');
        } else {
          message = data.detail || data.message || `HTTP ${res.status}`;
        }
        console.error(`[API] ${method} ${endpoint} → ${res.status}:`, data);
        if (!opts.silent) Utils.toast(message, 'error');
        throw { status: res.status, message, data };
      }

      return data;
    } catch (err) {
      if (err.status) throw err;
      console.error(`[API] Network error on ${method} ${endpoint}:`, err);
      const msg = 'Network error — is the server running? Check http://localhost:8000';
      if (!opts.silent) Utils.toast(msg, 'error');
      throw { status: 0, message: msg, data: null };
    }
  },

  get(endpoint, opts = {})             { return API.request('GET',    endpoint, null, opts); },
  post(endpoint, body, opts = {})      { return API.request('POST',   endpoint, body, opts); },
  put(endpoint, body, opts = {})       { return API.request('PUT',    endpoint, body, opts); },
  delete(endpoint, body = null, opts = {}) { return API.request('DELETE', endpoint, body, opts); },

  /* ── Token Refresh ────────────────────────────────────── */
  async _refreshToken() {
    const refresh = Utils.store.get(CONFIG.REFRESH_KEY);
    if (!refresh) return false;
    try {
      const res = await fetch(`${CONFIG.API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refresh }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      Utils.store.set(CONFIG.TOKEN_KEY, data.access_token);
      if (data.refresh_token) Utils.store.set(CONFIG.REFRESH_KEY, data.refresh_token);
      return true;
    } catch { return false; }
  },

  /* ── Mock Fallback Router ─────────────────────────────── */
  _mockFallback(method, endpoint, body) {
    const delay = (ms) => new Promise(r => setTimeout(r, ms));
    const respond = async (data) => { await delay(400 + Math.random() * 300); return data; };

    if (endpoint.startsWith('/auth/login'))     return respond(MockData.auth.loginResponse);
    if (endpoint.startsWith('/auth/register'))  return respond(MockData.auth.registerResponse);
    if (endpoint.startsWith('/auth/me'))        return respond(MockData.auth.user);
    if (endpoint.startsWith('/youtube/status')) return respond({ connected: true, channel_name: MockData.channel.channel_name, channel_handle: MockData.channel.channel_handle, thumbnail_url: MockData.channel.thumbnail_url, subscriber_count: MockData.channel.subscriber_count });
    if (endpoint.startsWith('/youtube/channel'))return respond(MockData.channel);
    if (endpoint.startsWith('/youtube/sync'))   return respond({ message: 'Sync complete', new: 2, updated: 6, total: 8 });
    if (endpoint.startsWith('/youtube/videos')) return respond(MockData.videos);
    if (endpoint.includes('/analytics'))        return respond(MockData.analytics);
    if (endpoint.startsWith('/ai/generate-title'))      return respond(MockData.ai.titles);
    if (endpoint.startsWith('/ai/generate-description'))return respond(MockData.ai.description);
    if (endpoint.startsWith('/ai/generate-tags'))       return respond(MockData.ai.tags);
    if (endpoint.startsWith('/ai/generate-thumbnail'))  return respond(MockData.ai.thumbnail);
    if (endpoint.startsWith('/ai/history'))             return respond(MockData.ai.history);
    if (endpoint.startsWith('/trending'))               return respond(MockData.trending);
    if (endpoint.startsWith('/profile'))                return respond(MockData.profile);
    if (endpoint.startsWith('/settings'))               return respond(MockData.settings);

    return respond({ message: 'mock ok' });
  },

  /* ── Convenience Endpoints ────────────────────────────── */
  auth: {
    login(email, password)    { return API.post('/auth/login',    { email, password }); },
    register(email, password, full_name) { return API.post('/auth/register', { email, password, full_name }); },
    logout()                  { return API.post('/auth/logout',   {}, { silent: true }); },
    me()                      { return API.get('/auth/me',            { silent: true }); },
    refresh()                 { return API.post('/auth/refresh',  {}); },
  },

  account: {
    delete()                  { return API.delete('/profile'); },
  },

  youtube: {
    status()           { return API.get('/youtube/status',   { silent: true }); },
    authUrl()          { return API.get('/youtube/auth-url'); },
    channel()          { return API.get('/youtube/channel',  { silent: true }); },
    videos(page = 1, limit = 20) { return API.get(`/youtube/videos?page=${page}&per_page=${limit}`); },
    sync()             { return API.post('/youtube/sync', {}); },
    disconnect()       { return API.post('/youtube/disconnect', {}); },
  },

  videos: {
    analytics(videoId) { return API.get(`/videos/${videoId}/analytics`); },
    seoScore(videoId)  { return API.get(`/videos/${videoId}/seo-score`); },
  },

  ai: {
    generateTitle:       (data) => API.post('/ai/generate-title', data),
    generateDescription: (data) => API.post('/ai/generate-description', data),
    generateTags:        (data) => API.post('/ai/generate-tags', data),
    generateThumbnail:   (data) => API.post('/ai/generate-thumbnail', data),
    history:             (page = 1, limit = 10, search = null, tool_type = null, sort = 'desc') => 
                           API.get('/ai/history', { page, limit, search, tool_type, sort }),
    getGeneration:       (id) => API.get(`/ai/history/${id}`),
    deleteHistory:       (id) => API.delete(`/ai/history/${id}`),
    bulkDeleteHistory:   (ids) => API.delete('/ai/history', { ids }),
    toggleFavoriteHistory: (id) => API.post(`/ai/history/${id}/favorite`),
  },

  trending: {
    get(niche = 'tech', sort = 'viral_score') {
      return API.get(`/trending?niche=${niche}&sort=${sort}`);
    },
  },

  profile: {
    get()           { return API.get('/profile'); },
    update(payload) { return API.put('/profile', payload); },
    delete()        { return API.delete('/profile'); },
  },

  settings: {
    get()           { return API.get('/settings'); },
    update(payload) { return API.put('/settings', payload); },
    changePassword(payload) { return API.post('/settings/change-password', payload); },
  },

  apiKeys: {
    list()          { return API.get('/api-keys'); },
    create(name)    { return API.post('/api-keys', { name }); },
    revoke(id)      { return API.delete(`/api-keys/${id}`); },
  },
};
