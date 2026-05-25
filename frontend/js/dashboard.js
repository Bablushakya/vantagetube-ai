/**
 * dashboard.js — Dashboard page
 * VantageTube AI
 *
 * Flow:
 *  1. GET /api/youtube/status  → check if channel is connected
 *  2a. Not connected → show "Connect Channel" banner
 *  2b. Connected     → load channel stats + videos + insights
 */

const Dashboard = {
  channel: null,
  videos:  null,

  async init() {
    Dashboard.renderSkeletons();
    try {
      // Step 1: check connection status (never throws)
      const status = await API.youtube.status();

      if (!status || !status.connected) {
        Dashboard.renderNotConnected();
        return;
      }

      // Step 2: load data in parallel
      const [channel, videosData] = await Promise.all([
        API.youtube.channel(),
        API.youtube.videos(1),
      ]);

      Dashboard.channel = channel;
      Dashboard.videos  = videosData?.videos || [];

      Dashboard.renderKPIs(channel);
      Dashboard.renderGrowthChart(channel);
      Dashboard.renderRecentVideos(Dashboard.videos);
      Dashboard.renderInsights();
      Dashboard.loadTrendingPreview();
      Dashboard.loadQuota();
    } catch (err) {
      console.error('Dashboard load error:', err);
      Utils.toast('Failed to load dashboard data', 'error');
    }
  },

  /* ── Skeletons ────────────────────────────────────────── */
  renderSkeletons() {
    const kpiGrid = document.getElementById('kpiGrid');
    if (kpiGrid) {
      kpiGrid.innerHTML = ['Subscribers', 'Total Views', 'Watch Time', 'Avg CTR'].map(label => `
        <div class="kpi-card">
          <div class="kpi-label">${label}</div>
          <div class="skeleton skeleton-text" style="width:80px;height:28px;margin-top:8px;"></div>
          <div class="skeleton skeleton-text" style="width:50px;height:14px;margin-top:8px;"></div>
        </div>
      `).join('');
    }
  },

  /* ── Not connected state ──────────────────────────────── */
  renderNotConnected() {
    // Replace KPI grid with connect banner
    const kpiGrid = document.getElementById('kpiGrid');
    if (kpiGrid) {
      kpiGrid.innerHTML = `
        <div style="grid-column:1/-1;">
          <div style="
            background:linear-gradient(135deg,rgba(148,125,255,.12),rgba(77,220,198,.06));
            border:1px solid rgba(202,190,255,.2);
            border-radius:var(--r-xl);
            padding:var(--sp-10);
            text-align:center;
          ">
            <div style="font-size:3rem;margin-bottom:var(--sp-4);">📺</div>
            <h2 style="font-family:var(--font-display);font-size:1.5rem;font-weight:700;margin-bottom:var(--sp-3);">
              Connect Your YouTube Channel
            </h2>
            <p style="color:var(--text-muted);max-width:480px;margin:0 auto var(--sp-6);line-height:1.7;">
              Link your YouTube channel to unlock real analytics, video performance data, AI-powered insights, and automatic sync of new uploads.
            </p>
            <div style="display:flex;gap:var(--sp-4);justify-content:center;flex-wrap:wrap;margin-bottom:var(--sp-8);">
              <div style="display:flex;align-items:center;gap:var(--sp-2);font-size:.875rem;color:var(--text-muted);">
                <span style="color:var(--success);">✓</span> Real subscriber & view counts
              </div>
              <div style="display:flex;align-items:center;gap:var(--sp-2);font-size:.875rem;color:var(--text-muted);">
                <span style="color:var(--success);">✓</span> Video performance analytics
              </div>
              <div style="display:flex;align-items:center;gap:var(--sp-2);font-size:.875rem;color:var(--text-muted);">
                <span style="color:var(--success);">✓</span> Auto-sync new uploads
              </div>
              <div style="display:flex;align-items:center;gap:var(--sp-2);font-size:.875rem;color:var(--text-muted);">
                <span style="color:var(--success);">✓</span> AI content suggestions
              </div>
            </div>
            <button class="btn btn-primary btn-lg" onclick="Dashboard.connectYouTube()" id="connectYouTubeBtn">
              <span class="btn-text">🔗 Connect YouTube Channel</span>
            </button>
            <p style="font-size:.75rem;color:var(--text-faint);margin-top:var(--sp-4);">
              Read-only access · No posting permissions · Disconnect anytime
            </p>
          </div>
        </div>
      `;
    }

    // Clear other sections gracefully
    const tbody = document.getElementById('recentVideosTbody');
    if (tbody) {
      tbody.innerHTML = `
        <tr><td colspan="6">
          <div class="empty-state" style="padding:var(--sp-8);">
            <span>�</span>
            <p>Connect your YouTube channel to see your videos here.</p>
          </div>
        </td></tr>
      `;
    }

    const insightsFeed = document.getElementById('insightsFeed');
    if (insightsFeed) {
      insightsFeed.innerHTML = `
        <div style="text-align:center;padding:var(--sp-6);color:var(--text-faint);font-size:.875rem;">
          Connect your channel to get AI-powered insights.
        </div>
      `;
    }

    const trendingPreview = document.getElementById('trendingPreview');
    if (trendingPreview) Dashboard.loadTrendingPreview();
  },

  /* ── Connect YouTube ──────────────────────────────────── */
  async connectYouTube() {
    if (CONFIG.MOCK_MODE) {
      Utils.toast('YouTube connected (mock mode) ✅', 'success');
      setTimeout(() => location.reload(), 1000);
      return;
    }
    const btn = document.getElementById('connectYouTubeBtn');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }
    try {
      const data = await API.youtube.authUrl();
      if (data?.auth_url) {
        window.location.href = data.auth_url;
      } else {
        Utils.toast('Could not get OAuth URL', 'error');
        if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
      }
    } catch {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  /* ── KPI Cards ────────────────────────────────────────── */
  renderKPIs(ch) {
    if (!ch) return;
    const kpiGrid = document.getElementById('kpiGrid');
    if (!kpiGrid) return;

    const kpis = [
      { label: 'Subscribers',  value: Utils.formatNumber(ch.subscriber_count),    color: 'var(--primary)',     icon: '👥', trend: ch.subscriber_growth_pct },
      { label: 'Total Views',  value: Utils.formatNumber(ch.total_views),          color: 'var(--accent)',      icon: '👁️', trend: ch.view_growth_pct },
      { label: 'Watch Time',   value: Utils.formatWatchTime(ch.watch_time_minutes || 0), color: 'var(--orange)', icon: '⏱️', trend: null },
      { label: 'Avg CTR',      value: Utils.formatPercent(ch.avg_ctr || 0),        color: 'var(--primary-dim)', icon: '🎯', trend: null },
    ];

    kpiGrid.innerHTML = kpis.map(k => `
      <div class="kpi-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div class="kpi-label">${k.label}</div>
            <div class="kpi-value" style="color:${k.color};">${k.value}</div>
          </div>
          <span style="font-size:1.5rem;opacity:.7">${k.icon}</span>
        </div>
        ${k.trend != null ? `<div class="kpi-trend ${k.trend >= 0 ? 'up' : 'down'}">${Utils.trendHTML(k.trend)}</div>` : ''}
      </div>
    `).join('');

    // Channel name / handle in topbar
    Utils.setText('channelName',   ch.channel_name   || '');
    Utils.setText('channelHandle', ch.channel_handle || '');

    // Avatar
    document.querySelectorAll('.channel-avatar, #channelAvatar').forEach(el => {
      if (ch.thumbnail_url) {
        el.innerHTML = `<img src="${ch.thumbnail_url}" alt="${ch.channel_name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
      }
    });
  },

  /* ── Growth Chart ─────────────────────────────────────── */
  renderGrowthChart(ch) {
    const ctx = document.getElementById('viewsChartCanvas');
    if (!ctx || typeof Chart === 'undefined') return;
    const g = ch?.growth_chart;
    if (!g) return;

    if (window._growthChartInstance) window._growthChartInstance.destroy();
    window._growthChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: g.labels,
        datasets: [
          {
            label: 'Subscribers',
            data: g.subscribers,
            borderColor: '#947dff',
            backgroundColor: 'rgba(148,125,255,.1)',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.4,
            fill: true,
            yAxisID: 'ySubs',
          },
          {
            label: 'Views',
            data: g.views,
            borderColor: '#4ddcc6',
            backgroundColor: 'rgba(77,220,198,.05)',
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.4,
            fill: false,
            yAxisID: 'yViews',
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: '#a0a0c0', boxWidth: 12, font: { size: 12 } } } },
        scales: {
          x:      { ticks: { color: '#6b6b8a', maxTicksLimit: 7, maxRotation: 0 }, grid: { color: 'rgba(255,255,255,.04)' } },
          ySubs:  { type: 'linear', position: 'left',  ticks: { color: '#947dff', callback: v => Utils.formatNumber(v) }, grid: { color: 'rgba(255,255,255,.04)' } },
          yViews: { type: 'linear', position: 'right', ticks: { color: '#4ddcc6', callback: v => Utils.formatNumber(v) }, grid: { display: false } },
        },
      },
    });
  },

  /* ── Recent Videos Table ──────────────────────────────── */
  renderRecentVideos(videos) {
    const tbody = document.getElementById('recentVideosTbody');
    if (!tbody) return;

    if (!videos?.length) {
      tbody.innerHTML = `
        <tr><td colspan="6">
          <div class="empty-state" style="padding:var(--sp-8);">
            <span>📭</span>
            <p>No videos found. <button class="btn btn-ghost btn-sm" onclick="Dashboard.syncVideos()">Sync from YouTube</button></p>
          </div>
        </td></tr>
      `;
      return;
    }

    tbody.innerHTML = videos.slice(0, 8).map(v => `
      <tr style="cursor:pointer;" onclick="window.location.href='analyzer.html?video=${v.youtube_video_id}'">
        <td>
          <div style="display:flex;align-items:center;gap:var(--sp-3);">
            <img src="${v.thumbnail_url || `https://picsum.photos/seed/${v.youtube_video_id}/80/45`}"
                 alt="" style="width:80px;height:45px;border-radius:6px;object-fit:cover;flex-shrink:0;background:var(--surface-high);"
                 onerror="this.src='https://picsum.photos/seed/v/80/45'">
            <span style="font-weight:500;">${Utils.truncate(v.title, 55)}</span>
          </div>
        </td>
        <td style="color:var(--text-muted);">${Utils.formatTimeAgo(v.published_at)}</td>
        <td style="text-align:right;font-weight:600;">${Utils.formatNumber(v.view_count)}</td>
        <td style="text-align:right;color:var(--text-muted);">${Utils.formatNumber(v.like_count)}</td>
        <td style="text-align:right;">${Utils.scoreBadge(v.seo_score || 0)}</td>
        <td><a href="analyzer.html?video=${v.youtube_video_id}" class="btn btn-ghost btn-sm" onclick="event.stopPropagation()">Analyze</a></td>
      </tr>
    `).join('');
  },

  /* ── AI Insights ──────────────────────────────────────── */
  renderInsights() {
    const container = document.getElementById('insightsFeed');
    if (!container) return;
    const insights = (typeof MockData !== 'undefined' && MockData.insights) ? MockData.insights : [];
    if (!insights.length) {
      container.innerHTML = '<p style="color:var(--text-faint);font-size:.875rem;padding:var(--sp-4);">No insights yet.</p>';
      return;
    }
    container.innerHTML = insights.map(i => `
      <div class="insight-card insight-${i.type}">
        <span class="insight-icon">${i.icon}</span>
        <div>
          <div class="insight-title">${i.title}</div>
          <div class="insight-text">${i.text}</div>
        </div>
      </div>
    `).join('');
  },

  /* ── Trending Preview ─────────────────────────────────── */
  async loadTrendingPreview() {
    const container = document.getElementById('trendingPreview');
    if (!container) return;
    try {
      const data = await API.trending.get('tech', 'viral_score');
      const topics = (data?.topics || []).slice(0, 3);
      if (!topics.length) { container.innerHTML = ''; return; }

      container.innerHTML = topics.map(t => {
        const scoreColor = t.viral_score >= 90 ? 'var(--primary)' : t.viral_score >= 75 ? 'var(--accent)' : 'var(--orange)';
        return `
          <div class="card card-hover" style="padding:var(--sp-5);cursor:pointer;" onclick="window.location.href='trending.html'">
            <div style="display:flex;align-items:center;gap:var(--sp-3);margin-bottom:var(--sp-3);">
              <div style="width:44px;height:44px;border-radius:50%;border:2px solid ${scoreColor};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <span style="font-family:var(--font-display);font-size:.9rem;font-weight:900;color:${scoreColor};">${t.viral_score}</span>
              </div>
              <div style="flex:1;min-width:0;">
                <p style="font-size:.875rem;font-weight:600;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${t.title}</p>
              </div>
            </div>
            <div style="display:flex;gap:var(--sp-2);">
              <span class="badge badge-muted" style="font-size:.65rem;">📊 ${t.search_volume}</span>
              <span class="badge badge-muted" style="font-size:.65rem;">⚔️ ${t.competition}</span>
            </div>
          </div>
        `;
      }).join('');
    } catch {
      if (container) container.innerHTML = '';
    }
  },

  /* ── Daily Quota Widget ───────────────────────────────── */
  async loadQuota() {
    try {
      const profile = await API.profile.get();
      const usage   = profile?.usage;
      if (!usage) return;

      const pct  = Math.round((usage.requests_today / usage.requests_limit) * 100);
      const fill = document.querySelector('.quota-fill');
      const text = document.querySelector('.quota-text');
      if (fill) fill.style.width = `${pct}%`;
      if (text) text.textContent = `${usage.requests_today} / ${usage.requests_limit} requests used`;
    } catch {
      // Non-fatal
    }
  },

  /* ── Manual sync ──────────────────────────────────────── */
  async syncVideos() {
    Utils.toast('Syncing videos from YouTube…', 'info', null, 3000);
    try {
      const result = await API.youtube.sync();
      Utils.toast(`Sync complete: ${result.new} new, ${result.updated} updated`, 'success');
      setTimeout(() => location.reload(), 1500);
    } catch {
      Utils.toast('Sync failed', 'error');
    }
  },
};

document.addEventListener('DOMContentLoaded', () => Dashboard.init());
