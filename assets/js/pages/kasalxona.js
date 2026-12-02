// ==========================================================================
// Kasalxona Bo'limi Kontrolleri (Sof JS)
// ==========================================================================

import { HOSPITAL_DATA } from '../data.js';
import { getSvgArtwork, escapeHtml } from '../art.js';
import { initPlatformShell, formatUZS, showToast } from '../common.js';

initPlatformShell('kasalxona');

const APPOINTMENTS_KEY = 'uz_super_hospital_appointments_v1';

const emergencyEl = document.getElementById('hospital-emergency-list');
const deptsEl = document.getElementById('hospital-departments-list');
const doctorsEl = document.getElementById('hospital-doctors-list');
const servicesEl = document.getElementById('hospital-services-body');
const docTabsEl = document.getElementById('doctor-specialty-tabs');
const bookingForm = document.getElementById('appointment-booking-form');
const deptSelect = document.getElementById('booking-department');
const doctorSelect = document.getElementById('booking-doctor');
const savedListEl = document.getElementById('saved-appointments-list');

let activeSpecialty = 'Barchasi';

function renderEmergency() {
  if (!emergencyEl) return;
  emergencyEl.innerHTML = HOSPITAL_DATA.emergencies
    .map(
      (item) => `
      <div class="emergency-card">
        <div class="emergency-number">${escapeHtml(item.number)}</div>
        <div style="font-weight:700;font-size:0.9375rem;margin-bottom:2px;">${escapeHtml(item.title)}</div>
        <div style="font-size:0.8125rem;color:var(--text-secondary);">${escapeHtml(item.note)}</div>
      </div>
    `
    )
    .join('');
}

function renderDepartments() {
  if (!deptsEl) return;
  deptsEl.innerHTML = HOSPITAL_DATA.departments
    .map(
      (d) => `
      <article class="surface-card">
        <div class="card-meta-line">
          <span>${escapeHtml(d.rooms)}</span>
        </div>
        <h3 style="font-size:1.125rem;font-weight:700;margin-bottom:6px;">${escapeHtml(d.name)}</h3>
        <p style="font-size:0.875rem;color:var(--text-secondary);margin-bottom:12px;">${escapeHtml(d.desc)}</p>
        <div style="font-size:0.8125rem;font-weight:600;color:var(--accent-ink);">Bo‘lim mudiri: ${escapeHtml(d.head)}</div>
      </article>
    `
    )
    .join('');
}

function renderDoctors() {
  if (!doctorsEl) return;
  const list =
    activeSpecialty === 'Barchasi'
      ? HOSPITAL_DATA.doctors
      : HOSPITAL_DATA.doctors.filter((d) => d.specialty === activeSpecialty);

  doctorsEl.innerHTML = list
    .map(
      (doc) => `
      <article class="item-card">
        <div class="item-visual" style="aspect-ratio:16/10;">
          ${getSvgArtwork('doctor', doc.name)}
        </div>
        <div class="item-body">
          <div class="card-meta-line">
            <span>${escapeHtml(doc.specialty)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(doc.exp)}</span>
          </div>
          <h3 class="item-title">${escapeHtml(doc.name)}</h3>
          <p class="item-desc">${escapeHtml(doc.title)} · ${escapeHtml(doc.schedule)} (${escapeHtml(doc.room)})</p>
          <div class="item-actions">
            <span class="item-price">${formatUZS(doc.fee)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-book-doc="${escapeHtml(doc.id)}">Qabulga yozilish</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');
}

function renderServices() {
  if (!servicesEl) return;
  servicesEl.innerHTML = HOSPITAL_DATA.services
    .map(
      (s) => `
      <tr>
        <td style="font-weight:600;">${escapeHtml(s.name)}</td>
        <td style="color:var(--text-secondary);">${escapeHtml(s.dept)}</td>
        <td style="color:var(--text-secondary);">${escapeHtml(s.duration)}</td>
        <td class="tabular-nums" style="font-family:var(--font-mono);font-weight:700;">${formatUZS(s.price)}</td>
      </tr>
    `
    )
    .join('');
}

function populateBookingOptions() {
  if (deptSelect) {
    deptSelect.innerHTML = HOSPITAL_DATA.departments
      .map((d) => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)}</option>`)
      .join('');
  }
  if (doctorSelect) {
    doctorSelect.innerHTML = HOSPITAL_DATA.doctors
      .map((doc) => `<option value="${escapeHtml(doc.id)}">${escapeHtml(doc.name)} (${escapeHtml(doc.specialty)})</option>`)
      .join('');
  }
  const dateInput = document.getElementById('booking-date');
  if (dateInput && !dateInput.value) {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    dateInput.value = tomorrow;
    dateInput.min = new Date().toISOString().split('T')[0];
  }
}

