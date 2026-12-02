// ==========================================================================
// Elektron Auksion — Avto Nomer Tanlash Kontrolleri (Sof JS)
// ==========================================================================

import { AUCTION_DATA } from '../data.js';
import { escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, showToast } from '../common.js';

initPlatformShell('auksion');

const AUCTION_STORAGE_KEY = 'uz_super_auction_state_v1';

const platesGridEl = document.getElementById('auction-plates-grid');
const regionSelect = document.getElementById('auction-region-filter');
const tierTabsEl = document.getElementById('auction-tier-tabs');
const searchInput = document.getElementById('auction-search-input');
const bidWorkbenchEl = document.getElementById('auction-bid-workbench');

let activeTier = 'Barchasi';
let activeRegion = 'all';
let searchQuery = '';
let selectedPlateId = AUCTION_DATA[0].id;

function loadAuctionState() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUCTION_STORAGE_KEY) || '{}');
    return AUCTION_DATA.map((p) => {
      const s = saved[p.id];
      return s ? { ...p, currentBid: s.currentBid, bids: s.bids } : { ...p, bids: [...p.bids] };
    });
  } catch {
    return AUCTION_DATA.map((p) => ({ ...p, bids: [...p.bids] }));
  }
}

let plates = loadAuctionState();

function saveAuctionState() {
  const map = {};
  plates.forEach((p) => {
    map[p.id] = { currentBid: p.currentBid, bids: p.bids };
  });
  localStorage.setItem(AUCTION_STORAGE_KEY, JSON.stringify(map));
}

function formatCountdown(secs) {
  const s = Math.max(0, secs);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const sec = String(s % 60).padStart(2, '0');
  return `${h}:${m}:${sec}`;
}

function renderPlateSvgHtml(plate, large = false) {
  return `
    <div class="uz-plate ${large ? 'uz-plate-lg' : ''}">
      <div class="uz-plate-region">${escapeHtml(plate.region)}</div>
      <div class="uz-plate-main">${escapeHtml(plate.code)}</div>
      <div class="uz-plate-uz">
        <span class="uz-flag-mini" aria-hidden="true"></span>
        <span>UZ</span>
      </div>
    </div>
  `;
}

function renderWorkbench() {
  if (!bidWorkbenchEl) return;
  const plate = plates.find((p) => p.id === selectedPlateId) || plates[0];
  if (!plate) return;

  const minNextBid = plate.currentBid + plate.step;

  bidWorkbenchEl.innerHTML = `
    <div class="surface-card">
      <div class="card-meta-line">
        <span>Faol lot · ${escapeHtml(plate.regionName)}</span>
        <span aria-hidden="true">·</span>
        <span>${escapeHtml(plate.tier)}</span>
      </div>
      <div style="margin:18px 0 22px;">
        ${renderPlateSvgHtml(plate, true)}
      </div>
      <div class="grid-2" style="gap:12px;margin-bottom:20px;">
        <div style="padding:14px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);">
          <div style="font-size:0.75rem;color:var(--text-muted);">Joriy eng yuqori taklif</div>
          <div class="tabular-nums" style="font-family:var(--font-mono);font-size:1.25rem;font-weight:700;color:var(--accent-ink);margin-top:2px;">${formatUZS(plate.currentBid)}</div>
        </div>
        <div style="padding:14px;background:var(--bg-canvas);border:1px solid var(--border-hairline);border-radius:var(--radius-sm);">
          <div style="font-size:0.75rem;color:var(--text-muted);">Savdo tugashiga qoldi</div>
          <div class="tabular-nums" data-countdown="${escapeHtml(plate.id)}" style="font-family:var(--font-mono);font-size:1.25rem;font-weight:700;margin-top:2px;">${formatCountdown(plate.secondsLeft)}</div>
        </div>
      </div>

      <form id="auction-bid-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label" for="bidder-name">Ishtirokchi ismi yoki ID</label>
            <input type="text" id="bidder-name" name="bidderName" class="form-control" placeholder="Masalan: Azizbek T." required />
          </div>
          <div class="form-group">
            <label class="form-label" for="custom-bid-input">Taklif summasi (min. ${formatUZS(minNextBid)})</label>
            <input type="number" id="custom-bid-input" name="bidAmount" class="form-control tabular-nums" min="${minNextBid}" step="${plate.step}" value="${minNextBid}" required />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="submit" class="btn btn-primary">Taklif yuborish</button>
          <button type="button" class="btn btn-secondary" data-quick-step="1">+1 qadam (${formatUZS(plate.step)})</button>
          <button type="button" class="btn btn-secondary" data-quick-step="2">+2 qadam (${formatUZS(plate.step * 2)})</button>
        </div>
      </form>
      <div id="auction-bid-feedback"></div>
    </div>

    <div class="surface-card">
      <h3 style="font-size:1.0625rem;font-weight:700;">So‘nggi narx takliflari</h3>
      <p style="font-size:0.8125rem;color:var(--text-secondary);margin-top:4px;">Boshlang‘ich narx: <strong class="tabular-nums">${formatUZS(plate.startPrice)}</strong> · Qadam: <strong class="tabular-nums">${formatUZS(plate.step)}</strong></p>
      <ul class="bid-history-list">
        ${plate.bids
          .map(
            (b, idx) => `
            <li class="bid-history-row">
              <div>
                <div style="font-weight:600;">${escapeHtml(b.bidder)} ${idx === 0 ? '· Yetakchi' : ''}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">Soat ${escapeHtml(b.time)}</div>
              </div>
              <span class="tabular-nums" style="font-family:var(--font-mono);font-weight:700;">${formatUZS(b.amount)}</span>
            </li>
          `
          )
          .join('')}
      </ul>
    </div>
  `;

  document.getElementById('auction-bid-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const bidder = form.bidderName.value.trim() || 'Ishtirokchi';
    const amount = Number(form.bidAmount.value);
    placeBid(plate.id, bidder, amount);
  });

  bidWorkbenchEl.querySelectorAll('[data-quick-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const steps = Number(btn.dataset.quickStep || 1);
      const nameInput = document.getElementById('bidder-name');
      const bidder = nameInput?.value.trim() || 'Siz (Ishtirokchi)';
      placeBid(plate.id, bidder, plate.currentBid + plate.step * steps);
    });
  });
}

