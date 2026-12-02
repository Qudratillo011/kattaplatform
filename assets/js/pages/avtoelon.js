// ==========================================================================
// Avtoelon Kontrolleri (Sof JS)
// ==========================================================================

import { CARS_DATA } from '../data.js';
import { renderMediaBox, escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, openModal, showToast } from '../common.js';

initPlatformShell('avtoelon');

const gridEl = document.getElementById('cars-grid');
const searchInput = document.getElementById('car-search-input');
const citySelect = document.getElementById('car-city-filter');
const yearSelect = document.getElementById('car-year-filter');
const maxPriceSelect = document.getElementById('car-price-filter');

function renderCars() {
  if (!gridEl) return;
  const q = (searchInput?.value || '').trim().toLowerCase();
  const city = citySelect?.value || 'all';
  const minYear = Number(yearSelect?.value || 0);
  const maxPrice = Number(maxPriceSelect?.value || 0);

  const list = CARS_DATA.filter((car) => {
    const matchQ =
      !q ||
      `${car.brand} ${car.model}`.toLowerCase().includes(q) ||
      car.fuel.toLowerCase().includes(q);
    const matchCity = city === 'all' || car.city === city;
    const matchYear = !minYear || car.year >= minYear;
    const matchPrice = !maxPrice || car.price <= maxPrice;
    return matchQ && matchCity && matchYear && matchPrice;
  });

  if (list.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);">Mos avtomobil topilmadi</p>
        <p style="font-size:0.875rem;margin-top:4px;">Qidiruv filtrlarini yumshatib ko‘ring.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = list
    .map(
      (car) => `
      <article class="item-card">
        <div class="item-visual">
          ${renderMediaBox(car, 'car')}
        </div>
        <div class="item-body">
          <div class="card-meta-line">
            <span>${escapeHtml(car.city)}</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${car.year}-yil</span>
            <span aria-hidden="true">·</span>
            <span class="tabular-nums">${car.mileage.toLocaleString('uz-UZ').replace(/,/g, ' ')} km</span>
          </div>
          <h3 class="item-title">${escapeHtml(car.brand)} ${escapeHtml(car.model)}</h3>
          <p class="item-desc">${escapeHtml(car.fuel)} · ${escapeHtml(car.transmission)}</p>
          <div class="item-actions">
            <span class="item-price">${formatUZS(car.price)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-car-detail="${escapeHtml(car.id)}">Batafsil</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function openCarModal(car) {
  openModal(
    `${car.brand} ${car.model} (${car.year})`,
    `
    <div class="pdp-grid">
      <div>
        <div class="item-visual" style="border-radius:var(--radius-md);border:1px solid var(--border-hairline);margin-bottom:14px;">
          ${renderMediaBox(car, 'car')}
        </div>
        <div style="padding:14px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);font-size:0.875rem;">
          <div><strong>Shahar:</strong> ${escapeHtml(car.city)}</div>
          <div style="margin-top:4px;"><strong>Yili:</strong> ${car.year}</div>
          <div style="margin-top:4px;"><strong>Yurgan masofasi:</strong> ${car.mileage.toLocaleString('uz-UZ').replace(/,/g, ' ')} km</div>
          <div style="margin-top:4px;"><strong>Yoqilg‘i / Uzatma:</strong> ${escapeHtml(car.fuel)} · ${escapeHtml(car.transmission)}</div>
          <div style="margin-top:4px;"><strong>Sotuvchi:</strong> ${escapeHtml(car.seller)} (${escapeHtml(car.phone)})</div>
        </div>
      </div>
      <div>
        <div class="tabular-nums" style="font-family:var(--font-mono);font-size:1.375rem;font-weight:700;color:var(--accent-ink);margin-bottom:10px;">${formatUZS(car.price)}</div>
        <p style="font-size:0.9375rem;color:var(--text-secondary);margin-bottom:18px;">${escapeHtml(car.desc)}</p>
        <h4 style="font-size:1rem;font-weight:700;margin-bottom:10px;">Sotuvchiga xabar yuborish</h4>
        <form id="car-contact-form" style="display:flex;flex-direction:column;gap:10px;">
          <input type="text" class="form-control" name="buyerName" placeholder="Ismingiz" required />
          <input type="tel" class="form-control" name="buyerPhone" placeholder="+998 90 123 45 67" required />
          <textarea class="form-control" name="message" placeholder="Savolingiz yoki ko‘rish vaqti..." required></textarea>
          <button type="submit" class="btn btn-primary" style="width:100%;">So‘rov yuborish</button>
        </form>
        <div id="car-contact-feedback"></div>
      </div>
    </div>
    `
  );

  document.getElementById('car-contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fb = document.getElementById('car-contact-feedback');
    if (fb) {
      fb.innerHTML = `<div class="form-feedback">Xabaringiz sotuvchi ${escapeHtml(car.seller)}ga muvaffaqiyatli yuborildi!</div>`;
    }
    e.target.reset();
    showToast('Sotuvchiga xabar yuborildi');
  });
}

[searchInput, citySelect, yearSelect, maxPriceSelect].forEach((el) => {
  el?.addEventListener('input', renderCars);
  el?.addEventListener('change', renderCars);
});

gridEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-car-detail]');
  if (!btn) return;
  const car = CARS_DATA.find((c) => c.id === btn.dataset.carDetail);
  if (car) openCarModal(car);
});

renderCars();
