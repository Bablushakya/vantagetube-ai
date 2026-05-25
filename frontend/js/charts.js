/**
 * charts.js — Chart.js factory helpers
 * VantageTube AI — dark theme chart presets
 */

const Charts = {
  /* ── Default theme applied to all charts ─────────────── */
  _defaults() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend:  { display: false },
        tooltip: {
          backgroundColor: '#1c1a26',
          borderColor:     '#3a3650',
          borderWidth:     1,
          titleColor:      '#e8e2f5',
          bodyColor:       '#a097c0',
          padding:         12,
          cornerRadius:    8,
          callbacks: {},
        },
      },
      scales: {
        x: {
          grid:  { color: 'rgba(58,54,80,0.4)', drawBorder: false },
          ticks: { color: '#6b6385', font: { size: 11, family: 'Inter' } },
          border:{ display: false },
        },
        y: {
          grid:  { color: 'rgba(58,54,80,0.4)', drawBorder: false },
          ticks: { color: '#6b6385', font: { size: 11, family: 'Inter' }, callback: v => Charts._abbr(v) },
          border:{ display: false },
        },
      },
    };
  },

  _abbr(v) {
    if (Math.abs(v) >= 1_000_000) return (v/1_000_000).toFixed(1) + 'M';
    if (Math.abs(v) >= 1_000)     return (v/1_000).toFixed(0)     + 'K';
    return v;
  },

  /* ── Gradient helper ──────────────────────────────────── */
  _gradient(ctx, color, alpha1 = 0.3, alpha2 = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    g.addColorStop(0, color.replace(')', `, ${alpha1})`).replace('rgb', 'rgba'));
    g.addColorStop(1, color.replace(')', `, ${alpha2})`).replace('rgb', 'rgba'));
    return g;
  },

  /* ── Line Chart ───────────────────────────────────────── */
  line(canvasId, labels, datasets, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const defaultColors = ['#cabeff', '#4ddcc6', '#ffb780', '#f87171'];
    const chartDatasets = datasets.map((ds, i) => {
      const color = ds.color || defaultColors[i % defaultColors.length];
      const grad  = ctx.createLinearGradient(0, 0, 0, canvas.offsetHeight || 200);
      grad.addColorStop(0,   color + '33');
      grad.addColorStop(0.7, color + '08');
      grad.addColorStop(1,   color + '00');
      return {
        label:           ds.label || '',
        data:            ds.data,
        borderColor:     color,
        backgroundColor: grad,
        borderWidth:     2.5,
        pointRadius:     0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: color,
        fill:            true,
        tension:         0.4,
        ...ds.extra,
      };
    });

    const cfg = {
      type: 'line',
      data: { labels, datasets: chartDatasets },
      options: Charts._merge(Charts._defaults(), options),
    };
    return new Chart(ctx, cfg);
  },

  /* ── Bar Chart ────────────────────────────────────────── */
  bar(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const cfg = {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: 'rgba(148,125,255,0.6)',
          borderColor:     '#947dff',
          borderWidth:     1,
          borderRadius:    4,
          borderSkipped:   false,
          hoverBackgroundColor: 'rgba(202,190,255,0.7)',
        }],
      },
      options: Charts._merge(Charts._defaults(), options),
    };
    return new Chart(ctx, cfg);
  },

  /* ── Horizontal Bar ───────────────────────────────────── */
  hBar(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const cfg = {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['rgba(202,190,255,0.6)','rgba(148,125,255,0.5)','rgba(77,220,198,0.5)','rgba(255,183,128,0.5)','rgba(248,113,113,0.5)'],
          borderRadius: 4,
          borderSkipped: false,
        }],
      },
      options: Charts._merge(Charts._defaults(), {
        indexAxis: 'y',
        scales: {
          x: { grid: { color: 'rgba(58,54,80,0.4)' }, ticks: { color: '#6b6385', font: { size: 11 }, callback: v => v + '%' } },
          y: { grid: { display: false }, ticks: { color: '#a097c0', font: { size: 12 } } },
        },
        ...options,
      }),
    };
    return new Chart(ctx, cfg);
  },

  /* ── Doughnut Chart ───────────────────────────────────── */
  doughnut(canvasId, labels, data, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const cfg = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#947dff','#4ddcc6','#ffb780','#f87171','#60a5fa'],
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: {
            display: true,
            position: 'right',
            labels: { color: '#a097c0', font: { size: 12, family: 'Inter' }, padding: 16, usePointStyle: true },
          },
          tooltip: {
            backgroundColor: '#1c1a26',
            borderColor: '#3a3650',
            borderWidth: 1,
            titleColor: '#e8e2f5',
            bodyColor: '#a097c0',
            callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed}%` },
          },
        },
        ...options,
      },
    };
    return new Chart(ctx, cfg);
  },

  /* ── Deep merge helper ────────────────────────────────── */
  _merge(target, source) {
    const out = { ...target };
    for (const k in source) {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k])) {
        out[k] = Charts._merge(target[k] || {}, source[k]);
      } else {
        out[k] = source[k];
      }
    }
    return out;
  },

  /* ── Destroy existing chart on canvas ────────────────── */
  destroy(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();
  },
};
