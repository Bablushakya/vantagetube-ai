/**
 * channel.js — Channel Overview page
 * VantageTube AI
 */
const Channel = {
  state: {
    page: 1,
    limit: 10,
    loading: false,
    hasMore: true,
  },

  async init() {
    try {
      // Check connection first
      const status = await API.youtube.status();
      if (!status || !status.connected) {
        Channel.renderNotConnected();
        return;
      }

      const [ch] = await Promise.all([
        API.youtube.channel(),
      ]);

      if (!ch || ch.connected === false) {
        Channel.renderNotConnected();
        return;
      }

      Channel.renderHeader(ch);
      Channel.renderKPIs(ch);
      Channel.renderGrowthChart(ch);
      Channel.renderDemographics();
      
      await Channel.loadMoreVideos(true);
      Channel.setupInfiniteScroll();
    } catch (err) {
      console.error('Channel page error:', err);
      Utils.toast('Failed to load channel data', 'error');
    }
  },

  renderNotConnected() {
    const main = document.querySelector('.content-area') || document.querySelector('main');
    if (!main) return;
    main.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:60vh;">
        <div style="text-align:center;max-width:480px;">
          <div style="font-size:4rem;margin-bottom:var(--sp-5);">📺</div>
          <h2 style="font-family:var(--font-display);font-size:1.5rem;font-weight:700;margin-bottom:var(--sp-3);">
            No YouTube Channel Connected
          </h2>
          <p style="color:var(--text-muted);margin-bottom:var(--sp-6);line-height:1.7;">
            Connect your YouTube channel to see subscriber counts, view stats, watch time, CTR, and your full video library.
          </p>
          <button class="btn btn-primary btn-lg" onclick="Channel.connectYouTube()" id="connectBtn">
            <span class="btn-text">🔗 Connect YouTube Channel</span>
          </button>
          <p style="font-size:.75rem;color:var(--text-faint);margin-top:var(--sp-4);">
            Read-only access · No posting permissions
          </p>
        </div>
      </div>
    `;
  },

  async connectYouTube() {
    if (CONFIG.MOCK_MODE) {
      Utils.toast('YouTube connected (mock mode)', 'success');
      setTimeout(() => location.reload(), 1000);
      return;
    }
    const btn = document.getElementById('connectBtn');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }
    try {
      const data = await API.youtube.authUrl();
      if (data?.auth_url) window.location.href = data.auth_url;
    } catch {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  renderHeader(ch) {
    const avatarEl = document.getElementById('channelAvatar');
    if (avatarEl) {
      avatarEl.innerHTML = ch.thumbnail_url
        ? `<img src="${ch.thumbnail_url}" alt="${ch.channel_name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" onerror="this.outerHTML='<span style=font-size:2rem>📺</span>'">`
        : '<span style="font-size:2rem">📺</span>';
    }
    Utils.setText('channelName',   ch.channel_name);
    Utils.setText('channelHandle', ch.channel_handle || '');
    Utils.setText('channelSubs',   Utils.formatNumber(ch.subscriber_count) + ' subscribers');
    Utils.setText('channelVideos', Utils.formatNumber(ch.video_count) + ' videos');
    Utils.setText('channelJoined', 'Connected ' + Utils.formatTimeAgo(ch.connected_at || ch.updated_at));
  },

  renderKPIs(ch) {
    const kpiRow = document.getElementById('kpiRow');
    if (!kpiRow) return;

    const kpis = [
      { id: 'kpiSubs',      val: Utils.formatNumber(ch.subscriber_count),         label: 'Subscribers',  icon: '👥', trend: ch.subscriber_growth_pct, color: 'var(--primary)' },
      { id: 'kpiViews',     val: Utils.formatNumber(ch.total_views),               label: 'Total Views',  icon: '👁️', trend: ch.view_growth_pct,       color: 'var(--accent)' },
      { id: 'kpiVideos',    val: Utils.formatNumber(ch.video_count),               label: 'Total Videos', icon: '🎬', trend: null,                      color: 'var(--orange)' },
      { id: 'kpiWatchTime', val: Utils.formatWatchTime(ch.watch_time_minutes || 0),label: 'Watch Time',   icon: '⏱️', trend: null,                      color: 'var(--primary-dim)' },
      { id: 'kpiCTR',       val: Utils.formatPercent(ch.avg_ctr || 0),             label: 'Avg CTR',      icon: '🎯', trend: null,                      color: 'var(--accent)' },
      { id: 'kpiDuration',  val: Utils.formatDuration(ch.avg_view_duration || 0),  label: 'Avg Duration', icon: '⏳', trend: null,                      color: 'var(--orange)' },
    ];

    kpiRow.innerHTML = kpis.map(k => `
      <div class="kpi-card card-hover">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div class="kpi-label">${k.label}</div>
            <div class="kpi-value" style="color:${k.color};font-size:1.6rem;">${k.val}</div>
          </div>
          <span style="font-size:1.5rem;opacity:.7">${k.icon}</span>
        </div>
        ${k.trend != null ? `<div class="kpi-trend ${k.trend >= 0 ? 'up' : 'down'}">${k.trend >= 0 ? '↑' : '↓'} ${Math.abs(k.trend).toFixed(1)}%</div>` : ''}
      </div>
    `).join('');
  },

  renderGrowthChart(ch) {
    const g = ch.growth_chart;
    if (!g) return;
    if (typeof Charts !== 'undefined') {
      Charts.line('subscriberChartCanvas', g.labels,
        [{ label: 'Subscribers', data: g.subscribers, color: '#cabeff' }]);
      Charts.bar('viewsBarCanvas', g.labels.slice(-7), g.views.slice(-7));
    }
  },

  async loadMoreVideos(isInitial = false) {
    if (Channel.state.loading || (!Channel.state.hasMore && !isInitial)) return;
    Channel.state.loading = true;
    
    const tbody = document.getElementById('topVideosTbody');
    if (!tbody) return;
    
    if (isInitial) {
      tbody.innerHTML = '';
      Channel.state.page = 1;
      Channel.state.hasMore = true;
    }
    
    const loadingRowId = 'videosLoadingRow';
    let loadingRow = document.getElementById(loadingRowId);
    if (!loadingRow) {
      loadingRow = document.createElement('tr');
      loadingRow.id = loadingRowId;
      loadingRow.innerHTML = `<td colspan="7" style="text-align:center;padding:var(--sp-4);color:var(--text-faint);"><div class="spinner" style="display:inline-block;width:24px;height:24px;border:2px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin 1s linear infinite;"></div></td>`;
      tbody.appendChild(loadingRow);
    }
    
    try {
      const data = await API.youtube.videos(Channel.state.page, Channel.state.limit);
      const videos = data?.videos || [];
      
      if (loadingRow) loadingRow.remove();
      
      if (videos.length === 0 && isInitial) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:var(--sp-8);color:var(--text-faint);">No videos found.</td></tr>`;
        Channel.state.hasMore = false;
      } else {
        Channel.appendVideos(videos, (Channel.state.page - 1) * Channel.state.limit);
        Channel.state.page += 1;
        if (videos.length < Channel.state.limit) Channel.state.hasMore = false;
      }
    } catch (err) {
      if (loadingRow) loadingRow.remove();
      console.error('Failed to load videos:', err);
      Utils.toast('Failed to load videos', 'error');
    } finally {
      Channel.state.loading = false;
    }
  },

  appendVideos(videos, offsetIndex) {
    const tbody = document.getElementById('topVideosTbody');
    if (!tbody) return;
    
    const html = videos.map((v, i) => `
      <tr>
        <td style="color:var(--text-faint);font-weight:700;font-size:1.1rem;">#${offsetIndex + i + 1}</td>
        <td>
          <div class="td-title">
            <img class="td-thumb" src="${v.thumbnail_url || `https://picsum.photos/seed/${v.youtube_video_id}/80/45`}"
                 onerror="this.style.background='var(--surface-highest)'" style="width:80px;height:45px;border-radius:6px;object-fit:cover;"/>
            <div>
              <div style="font-weight:500;color:var(--text);">${Utils.truncate(v.title, 50)}</div>
              <div style="font-size:.75rem;color:var(--text-faint);">${Utils.formatTimeAgo(v.published_at)}</div>
            </div>
          </div>
        </td>
        <td style="font-weight:600;">${Utils.formatNumber(v.view_count)}</td>
        <td style="color:var(--text-muted);">${Utils.formatNumber(v.like_count)}</td>
        <td>${Utils.formatPercent(v.view_count > 0 ? ((v.like_count / v.view_count) * 100).toFixed(1) : 0)}</td>
        <td>${Utils.scoreBadge(v.seo_score || 0)}</td>
        <td><a href="analyzer.html?v=${v.youtube_video_id}" class="btn btn-ghost btn-sm">Analyze</a></td>
      </tr>
    `).join('');
    
    tbody.insertAdjacentHTML('beforeend', html);
  },

  setupInfiniteScroll() {
    const tbody = document.getElementById('topVideosTbody');
    if (!tbody) return;
    
    const tableContainer = tbody.closest('.card') || tbody.parentElement;
    if (!tableContainer) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && Channel.state.hasMore && !Channel.state.loading) {
        Channel.loadMoreVideos();
      }
    }, { root: null, rootMargin: '100px', threshold: 0.1 });
    
    let sentinel = document.getElementById('videosSentinel');
    if (!sentinel) {
      sentinel = document.createElement('div');
      sentinel.id = 'videosSentinel';
      sentinel.style.height = '10px';
      tableContainer.appendChild(sentinel);
    }
    
    observer.observe(sentinel);
  },

  renderDemographics() {
    if (typeof Charts === 'undefined') return;
    Charts.doughnut('deviceChartCanvas', ['Mobile', 'Desktop', 'Tablet', 'TV'], [62, 28, 6, 4]);
    Charts.doughnut('ageChartCanvas', ['18-24', '25-34', '35-44', '45-54', '55+'], [28, 38, 20, 9, 5]);
  },
};

document.addEventListener('DOMContentLoaded', () => Channel.init());