function getSavedAppointments() {
  try {
    return JSON.parse(localStorage.getItem(APPOINTMENTS_KEY) || '[]');
  } catch {
    return [];
  }
}

function renderSavedAppointments() {
  if (!savedListEl) return;
  const items = getSavedAppointments();
  if (items.length === 0) {
    savedListEl.innerHTML = `<p style="font-size:0.875rem;color:var(--text-muted);">Hozircha ro‘yxatga olingan navbatlar yo‘q.</p>`;
    return;
  }
  savedListEl.innerHTML = items
    .slice(0, 4)
    .map(
      (a) => `
      <div style="padding:12px 14px;border:1px solid var(--border-hairline);border-radius:var(--radius-sm);background:var(--bg-canvas);margin-bottom:8px;">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:0.875rem;">
          <span>${escapeHtml(a.patientName)} · #${escapeHtml(a.ticket)}</span>
          <span style="color:var(--accent-ink);">${escapeHtml(a.date)} · ${escapeHtml(a.time)}</span>
        </div>
        <div style="font-size:0.8125rem;color:var(--text-secondary);margin-top:3px;">
          ${escapeHtml(a.department)} — ${escapeHtml(a.doctorName)}
        </div>
      </div>
    `
    )
    .join('');
}

// Mutaxassislik filtri
if (docTabsEl) {
  const specialties = ['Barchasi', ...new Set(HOSPITAL_DATA.doctors.map((d) => d.specialty))];
  docTabsEl.innerHTML = specialties
    .map((sp) => `<button type="button" class="tab-btn ${sp === activeSpecialty ? 'active' : ''}" data-sp="${escapeHtml(sp)}">${escapeHtml(sp)}</button>`)
    .join('');

  docTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sp]');
    if (!btn) return;
    activeSpecialty = btn.dataset.sp;
    docTabsEl.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderDoctors();
  });
}

// Shifokor kartasidan tezkor tanlash
doctorsEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-book-doc]');
  if (!btn) return;
  const doc = HOSPITAL_DATA.doctors.find((d) => d.id === btn.dataset.bookDoc);
  if (doc && deptSelect && doctorSelect) {
    deptSelect.value = doc.specialty;
    doctorSelect.value = doc.id;
    document.getElementById('qabul-formasi')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`${doc.name} qabuliga tanlandi`);
  }
});

bookingForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(bookingForm);
  const docId = fd.get('doctor');
  const doc = HOSPITAL_DATA.doctors.find((d) => d.id === docId);
  const ticket = 'K-' + Math.floor(1000 + Math.random() * 9000);

  const entry = {
    ticket,
    patientName: String(fd.get('patientName') || '').trim(),
    phone: String(fd.get('phone') || '').trim(),
    department: String(fd.get('department') || ''),
    doctorName: doc ? doc.name : 'Shifokor',
    date: String(fd.get('date') || ''),
    time: String(fd.get('time') || ''),
    note: String(fd.get('note') || '').trim(),
  };

  const prev = getSavedAppointments();
  prev.unshift(entry);
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(prev));

  const feedback = document.getElementById('appointment-feedback');
  if (feedback) {
    feedback.innerHTML = `<div class="form-feedback">Qabul tasdiqlandi! Taloningiz: <strong>#${ticket}</strong> (${entry.date}, soat ${entry.time}, ${escapeHtml(entry.doctorName)}).</div>`;
  }
  bookingForm.reset();
  populateBookingOptions();
  renderSavedAppointments();
  showToast(`Qabulga yozildingiz: #${ticket}`);
});

renderEmergency();
renderDepartments();
renderDoctors();
renderServices();
populateBookingOptions();
renderSavedAppointments();
