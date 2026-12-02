// ==========================================================================
// O‘zbekiston Super Platformasi — Umumiy Navigatsiya, Savat va Modal (Sof JS)
// ==========================================================================

import { SECTIONS } from './data.js';
import { escapeHtml } from './art.js';

const CART_STORAGE_KEY = 'uz_super_platform_cart_v1';
const ORDERS_STORAGE_KEY = 'uz_super_platform_orders_v1';

export function formatUZS(value) {
  const num = Number(value) || 0;
  return num.toLocaleString('uz-UZ').replace(/,/g, ' ') + ' so‘m';
}

export function showToast(message) {
  let toast = document.getElementById('platform-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'platform-toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

// --- Savat (localStorage) ---
export function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  updateCartBadge();
}

export function addToCart(item) {
  const cart = getCart();
  const key = item.variant ? `${item.id}__${item.variant}` : item.id;
  const existing = cart.find((c) => c.key === key);
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({
      key,
      id: item.id,
      title: item.title,
      section: item.section,
      variant: item.variant || '',
      price: Number(item.price),
      qty: item.qty || 1,
    });
  }
  saveCart(cart);
  renderCartDrawerBody();
  showToast(`"${item.title}" savatga qo‘shildi`);
}

export function updateCartQty(key, delta) {
  let cart = getCart();
  cart = cart
    .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  saveCart(cart);
  renderCartDrawerBody();
}

export function removeFromCart(key) {
  const cart = getCart().filter((item) => item.key !== key);
  saveCart(cart);
  renderCartDrawerBody();
}

export function clearCart() {
  saveCart([]);
  renderCartDrawerBody();
}

export function updateCartBadge() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(count);
  });
}

