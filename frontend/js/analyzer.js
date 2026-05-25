/**
 * analyzer.js — Video Analyzer page
 * VantageTube AI
 *
 * Uses real YouTube Analytics API v2 data from the backend.
 * Exposes window.Analyzer so inline onclick handlers work.
 */

/* ── Chart instance registry ─────────────────────────────── */
const _charts = {};

function _destroyChart(key) {
  if (_charts[key]) { _charts[key].destroy(); delete _charts[key]; }
}

/* ── Dark-theme Chart.js base options ────────────────────── */
function _chartOpts(overrides = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 400 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1c1a26',
        borderColor: '#3a3650',
        borderWidth: 1,
        titleColor: '#e8e2f5',
        bodyColor: '#a097c0',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(58,54,80,.3)', drawBorder: false },
        ticks: { color: '#6b6385', font: { size: 11 }, maxTicksLimit: 8, maxRotation: 0 },
        border: { display: false },
      },
      y: {
        grid: { color: 'rgba(58,54,80,.3)', drawBorder: false },
        ticks: { color: '#6b6385', font: { size: 11 }, callback: v => Utils.formatNumber(v) },
        border: { display: false },
      },
    },
    ...overrides,
  };
}

/* ── Score helpers ───────────────────────────────────────── */
function _scoreColor(s) {
  return s >= 80 ? '#4ade80' : s >= 60 ? '#fbbf24' : '#f87171';
}
function _scoreLabel(s) {
  return s >= 80 ? 'Excellent' : s >= 60 ? 'Good' : s >= 40 ? 'Average' : 'Needs Work';
}

/* ══════════════════════════════════════════════════════════
   Analyzer
   ══════════════════════════════════════════════════════════ */
