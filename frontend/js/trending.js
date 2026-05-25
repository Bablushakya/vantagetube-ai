/**
 * trending.js — Trending Ideas page
 * VantageTube AI — Phase 5 Integration
 */

const Trending = {
  topics:       [],
  currentNiche: 'tech',
  currentSort:  'viral_score',

  async init() {
    Trending.bindFilters();
    await Trending.load();
  },

  bindFilters() {
    // Niche tabs
    document.querySelectorAll('[data-niche]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-niche]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        Trending.currentNiche = btn.dataset.niche;
        Trending.load();
      });
    });

    // Sort buttons
    document.querySelectorAll('.sort-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sort-btn').forEach(b => {
          b.classList.remove('btn-primary', 'active');
          b.classList.add('btn-ghost');
        });
        btn.classList.remove('btn-ghost');
        btn.classList.add('btn-primary', 'active');
        Trending.currentSort = btn.dataset.sort;
        Trending.load();
      });
    });

    // Search filter (client-side)
    const searchEl = document.getElementById('searchInput');
    if (searchEl) {
      searchEl.addEventListener('input', Utils.debounce(() => {
        Trending.renderTopics(Trending.filterBySearch(searchEl.value));
      }, 250));
    }
  },

  filterBySearch(query) {
    if (!query.trim()) return Trending.topics;
    const q = query.toLowerCase();
    return Trending.topics.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.keywords || []).some(k => k.toLowerCase().includes(q))
    );
  },

  async load() {
    const container = document.getElementById('topicsGrid');
    if (container) container.innerHTML = `
      ${[...Array(6)].map(() => `
        <div style="background:var(--surface-high);border:1px solid var(--border);border-radius:var(--r-xl);padding:var(--sp-6);margin-bottom:var(--sp-4);">
          <div class="skeleton skeleton-text" style="width:70%;margin-bottom:var(--sp-3);"></div>
          <div class="skeleton skeleton-text" style="width:40%;"></div>
        </div>
      `).join('')}
    `;

    try {
      const data = await API.trending.get(Trending.currentNiche, Trending.currentSort);
      Trending.topics = data.topics || [];
      Trending.renderTopics(Trending.topics);
      Utils.setText('topicsCount', `${Trending.topics.length} ideas`);
    } catch {
      if (container) container.innerHTML = '<div class="empty-state"><span>⚠️</span><p>Failed to load trending topics</p></div>';
    }
  },

  renderTopics(topics) {
    const container = document.getElementById('topicsGrid');
    if (!container) return;

    if (!topics?.length) {
      container.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;"><span>🔍</span><p>No topics found for this filter</p></div>';
      return;
    }

    container.innerHTML = topics.map((t, i) => {
      const compColor = { Low: 'var(--success)', Medium: 'var(--orange)', High: 'var(--error)' }[t.competition] || 'var(--text-muted)';
      const volColor  = { High: 'var(--success)', Medium: 'var(--orange)', Low: 'var(--error)' }[t.search_volume] || 'var(--text-muted)';
      const scoreColor = t.viral_score >= 90 ? 'var(--primary)' : t.viral_score >= 75 ? 'var(--accent)' : 'var(--orange)';

      return `
        <div class="trending-card animate-fade-in" style="animation-delay:${i * .06}s">
          <div class="trending-card-header">
            <div class="viral-score-ring" style="--score-color:${scoreColor};">
              <span class="viral-score-num">${t.viral_score}</span>
              <span class="viral-score-label">viral</span>
            </div>
            <div class="trending-card-body">
              <h3 class="trending-title">${t.title}</h3>
              <div class="trending-meta">
                <span class="trending-badge" style="color:${volColor};border-color:${volColor}30;background:${volColor}10;">
                  📊 ${t.search_volume} volume
                </span>
                <span class="trending-badge" style="color:${compColor};border-color:${compColor}30;background:${compColor}10;">
                  ⚔️ ${t.competition} competition
                </span>
              </div>
              ${t.keywords?.length ? `
                <div class="trending-keywords">
                  ${t.keywords.map(k => `<span class="kw-chip">${k}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>
          <div class="trending-actions">
            <button class="btn btn-primary btn-sm" onclick="Trending.useIdea('${t.title.replace(/'/g,"\\'")}')">
              ✨ Generate Content
            </button>
            <button class="btn btn-ghost btn-sm" onclick="Utils.copyToClipboard('${t.title.replace(/'/g,"\\'")}')">
              📋 Copy
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  useIdea(title) {
    sessionStorage.setItem('vt_trending_idea', title);
    window.location.href = 'generator.html';
  },
};

document.addEventListener('DOMContentLoaded', () => Trending.init());
