// ==========================================================================
// O‘zbekiston Super Platformasi — Vektor Grafika va Muqobil Tasvirlar (Sof JS)
// ==========================================================================

export function getSvgArtwork(type, label = '', accent = '#0f4c81') {
  const safeLabel = String(label).replace(/[<>&"]/g, '');

  const templates = {
    apteka: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#f0f9ff"/>
        <circle cx="330" cy="60" r="70" fill="#e0f2fe"/>
        <rect x="110" y="65" width="180" height="170" rx="16" fill="#ffffff" stroke="#bae6fd" stroke-width="2"/>
        <rect x="184" y="95" width="32" height="72" rx="6" fill="#0284c7"/>
        <rect x="164" y="115" width="72" height="32" rx="6" fill="#0284c7"/>
        <rect x="145" y="188" width="110" height="12" rx="6" fill="#e2e8f0"/>
        <rect x="165" y="208" width="70" height="10" rx="5" fill="#bae6fd"/>
      </svg>`,
    auksion: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#fffbeb"/>
        <rect x="42" y="102" width="316" height="96" rx="12" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>
        <line x1="106" y1="102" x2="106" y2="198" stroke="#1e293b" stroke-width="3.5"/>
        <text x="74" y="162" text-anchor="middle" font-family="monospace" font-size="34" font-weight="800" fill="#0f172a">01</text>
        <text x="216" y="164" text-anchor="middle" font-family="monospace" font-size="34" font-weight="800" letter-spacing="3" fill="#0f172a">Z 777 ZZ</text>
        <rect x="318" y="106" width="36" height="88" fill="#f8fafc"/>
        <text x="336" y="182" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="800" fill="#0284c7">UZ</text>
        <rect x="325" y="122" width="22" height="5" fill="#0099b5"/>
        <rect x="325" y="127" width="22" height="5" fill="#ffffff"/>
        <rect x="325" y="132" width="22" height="5" fill="#1eb53a"/>
      </svg>`,
    erkaklar: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#f1f5f9"/>
        <path d="M140 70 L175 55 L200 85 L225 55 L260 70 L295 110 L270 135 L252 120 L252 245 L148 245 L148 120 L130 135 L105 110 Z" fill="#1e293b"/>
        <path d="M175 55 L200 135 L225 55 L200 72 Z" fill="#ffffff"/>
        <path d="M195 90 L205 90 L208 145 L200 155 L192 145 Z" fill="#b45309"/>
      </svg>`,
    ayollar: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#fff1f2"/>
        <path d="M162 60 L185 52 L200 74 L215 52 L238 60 L246 115 L278 240 L122 240 L154 115 Z" fill="#9f1239"/>
        <line x1="154" y1="125" x2="246" y2="125" stroke="#fecdd3" stroke-width="3"/>
      </svg>`,
    car: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#f8fafc"/>
        <ellipse cx="200" cy="212" rx="145" ry="14" fill="#e2e8f0"/>
        <path d="M72 182 L94 146 L154 118 L254 118 L314 148 L336 168 L336 196 L64 196 Z" fill="#334155"/>
        <path d="M158 126 L248 126 L292 150 L118 150 Z" fill="#cbd5e1"/>
        <circle cx="122" cy="196" r="24" fill="#0f172a" stroke="#94a3b8" stroke-width="5"/>
        <circle cx="282" cy="196" r="24" fill="#0f172a" stroke="#94a3b8" stroke-width="5"/>
      </svg>`,
    apartment: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#f0fdf4"/>
        <rect x="85" y="65" width="230" height="170" rx="8" fill="#ffffff" stroke="#15803d" stroke-width="2.5"/>
        <line x1="195" y1="65" x2="195" y2="180" stroke="#86efac" stroke-width="2"/>
        <line x1="85" y1="155" x2="315" y2="155" stroke="#86efac" stroke-width="2"/>
        <rect x="108" y="85" width="64" height="48" rx="4" fill="#dcfce7"/>
        <rect x="218" y="85" width="74" height="48" rx="4" fill="#dcfce7"/>
        <rect x="108" y="172" width="184" height="44" rx="4" fill="#bbf7d0"/>
      </svg>`,
    maktab: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#eef2ff"/>
        <rect x="75" y="60" width="250" height="180" rx="12" fill="#ffffff" stroke="#c7d2fe" stroke-width="2"/>
        <rect x="75" y="60" width="250" height="54" rx="12" fill="#4338ca"/>
        <rect x="98" y="80" width="110" height="12" rx="6" fill="#ffffff"/>
        <rect x="98" y="134" width="204" height="14" rx="4" fill="#e0e7ff"/>
        <rect x="98" y="160" width="160" height="10" rx="4" fill="#eef2ff"/>
        <rect x="98" y="188" width="90" height="28" rx="6" fill="#4338ca"/>
      </svg>`,
    doctor: `
      <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
        <rect width="400" height="300" fill="#f0fdfa"/>
        <circle cx="200" cy="112" r="42" fill="#99f6e4"/>
        <path d="M115 245 C115 190 150 170 200 170 C250 170 285 190 285 245 Z" fill="#0f766e"/>
        <rect x="192" y="185" width="16" height="44" rx="4" fill="#ffffff"/>
        <rect x="178" y="199" width="44" height="16" rx="4" fill="#ffffff"/>
      </svg>`,
  };

  return templates[type] || `
    <svg class="art-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
      <rect width="400" height="300" fill="#f1f5f9"/>
      <circle cx="200" cy="150" r="64" fill="${accent}" fill-opacity="0.12"/>
      <text x="200" y="156" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="${accent}">${safeLabel}</text>
    </svg>`;
}

export function renderMediaBox(item, fallbackType) {
  if (item.image) {
    const fallbackSvg = getSvgArtwork(fallbackType, item.title || item.name || item.model || '');
    return `
      <div class="media-shell" style="width:100%;height:100%;position:relative;">
        <img src="${item.image}" alt="${escapeHtml(item.title || item.name || item.model || 'Tasvir')}" referrerpolicy="no-referrer" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
        <div style="display:none;width:100%;height:100%;">${fallbackSvg}</div>
      </div>
    `;
  }
  return getSvgArtwork(item.artType || fallbackType, item.title || item.name || item.model || '');
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
