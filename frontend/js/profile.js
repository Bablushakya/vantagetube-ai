/**
 * profile.js — Profile page
 * VantageTube AI — Phase 5 Integration
 */

const Profile = {
  async init() {
    Profile.renderSkeletons();
    try {
      const data = await API.profile.get();
      Profile.renderUser(data.user);
      Profile.renderChannel(data.channel);
      Profile.renderUsage(data.usage);
      Profile.loadHistory();
    } catch (err) {
      console.error('Failed to load profile:', err);
      Utils.toast('Failed to load profile data', 'error');
      Profile.renderUser({});
      Profile.renderChannel(null);
      Profile.renderUsage({ requests_today: 0, requests_limit: 50, tokens_used_today: 0, tokens_limit: 50000, generations_total: 0 });
      document.getElementById('genHistoryTbody').innerHTML = '<tr><td colspan="5" style="text-align:center;padding:var(--sp-4);color:var(--text-faint);">No generation history yet.</td></tr>';
    }
    Profile.bindForms();
  },

  renderSkeletons() {
    ['profileName','profileEmail','profilePlan'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<div class="skeleton skeleton-text" style="width:120px;height:18px;"></div>';
    });
  },

  renderUser(user) {
    if (!user) return;
    Utils.setText('profileName',    user.full_name  || '—');
    Utils.setText('profileEmail',   user.email      || '—');
    Utils.setText('profilePlan',    (user.plan || 'free').charAt(0).toUpperCase() + (user.plan || 'free').slice(1));
    Utils.setText('profileJoined',  Utils.formatDate(user.created_at));
    Utils.setText('memberSince',    Utils.formatDate(user.created_at));

    const nameInput = document.getElementById('editName');
    if (nameInput) nameInput.value = user.full_name || '';

    const emailInput = document.getElementById('editEmail');
    if (emailInput) { emailInput.value = user.email || ''; emailInput.disabled = true; }

    // Avatar
    const initials = (user.full_name || user.email || 'U').split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();
    document.querySelectorAll('.profile-avatar').forEach(el => {
      if (user.avatar_url) {
        el.innerHTML = `<img src="${user.avatar_url}" alt="avatar" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
      } else {
        el.textContent = initials;
      }
    });
  },

  renderChannel(ch) {
    const el = document.getElementById('channelInfo');
    if (!el) return;
    
    if (!ch || (Array.isArray(ch) && ch.length === 0)) {
      el.innerHTML = `
        <div style="text-align:center;padding:var(--sp-4);">
          <p style="color:var(--text-muted);margin-bottom:var(--sp-4);">No YouTube channel connected yet.</p>
          <button class="btn btn-primary" onclick="Profile.connectYouTube()">🔗 Connect YouTube Channel</button>
        </div>
      `;
      return;
    }
    
    if (Array.isArray(ch)) ch = ch[0];
    
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:var(--sp-4);margin-bottom:var(--sp-4);">
        <div style="width:48px;height:48px;border-radius:50%;background:rgba(202,190,255,.1);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">📺</div>
        <div>
            <div style="font-weight:600;font-size:1.1rem;">${ch.channel_name || '—'}</div>
            <div style="font-size:.875rem;color:var(--text-muted);">${ch.channel_handle || '—'}</div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-2);">
          <span style="font-size:.875rem;color:var(--text-faint);">Subscribers</span>
          <span style="font-size:.875rem;font-weight:600;">${Utils.formatNumber(ch.subscriber_count)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-4);">
          <span style="font-size:.875rem;color:var(--text-faint);">Connected Since</span>
          <span style="font-size:.875rem;font-weight:600;">${Utils.formatDate(ch.connected_at)}</span>
      </div>
      <button class="btn btn-danger btn-sm" id="disconnectYouTubeBtn" onclick="Profile.disconnectYouTube()" style="width:100%;">Disconnect Channel</button>
    `;
  },

  renderUsage(u) {
    const el = document.getElementById('usageStats');
    if (!el) return;
    
    if (!u || (Array.isArray(u) && u.length === 0)) {
        u = { requests_today: 0, requests_limit: 50, tokens_used_today: 0, tokens_limit: 50000, generations_total: 0 };
    }
    if (Array.isArray(u)) u = u[0];

    const reqPct = Math.min(100, Math.round((u.requests_today / Math.max(u.requests_limit, 1)) * 100));
    const tokPct = Math.min(100, Math.round((u.tokens_used_today / Math.max(u.tokens_limit, 1)) * 100));

    el.innerHTML = `
      <div style="margin-bottom:var(--sp-4);">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:.875rem;font-weight:500;">AI Requests Today</span>
          <span style="font-size:.875rem;">${u.requests_today} / ${u.requests_limit}</span>
        </div>
        <div style="height:6px;background:rgba(202,190,255,.1);border-radius:var(--r-full);overflow:hidden;">
          <div style="height:100%;width:${reqPct}%;background:var(--grad-primary);border-radius:var(--r-full);"></div>
        </div>
      </div>
      <div style="margin-bottom:var(--sp-4);">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <span style="font-size:.875rem;font-weight:500;">Tokens Used</span>
          <span style="font-size:.875rem;">${Utils.formatNumber(u.tokens_used_today)} / ${Utils.formatNumber(u.tokens_limit)}</span>
        </div>
        <div style="height:6px;background:rgba(77,220,198,.1);border-radius:var(--r-full);overflow:hidden;">
          <div style="height:100%;width:${tokPct}%;background:var(--grad-accent);border-radius:var(--r-full);"></div>
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:var(--sp-4);border-top:1px solid var(--border);">
        <span style="font-size:.875rem;color:var(--text-faint);">Total Generations (Lifetime)</span>
        <span style="font-weight:700;font-size:1.1rem;">${Utils.formatNumber(u.generations_total)}</span>
      </div>
    `;
  },

  async loadHistory() {
    const tbody = document.getElementById('genHistoryTbody');
    if (!tbody) return;

    try {
      const data = await API.ai.history(1, 5); // Get top 5
      if (!data || !data.items || data.items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:var(--sp-4);color:var(--text-faint);">No generations yet.</td></tr>';
        return;
      }
      
      tbody.innerHTML = data.items.map(item => `
        <tr id="profHist_${item.id}">
          <td><span class="badge badge-primary">${item.tool_type}</span></td>
          <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${item.output.replace(/"/g, '&quot;')}">${item.output}</td>
          <td>${Utils.formatTimeAgo(item.created_at)}</td>
          <td>${item.tokens_used}</td>
          <td>
            <div style="display:flex;gap:4px;">
              <button class="btn btn-ghost btn-xs" onclick="Utils.copyToClipboard(\`${item.output.replace(/`/g, "\\`")}\`)">📋</button>
              <button class="btn btn-ghost btn-xs" style="color:var(--error);" onclick="Profile.deleteHistory('${item.id}')">🗑️</button>
            </div>
          </td>
        </tr>
      `).join('');
    } catch (e) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:var(--sp-4);color:var(--error);">Failed to load history</td></tr>';
    }
  },

  async deleteHistory(id) {
    if (!confirm("Delete this generation forever?")) return;
    try {
      await API.ai.deleteHistory(id);
      document.getElementById(`profHist_${id}`)?.remove();
      Utils.toast('Deleted', 'info');
    } catch (e) {
      Utils.toast('Failed to delete', 'error');
    }
  },

  bindForms() {
    // Update profile form
    const updateBtn = document.getElementById('updateProfileBtn');
    if (updateBtn) {
      updateBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('editName')?.value?.trim();
        if (!fullName) { Utils.toast('Name cannot be empty', 'warning'); return; }
        
        updateBtn.classList.add('loading'); updateBtn.disabled = true;
        try {
          await API.profile.update({ full_name: fullName });
          Utils.toast('Profile updated!', 'success');
          // Update stored user
          const user = Utils.store.get(CONFIG.USER_KEY, true);
          if (user) { user.full_name = fullName; Utils.store.set(CONFIG.USER_KEY, user); }
          Auth.initUI();
        } catch {
          Utils.toast('Failed to update profile', 'error');
        } finally {
          updateBtn.classList.remove('loading'); updateBtn.disabled = false;
        }
      });
    }

    // Danger zone — delete account
    const deleteBtn = document.getElementById('deleteAccountBtn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => Profile.confirmDelete());
    }

    // Disconnect YouTube
    const disconnectBtn = document.getElementById('disconnectYouTubeBtn');
    if (disconnectBtn) {
      disconnectBtn.addEventListener('click', () => Profile.disconnectYouTube());
    }
  },

  async connectYouTube() {
    if (CONFIG.MOCK_MODE) {
      Utils.toast('YouTube connection simulated (mock mode)', 'info');
      return;
    }
    const data = await API.youtube.authUrl();
    if (data?.auth_url) window.location.href = data.auth_url;
  },

  async disconnectYouTube() {
    if (!confirm('Disconnect your YouTube channel? You can reconnect anytime.')) return;
    try {
      await API.youtube.disconnect();
      Utils.toast('YouTube channel disconnected', 'success');
      location.reload();
    } catch {
      Utils.toast('Failed to disconnect', 'error');
    }
  },

  async confirmDelete() {
    const input = prompt('Type "DELETE" to permanently delete your account:');
    if (input !== 'DELETE') { Utils.toast('Account deletion cancelled', 'info'); return; }
    try {
      await API.account.delete();
      Auth.clearSession();
      Utils.toast('Account deleted. Goodbye!', 'success');
      setTimeout(() => window.location.href = CONFIG.PATHS.landing, 1500);
    } catch {
      Utils.toast('Failed to delete account', 'error');
    }
  },
};

document.addEventListener('DOMContentLoaded', () => Profile.init());