function placeBid(plateId, bidder, amount) {
  const plate = plates.find((p) => p.id === plateId);
  if (!plate) return;
  const minRequired = plate.currentBid + plate.step;
  const fb = document.getElementById('auction-bid-feedback');

  if (amount < minRequired) {
    if (fb) {
      fb.innerHTML = `<div class="form-feedback error">Taklif kamida ${formatUZS(minRequired)} bo‘lishi kerak.</div>`;
    }
    return;
  }

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  plate.currentBid = amount;
  plate.bids.unshift({ bidder, amount, time: timeStr });
  saveAuctionState();
  renderWorkbench();
  renderPlatesList();
  showToast(`${plate.region} ${plate.code} uchun ${formatUZS(amount)} taklif qilindi!`);
}

function renderPlatesList() {
  if (!platesGridEl) return;
  const q = searchQuery.trim().toLowerCase();
  const list = plates.filter((p) => {
    const matchTier = activeTier === 'Barchasi' || p.tier === activeTier;
    const matchRegion = activeRegion === 'all' || p.region === activeRegion;
    const fullPlate = `${p.region} ${p.code}`.toLowerCase();
    const matchQ = !q || fullPlate.includes(q) || p.regionName.toLowerCase().includes(q);
    return matchTier && matchRegion && matchQ;
  });

  if (list.length === 0) {
    platesGridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);">Bunday davlat raqami topilmadi</p>
        <p style="font-size:0.875rem;margin-top:4px;">Hudud yoki qidiruv so‘rovini o‘zgartirib ko‘ring.</p>
      </div>
    `;
    return;
  }

  platesGridEl.innerHTML = list
    .map(
      (p) => `
      <article class="surface-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;${p.id === selectedPlateId ? 'border-color:var(--accent);' : ''}">
        <div>
          <div class="card-meta-line">
            <span>${escapeHtml(p.regionName)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(p.tier)}</span>
          </div>
          <div style="margin:10px 0 14px;">
            ${renderPlateSvgHtml(p)}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.8125rem;color:var(--text-secondary);">
            <span>Joriy narx:</span>
            <span class="tabular-nums" style="font-family:var(--font-mono);font-weight:700;color:var(--text-primary);">${formatUZS(p.currentBid)}</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.8125rem;color:var(--text-secondary);margin-top:4px;">
            <span>Qolgan vaqt:</span>
            <span class="tabular-nums" data-countdown="${escapeHtml(p.id)}" style="font-family:var(--font-mono);">${formatCountdown(p.secondsLeft)}</span>
          </div>
        </div>
        <button type="button" class="btn ${p.id === selectedPlateId ? 'btn-primary' : 'btn-secondary'} btn-sm" data-select-plate="${escapeHtml(p.id)}" style="width:100%;">
          ${p.id === selectedPlateId ? 'Tanlangan lot' : 'Savdoda qatnashish'}
        </button>
      </article>
    `
    )
    .join('');
}

// Filtrlar
if (tierTabsEl) {
  const tiers = ['Barchasi', 'Oltin toifa', 'Kumush toifa', 'Maxsus toifa'];
  tierTabsEl.innerHTML = tiers
    .map((t) => `<button type="button" class="tab-btn ${t === activeTier ? 'active' : ''}" data-tier="${escapeHtml(t)}">${escapeHtml(t)}</button>`)
    .join('');

  tierTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tier]');
    if (!btn) return;
    activeTier = btn.dataset.tier;
    tierTabsEl.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderPlatesList();
  });
}

regionSelect?.addEventListener('change', (e) => {
  activeRegion = e.target.value;
  renderPlatesList();
});

searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderPlatesList();
});

platesGridEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-select-plate]');
  if (!btn) return;
  selectedPlateId = btn.dataset.selectPlate;
  renderWorkbench();
  renderPlatesList();
  bidWorkbenchEl?.scrollIntoView({ behavior: 'smooth' });
});

// Jonli taymer
setInterval(() => {
  plates.forEach((p) => {
    if (p.secondsLeft > 0) p.secondsLeft -= 1;
    document.querySelectorAll(`[data-countdown="${p.id}"]`).forEach((el) => {
      el.textContent = formatCountdown(p.secondsLeft);
    });
  });
}, 1000);

renderWorkbench();
renderPlatesList();
