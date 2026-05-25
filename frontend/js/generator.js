/**
 * generator.js — AI Content Generator page
 * VantageTube AI — Fixed ID alignment with generator.html
 *
 * HTML IDs used:
 *   Step 1 inputs: #primaryKeywords, #videoTopic, #targetAudience, .tone-btn[data-tone]
 *   Step 1 button: #generateTitlesBtn
 *   Step 1 results: #titleSuggestions, #suggestionCount, #regenerateBtn, #nextStepBtn
 *   Step 2 section: #step2Section, #generateDescBtn, #descriptionOutput, #selectedTitlePreview, #descWordCount, #copyDescBtn, #nextStep2Btn
 *   Step 3 section: #step3Section, #generateTagsBtn, #tagsOutput, #tagsCount, #copyAllTagsBtn, #completionBanner
 *   Step indicators: .step (with .step-num inside), .step-connector, #progressBar
 */

const Generator = {
  step:    1,
  results: { title: null, description: null, tags: null },
  selectedTitleIdx: 0,
  selectedTone: 'educational',

  async init() {
    Generator.bindButtons();
    Generator.bindTonePicker();

    // Pre-fill from trending idea if passed via sessionStorage
    const idea = sessionStorage.getItem('vt_trending_idea');
    if (idea) {
      const kw    = document.getElementById('primaryKeywords');
      const topic = document.getElementById('videoTopic');
      if (kw)    kw.value    = idea;
      if (topic) topic.value = idea;
      sessionStorage.removeItem('vt_trending_idea');
      Utils.toast('Trending idea pre-filled ✨', 'info', null, 2500);
    }

    Generator.bindHistoryEvents();
  },

  /* ── Step navigation ──────────────────────────────────── */
  goTo(n) {
    Generator.step = n;

    // Show/hide step sections
    const step1 = document.getElementById('step1Grid');
    const step2 = document.getElementById('step2Section');
    const step3 = document.getElementById('step3Section');
    if (step1) step1.style.display = n === 1 ? '' : 'none';
    if (step2) step2.style.display = n === 2 ? '' : 'none';
    if (step3) step3.style.display = n === 3 ? '' : 'none';

    // Update step indicator dots
    document.querySelectorAll('.step').forEach((dot, i) => {
      dot.classList.toggle('active',    i + 1 === n);
      dot.classList.toggle('done',      i + 1 < n);
    });

    // Update progress bar
    const bar = document.getElementById('progressBar');
    if (bar) bar.style.width = `${Math.round((n / 3) * 100)}%`;
  },

  /* ── Bind all buttons ─────────────────────────────────── */
  bindButtons() {
    // Step 1 — Generate Titles button
    const genBtn = document.getElementById('generateTitlesBtn');
    if (genBtn) genBtn.addEventListener('click', () => Generator.generateTitles());

    // Step 1 — Regenerate button
    const regenBtn = document.getElementById('regenerateBtn');
    if (regenBtn) regenBtn.addEventListener('click', () => Generator.generateTitles());

    // Step 1 — Next button
    const nextBtn = document.getElementById('nextStepBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => Generator.goTo(2));

    // Step 2 — Generate Description button
    const descBtn = document.getElementById('generateDescBtn');
    if (descBtn) descBtn.addEventListener('click', () => Generator.generateDescription());

    // Step 2 — Copy description
    const copyDescBtn = document.getElementById('copyDescBtn');
    if (copyDescBtn) copyDescBtn.addEventListener('click', () => {
      const text = document.getElementById('descriptionOutput')?.textContent || '';
      Utils.copyToClipboard(text);
    });

    // Step 2 — Next button
    const next2Btn = document.getElementById('nextStep2Btn');
    if (next2Btn) next2Btn.addEventListener('click', () => Generator.goTo(3));

    // Step 3 — Generate Tags button
    const tagsBtn = document.getElementById('generateTagsBtn');
    if (tagsBtn) tagsBtn.addEventListener('click', () => Generator.generateTags());

    // Step 3 — Copy all tags
    const copyTagsBtn = document.getElementById('copyAllTagsBtn');
    if (copyTagsBtn) copyTagsBtn.addEventListener('click', () => {
      const tags = Generator.results.tags?.tags || [];
      Utils.copyToClipboard(tags.join(', '));
    });
  },

  /* ── Tone picker ──────────────────────────────────────── */
  bindTonePicker() {
    document.querySelectorAll('.tone-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tone-btn').forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-secondary');
        });
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-primary');
        Generator.selectedTone = btn.dataset.tone || 'educational';
      });
    });
  },

  /* ── Step 1: Generate Titles ──────────────────────────── */
  async generateTitles() {
    const keywords = document.getElementById('primaryKeywords')?.value?.trim();
    const topic    = document.getElementById('videoTopic')?.value?.trim() || '';
    const audience = document.getElementById('targetAudience')?.value || 'General Audience';
    const tone     = Generator.selectedTone;

    if (!keywords) { Utils.toast('Enter keywords first', 'warning'); return; }

    // Show loading
    const container = document.getElementById('titleSuggestions');
    if (container) container.innerHTML = '<div class="spinner" style="margin:var(--sp-6) auto;"></div>';

    const genBtn = document.getElementById('generateTitlesBtn');
    if (genBtn) { genBtn.classList.add('loading'); genBtn.disabled = true; }

    try {
      const data = await API.ai.generateTitle({ keywords, topic, audience, tone });
      Generator.results.title = data;
      Generator.renderTitles(data.titles);

      // Show next/regen buttons
      const regenBtn = document.getElementById('regenerateBtn');
      const nextBtn  = document.getElementById('nextStepBtn');
      if (regenBtn) regenBtn.style.display = '';
      if (nextBtn)  nextBtn.style.display  = '';

      // Update count badge
      Utils.setText('suggestionCount', `${data.titles.length} Titles`);
    } catch {
      if (container) container.innerHTML = '<div class="empty-state"><span>❌</span><p>Generation failed. Try again.</p></div>';
    } finally {
      if (genBtn) { genBtn.classList.remove('loading'); genBtn.disabled = false; }
    }
  },

  renderTitles(titles) {
    const container = document.getElementById('titleSuggestions');
    if (!container || !titles?.length) return;
    container.innerHTML = titles.map((t, i) => `
      <div class="title-option ${i === 0 ? 'selected' : ''}" id="titleOpt_${i}"
           onclick="Generator.selectTitle(${i})"
           style="background:var(--surface-high);border:1px solid ${i===0?'var(--primary)':'var(--border)'};border-radius:var(--r-lg);padding:var(--sp-4);cursor:pointer;transition:var(--transition);margin-bottom:var(--sp-3);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:var(--sp-3);">
          <div style="flex:1;">
            <p style="font-weight:600;margin-bottom:var(--sp-2);">${t.title}</p>
            <p style="font-size:.8rem;color:var(--text-muted);">${t.reason}</p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;">
            ${Utils.scoreBadge(t.score)}
            <span style="font-size:.65rem;color:var(--text-faint);">SCORE</span>
          </div>
        </div>
        <div style="margin-top:var(--sp-3);display:flex;gap:var(--sp-2);">
          <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation();Utils.copyToClipboard(${JSON.stringify(t.title)})">📋 Copy</button>
          <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation();Generator.useTitle(${i})">→ Use This</button>
        </div>
      </div>
    `).join('');
  },

  selectTitle(idx) {
    document.querySelectorAll('.title-option').forEach((el, i) => {
      el.style.borderColor = i === idx ? 'var(--primary)' : 'var(--border)';
      el.style.background  = i === idx ? 'rgba(148,125,255,.08)' : 'var(--surface-high)';
    });
    Generator.selectedTitleIdx = idx;
  },

  useTitle(idx) {
    const t = Generator.results.title?.titles?.[idx];
    if (!t) return;
    // Show selected title preview in step 2
    Utils.setText('selectedTitlePreview', t.title);
    Generator.goTo(2);
    Utils.toast('Title applied to Step 2!', 'success', null, 2000);
  },

  /* ── Step 2: Generate Description ────────────────────── */
  async generateDescription() {
    // Get title from selected title or the preview field
    const selectedTitle = Generator.results.title?.titles?.[Generator.selectedTitleIdx]?.title || '';
    const title    = selectedTitle || document.getElementById('selectedTitlePreview')?.textContent?.trim() || '';
    const keywords = document.getElementById('primaryKeywords')?.value?.trim() || '';
    const tone     = Generator.selectedTone;

    if (!title) { Utils.toast('Select a title in Step 1 first', 'warning'); Generator.goTo(1); return; }

    const output = document.getElementById('descriptionOutput');
    if (output) output.innerHTML = '<div class="spinner" style="margin:var(--sp-6) auto;"></div>';

    const btn = document.getElementById('generateDescBtn');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }

    try {
      const data = await API.ai.generateDescription({ title, keywords, tone, include_timestamps: true });
      Generator.results.description = data;
      Generator.renderDescription(data);
    } catch {
      if (output) output.innerHTML = '<p style="color:var(--error);">Generation failed. Try again.</p>';
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  renderDescription(data) {
    const output = document.getElementById('descriptionOutput');
    if (!output) return;
    output.innerHTML = `<pre style="white-space:pre-wrap;font-family:var(--font-body);font-size:.875rem;color:var(--text);line-height:1.8;">${data.description}</pre>`;

    // Update word count and show copy/next buttons
    Utils.setText('descWordCount', `${data.word_count || 0} words`);
    const copyBtn = document.getElementById('copyDescBtn');
    const nextBtn = document.getElementById('nextStep2Btn');
    if (copyBtn) copyBtn.style.display = '';
    if (nextBtn) nextBtn.style.display = '';
  },

  /* ── Step 3: Generate Tags ────────────────────────────── */
  async generateTags() {
    const title = Generator.results.title?.titles?.[Generator.selectedTitleIdx]?.title || '';
    const desc  = Generator.results.description?.description || '';
    const keywords = document.getElementById('primaryKeywords')?.value?.trim() || '';

    const output = document.getElementById('tagsOutput');
    if (output) output.innerHTML = '<div class="spinner" style="margin:var(--sp-4) auto;"></div>';

    const btn = document.getElementById('generateTagsBtn');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }

    try {
      const data = await API.ai.generateTags({ title, description: desc, keywords });
      Generator.results.tags = data;
      Generator.renderTags(data.tags);
    } catch {
      if (output) output.innerHTML = '<p style="color:var(--error);">Generation failed. Try again.</p>';
    } finally {
      if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
    }
  },

  renderTags(tags) {
    const output = document.getElementById('tagsOutput');
    if (!output || !tags?.length) return;

    output.innerHTML = tags.map(t =>
      `<span class="badge badge-primary" style="cursor:pointer;" onclick="Utils.copyToClipboard(${JSON.stringify(t)})" title="Click to copy">${t}</span>`
    ).join('');

    // Update count and show copy button
    Utils.setText('tagsCount', `${tags.length} tags`);
    const copyBtn = document.getElementById('copyAllTagsBtn');
    if (copyBtn) copyBtn.style.display = '';

    // Show completion banner
    const banner = document.getElementById('completionBanner');
    if (banner) banner.style.display = '';
  },

  /* ── History Features ─────────────────────────────────── */
  historyPage: 1,
  historyHasMore: true,

  toggleHistory() {
    const sidebar = document.getElementById('historySidebar');
    const overlay = document.getElementById('historyOverlay');
    if (!sidebar || !overlay) return;
    
    if (sidebar.style.right === '0px') {
      sidebar.style.right = '-450px';
      overlay.style.display = 'none';
    } else {
      sidebar.style.right = '0px';
      overlay.style.display = 'block';
      Generator.historyPage = 1;
      Generator.loadHistory();
    }
  },

  bindHistoryEvents() {
    const search = document.getElementById('historySearch');
    const filter = document.getElementById('historyTypeFilter');
    
    if (search) {
      search.addEventListener('input', Utils.debounce(() => {
        Generator.historyPage = 1;
        Generator.loadHistory();
      }, 300));
    }
    
    if (filter) {
      filter.addEventListener('change', () => {
        Generator.historyPage = 1;
        Generator.loadHistory();
      });
    }
  },

  async loadHistory() {
    const list = document.getElementById('historyList');
    const loadMoreBtn = document.getElementById('historyLoadMoreBtn');
    if (!list) return;

    if (Generator.historyPage === 1) {
      list.innerHTML = '<div class="spinner spinner-sm" style="margin:20px auto;"></div>';
    }

    const search = document.getElementById('historySearch')?.value || null;
    const type   = document.getElementById('historyTypeFilter')?.value || null;

    try {
      const data = await API.ai.history(Generator.historyPage, 10, search, type);
      Generator.historyHasMore = data.items.length === 10;
      
      if (Generator.historyPage === 1) {
        list.innerHTML = '';
        if (data.items.length === 0) {
          list.innerHTML = '<div class="empty-state"><p>No history found.</p></div>';
        }
      }
      
      data.items.forEach(item => {
        list.insertAdjacentHTML('beforeend', Generator.createHistoryCard(item));
      });
      
      if (loadMoreBtn) {
        loadMoreBtn.style.display = Generator.historyHasMore ? '' : 'none';
      }
    } catch (e) {
      if (Generator.historyPage === 1) list.innerHTML = '<div class="empty-state"><p>Error loading history.</p></div>';
    }
  },

  loadMoreHistory() {
    if (Generator.historyHasMore) {
      Generator.historyPage++;
      Generator.loadHistory();
    }
  },

  createHistoryCard(item) {
    const isTitle = item.tool_type === 'title';
    const isDesc = item.tool_type === 'description';
    const isTags = item.tool_type === 'tags';
    const isThumb = item.tool_type === 'thumbnail';
    
    let emoji = '✨';
    if (isTitle) emoji = '🎯';
    if (isDesc) emoji = '📝';
    if (isTags) emoji = '🏷️';
    if (isThumb) emoji = '🖼️';

    return `
      <div class="card" style="padding:var(--sp-4);position:relative;background:var(--surface-high);" id="histCard_${item.id}">
        <input type="checkbox" class="hist-checkbox" value="${item.id}" style="position:absolute;top:10px;right:10px;" onchange="Generator.updateBulkDelete()">
        <div style="display:flex;align-items:center;gap:var(--sp-2);margin-bottom:var(--sp-2);">
          <span class="badge badge-primary">${emoji} ${item.tool_type}</span>
          <span style="font-size:0.75rem;color:var(--text-faint);">${Utils.formatTimeAgo(item.created_at)}</span>
        </div>
        ${item.prompt ? `<div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:4px;"><strong>Prompt:</strong> ${Utils.truncate(item.prompt, 60)}</div>` : ''}
        <div style="font-size:0.875rem;color:var(--text);margin-bottom:var(--sp-3);white-space:pre-wrap;max-height:80px;overflow:hidden;text-overflow:ellipsis;">${Utils.truncate(item.output, 100)}</div>
        <div style="display:flex;gap:var(--sp-2);flex-wrap:wrap;">
          <button class="btn btn-ghost btn-xs" onclick="Utils.copyToClipboard(\`${item.output.replace(/`/g, "\\`")}\`)">📋 Copy</button>
          <button class="btn btn-ghost btn-xs" onclick="Generator.reuseHistory('${item.id}')">🔄 Reuse</button>
          <button class="btn btn-ghost btn-xs" style="color:var(--error);" onclick="Generator.deleteHistory('${item.id}')">🗑️ Delete</button>
        </div>
      </div>
    `;
  },

  async reuseHistory(id) {
    try {
      const item = await API.ai.getGeneration(id);
      Generator.toggleHistory();
      
      const kw = document.getElementById('primaryKeywords');
      const topic = document.getElementById('videoTopic');
      
      if (item.tool_type === 'title') {
        if (kw && item.prompt) kw.value = item.prompt;
        Generator.goTo(1);
      } else if (item.tool_type === 'description') {
        const titlePrev = document.getElementById('selectedTitlePreview');
        if (titlePrev && item.prompt) titlePrev.textContent = item.prompt;
        Generator.goTo(2);
      } else if (item.tool_type === 'tags') {
        Generator.goTo(3);
      } else if (item.tool_type === 'thumbnail') {
        window.location.href = `thumbnail.html?reuse=${id}`;
        return;
      }
      Utils.toast('Loaded from history!', 'success');
    } catch (e) {
      Utils.toast('Failed to load history item', 'error');
    }
  },

  async deleteHistory(id) {
    if (!confirm("Delete this generation forever?")) return;
    try {
      await API.ai.deleteHistory(id);
      document.getElementById(`histCard_${id}`)?.remove();
      Utils.toast('Deleted', 'info');
    } catch (e) {
      Utils.toast('Failed to delete', 'error');
    }
  },

  updateBulkDelete() {
    const checked = document.querySelectorAll('.hist-checkbox:checked');
    const btn = document.getElementById('bulkDeleteBtn');
    if (btn) {
      btn.style.display = checked.length > 0 ? '' : 'none';
      btn.textContent = `🗑️ Delete Selected (${checked.length})`;
    }
  },

  async bulkDeleteSelected() {
    const checked = document.querySelectorAll('.hist-checkbox:checked');
    const ids = Array.from(checked).map(c => c.value);
    if (!ids.length) return;
    if (!confirm(`Delete ${ids.length} generations forever?`)) return;
    
    try {
      const btn = document.getElementById('bulkDeleteBtn');
      if (btn) btn.disabled = true;
      await API.ai.bulkDeleteHistory(ids);
      ids.forEach(id => document.getElementById(`histCard_${id}`)?.remove());
      Generator.updateBulkDelete();
      Utils.toast(`Deleted ${ids.length} items`, 'info');
    } catch (e) {
      Utils.toast('Bulk delete failed', 'error');
    } finally {
      const btn = document.getElementById('bulkDeleteBtn');
      if (btn) btn.disabled = false;
    }
  }
};

document.addEventListener('DOMContentLoaded', () => Generator.init());
