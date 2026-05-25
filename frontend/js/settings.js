/**
 * settings.js — Settings page
 * VantageTube AI — Phase 5 Integration
 */

const Settings = {
  _data: {},

  async init() {
    try {
      const [settingsData, userData] = await Promise.all([
          API.settings.get(),
          API.auth.me()
      ]);
      Settings._data = settingsData;
      Settings.populate(settingsData, userData);
    } catch {
      Utils.toast('Failed to load settings', 'error');
    }
    Settings.bindTabs();
    Settings.bindForm();
    Settings.bindLogout();
    Settings.bindApiKeys();
  },

  populate(data, user) {
    if (user) {
        const nameInput = document.getElementById('settingsName');
        const emailInput = document.getElementById('settingsEmail');
        if (nameInput) nameInput.value = user.full_name || '';
        if (emailInput) emailInput.value = user.email || '';
    }
    
    // Toggles
    ['email_notifications', 'weekly_digest', 'generation_alerts'].forEach(key => {
      // Input IDs in HTML are slightly different: emailNotif, weeklyDigest, genAlerts
      const idMap = {
          email_notifications: 'emailNotif',
          weekly_digest: 'weeklyDigest',
          generation_alerts: 'genAlerts'
      };
      const el = document.getElementById(idMap[key]);
      if (el) el.checked = !!data[key];
    });
  },

  bindTabs() {
    const tabs = document.querySelectorAll('.settings-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const target = tab.dataset.tab;
            
            ['account', 'notifications', 'api', 'danger'].forEach(panel => {
                const p = document.getElementById('panel_' + panel);
                if (p) p.style.display = panel === target ? 'block' : 'none';
            });
            
            if (target === 'api') {
                Settings.loadApiKeys();
            }
        });
    });
  },

  bindForm() {
    // Save Account Button
    const saveAccountBtn = document.getElementById('saveAccountBtn');
    if (saveAccountBtn) {
        saveAccountBtn.addEventListener('click', async () => {
            const name = document.getElementById('settingsName').value;
            const currentPw = document.getElementById('currentPassword').value;
            const newPw = document.getElementById('newPassword').value;
            
            saveAccountBtn.classList.add('loading');
            saveAccountBtn.disabled = true;
            try {
                if (name) {
                    await API.profile.update({ full_name: name });
                }
                
                if (currentPw && newPw) {
                    await API.settings.changePassword({ current_password: currentPw, new_password: newPw });
                    document.getElementById('currentPassword').value = '';
                    document.getElementById('newPassword').value = '';
                    Utils.toast('Account settings and password updated', 'success');
                } else if (!currentPw && !newPw) {
                    Utils.toast('Account settings updated', 'success');
                } else {
                    Utils.toast('Both current and new password are required to change it', 'warning');
                }
            } catch (err) {
                Utils.toast(err.message || 'Failed to update account', 'error');
            } finally {
                saveAccountBtn.classList.remove('loading');
                saveAccountBtn.disabled = false;
            }
        });
    }

    // Save Notifications Button
    const saveNotifBtn = document.getElementById('saveNotifBtn');
    if (saveNotifBtn) {
        saveNotifBtn.addEventListener('click', async () => {
            const updates = {
                email_notifications: document.getElementById('emailNotif').checked,
                weekly_digest: document.getElementById('weeklyDigest').checked,
                generation_alerts: document.getElementById('genAlerts').checked
            };
            await Settings.save(updates, saveNotifBtn);
        });
    }
  },

  async save(updates, btn) {
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }
    try {
      await API.settings.update(updates);
      Utils.toast('Settings saved ✓', 'success', null, 2000);
    } catch {
      Utils.toast('Failed to save settings', 'error');
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  async loadApiKeys() {
    const list = document.getElementById('apiKeysList');
    if (!list) return;
    try {
        const keys = await API.apiKeys.list();
        if (!keys.length) {
            list.innerHTML = `<div style="text-align:center;padding:var(--sp-6);color:var(--text-faint);">No API keys generated yet.</div>`;
            return;
        }
        
        list.innerHTML = keys.map(k => `
            <div class="input-group">
                <label class="input-label">${k.name}</label>
                <div style="display:flex;gap:var(--sp-3);">
                  <input class="input" type="text" value="${k.key_prefix}" disabled style="opacity:.7;flex:1;font-family:monospace;"/>
                  <span class="badge badge-success" style="flex-shrink:0;align-self:center;">✅ Active</span>
                  <button class="btn btn-ghost btn-icon" onclick="Settings.revokeApiKey('${k.id}')" title="Revoke Key">🗑️</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = `<div style="color:var(--error);padding:var(--sp-4);">Failed to load API keys</div>`;
    }
  },

  bindApiKeys() {
    const createBtn = document.getElementById('createApiKeyBtn');
    if (createBtn) {
        createBtn.addEventListener('click', async () => {
            const name = prompt("Enter a name for the new API Key:");
            if (!name) return;
            
            createBtn.classList.add('loading');
            createBtn.disabled = true;
            try {
                const data = await API.apiKeys.create(name);
                document.getElementById('newApiKeyInput').value = data.raw_key;
                document.getElementById('apiKeyModal').classList.add('active');
                await Settings.loadApiKeys();
            } catch (err) {
                Utils.toast('Failed to create API key', 'error');
            } finally {
                createBtn.classList.remove('loading');
                createBtn.disabled = false;
            }
        });
    }
  },

  async revokeApiKey(id) {
    if (!confirm('Are you sure you want to revoke this API key? Applications using it will immediately stop working.')) return;
    try {
        await API.apiKeys.revoke(id);
        Utils.toast('API Key revoked', 'success');
        await Settings.loadApiKeys();
    } catch {
        Utils.toast('Failed to revoke API key', 'error');
    }
  },

  deleteAccount() {
      const input = document.getElementById('confirmDeleteInput').value;
      if (input !== 'DELETE') {
          Utils.toast('Please type DELETE to confirm', 'error');
          return;
      }
      document.getElementById('deleteModal').classList.remove('active');
      API.account.delete().then(() => {
          Auth.clearSession();
          Utils.toast('Account deleted. Goodbye!', 'success');
          setTimeout(() => window.location.href = CONFIG.PATHS.landing, 1500);
      }).catch(() => {
          Utils.toast('Failed to delete account', 'error');
      });
  },

  bindLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => Auth.logout());
    }
  },
};

document.addEventListener('DOMContentLoaded', () => Settings.init());
