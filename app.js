'use strict';

// ── Storage key ─────────────────────────────────────
const STORAGE_KEY = 'calendar-events';

// ── State ────────────────────────────────────────────
const today = new Date();
const state = {
  currentYear:  today.getFullYear(),
  currentMonth: today.getMonth(), // 0-based
  events: loadEvents(),
  editingId: null,
  selectedColor: '#4f8ef7',
};

// ── DOM refs ─────────────────────────────────────────
const calTitle      = document.getElementById('calTitle');
const calGrid       = document.querySelector('.cal-grid');
const prevBtn       = document.getElementById('prevBtn');
const nextBtn       = document.getElementById('nextBtn');
const modalOverlay  = document.getElementById('modalOverlay');
const modalHeading  = document.getElementById('modalHeading');
const eventForm     = document.getElementById('eventForm');
const titleInput    = document.getElementById('eventTitle');
const dateInput     = document.getElementById('eventDate');
const timeInput     = document.getElementById('eventTime');
const descInput     = document.getElementById('eventDesc');
const colorPicker   = document.getElementById('colorPicker');
const titleError    = document.getElementById('titleError');
const dateError     = document.getElementById('dateError');
const deleteBtn     = document.getElementById('deleteBtn');
const cancelBtn     = document.getElementById('cancelBtn');
const closeModalBtn = document.getElementById('closeModal');

// ── localStorage helpers ─────────────────────────────
function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveEvents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.events));
}

// ── ID generator ─────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Render calendar ──────────────────────────────────
function renderCalendar() {
  const { currentYear, currentMonth } = state;

  // Update title
  calTitle.textContent = new Date(currentYear, currentMonth, 1)
    .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Remove existing day cells (keep the 7 header labels)
  const labels = calGrid.querySelectorAll('.day-label');
  calGrid.innerHTML = '';
  labels.forEach(l => calGrid.appendChild(l));

  const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrev  = new Date(currentYear, currentMonth, 0).getDate();

  const todayStr = formatDate(today);
  const eventsByDate = groupEventsByDate();

  // Fill leading cells from previous month
  for (let i = 0; i < firstDay; i++) {
    const day = daysInPrev - firstDay + 1 + i;
    const date = formatDate(new Date(currentYear, currentMonth - 1, day));
    calGrid.appendChild(buildCell(day, date, true, todayStr, eventsByDate));
  }

  // Current month cells
  for (let d = 1; d <= daysInMonth; d++) {
    const date = formatDate(new Date(currentYear, currentMonth, d));
    calGrid.appendChild(buildCell(d, date, false, todayStr, eventsByDate));
  }

  // Trailing cells to fill last row
  const total = firstDay + daysInMonth;
  const trailing = total % 7 === 0 ? 0 : 7 - (total % 7);
  for (let i = 1; i <= trailing; i++) {
    const date = formatDate(new Date(currentYear, currentMonth + 1, i));
    calGrid.appendChild(buildCell(i, date, true, todayStr, eventsByDate));
  }
}

function buildCell(dayNum, dateStr, isOther, todayStr, eventsByDate) {
  const cell = document.createElement('div');
  cell.className = 'day-cell' +
    (isOther ? ' other-month' : '') +
    (dateStr === todayStr ? ' today' : '');
  cell.dataset.date = dateStr;

  const num = document.createElement('span');
  num.className = 'day-number';
  num.textContent = dayNum;
  cell.appendChild(num);

  // Event chips
  (eventsByDate[dateStr] || []).forEach(ev => {
    const chip = document.createElement('span');
    chip.className = 'event-chip';
    chip.style.background = ev.color || '#4f8ef7';
    chip.textContent = (ev.time ? ev.time + ' ' : '') + ev.title;
    chip.dataset.id = ev.id;
    chip.addEventListener('click', e => {
      e.stopPropagation();
      openModal(null, ev.id);
    });
    cell.appendChild(chip);
  });

  cell.addEventListener('click', () => openModal(dateStr, null));
  return cell;
}

function groupEventsByDate() {
  return state.events.reduce((acc, ev) => {
    (acc[ev.date] = acc[ev.date] || []).push(ev);
    return acc;
  }, {});
}

