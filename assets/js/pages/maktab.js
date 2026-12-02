// ==========================================================================
// Maktab Vebsaytlari Konstruktori Kontrolleri (Sof JS)
// ==========================================================================

import { SAMPLE_SCHOOL_PAGES } from '../data.js';
import { escapeHtml } from '../art.js';
import { initPlatformShell, openModal, showToast } from '../common.js';

initPlatformShell('maktab');

const SCHOOLS_STORAGE_KEY = 'uz_super_student_schools_v1';

const form = document.getElementById('school-creator-form');
const previewContainer = document.getElementById('school-live-preview');
const samplesGrid = document.getElementById('school-samples-grid');

function getAllSchoolPages() {
  try {
    const custom = JSON.parse(localStorage.getItem(SCHOOLS_STORAGE_KEY) || '[]');
    return [...custom, ...SAMPLE_SCHOOL_PAGES];
  } catch {
    return [...SAMPLE_SCHOOL_PAGES];
  }
}

function renderTemplateHtml(data) {
  const tplClass = `tpl-${data.template || 'akademik'}`;
  const tplLabel =
    data.template === 'zamonaviy'
      ? 'Zamonaviy shablon'
      : data.template === 'ijodiy'
      ? 'Ijodiy shablon'
      : 'Akademik shablon';

  return `
    <div class="school-preview-frame">
      <div class="school-preview-banner ${tplClass}">
        <div style="font-size:0.75rem;opacity:0.85;margin-bottom:6px;">${escapeHtml(data.schoolName || 'Maktab nomi')} · ${escapeHtml(data.grade || 'Sinf')}</div>
        <h3 style="font-size:1.5rem;font-weight:700;line-height:1.2;">${escapeHtml(data.studentName || 'O‘quvchi ismi')}</h3>
        <p style="font-size:0.9375rem;opacity:0.92;margin-top:8px;">“${escapeHtml(data.motto || 'Bilim va mehnat — muvaffaqiyat kaliti')}”</p>
      </div>
      <div class="school-preview-body">
        <div style="margin-bottom:14px;">
          <div style="font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:4px;">O‘QUVCHI HAQIDA</div>
          <p style="font-size:0.9375rem;color:var(--text-secondary);">${escapeHtml(data.bio || 'Qiziqishlar va maqsadlar bu yerda ko‘rinadi.')}</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding-top:14px;border-top:1px solid var(--border-hairline);">
          <div>
            <div style="font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:3px;">SEVIMLI FANLAR</div>
            <div style="font-size:0.875rem;font-weight:600;">${escapeHtml(data.subjects || 'Matematika, Informatika')}</div>
          </div>
          <div>
            <div style="font-size:0.75rem;font-weight:700;color:var(--text-muted);margin-bottom:3px;">YUTUQLAR · ${tplLabel}</div>
            <div style="font-size:0.875rem;font-weight:600;">${escapeHtml(data.achievements || 'Olimpiada ishtirokchisi')}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function updateLivePreview() {
  if (!form || !previewContainer) return;
  const fd = new FormData(form);
  const data = {
    studentName: String(fd.get('studentName') || 'Dilshodbek Umarov'),
    schoolName: String(fd.get('schoolName') || 'Toshkent shahar 110-sonli maktab'),
    grade: String(fd.get('grade') || '10-A sinf'),
    template: String(fd.get('template') || 'akademik'),
    motto: String(fd.get('motto') || 'Har kuni yangi bilim sari intilish'),
    subjects: String(fd.get('subjects') || 'Matematika, Ingliz tili, Dasturlash'),
    achievements: String(fd.get('achievements') || 'Viloyat olimpiadasi sovrindori'),
    bio: String(fd.get('bio') || 'Men veb-texnologiyalar va sun’iy intellekt asoslarini o‘rganaman hamda maktab loyihalarida faol qatnashaman.'),
  };
  previewContainer.innerHTML = renderTemplateHtml(data);
}

function renderSamplePages() {
  if (!samplesGrid) return;
  const pages = getAllSchoolPages();
  samplesGrid.innerHTML = pages
    .map(
      (p) => `
      <article class="surface-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div>
          <div class="card-meta-line">
            <span>${escapeHtml(p.grade)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(p.schoolName)}</span>
          </div>
          <h3 style="font-size:1.125rem;font-weight:700;margin-bottom:6px;">${escapeHtml(p.studentName)}</h3>
          <p style="font-size:0.875rem;color:var(--text-secondary);margin-bottom:10px;">“${escapeHtml(p.motto)}”</p>
          <div style="font-size:0.8125rem;color:var(--text-muted);">Fanlar: ${escapeHtml(p.subjects)}</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-view-school="${escapeHtml(p.id)}" style="width:100%;">Sahifani ochish</button>
      </article>
    `
    )
    .join('');
}

form?.addEventListener('input', updateLivePreview);
form?.addEventListener('change', updateLivePreview);

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const newPage = {
    id: 'sch-custom-' + Date.now(),
    studentName: String(fd.get('studentName') || '').trim(),
    schoolName: String(fd.get('schoolName') || '').trim(),
    grade: String(fd.get('grade') || '').trim(),
    template: String(fd.get('template') || 'akademik'),
    motto: String(fd.get('motto') || '').trim(),
    subjects: String(fd.get('subjects') || '').trim(),
    achievements: String(fd.get('achievements') || '').trim(),
    bio: String(fd.get('bio') || '').trim(),
  };

  try {
    const prev = JSON.parse(localStorage.getItem(SCHOOLS_STORAGE_KEY) || '[]');
    prev.unshift(newPage);
    localStorage.setItem(SCHOOLS_STORAGE_KEY, JSON.stringify(prev));
  } catch {
    // ignore storage quota errors
  }

  const fb = document.getElementById('school-creator-feedback');
  if (fb) {
    fb.innerHTML = `<div class="form-feedback">Tabriklaymiz! ${escapeHtml(newPage.studentName)}ning shaxsiy maktab sahifasi saqlandi va namunalar ro‘yxatiga qo‘shildi.</div>`;
  }
  renderSamplePages();
  showToast('Maktab vebsayti yaratildi!');
});

samplesGrid?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-view-school]');
  if (!btn) return;
  const page = getAllSchoolPages().find((p) => p.id === btn.dataset.viewSchool);
  if (page) {
    openModal(`${page.studentName} — Shaxsiy maktab sahifasi`, renderTemplateHtml(page));
  }
});

updateLivePreview();
renderSamplePages();
