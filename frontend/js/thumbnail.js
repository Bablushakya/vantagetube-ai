/**
 * thumbnail.js — Thumbnail Generator page
 * VantageTube AI — Phase 5 Integration
 */

const ThumbnailGen = {
  history: [],
  generating: false,

  async init() {
    ThumbnailGen.bindForm();
    await ThumbnailGen.loadHistory();
  },

  bindForm() {
    const btn = document.getElementById('generatePromptBtn');
    if (btn) {
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (ThumbnailGen.generating) return;
        await ThumbnailGen.generate();
      });
    }

    // Style preview selector
    document.querySelectorAll('.style-card').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.style-card').forEach(o => {
          o.style.borderColor = 'transparent';
          o.style.background = 'var(--surface)';
        });
        opt.style.borderColor = 'var(--primary)';
        opt.style.background = 'rgba(148,125,255,.05)';
        ThumbnailGen.selectedStyle = opt.dataset.style;
      });
    });
  },

  async generate() {
    const title = document.getElementById('thumbTitle')?.value?.trim();
    const desc  = document.getElementById('thumbDesc')?.value?.trim() || '';
    const style = ThumbnailGen.selectedStyle || 'tech';

    if (!title) { Utils.toast('Enter a video title first', 'warning'); return; }

    ThumbnailGen.generating = true;
    ThumbnailGen.showLoading();

    try {
      const data = await API.ai.generateThumbnail({ title, description: desc, style });
      ThumbnailGen.renderResult(data);
    } catch {
      ThumbnailGen.hideLoading();
      Utils.toast('Thumbnail generation failed', 'error');
    } finally {
      ThumbnailGen.generating = false;
    }
  },

  showLoading() {
    const btn = document.getElementById('generatePromptBtn');
    if (btn) { btn.classList.add('loading'); btn.disabled = true; }
  },

  hideLoading() {
    const btn = document.getElementById('generatePromptBtn');
    if (btn) { btn.classList.remove('loading'); btn.disabled = false; }
  },

  renderResult(data) {
    const promptOutput = document.getElementById('promptOutput');
    const imagePreview = document.getElementById('imagePreview');
    const copyBtn = document.getElementById('copyPromptBtn');

    if (promptOutput) {
      promptOutput.value = data.prompt || 'No prompt generated.';
      if (copyBtn) {
        copyBtn.style.display = '';
        copyBtn.onclick = () => Utils.copyToClipboard(data.prompt);
      }
    }

    ThumbnailGen.hideLoading();

    if (imagePreview) {
      if (data.image_url) {
        imagePreview.innerHTML = `
          <div style="position:relative;width:100%;height:100%;">
            <img src="${data.image_url}" alt="Generated thumbnail" style="width:100%;height:100%;object-fit:cover;border-radius:var(--r-md);">
            <div style="position:absolute;top:var(--sp-2);right:var(--sp-2);">
              <a href="${data.image_url}" download="thumbnail.png" class="btn btn-primary btn-sm">⬇ Download</a>
            </div>
          </div>
        `;
      } else if (data.image_error && (data.image_error.includes('quota') || data.image_error.includes('Quota') || data.image_error.includes('RESOURCE_EXHAUSTED'))) {
        // Quota exceeded — show helpful message
        imagePreview.innerHTML = `
          <div style="padding:var(--sp-6);text-align:center;">
            <div style="font-size:2.5rem;margin-bottom:var(--sp-3);">⚠️</div>
            <h4 style="color:var(--orange);margin-bottom:var(--sp-2);font-size:1rem;">Image Generation Quota Exceeded</h4>
            <p style="color:var(--text-muted);font-size:.85rem;margin-bottom:var(--sp-4);line-height:1.6;">
              Your Gemini API free tier has reached its limit for image generation.<br>
              <strong style="color:var(--text);">The text prompt above was generated successfully!</strong>
            </p>
            <div style="background:var(--surface-high);border:1px solid var(--border);border-radius:var(--r-md);padding:var(--sp-3);margin-bottom:var(--sp-4);text-align:left;">
              <p style="font-size:.78rem;color:var(--text-muted);margin:0 0 var(--sp-2);">✅ Use your prompt with any of these free tools:</p>
              <div style="display:flex;flex-wrap:wrap;gap:var(--sp-2);">
                <a href="https://www.bing.com/images/create" target="_blank" class="btn btn-ghost btn-sm" style="font-size:.75rem;">🎨 Bing Image Creator</a>
                <a href="https://ideogram.ai" target="_blank" class="btn btn-ghost btn-sm" style="font-size:.75rem;">🖼️ Ideogram AI</a>
                <a href="https://leonardo.ai" target="_blank" class="btn btn-ghost btn-sm" style="font-size:.75rem;">✨ Leonardo AI</a>
              </div>
            </div>
            <a href="https://ai.google.dev/pricing" target="_blank" class="btn btn-primary btn-sm">
              🚀 Upgrade Gemini API Plan
            </a>
          </div>
        `;
      } else {
        // Generic failure
        const errMsg = data.image_error ? `<p style="font-size:.78rem;color:var(--text-faint);margin-top:var(--sp-2);">${data.image_error.substring(0, 120)}</p>` : '';
        imagePreview.innerHTML = `
          <div style="padding:var(--sp-8);text-align:center;">
            <div class="empty-icon">🎨</div>
            <p class="empty-msg">Text prompt generated successfully!<br>Image generation is unavailable.</p>
            ${errMsg}
          </div>
        `;
      }
    }
  },

  async loadHistory() {
    const container = document.getElementById('thumbnailHistory');
    if (!container) return;

    try {
      const data = await API.ai.history();
      const thumbItems = (data.items || []).filter(i => i.type === 'thumbnail');
      if (!thumbItems.length) {
        container.innerHTML = '<p style="color:var(--text-faint);font-size:.875rem;">No thumbnails generated yet.</p>';
        return;
      }
      container.innerHTML = thumbItems.map(item => `
        <div style="background:var(--surface-high);border:1px solid var(--border);border-radius:var(--r-lg);padding:var(--sp-4);margin-bottom:var(--sp-3);">
          <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-2);">
            <span class="badge badge-primary">thumbnail</span>
            <span style="font-size:.75rem;color:var(--text-faint);">${Utils.formatTimeAgo(item.created_at)}</span>
          </div>
          <p style="font-size:.8rem;color:var(--text-muted);">${Utils.truncate(item.content, 120)}</p>
        </div>
      `).join('');
    } catch {
      // Silent fail on history
    }
  },
};

document.addEventListener('DOMContentLoaded', () => ThumbnailGen.init());