// ── Date formatting ───────────────────────────────────
function formatDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// ── Modal ─────────────────────────────────────────────
function openModal(date, eventId) {
  clearValidation();
  state.editingId = eventId || null;

  if (eventId) {
    // Edit mode
    const ev = state.events.find(e => e.id === eventId);
    if (!ev) return;
    modalHeading.textContent = 'Edit Event';
    titleInput.value = ev.title;
    dateInput.value  = ev.date;
    timeInput.value  = ev.time || '';
    descInput.value  = ev.description || '';
    setColor(ev.color || '#4f8ef7');
    deleteBtn.hidden = false;
  } else {
    // Add mode
    modalHeading.textContent = 'Add Event';
    eventForm.reset();
    dateInput.value = date || '';
    setColor('#4f8ef7');
    deleteBtn.hidden = true;
  }

  modalOverlay.hidden = false;
  titleInput.focus();
}

function closeModal() {
  modalOverlay.hidden = true;
  state.editingId = null;
}

// ── Color picker ──────────────────────────────────────
function setColor(color) {
  state.selectedColor = color;
  colorPicker.querySelectorAll('.color-swatch').forEach(sw => {
    sw.classList.toggle('selected', sw.dataset.color === color);
  });
}

colorPicker.addEventListener('click', e => {
  const swatch = e.target.closest('.color-swatch');
  if (swatch) setColor(swatch.dataset.color);
});

// ── Validation ────────────────────────────────────────
function validate() {
  let valid = true;

  if (!titleInput.value.trim()) {
    showError(titleInput, titleError, 'Title is required.');
    valid = false;
  }

  const dateVal = dateInput.value;
  if (!dateVal) {
    showError(dateInput, dateError, 'Date is required.');
    valid = false;
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
    showError(dateInput, dateError, 'Enter a valid date.');
    valid = false;
  }

  return valid;
}

function showError(input, errorEl, msg) {
  input.classList.add('invalid');
  errorEl.textContent = msg;
}

function clearValidation() {
  [titleInput, dateInput].forEach(el => el.classList.remove('invalid'));
  titleError.textContent = '';
  dateError.textContent  = '';
}

// ── Save event ────────────────────────────────────────
function saveEvent(e) {
  e.preventDefault();
  clearValidation();
  if (!validate()) return;

  const ev = {
    id:          state.editingId || uid(),
    title:       titleInput.value.trim(),
    date:        dateInput.value,
    time:        timeInput.value || '',
    description: descInput.value.trim(),
    color:       state.selectedColor,
  };

  if (state.editingId) {
    const idx = state.events.findIndex(e => e.id === state.editingId);
    if (idx !== -1) state.events[idx] = ev;
  } else {
    state.events.push(ev);
  }

  saveEvents();
  closeModal();
  renderCalendar();
}

// ── Delete event ──────────────────────────────────────
function deleteEvent() {
  if (!state.editingId) return;
  state.events = state.events.filter(e => e.id !== state.editingId);
  saveEvents();
  closeModal();
  renderCalendar();
}

// ── Navigation ────────────────────────────────────────
function prevMonth() {
  if (state.currentMonth === 0) {
    state.currentMonth = 11;
    state.currentYear--;
  } else {
    state.currentMonth--;
  }
  renderCalendar();
}

function nextMonth() {
  if (state.currentMonth === 11) {
    state.currentMonth = 0;
    state.currentYear++;
  } else {
    state.currentMonth++;
  }
  renderCalendar();
}

// ── Event listeners ───────────────────────────────────
prevBtn.addEventListener('click', prevMonth);
nextBtn.addEventListener('click', nextMonth);
eventForm.addEventListener('submit', saveEvent);
deleteBtn.addEventListener('click', deleteEvent);
cancelBtn.addEventListener('click', closeModal);
closeModalBtn.addEventListener('click', closeModal);

// Close modal on overlay click
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});

// Close modal on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modalOverlay.hidden) closeModal();
});

// ── Init ──────────────────────────────────────────────
renderCalendar();