// --- Modal Tizimi ---
export function openModal(title, htmlContent) {
  const backdrop = document.getElementById('platform-modal-backdrop');
  const titleEl = document.getElementById('platform-modal-title');
  const bodyEl = document.getElementById('platform-modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;
  backdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
}

export function closeModal() {
  const backdrop = document.getElementById('platform-modal-backdrop');
  if (!backdrop) return;
  backdrop.classList.remove('open');
  document.body.style.overflow = '';
}

// --- Savat Yon Paneli (Drawer) ---
export function openCartDrawer() {
  renderCartDrawerBody();
  const drawer = document.getElementById('platform-cart-backdrop');
  if (drawer) {
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

export function closeCartDrawer() {
  const drawer = document.getElementById('platform-cart-backdrop');
  if (drawer) {
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function renderCartDrawerBody() {
  const listEl = document.getElementById('cart-items-container');
  const totalEl = document.getElementById('cart-total-amount');
  const checkoutBox = document.getElementById('cart-checkout-box');
  if (!listEl || !totalEl) return;

  const cart = getCart();
  if (cart.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state" style="border:none;padding:32px 12px;">
        <p style="font-weight:600;color:var(--text-primary);margin-bottom:6px;">Savat hozircha bo‘sh</p>
        <p style="font-size:0.875rem;">Apteka, Parfyumeriya yoki Kiyim do‘konlaridan mahsulot qo‘shing.</p>
      </div>
    `;
    totalEl.textContent = formatUZS(0);
    if (checkoutBox) checkoutBox.style.display = 'none';
    return;
  }

  if (checkoutBox) checkoutBox.style.display = 'block';

  let total = 0;
  listEl.innerHTML = cart
    .map((item) => {
      const subtotal = item.price * item.qty;
      total += subtotal;
      return `
        <div class="cart-item-row">
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(item.section)}${item.variant ? ' · ' + escapeHtml(item.variant) : ''}</div>
            <div style="font-weight:600;font-size:0.9375rem;color:var(--text-primary);">${escapeHtml(item.title)}</div>
            <div class="tabular-nums" style="font-size:0.8125rem;color:var(--text-secondary);margin-top:2px;">${formatUZS(item.price)}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Kamaytirish">-</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${escapeHtml(item.key)}" aria-label="Oshirish">+</button>
            </div>
            <button type="button" data-cart-rem="${escapeHtml(item.key)}" style="background:none;border:none;color:var(--danger);font-size:0.75rem;cursor:pointer;">O‘chirish</button>
          </div>
        </div>
      `;
    })
    .join('');

  totalEl.textContent = formatUZS(total);
}

// --- Umumiy Header, Subpage Bar, Footer, Modal va Cart Drawer ---
export function initPlatformShell(activeId = 'home') {
  const headerSlot = document.getElementById('site-header-slot');
  const footerSlot = document.getElementById('site-footer-slot');

  if (headerSlot) {
    const isHome = activeId === 'home';
    headerSlot.innerHTML = `
      <header class="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand-wordmark">O‘zbekiston Super Platformasi</a>
          <nav class="header-nav" aria-label="Asosiy navigatsiya">
            <a href="index.html" class="header-nav-link ${isHome ? 'active' : ''}">Bosh sahifa</a>
            <a href="kasalxona.html" class="header-nav-link ${activeId === 'kasalxona' || activeId === 'apteka' ? 'active' : ''}">Sog‘liq</a>
            <a href="parfyumeriya.html" class="header-nav-link ${['parfyumeriya', 'ayollar', 'erkaklar'].includes(activeId) ? 'active' : ''}">Savdo</a>
            <a href="avtoelon.html" class="header-nav-link ${['avtoelon', 'ijara', 'auksion'].includes(activeId) ? 'active' : ''}">Avto va Uy</a>
            <a href="maktab.html" class="header-nav-link ${activeId === 'maktab' ? 'active' : ''}">Maktab</a>
          </nav>
          <div class="header-actions">
            <button type="button" class="btn-cart" id="open-cart-btn">
              <span>Savat</span>
              <span class="cart-count" data-cart-count>0</span>
            </button>
            <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Menyuni ochish" aria-expanded="false">
              ☰
            </button>
          </div>
        </div>
      </header>
      ${!isHome ? `
        <div class="subpage-bar">
          <div class="container subpage-bar-inner">
            <a href="index.html" class="breadcrumb-back">← Bosh sahifaga qaytish</a>
            <div class="subpage-pills">
              ${SECTIONS.map((s) => `<a href="${s.href}" class="subpage-link ${s.id === activeId ? 'active' : ''}">${s.title}</a>`).join('')}
            </div>
          </div>
        </div>
      ` : ''}
      <div class="mobile-nav-drawer" id="mobile-nav-drawer">
        <div class="mobile-nav-grid">
          <a href="index.html" class="mobile-nav-item ${isHome ? 'active' : ''}">
            <span>Bosh sahifa</span><span>→</span>
          </a>
          ${SECTIONS.map((s) => `
            <a href="${s.href}" class="mobile-nav-item ${s.id === activeId ? 'active' : ''}">
              <span>${s.index}. ${s.title}</span><span>→</span>
            </a>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (footerSlot) {
    footerSlot.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="footer-heading" style="font-size:1rem;">O‘zbekiston Super Platformasi</div>
              <p style="font-size:0.875rem;color:var(--text-secondary);max-width:34ch;line-height:1.6;">
                Tibbiyot, savdo, avto-auksion, ko‘chmas mulk va ta’lim xizmatlarini yagona qulay tizimda birlashtiruvchi raqamli portal.
              </p>
              <p style="font-size:0.8125rem;color:var(--text-muted);margin-top:12px;">
                Toshkent sh., Amir Temur shoh ko‘chasi, 108 · +998 71 200 00 00
              </p>
            </div>
            <div>
              <div class="footer-heading">Sog‘liq va Ta’lim</div>
              <ul class="footer-links">
                <li><a href="kasalxona.html">Kasalxona</a></li>
                <li><a href="apteka.html">Apteka</a></li>
                <li><a href="maktab.html">Maktab Vebsaytlari</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-heading">Savdo va Moda</div>
              <ul class="footer-links">
                <li><a href="parfyumeriya.html">Parfyumeriya</a></li>
                <li><a href="ayollar.html">Ayollar Kiyim Do‘koni</a></li>
                <li><a href="erkaklar.html">Erkaklar Kiyim Do‘koni</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-heading">Avto va Ko‘chmas Mulk</div>
              <ul class="footer-links">
                <li><a href="auksion.html">Elektron Auksion (Nomerlar)</a></li>
                <li><a href="avtoelon.html">Avtoelon</a></li>
                <li><a href="ijara.html">Ijara Kvartiralar</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© 2026 O‘zbekiston Super Platformasi. Barcha huquqlar himoyalangan.</span>
            <span>Yagona raqamli xizmatlar ekotizimi</span>
          </div>
        </div>
      </footer>
    `;
  }

  // Modal va Savat HTML konteynerlari
  if (!document.getElementById('platform-modal-backdrop')) {
    const overlays = document.createElement('div');
    overlays.innerHTML = `
      <div class="modal-backdrop" id="platform-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="platform-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h2 class="modal-title" id="platform-modal-title">Ma’lumot</h2>
            <button type="button" class="modal-close" id="platform-modal-close" aria-label="Yopish">✕</button>
          </div>
          <div class="modal-body" id="platform-modal-body"></div>
        </div>
      </div>

      <div class="cart-backdrop" id="platform-cart-backdrop" role="dialog" aria-modal="true" aria-label="Xarid savati">
        <aside class="cart-drawer">
          <div class="modal-header">
            <h2 class="modal-title">Xarid savati</h2>
            <button type="button" class="modal-close" id="close-cart-btn" aria-label="Savatni yopish">✕</button>
          </div>
          <div class="cart-items" id="cart-items-container"></div>
          <div class="cart-footer" id="cart-checkout-box">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <span style="font-weight:600;color:var(--text-secondary);">Jami summa:</span>
              <span id="cart-total-amount" class="tabular-nums" style="font-family:var(--font-mono);font-size:1.125rem;font-weight:700;">0 so‘m</span>
            </div>
            <form id="cart-checkout-form" style="display:flex;flex-direction:column;gap:10px;">
              <input type="text" class="form-control" name="customerName" placeholder="Ism va familiyangiz" required />
              <input type="tel" class="form-control" name="customerPhone" placeholder="+998 90 123 45 67" required />
              <input type="text" class="form-control" name="customerAddress" placeholder="Yetkazib berish manzili" required />
              <button type="submit" class="btn btn-primary" style="width:100%;">Buyurtmani rasmiylashtirish</button>
            </form>
            <div id="cart-order-feedback"></div>
          </div>
        </aside>
      </div>
    `;
    document.body.appendChild(overlays);
  }

  // Event listeners
  updateCartBadge();

  document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
  document.getElementById('close-cart-btn')?.addEventListener('click', closeCartDrawer);
  document.getElementById('platform-modal-close')?.addEventListener('click', closeModal);

  document.getElementById('platform-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'platform-modal-backdrop') closeModal();
  });

  document.getElementById('platform-cart-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'platform-cart-backdrop') closeCartDrawer();
  });

  document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    const drawer = document.getElementById('mobile-nav-drawer');
    const btn = document.getElementById('mobile-menu-toggle');
    if (!drawer || !btn) return;
    const isOpen = drawer.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(isOpen));
    btn.textContent = isOpen ? '✕' : '☰';
  });

  // Savat ichidagi + / - / O'chirish tugmalari
  document.getElementById('cart-items-container')?.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    const rem = e.target.closest('[data-cart-rem]');
    if (inc) updateCartQty(inc.dataset.cartInc, 1);
    if (dec) updateCartQty(dec.dataset.cartDec, -1);
    if (rem) removeFromCart(rem.dataset.cartRem);
  });

  // Savatdan buyurtma yuborish
  document.getElementById('cart-checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const cart = getCart();
    if (cart.length === 0) return;

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const orderId = 'UZ-' + Math.floor(100000 + Math.random() * 900000);
    const order = {
      id: orderId,
      name: form.customerName.value.trim(),
      phone: form.customerPhone.value.trim(),
      address: form.customerAddress.value.trim(),
      total,
      items: cart,
      date: new Date().toLocaleString('uz-UZ'),
    };

    try {
      const prev = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
      prev.unshift(order);
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(prev));
    } catch {
      // ignore storage quota errors
    }

    clearCart();
    form.reset();
    const feedback = document.getElementById('cart-order-feedback');
    if (feedback) {
      feedback.innerHTML = `<div class="form-feedback">Buyurtma #${orderId} muvaffaqiyatli qabul qilindi! Operator tez orada bog‘lanadi.</div>`;
      setTimeout(() => {
        feedback.innerHTML = '';
      }, 6000);
    }
    showToast(`Buyurtma #${orderId} rasmiylashtirildi`);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeCartDrawer();
    }
  });
}
