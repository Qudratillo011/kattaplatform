// ==========================================================================
// Bosh Sahifa — 9 ta Bo'lim Portali Kontrolleri (Sof JS)
// ==========================================================================

import { SECTIONS } from '../data.js';
import { renderMediaBox, escapeHtml } from '../art.js';
import { initPlatformShell } from '../common.js';

initPlatformShell('home');

const gridEl = document.getElementById('portal-cards-grid');
const searchInput = document.getElementById('portal-search-input');
const tabButtons = document.querySelectorAll('[data-portal-cat]');

let currentCat = 'all';
let currentQuery = '';

function renderSections() {
  if (!gridEl) return;

  const q = currentQuery.trim().toLowerCase();
  const filtered = SECTIONS.filter((sec) => {
    const matchCat = currentCat === 'all' || sec.category === currentCat;
    const matchQ =
      !q ||
      sec.title.toLowerCase().includes(q) ||
      sec.desc.toLowerCase().includes(q) ||
      sec.categoryLabel.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtered.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);margin-bottom:6px;">So‘rov bo‘yicha bo‘lim topilmadi</p>
        <p style="font-size:0.875rem;">Boshqa kalit so‘z kiriting yoki filtrlarni tozalang.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = filtered
    .map(
      (sec) => `
      <a href="${escapeHtml(sec.href)}" class="portal-card">
        <div class="portal-card-media">
          ${renderMediaBox(sec, sec.artType || sec.id)}
        </div>
        <div class="portal-card-body">
          <div class="card-meta-line">
            <span>${escapeHtml(sec.index)}. ${escapeHtml(sec.categoryLabel)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(sec.meta)}</span>
          </div>
          <h3 class="portal-card-title">${escapeHtml(sec.title)}</h3>
          <p class="portal-card-text">${escapeHtml(sec.desc)}</p>
          <div class="portal-card-footer">
            <span>${escapeHtml(sec.cta)}</span>
            <span aria-hidden="true">→</span>
          </div>
        </div>
      </a>
    `
    )
    .join('');
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentCat = btn.dataset.portalCat || 'all';
    renderSections();
  });
});

searchInput?.addEventListener('input', (e) => {
  currentQuery = e.target.value;
  renderSections();
});

renderSections();
