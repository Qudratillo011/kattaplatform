// ==========================================================================
// Ijara Kvartiralar Platformasi Kontrolleri (Sof JS)
// ==========================================================================

import { APARTMENTS_DATA } from '../data.js';
import { renderMediaBox, escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, openModal, showToast } from '../common.js';

initPlatformShell('ijara');

const gridEl = document.getElementById('apartments-grid');
const citySelect = document.getElementById('apt-city-filter');
const roomsSelect = document.getElementById('apt-rooms-filter');
const priceSelect = document.getElementById('apt-price-filter');
const searchInput = document.getElementById('apt-search-input');

function renderApartments() {
  if (!gridEl) return;
  const q = (searchInput?.value || '').trim().toLowerCase();
  const city = citySelect?.value || 'all';
  const rooms = roomsSelect?.value || 'all';
  const maxPrice = Number(priceSelect?.value || 0);

  const list = APARTMENTS_DATA.filter((apt) => {
    const matchQ =
      !q ||
      apt.title.toLowerCase().includes(q) ||
      apt.district.toLowerCase().includes(q) ||
      apt.amenities.toLowerCase().includes(q);
    const matchCity = city === 'all' || apt.city === city;
    const matchRooms =
      rooms === 'all' || (rooms === '4+' ? apt.rooms >= 4 : apt.rooms === Number(rooms));
    const matchPrice = !maxPrice || apt.price <= maxPrice;
    return matchQ && matchCity && matchRooms && matchPrice;
  });

  if (list.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);">Kvartira topilmadi</p>
        <p style="font-size:0.875rem;margin-top:4px;">Shahar, xona soni yoki narx chegarasini o‘zgartiring.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = list
    .map(
      (apt) => `
      <article class="item-card">
        <div class="item-visual">
          ${renderMediaBox(apt, 'apartment')}
        </div>
        <div class="item-body">
          <div class="card-meta-line">
            <span>${escapeHtml(apt.city)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${apt.rooms} xona</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${apt.area} m²</span>
          </div>
          <h3 class="item-title">${escapeHtml(apt.title)}</h3>
          <p class="item-desc">${escapeHtml(apt.amenities)}</p>
          <div class="item-actions">
            <span class="item-price">${formatUZS(apt.price)} / oy</span>
            <button type="button" class="btn btn-primary btn-sm" data-apt-detail="${escapeHtml(apt.id)}">Batafsil</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function openApartmentModal(apt) {
  openModal(
    apt.title,
    `
    <div class="pdp-grid">
      <div>
        <div class="item-visual" style="border-radius:var(--radius-md);border:1px solid var(--border-hairline);margin-bottom:14px;">
          ${renderMediaBox(apt, 'apartment')}
        </div>
        <div style="padding:14px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);font-size:0.875rem;">
          <div><strong>Shahar / Tuman:</strong> ${escapeHtml(apt.city)}, ${escapeHtml(apt.district)}</div>
          <div style="margin-top:4px;"><strong>Xonalar va maydon:</strong> ${apt.rooms} xona · ${apt.area} m²</div>
          <div style="margin-top:4px;"><strong>Qavat:</strong> ${escapeHtml(apt.floor)}</div>
          <div style="margin-top:4px;"><strong>Uy egasi:</strong> ${escapeHtml(apt.owner)} (${escapeHtml(apt.phone)})</div>
        </div>
      </div>
      <div>
        <div class="tabular-nums" style="font-family:var(--font-mono);font-size:1.375rem;font-weight:700;color:var(--accent-ink);margin-bottom:10px;">${formatUZS(apt.price)} / oyiga</div>
        <p style="font-size:0.9375rem;color:var(--text-secondary);margin-bottom:10px;">${escapeHtml(apt.desc)}</p>
        <p style="font-size:0.8125rem;color:var(--text-muted);margin-bottom:16px;"><strong>Qulayliklar:</strong> ${escapeHtml(apt.amenities)}</p>
        <h4 style="font-size:1rem;font-weight:700;margin-bottom:10px;">Uy egasi bilan bog‘lanish</h4>
        <form id="apt-contact-form" style="display:flex;flex-direction:column;gap:10px;">
          <input type="text" class="form-control" name="tenantName" placeholder="Ismingiz" required />
          <input type="tel" class="form-control" name="tenantPhone" placeholder="+998 90 123 45 67" required />
          <input type="text" class="form-control" name="moveIn" placeholder="Ko‘chib kirish sanasi va muddat" required />
          <button type="submit" class="btn btn-primary" style="width:100%;">Ariza yuborish</button>
        </form>
        <div id="apt-contact-feedback"></div>
      </div>
    </div>
    `
  );

  document.getElementById('apt-contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fb = document.getElementById('apt-contact-feedback');
    if (fb) {
      fb.innerHTML = `<div class="form-feedback">Arizangiz uy egasi ${escapeHtml(apt.owner)}ga yuborildi! Tez orada siz bilan bog‘lanishadi.</div>`;
    }
    e.target.reset();
    showToast('Uy egasiga ariza yuborildi');
  });
}

[searchInput, citySelect, roomsSelect, priceSelect].forEach((el) => {
  el?.addEventListener('input', renderApartments);
  el?.addEventListener('change', renderApartments);
});

gridEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-apt-detail]');
  if (!btn) return;
  const apt = APARTMENTS_DATA.find((a) => a.id === btn.dataset.aptDetail);
  if (apt) openApartmentModal(apt);
});

renderApartments();
