// ==========================================================================
// Apteka (Onlayn Dorixona) Kontrolleri (Sof JS)
// ==========================================================================

import { PHARMACY_DATA } from '../data.js';
import { getSvgArtwork, escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, addToCart, openModal, closeModal, showToast } from '../common.js';

initPlatformShell('apteka');

const gridEl = document.getElementById('pharmacy-grid');
const tabsEl = document.getElementById('pharmacy-category-tabs');
const searchInput = document.getElementById('pharmacy-search');
const quickOrderForm = document.getElementById('pharmacy-quick-order-form');
const quickMedSelect = document.getElementById('quick-order-med');

let activeCat = 'Barchasi';
let searchQuery = '';

function renderTabs() {
  if (!tabsEl) return;
  const cats = ['Barchasi', ...new Set(PHARMACY_DATA.map((m) => m.category))];
  tabsEl.innerHTML = cats
    .map((c) => `<button type="button" class="tab-btn ${c === activeCat ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
    .join('');
}

function renderCatalog() {
  if (!gridEl) return;
  const q = searchQuery.trim().toLowerCase();
  const list = PHARMACY_DATA.filter((m) => {
    const matchCat = activeCat === 'Barchasi' || m.category === activeCat;
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (list.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);">Dori vositasi topilmadi</p>
        <p style="font-size:0.875rem;margin-top:4px;">Boshqa nom bilan qidirib ko‘ring.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = list
    .map(
      (m) => `
      <article class="item-card">
        <div class="item-visual">${getSvgArtwork('apteka', m.name)}</div>
        <div class="item-body">
          <div class="card-meta-line">
            <span>${escapeHtml(m.category)}</span>
            <span aria-hidden="true">·</span>
            <span>${m.prescription ? 'Retsept bilan' : 'Retseptsiz'}</span>
          </div>
          <h3 class="item-title">${escapeHtml(m.name)}</h3>
          <p class="item-desc">${escapeHtml(m.form)} · ${escapeHtml(m.manufacturer)}</p>
          <div class="item-actions">
            <span class="item-price">${formatUZS(m.price)}</span>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" data-detail-med="${escapeHtml(m.id)}">Batafsil</button>
              <button type="button" class="btn btn-primary btn-sm" data-add-med="${escapeHtml(m.id)}">Savatga</button>
            </div>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function openMedModal(med) {
  openModal(
    med.name,
    `
    <div class="pdp-grid">
      <div class="item-visual" style="border-radius:var(--radius-md);border:1px solid var(--border-hairline);">
        ${getSvgArtwork('apteka', med.name)}
      </div>
      <div>
        <div class="card-meta-line">
          <span>${escapeHtml(med.category)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(med.manufacturer)}</span>
        </div>
        <h3 style="font-size:1.375rem;font-weight:700;margin-bottom:8px;">${escapeHtml(med.name)}</h3>
        <div class="tabular-nums" style="font-family:var(--font-mono);font-size:1.25rem;font-weight:700;margin-bottom:14px;">${formatUZS(med.price)}</div>
        <p style="font-size:0.9375rem;color:var(--text-secondary);margin-bottom:16px;">${escapeHtml(med.desc)}</p>
        <div style="padding:12px 14px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);font-size:0.875rem;margin-bottom:18px;">
          <div><strong>Qadoq:</strong> ${escapeHtml(med.form)}</div>
          <div style="margin-top:4px;"><strong>Berilish tartibi:</strong> ${med.prescription ? 'Shifokor retsepti asosida' : 'Erkin savdo (retseptsiz)'}</div>
        </div>
        <button type="button" class="btn btn-primary" id="modal-add-med-btn" style="width:100%;">Savatga qo‘shish</button>
      </div>
    </div>
    `
  );

  document.getElementById('modal-add-med-btn')?.addEventListener('click', () => {
    addToCart({ id: med.id, title: med.name, section: 'Apteka', variant: med.form, price: med.price });
    closeModal();
  });
}

if (quickMedSelect) {
  quickMedSelect.innerHTML = PHARMACY_DATA.map(
    (m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} — ${formatUZS(m.price)}</option>`
  ).join('');
}

tabsEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cat]');
  if (!btn) return;
  activeCat = btn.dataset.cat;
  renderTabs();
  renderCatalog();
});

searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderCatalog();
});

gridEl?.addEventListener('click', (e) => {
  const addBtn = e.target.closest('[data-add-med]');
  const detailBtn = e.target.closest('[data-detail-med]');
  if (addBtn) {
    const med = PHARMACY_DATA.find((m) => m.id === addBtn.dataset.addMed);
    if (med) addToCart({ id: med.id, title: med.name, section: 'Apteka', variant: med.form, price: med.price });
  }
  if (detailBtn) {
    const med = PHARMACY_DATA.find((m) => m.id === detailBtn.dataset.detailMed);
    if (med) openMedModal(med);
  }
});

quickOrderForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(quickOrderForm);
  const med = PHARMACY_DATA.find((m) => m.id === fd.get('medId'));
  const qty = Math.max(1, Number(fd.get('qty') || 1));
  const orderCode = 'APT-' + Math.floor(10000 + Math.random() * 90000);
  const feedback = document.getElementById('pharmacy-order-feedback');
  if (feedback && med) {
    feedback.innerHTML = `<div class="form-feedback">Tezkor buyurtma <strong>#${orderCode}</strong> qabul qilindi! ${escapeHtml(med.name)} (${qty} dona) — Jami: ${formatUZS(med.price * qty)}. Kuryer 45 daqiqada yetkazadi.</div>`;
  }
  quickOrderForm.reset();
  showToast(`Dorixona buyurtmasi #${orderCode} yuborildi`);
});

renderTabs();
renderCatalog();
