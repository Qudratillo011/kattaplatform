// ==========================================================================
// Do'konlar Kontrolleri (Parfyumeriya, Ayollar va Erkaklar Kiyimlari) — Sof JS
// ==========================================================================

import { PERFUME_DATA, WOMEN_CLOTHING_DATA, MEN_CLOTHING_DATA } from '../data.js';
import { renderMediaBox, escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, addToCart, openModal, closeModal } from '../common.js';

const theme = document.body.dataset.theme || 'parfyumeriya';
initPlatformShell(theme);

const CONFIG = {
  parfyumeriya: {
    sectionName: 'Parfyumeriya',
    items: PERFUME_DATA,
    filterKey: 'gender',
    fallbackArt: 'parfyumeriya',
    allLabel: 'Barchasi',
  },
  ayollar: {
    sectionName: 'Ayollar Kiyim Do‘koni',
    items: WOMEN_CLOTHING_DATA,
    filterKey: 'category',
    fallbackArt: 'ayollar',
    allLabel: 'Barchasi',
  },
  erkaklar: {
    sectionName: 'Erkaklar Kiyim Do‘koni',
    items: MEN_CLOTHING_DATA,
    filterKey: 'category',
    fallbackArt: 'erkaklar',
    allLabel: 'Barchasi',
  },
};

const activeConfig = CONFIG[theme] || CONFIG.parfyumeriya;
const gridEl = document.getElementById('shop-products-grid');
const tabsEl = document.getElementById('shop-filter-tabs');
const searchInput = document.getElementById('shop-search-input');
const sortSelect = document.getElementById('shop-sort-select');

let activeFilter = activeConfig.allLabel;
let searchQuery = '';
let sortMode = 'default';

function renderTabs() {
  if (!tabsEl) return;
  const values = [
    activeConfig.allLabel,
    ...new Set(activeConfig.items.map((i) => i[activeConfig.filterKey])),
  ];
  tabsEl.innerHTML = values
    .map(
      (v) =>
        `<button type="button" class="tab-btn ${v === activeFilter ? 'active' : ''}" data-filter-val="${escapeHtml(v)}">${escapeHtml(v)}</button>`
    )
    .join('');
}

function getFilteredItems() {
  const q = searchQuery.trim().toLowerCase();
  let list = activeConfig.items.filter((item) => {
    const matchFilter =
      activeFilter === activeConfig.allLabel || item[activeConfig.filterKey] === activeFilter;
    const matchQ =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      (item.brand && item.brand.toLowerCase().includes(q));
    return matchFilter && matchQ;
  });

  if (sortMode === 'price-asc') {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (sortMode === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price);
  }
  return list;
}

function renderCatalog() {
  if (!gridEl) return;
  const list = getFilteredItems();

  if (list.length === 0) {
    gridEl.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <p style="font-weight:600;color:var(--text-primary);">Mahsulot topilmadi</p>
        <p style="font-size:0.875rem;margin-top:4px;">Boshqa toifa yoki kalit so‘zni tanlang.</p>
      </div>
    `;
    return;
  }

  gridEl.innerHTML = list
    .map((item) => {
      const metaLeft = item.brand || item.category;
      const metaRight = item.volume || (item.sizes ? `O‘lcham: ${item.sizes.join(', ')}` : item.color);
      return `
        <article class="item-card">
          <div class="item-visual">
            ${renderMediaBox(item, activeConfig.fallbackArt)}
          </div>
          <div class="item-body">
            <div class="card-meta-line">
              <span>${escapeHtml(metaLeft)}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(metaRight)}</span>
            </div>
            <h3 class="item-title">${escapeHtml(item.name)}</h3>
            <p class="item-desc">${escapeHtml(item.desc)}</p>
            <div class="item-actions">
              <span class="item-price">${formatUZS(item.price)}</span>
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" data-pdp="${escapeHtml(item.id)}">Ko‘rish</button>
                <button type="button" class="btn btn-primary btn-sm" data-quick-add="${escapeHtml(item.id)}">Savatga</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function openProductModal(item) {
  const hasSizes = Array.isArray(item.sizes) && item.sizes.length > 0;
  const variants = hasSizes ? item.sizes : ['50 ml', '100 ml'];
  let selectedVariant = variants[0];

  openModal(
    item.name,
    `
    <div class="pdp-grid">
      <div class="item-visual" style="border-radius:var(--radius-md);border:1px solid var(--border-hairline);">
        ${renderMediaBox(item, activeConfig.fallbackArt)}
      </div>
      <div>
        <div class="card-meta-line">
          <span>${escapeHtml(item.brand || item.category)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(item.gender || item.color || '')}</span>
        </div>
        <h3 style="font-size:1.375rem;font-weight:700;margin-bottom:8px;">${escapeHtml(item.name)}</h3>
        <div class="tabular-nums" style="font-family:var(--font-mono);font-size:1.25rem;font-weight:700;margin-bottom:14px;">${formatUZS(item.price)}</div>
        <p style="font-size:0.9375rem;color:var(--text-secondary);margin-bottom:14px;">${escapeHtml(item.desc)}</p>
        ${item.notes ? `<p style="font-size:0.8125rem;color:var(--text-muted);margin-bottom:16px;padding:10px 12px;background:var(--bg-canvas);border-radius:var(--radius-sm);"><strong>Notalar:</strong> ${escapeHtml(item.notes)}</p>` : ''}
        <div style="margin-bottom:18px;">
          <div style="font-size:0.8125rem;font-weight:600;margin-bottom:8px;">${hasSizes ? 'O‘lchamni tanlang:' : 'Hajmni tanlang:'}</div>
          <div class="segmented-tabs" id="pdp-variant-group" style="display:inline-flex;">
            ${variants
              .map(
                (v, idx) =>
                  `<button type="button" class="tab-btn ${idx === 0 ? 'active' : ''}" data-var="${escapeHtml(v)}">${escapeHtml(v)}</button>`
              )
              .join('')}
          </div>
        </div>
        <button type="button" class="btn btn-primary" id="pdp-add-btn" style="width:100%;">Savatga qo‘shish</button>
      </div>
    </div>
    `
  );

  const varGroup = document.getElementById('pdp-variant-group');
  varGroup?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-var]');
    if (!btn) return;
    selectedVariant = btn.dataset.var;
    varGroup.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });

  document.getElementById('pdp-add-btn')?.addEventListener('click', () => {
    addToCart({
      id: item.id,
      title: item.name,
      section: activeConfig.sectionName,
      variant: selectedVariant,
      price: item.price,
    });
    closeModal();
  });
}

tabsEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-filter-val]');
  if (!btn) return;
  activeFilter = btn.dataset.filterVal;
  renderTabs();
  renderCatalog();
});

searchInput?.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderCatalog();
});

sortSelect?.addEventListener('change', (e) => {
  sortMode = e.target.value;
  renderCatalog();
});

gridEl?.addEventListener('click', (e) => {
  const pdpBtn = e.target.closest('[data-pdp]');
  const addBtn = e.target.closest('[data-quick-add]');
  if (pdpBtn) {
    const item = activeConfig.items.find((i) => i.id === pdpBtn.dataset.pdp);
    if (item) openProductModal(item);
  }
  if (addBtn) {
    const item = activeConfig.items.find((i) => i.id === addBtn.dataset.quickAdd);
    if (item) {
      const defVar = item.sizes ? item.sizes[0] : item.volume || '';
      addToCart({
        id: item.id,
        title: item.name,
        section: activeConfig.sectionName,
        variant: defVar,
        price: item.price,
      });
    }
  }
});

renderTabs();
renderCatalog();