const Analyzer = {
  currentVideoId: null,
  analyticsData:  null,
  videoMeta:      {},
  videoState:     { page: 1, limit: 10, loading: false, hasMore: true },

  /* ── Init ─────────────────────────────────────────────── */
  async init() {
    Analyzer.setupCustomDropdown();
    await Analyzer.loadNextVideoPage(true);
    Analyzer.bindTabs();
    const videoId = Utils.getParam('video') || Utils.getParam('v');
    if (videoId) await Analyzer.loadAnalytics(videoId);
  },

  setupCustomDropdown() {
    const selectTrigger = document.getElementById('customSelectTrigger');
    const selectOptions = document.getElementById('customSelectOptions');
    const customSelect = document.getElementById('customVideoSelect');
    if (!selectTrigger || !selectOptions || !customSelect) return;

    selectTrigger.addEventListener('click', () => {
      const isExpanded = selectOptions.style.display === 'block';
      selectOptions.style.display = isExpanded ? 'none' : 'block';
    });

    document.addEventListener('click', (e) => {
      if (!customSelect.contains(e.target)) {
        selectOptions.style.display = 'none';
      }
    });

    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && Analyzer.videoState.hasMore && !Analyzer.videoState.loading) {
        Analyzer.loadNextVideoPage();
      }
    }, { root: selectOptions, rootMargin: '20px', threshold: 0.1 });

    const sentinel = document.createElement('div');
    sentinel.id = 'videoOptionsSentinel';
    sentinel.style.height = '10px';
    selectOptions.appendChild(sentinel);
    observer.observe(sentinel);
  },

  async loadNextVideoPage(isInitial = false) {
    if (Analyzer.videoState.loading || (!Analyzer.videoState.hasMore && !isInitial)) return;
    Analyzer.videoState.loading = true;

    const selectOptions = document.getElementById('customSelectOptions');
    const selectLabel = document.getElementById('customSelectLabel');
    const hiddenInput = document.getElementById('videoSelect');
    if (!selectOptions || !selectLabel || !hiddenInput) return;

    if (isInitial) {
      Analyzer.videoState.page = 1;
      Analyzer.videoState.hasMore = true;
      Array.from(selectOptions.children).forEach(child => {
        if (child.id !== 'videoOptionsSentinel') child.remove();
      });
      selectLabel.textContent = 'Loading videos...';
    }

    try {
      const data = await API.youtube.videos(Analyzer.videoState.page, Analyzer.videoState.limit);
      const videos = data?.videos || [];
      videos.forEach(v => { Analyzer.videoMeta[v.youtube_video_id] = v; });

      if (isInitial) {
        if (!videos.length) {
          selectLabel.textContent = 'No videos found — sync your channel first';
          Analyzer.videoState.hasMore = false;
          return;
        } else {
          selectLabel.textContent = '— Select a video to analyse —';
        }
      }

      const sentinel = document.getElementById('videoOptionsSentinel');
      
      videos.forEach(v => {
        const opt = document.createElement('div');
        opt.className = 'custom-select-option';
        opt.dataset.value = v.youtube_video_id;
        opt.textContent = Utils.truncate(v.title, 65);
        if (v.youtube_video_id === Analyzer.currentVideoId) {
            opt.classList.add('selected');
            selectLabel.textContent = opt.textContent;
            hiddenInput.value = v.youtube_video_id;
        }
        opt.addEventListener('click', () => {
          selectLabel.textContent = opt.textContent;
          hiddenInput.value = v.youtube_video_id;
          selectOptions.style.display = 'none';
          
          document.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
          opt.classList.add('selected');
          
          Analyzer.loadAnalytics(v.youtube_video_id);
        });
        selectOptions.insertBefore(opt, sentinel);
      });

      Analyzer.videoState.page += 1;
      if (videos.length < Analyzer.videoState.limit) {
        Analyzer.videoState.hasMore = false;
        if (sentinel) sentinel.style.display = 'none';
      }

    } catch (err) {
      if (isInitial) selectLabel.textContent = 'Failed to load videos';
      console.error('[Analyzer] loadNextVideoPage:', err);
    } finally {
      Analyzer.videoState.loading = false;
    }
  },

  /* ── Main entry — called by Analyse button ────────────── */
  async loadAnalytics(videoId) {
    if (!videoId) return;
    Analyzer.currentVideoId = videoId;

    const hiddenInput = document.getElementById('videoSelect');
    if (hiddenInput) hiddenInput.value = videoId;
    
    // Attempt to update the label if the option is already loaded
    const opt = document.querySelector(`.custom-select-option[data-value="${videoId}"]`);
    if (opt) {
        document.getElementById('customSelectLabel').textContent = opt.textContent;
        document.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
    }

    document.getElementById('emptyState').style.display     = 'none';
    document.getElementById('analyticsPanel').style.display = '';

    Analyzer._hideBanner();
    Analyzer.showLoading();

    try {
      const [analytics, seo] = await Promise.all([
        API.videos.analytics(videoId),
        API.videos.seoScore(videoId),
      ]);
      Analyzer.analyticsData = analytics;

      Analyzer.renderVideoHeader(videoId, analytics);
      Analyzer.renderKpiCards(analytics);
      Analyzer.renderCharts(analytics);
      Analyzer.renderTrafficList(analytics.traffic_sources);
      Analyzer.renderCountryList(analytics.top_countries);
      Analyzer.renderInsights(analytics.insights);
      Analyzer.renderSeoCard(seo);
    } catch (err) {
      console.error('[Analyzer] loadAnalytics:', err);
      Analyzer.showError(err?.message || 'Failed to load analytics. Please try again.');
    }
  },

  /* ── Loading skeletons ────────────────────────────────── */
  showLoading() {
    const skel = '<div class="skeleton skeleton-text" style="width:70px;height:22px;display:inline-block;"></div>';
    ['statViews','statWatchTime','statCTR','statRetention',
     'statLikes','statComments','statShares','statImpressions','perfScore']
      .forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = skel; });

    ['viewsLineCanvas','watchTimeCanvas','retentionCanvas','engagementCanvas',
     'subsCanvas','trafficCanvas','deviceCanvas'].forEach(id => {
      _destroyChart(id);
      const c = document.getElementById(id);
      if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
    });

    ['trafficList','countryList','insightsList'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<div class="skeleton skeleton-box" style="height:80px;"></div>';
    });
  },

  /* ── Error banner ─────────────────────────────────────── */
  showError(msg) {
    let b = document.getElementById('_analyzerBanner');
    if (!b) {
      b = document.createElement('div');
      b.id = '_analyzerBanner';
      b.style.cssText = 'padding:var(--sp-4) var(--sp-5);background:rgba(248,113,113,.1);border:1px solid rgba(248,113,113,.3);border-radius:var(--r-md);color:var(--error);font-size:.875rem;margin-bottom:var(--sp-5);display:flex;align-items:center;gap:var(--sp-3);';
      const panel = document.getElementById('analyticsPanel');
      if (panel) panel.insertBefore(b, panel.firstChild);
    }
    b.innerHTML = `<span>❌</span><span>${msg}</span>`;
    b.style.display = 'flex';
    setTimeout(() => { if (b) b.style.display = 'none'; }, 8000);
  },

  _hideBanner() {
    const b = document.getElementById('_analyzerBanner');
    if (b) b.style.display = 'none';
  },

  /* ── Video header ─────────────────────────────────────── */
  renderVideoHeader(videoId, data) {
    const meta = Analyzer.videoMeta[videoId] || {};

    const thumb = document.getElementById('videoThumb');
    if (thumb) {
      thumb.src = data.thumbnail_url || meta.thumbnail_url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      thumb.onerror = () => { thumb.src = `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`; };
    }

    Utils.setText('videoTitle',     data.title || meta.title || `Video ${videoId}`);
    Utils.setText('videoPublished', Utils.formatDate(data.published_at || meta.published_at));
    Utils.setText('videoDuration',  Utils.formatDuration(data.duration_seconds || meta.duration_seconds || 0));
    Utils.setText('videoViews',     Utils.formatNumber(data.lifetime?.views || meta.view_count || data.views || 0) + ' total views');

    const score = data.performance_score || 0;
    const color = _scoreColor(score);
    const scoreEl = document.getElementById('perfScore');
    const barEl   = document.getElementById('scoreBar');
    const labelEl = document.getElementById('scoreLabel');
    if (scoreEl)  { scoreEl.textContent = score; scoreEl.style.color = color; }
    if (barEl)    { barEl.style.width = `${score}%`; barEl.style.background = color; }
    if (labelEl)  { labelEl.textContent = _scoreLabel(score); labelEl.style.color = color; }
  },

  /* ── KPI cards ────────────────────────────────────────── */
  renderKpiCards(d) {
    Utils.setText('statViews',       Utils.formatNumber(d.views));
    Utils.setText('statWatchTime',   Utils.formatWatchTime(d.watch_time_minutes || 0));
    Utils.setText('statCTR',         Utils.formatPercent(d.ctr || 0));
    Utils.setText('statRetention',   Utils.formatPercent(d.retention_rate || 0));
    Utils.setText('statLikes',       Utils.formatNumber(d.likes));
    Utils.setText('statComments',    Utils.formatNumber(d.comments));
    Utils.setText('statShares',      Utils.formatNumber(d.shares));
    Utils.setText('statImpressions', Utils.formatNumber(d.impressions || 0));
  },

  /* ── All charts ───────────────────────────────────────── */
  renderCharts(d) {
    if (typeof Chart === 'undefined') return;

    const vc     = d.views_chart        || {};
    const wtc    = d.watch_time_chart   || {};
    const rc     = d.retention_chart    || {};
    const ec     = d.engagement_chart   || {};
    const sc     = d.subscribers_chart  || {};
    const labels = vc.labels || [];

    /* 1 ── Daily Views bar */
    _destroyChart('viewsLineCanvas');
    const vCanvas = document.getElementById('viewsLineCanvas');
    if (vCanvas && labels.length) {
      _charts['viewsLineCanvas'] = new Chart(vCanvas, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Views',
            data: vc.data || [],
            backgroundColor: 'rgba(148,125,255,.55)',
            borderColor: '#947dff',
            borderWidth: 1,
            borderRadius: 4,
            borderSkipped: false,
          }],
        },
        options: _chartOpts({
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${Utils.formatNumber(ctx.parsed.y)} views` } } },
        }),
      });
    }

    /* 2 ── Watch Time line */
    _destroyChart('watchTimeCanvas');
    const wtCanvas = document.getElementById('watchTimeCanvas');
    if (wtCanvas && (wtc.data || []).length) {
      _charts['watchTimeCanvas'] = new Chart(wtCanvas, {
        type: 'line',
        data: {
          labels: wtc.labels || labels,
          datasets: [{
            label: 'Watch Time (min)',
            data: wtc.data,
            borderColor: '#4ddcc6',
            backgroundColor: 'rgba(77,220,198,.12)',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 5,
            fill: true,
            tension: 0.4,
          }],
        },
        options: _chartOpts({
          scales: {
            x: { grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', maxTicksLimit: 8, maxRotation: 0 }, border: { display: false } },
            y: { grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', callback: v => Utils.formatWatchTime(v) }, border: { display: false } },
          },
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${Utils.formatWatchTime(ctx.parsed.y)}` } } },
        }),
      });
    }

    /* 3 ── Audience Retention line */
    _destroyChart('retentionCanvas');
    const rCanvas = document.getElementById('retentionCanvas');
    const retData = (rc.data || []).length ? rc.data : Analyzer._syntheticRetention(d.retention_rate || 0, labels.length);
    if (rCanvas && retData.length) {
      _charts['retentionCanvas'] = new Chart(rCanvas, {
        type: 'line',
        data: {
          labels: rc.labels || labels,
          datasets: [{
            label: 'Retention %',
            data: retData,
            borderColor: '#ffb780',
            backgroundColor: 'rgba(255,183,128,.1)',
            borderWidth: 2,
            pointRadius: 0,
            pointHoverRadius: 5,
            fill: true,
            tension: 0.4,
          }],
        },
        options: _chartOpts({
          scales: {
            x: { grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', maxTicksLimit: 8, maxRotation: 0 }, border: { display: false } },
            y: { min: 0, max: 100, grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', callback: v => v + '%' }, border: { display: false } },
          },
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y}% retained` } } },
        }),
      });
    }

    /* 4 ── Engagement multi-line */
    _destroyChart('engagementCanvas');
    const eCanvas = document.getElementById('engagementCanvas');
    if (eCanvas && (ec.likes || []).length) {
      _charts['engagementCanvas'] = new Chart(eCanvas, {
        type: 'line',
        data: {
          labels: ec.labels || labels,
          datasets: [
            {
              label: 'Likes',
              data: ec.likes || [],
              borderColor: '#cabeff',
              backgroundColor: 'rgba(202,190,255,.08)',
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4,
              fill: false,
              tension: 0.4,
            },
            {
              label: 'Comments',
              data: ec.comments || [],
              borderColor: '#4ddcc6',
              backgroundColor: 'rgba(77,220,198,.08)',
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4,
              fill: false,
              tension: 0.4,
            },
            {
              label: 'Shares',
              data: ec.shares || [],
              borderColor: '#ffb780',
              backgroundColor: 'rgba(255,183,128,.08)',
              borderWidth: 2,
              pointRadius: 0,
              pointHoverRadius: 4,
              fill: false,
              tension: 0.4,
            },
          ],
        },
        options: _chartOpts({
          plugins: {
            legend: {
              display: true,
              labels: { color: '#a097c0', font: { size: 11 }, usePointStyle: true, padding: 16 },
            },
            tooltip: { mode: 'index', intersect: false },
          },
        }),
      });
    }

    /* 5 ── Subscribers gained/lost bar */
    _destroyChart('subsCanvas');
    const sCanvas = document.getElementById('subsCanvas');
    if (sCanvas && (sc.gained || []).length) {
      _charts['subsCanvas'] = new Chart(sCanvas, {
        type: 'bar',
        data: {
          labels: sc.labels || labels,
          datasets: [
            {
              label: 'Gained',
              data: sc.gained || [],
              backgroundColor: 'rgba(74,222,128,.6)',
              borderColor: '#4ade80',
              borderWidth: 1,
              borderRadius: 3,
              borderSkipped: false,
            },
            {
              label: 'Lost',
              data: (sc.lost || []).map(v => -v),
              backgroundColor: 'rgba(248,113,113,.5)',
              borderColor: '#f87171',
              borderWidth: 1,
              borderRadius: 3,
              borderSkipped: false,
            },
          ],
        },
        options: _chartOpts({
          plugins: {
            legend: {
              display: true,
              labels: { color: '#a097c0', font: { size: 11 }, usePointStyle: true, padding: 16 },
            },
          },
          scales: {
            x: { stacked: true, grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', maxTicksLimit: 8, maxRotation: 0 }, border: { display: false } },
            y: { stacked: false, grid: { color: 'rgba(58,54,80,.3)' }, ticks: { color: '#6b6385', callback: v => Utils.formatNumber(Math.abs(v)) }, border: { display: false } },
          },
        }),
      });
    }

    /* 6 ── Traffic sources doughnut */
    _destroyChart('trafficCanvas');
    const tCanvas = document.getElementById('trafficCanvas');
    const sources = d.traffic_sources || [];
    if (tCanvas && sources.length) {
      _charts['trafficCanvas'] = new Chart(tCanvas, {
        type: 'doughnut',
        data: {
          labels: sources.map(s => s.source),
          datasets: [{
            data: sources.map(s => s.pct),
            backgroundColor: ['#947dff','#4ddcc6','#ffb780','#f87171','#60a5fa','#a78bfa','#34d399'],
            borderWidth: 0,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { display: true, position: 'right', labels: { color: '#a097c0', font: { size: 11 }, padding: 12, usePointStyle: true } },
            tooltip: { backgroundColor: '#1c1a26', borderColor: '#3a3650', borderWidth: 1, titleColor: '#e8e2f5', bodyColor: '#a097c0', callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed}%` } },
          },
        },
      });
    }

    /* 7 ── Device types doughnut */
    _destroyChart('deviceCanvas');
    const dCanvas = document.getElementById('deviceCanvas');
    const devices = d.devices || [];
    if (dCanvas && devices.length) {
      _charts['deviceCanvas'] = new Chart(dCanvas, {
        type: 'doughnut',
        data: {
          labels: devices.map(d => d.device),
          datasets: [{
            data: devices.map(d => d.pct),
            backgroundColor: ['#947dff','#4ddcc6','#ffb780','#f87171','#60a5fa'],
            borderWidth: 0,
            hoverOffset: 6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { display: true, position: 'right', labels: { color: '#a097c0', font: { size: 11 }, padding: 12, usePointStyle: true } },
            tooltip: { backgroundColor: '#1c1a26', borderColor: '#3a3650', borderWidth: 1, titleColor: '#e8e2f5', bodyColor: '#a097c0', callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed}%` } },
          },
        },
      });
    }
  },

  /* Synthetic retention curve when daily data is flat */
  _syntheticRetention(avgRetention, n) {
    if (!n) return [];
    return Array.from({ length: n }, (_, i) => {
      const p = i / Math.max(n - 1, 1);
      return Math.round(100 - (100 - avgRetention) * Math.pow(p, 0.55));
    });
  },

  /* ── Traffic sources list ─────────────────────────────── */
  renderTrafficList(sources) {
    const el = document.getElementById('trafficList');
    if (!el) return;
    if (!sources?.length) { el.innerHTML = '<p style="color:var(--text-faint);font-size:.875rem;">No traffic data available.</p>'; return; }
    el.innerHTML = sources.map(s => `
      <div style="margin-bottom:var(--sp-4);">
        <div style="display:flex;justify-content:space-between;margin-bottom:5px;">
          <span style="font-size:.875rem;">${s.source}</span>
          <span style="font-size:.875rem;font-weight:600;color:var(--primary);">${s.pct}%</span>
        </div>
        <div style="height:5px;background:var(--border);border-radius:var(--r-full);overflow:hidden;">
          <div style="height:100%;width:${s.pct}%;background:var(--grad-primary);border-radius:var(--r-full);transition:width .8s ease;"></div>
        </div>
        <div style="font-size:.75rem;color:var(--text-faint);margin-top:3px;">${Utils.formatNumber(s.views || 0)} views</div>
      </div>
    `).join('');
  },

  /* ── Country list ─────────────────────────────────────── */
  renderCountryList(countries) {
    const el = document.getElementById('countryList');
    if (!el) return;
    if (!countries?.length) { el.innerHTML = '<p style="color:var(--text-faint);font-size:.875rem;">No country data available.</p>'; return; }
    el.innerHTML = countries.map((c, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-3) 0;border-bottom:1px solid var(--border);">
        <div style="display:flex;align-items:center;gap:var(--sp-3);">
          <span style="font-size:.7rem;color:var(--text-faint);width:18px;">#${i + 1}</span>
          <span style="font-size:.875rem;">${c.country}</span>
        </div>
        <div style="display:flex;align-items:center;gap:var(--sp-3);">
          <div style="width:56px;height:4px;background:var(--border);border-radius:var(--r-full);overflow:hidden;">
            <div style="height:100%;width:${c.pct}%;background:var(--accent);border-radius:var(--r-full);"></div>
          </div>
          <span style="font-size:.875rem;font-weight:600;color:var(--accent);min-width:36px;text-align:right;">${c.pct}%</span>
        </div>
      </div>
    `).join('');
  },

  /* ── AI Insights ──────────────────────────────────────── */
  renderInsights(insights) {
    const el = document.getElementById('insightsList');
    if (!el) return;
    if (!insights?.length) { el.innerHTML = '<p style="color:var(--text-faint);font-size:.875rem;">No insights available.</p>'; return; }

    const typeStyle = {
      positive: { border: '#4ade80', bg: 'rgba(74,222,128,.06)'  },
      warning:  { border: '#ffb780', bg: 'rgba(255,183,128,.06)' },
      info:     { border: '#60a5fa', bg: 'rgba(96,165,250,.06)'  },
      error:    { border: '#f87171', bg: 'rgba(248,113,113,.06)' },
    };

    el.innerHTML = insights.map(i => {
      const s = typeStyle[i.type] || typeStyle.info;
      return `
        <div style="display:flex;align-items:flex-start;gap:var(--sp-3);padding:var(--sp-4) var(--sp-5);background:${s.bg};border:1px solid var(--border);border-left:3px solid ${s.border};border-radius:var(--r-md);">
          <span style="font-size:1.2rem;flex-shrink:0;margin-top:1px;">${i.icon}</span>
          <p style="font-size:.875rem;color:var(--text-muted);line-height:1.65;margin:0;">${i.text}</p>
        </div>
      `;
    }).join('');
  },

  /* ── SEO Score card ───────────────────────────────────── */
  renderSeoCard(seo) {
    if (!seo) return;
    const score = seo.seo_score || 0;
    const color = _scoreColor(score);

    const scoreEl = document.getElementById('seoScoreValue');
    if (scoreEl) { scoreEl.textContent = score; scoreEl.style.color = color; }

    const bdEl = document.getElementById('seoBreakdown');
    if (bdEl) {
      const bd = seo.breakdown || {};
      const raw = seo.raw || {};

      const items = [
        { label: 'Title Length',      value: bd.title_length    || 0, hint: `${raw.title_length || 0} chars (ideal: 40–70)` },
        { label: 'Description',       value: bd.description     || 0, hint: `${raw.desc_words || 0} words (ideal: 200+)` },
        { label: 'Tags',              value: bd.tags            || 0, hint: `${raw.tag_count || 0} tags (ideal: 10–15)` },
        { label: 'Engagement Rate',   value: bd.engagement_rate || 0, hint: `${raw.like_rate || 0}% like rate` },
        { label: 'Video Duration',    value: bd.video_duration  || 0, hint: `${raw.duration_min || 0} min (ideal: 7–20 min)` },
      ];

      bdEl.innerHTML = items.map(item => `
        <div style="margin-bottom:var(--sp-4);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
            <div>
              <span style="font-size:.875rem;font-weight:500;">${item.label}</span>
              <span style="font-size:.75rem;color:var(--text-faint);margin-left:var(--sp-2);">${item.hint}</span>
            </div>
            <span style="font-size:.875rem;font-weight:700;color:${_scoreColor(item.value)};">${item.value}</span>
          </div>
          <div style="height:5px;background:var(--border);border-radius:var(--r-full);overflow:hidden;">
            <div style="height:100%;width:${item.value}%;background:${_scoreColor(item.value)};border-radius:var(--r-full);transition:width .8s ease;"></div>
          </div>
        </div>
      `).join('');
    }
  },

  /* ── Tab switching ────────────────────────────────────── */
  bindTabs() {
    document.querySelectorAll('.analyzer-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.analyzer-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        ['overview','traffic','audience','insights','seo'].forEach(name => {
          const p = document.getElementById(`panel_${name}`);
          if (p) p.style.display = name === tab ? '' : 'none';
        });

        // Re-render charts after tab becomes visible (Chart.js needs visible canvas)
        if (!Analyzer.analyticsData) return;
        const redraw = {
          overview: ['viewsLineCanvas','watchTimeCanvas','retentionCanvas','engagementCanvas','subsCanvas'],
          traffic:  ['trafficCanvas'],
          audience: ['deviceCanvas'],
        };
        if (redraw[tab]) {
          setTimeout(() => {
            redraw[tab].forEach(id => _destroyChart(id));
            Analyzer.renderCharts(Analyzer.analyticsData);
          }, 60);
        }
      });
    });
  },
};

/* ── Expose globally ─────────────────────────────────────── */
window.Analyzer = Analyzer;

/* ── Auto-init ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => Analyzer.init());
