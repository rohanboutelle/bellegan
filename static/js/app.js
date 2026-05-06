'use strict';

// ===== State =====
const state = {
  schedules: {},
  settings: {
    theme: 'arctic',
    font: 'sans',
    arc: true,
    arcSize: 65,
    tune: 0,
    scheduleOverride: 'auto',
    weatherPos: 'right',
    notifPos: 'right',
    tempUnit: 'f',
    linksNewTab: true,
    quickLinks: [],
    periodNames: {
      'Period 1': 'Period 1', 'Period 2': 'Period 2', 'Period 3': 'Period 3',
      'Period 4': 'Period 4', 'Period 5': 'Period 5', 'Period 6': 'Period 6',
      'Period 7': 'Period 7'
    }
  },
  weather: null,
  tickInterval: null
};

// ===== Init =====
document.addEventListener('DOMContentLoaded', async () => {
  loadSettings();
  applyAllSettings();
  buildPeriodInputs();
  buildQuickLinks();

  try {
    const res = await fetch('/api/schedule');
    state.schedules = await res.json();
  } catch (e) {
    console.error('Failed to load schedule', e);
  }

  tick();
  state.tickInterval = setInterval(tick, 1000);
  fetchWeather();
});

// ===== Time helpers =====
function getPacificTime() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
    weekday: 'long', hour12: false
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
  const h = parseInt(parts.hour);
  const m = parseInt(parts.minute);
  const s = parseInt(parts.second);
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const dow = days.indexOf(parts.weekday); // 0-6
  return { h, m, s, dow, totalMin: h * 60 + m + s / 60 };
}

function toMin(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function fmt2(n) { return String(n).padStart(2, '0'); }

function fmtCountdown(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${fmt2(m)}:${fmt2(s)}`;
}

// ===== Schedule resolution =====
function resolveScheduleKey(dow) {
  const override = state.settings.scheduleOverride;
  if (override === 'minimum') return 'minimum';
  if (override === 'assembly') return 'assembly';
  const map = { 1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday', 5: 'friday' };
  return map[dow] || null;
}

// ===== Main tick =====
function tick() {
  const pt = getPacificTime();
  const tune = state.settings.tune;
  const adjMin = pt.totalMin + tune;

  const key = resolveScheduleKey(pt.dow);
  const timerEl = document.getElementById('timer');
  const nameEl = document.getElementById('period-name');
  const typeEl = document.getElementById('day-type');

  if (!key || !state.schedules[key]) {
    timerEl.textContent = '--:--';
    nameEl.textContent = pt.dow === 0 || pt.dow === 6 ? 'No School Today' : 'Loading…';
    typeEl.textContent = '';
    return;
  }

  const sched = state.schedules[key];
  const periods = sched.periods;
  const first = toMin(periods[0].start);
  const last  = toMin(periods[periods.length - 1].end);

  if (adjMin < first) {
    const secLeft = Math.round((first - adjMin) * 60);
    timerEl.textContent = fmtCountdown(secLeft);
    nameEl.textContent = 'School Starts';
    typeEl.textContent = sched.type;
    return;
  }

  if (adjMin >= last) {
    timerEl.textContent = '--:--';
    nameEl.textContent = 'School\'s Out';
    typeEl.textContent = sched.type;
    return;
  }

  // Find current period
  let current = null;
  let next = null;
  for (let i = 0; i < periods.length; i++) {
    const p = periods[i];
    const s = toMin(p.start);
    const e = toMin(p.end);
    if (adjMin >= s && adjMin < e) { current = p; break; }
    if (adjMin < s && !next) { next = p; }
  }

  // Between periods (passing period)
  if (!current && next) {
    const secLeft = Math.round((toMin(next.start) - adjMin) * 60);
    timerEl.textContent = fmtCountdown(secLeft);
    nameEl.textContent = 'Passing Period';
    typeEl.textContent = sched.type;
    return;
  }

  if (current) {
    const secLeft = Math.round((toMin(current.end) - adjMin) * 60);
    timerEl.textContent = fmtCountdown(Math.max(0, secLeft));
    nameEl.textContent = displayName(current.name);
    typeEl.textContent = sched.type;
  }
}

function displayName(rawName) {
  return state.settings.periodNames[rawName] || rawName;
}

// ===== Settings persistence =====
function loadSettings() {
  try {
    const saved = localStorage.getItem('bellSettings');
    if (saved) Object.assign(state.settings, JSON.parse(saved));
  } catch (_) {}
}

function saveSettings() {
  localStorage.setItem('bellSettings', JSON.stringify(state.settings));
}

function applyAllSettings() {
  const s = state.settings;
  document.documentElement.setAttribute('data-theme', s.theme);
  document.documentElement.setAttribute('data-font', s.font);

  // Arc
  const arc = document.getElementById('arc');
  arc.classList.toggle('hidden', !s.arc);
  arc.style.width = arc.style.height = s.arcSize + 'vw';
  document.getElementById('arc-toggle').checked = s.arc;
  document.getElementById('arc-label').textContent = s.arc ? 'On' : 'Off';
  document.getElementById('arc-size').value = s.arcSize;

  // Tune
  document.getElementById('tune-slider').value = s.tune;
  document.getElementById('tune-val').textContent = s.tune > 0 ? '+' + s.tune : s.tune;

  // Apply theme/font to DOM
  document.documentElement.setAttribute('data-theme', s.theme);
  if (s.font && s.font !== 'sans') document.documentElement.setAttribute('data-font', s.font);
  document.getElementById('theme-select').value = s.theme;
  document.getElementById('font-select').value = s.font;

  // Schedule override radios
  document.querySelectorAll('input[name="sched-override"]').forEach(r => {
    r.checked = r.value === s.scheduleOverride;
  });

  // Weather
  applyWeatherPos(s.weatherPos);
  document.querySelectorAll('input[name="weather-pos"]').forEach(r => {
    r.checked = r.value === s.weatherPos;
  });
  document.querySelectorAll('input[name="notif-pos"]').forEach(r => {
    r.checked = r.value === s.notifPos;
  });
  document.querySelectorAll('input[name="temp-unit"]').forEach(r => {
    r.checked = r.value === s.tempUnit;
  });
  document.getElementById('links-newtab').checked = s.linksNewTab;
}

// ===== Settings actions =====
function applyTheme(v) {
  state.settings.theme = v;
  document.documentElement.setAttribute('data-theme', v);
  saveSettings();
}

function applyFont(v) {
  state.settings.font = v;
  // remove all font data attrs then set
  document.documentElement.removeAttribute('data-font');
  if (v !== 'sans') document.documentElement.setAttribute('data-font', v);
  saveSettings();
}

function toggleArc(on) {
  state.settings.arc = on;
  document.getElementById('arc').classList.toggle('hidden', !on);
  document.getElementById('arc-label').textContent = on ? 'On' : 'Off';
  saveSettings();
}

function updateArcSize(v) {
  state.settings.arcSize = Number(v);
  const arc = document.getElementById('arc');
  arc.style.width = arc.style.height = v + 'vw';
  saveSettings();
}

function setTune(v) {
  state.settings.tune = Number(v);
  document.getElementById('tune-val').textContent = v > 0 ? '+' + v : v;
  saveSettings();
  tick();
}

function setScheduleOverride(v) {
  state.settings.scheduleOverride = v;
  saveSettings();
  tick();
}

function setWeatherPos(v) {
  state.settings.weatherPos = v;
  applyWeatherPos(v);
  saveSettings();
}

function applyWeatherPos(v) {
  const el = document.getElementById('weather');
  el.classList.remove('hidden', 'pos-left', 'pos-right');
  if (v === 'off') { el.classList.add('hidden'); return; }
  if (v === 'left') el.classList.add('pos-left');
}

function setNotifPos(v) {
  state.settings.notifPos = v;
  saveSettings();
}

function setTempUnit(v) {
  state.settings.tempUnit = v;
  saveSettings();
  if (state.weather) renderWeather(state.weather);
}

function clearSettings() {
  if (!confirm('Clear all settings and reset to defaults?')) return;
  localStorage.removeItem('bellSettings');
  location.reload();
}

function showAllNotifications() {
  alert('No notifications.');
}

// ===== Period name inputs =====
const PERIOD_KEYS = ['Period 1','Period 2','Period 3','Period 4','Period 5','Period 6','Period 7'];

function buildPeriodInputs() {
  const list = document.getElementById('period-list');
  list.innerHTML = '';
  PERIOD_KEYS.forEach(key => {
    const row = document.createElement('div');
    row.className = 'period-row';
    row.innerHTML = `
      <span class="period-row-label">${key}</span>
      <input class="period-input" type="text" placeholder="${key}" value="${state.settings.periodNames[key] || ''}"
        data-key="${key}" oninput="updatePeriodName(this)" />`;
    list.appendChild(row);
  });
}

function updatePeriodName(input) {
  state.settings.periodNames[input.dataset.key] = input.value || input.placeholder;
  saveSettings();
}

// ===== Quick links =====
function buildQuickLinks() {
  const list = document.getElementById('quick-links-list');
  list.innerHTML = '';
  state.settings.quickLinks.forEach((link, i) => {
    const row = document.createElement('div');
    row.className = 'quick-link-row';
    row.innerHTML = `
      <input class="quick-link-input" type="text" placeholder="Label" value="${escHtml(link.label)}"
        oninput="updateLink(${i},'label',this.value)" />
      <input class="quick-link-input" type="url" placeholder="https://…" value="${escHtml(link.url)}"
        oninput="updateLink(${i},'url',this.value)" />
      <button class="remove-btn" onclick="removeLink(${i})" title="Remove">&#x2715;</button>`;
    list.appendChild(row);
  });
}

function addQuickLink() {
  state.settings.quickLinks.push({ label: '', url: '' });
  saveSettings();
  buildQuickLinks();
}

function updateLink(i, field, val) {
  state.settings.quickLinks[i][field] = val;
  saveSettings();
}

function removeLink(i) {
  state.settings.quickLinks.splice(i, 1);
  saveSettings();
  buildQuickLinks();
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
}

// ===== Modal controls =====
function openSettings() {
  document.getElementById('modal-overlay').classList.remove('hidden');
  showSection('appearance');
}

function closeSettings(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').classList.add('hidden');
}

function showSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.modal-nav-item').forEach(a => a.classList.remove('active'));
  document.getElementById('section-' + name).classList.add('active');
  document.querySelector(`.modal-nav-item[data-section="${name}"]`).classList.add('active');
}

// ===== Schedule view modal =====
function openScheduleView() {
  const overlay = document.getElementById('schedule-overlay');
  overlay.classList.remove('hidden');
  renderScheduleList();
}

function closeScheduleView(e) {
  if (e && e.target !== document.getElementById('schedule-overlay')) return;
  document.getElementById('schedule-overlay').classList.add('hidden');
}

function renderScheduleList() {
  const pt = getPacificTime();
  const key = resolveScheduleKey(pt.dow);
  const list = document.getElementById('schedule-list');
  const title = document.getElementById('schedule-modal-title');
  list.innerHTML = '';

  if (!key || !state.schedules[key]) {
    title.textContent = 'No School Today';
    return;
  }

  const sched = state.schedules[key];
  title.textContent = `${sched.name} — ${sched.type}`;

  const adjMin = pt.totalMin + state.settings.tune;

  sched.periods.forEach(p => {
    const s = toMin(p.start);
    const e = toMin(p.end);
    const isCurrent = adjMin >= s && adjMin < e;

    const row = document.createElement('div');
    row.className = 'schedule-row' +
      (isCurrent ? ' current' : '') +
      (p.isBreak ? ' break-row' : '');

    const dot = document.createElement('div');
    dot.className = 'sched-dot' + (isCurrent ? ' active' : '');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'sched-name';
    nameSpan.textContent = displayName(p.name);

    const timeSpan = document.createElement('span');
    timeSpan.className = 'sched-time';
    timeSpan.textContent = `${fmtTime12(p.start)} – ${fmtTime12(p.end)}`;

    row.appendChild(dot);
    row.appendChild(nameSpan);
    row.appendChild(timeSpan);
    list.appendChild(row);
  });
}

function fmtTime12(t) {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${fmt2(m)} ${ampm}`;
}

// ===== External links =====
function openLink(type) {
  const urls = {
    sis: 'https://sis.fuhsd.org/',
    google: 'https://www.google.com/'
  };
  const url = urls[type];
  if (url) window.open(url, '_blank');
}

function openNotifications() {
  alert('No new notifications.');
}

// ===== Weather =====
async function fetchWeather() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(async pos => {
    try {
      const { latitude: lat, longitude: lon } = pos.coords;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit`;
      const res = await fetch(url);
      const data = await res.json();
      state.weather = data.current_weather;
      renderWeather(state.weather);
    } catch (_) {}
  }, () => {});
}

function renderWeather(w) {
  const unit = state.settings.tempUnit;
  let temp = w.temperature; // fahrenheit from API
  if (unit === 'c') temp = ((temp - 32) * 5 / 9).toFixed(1);
  else temp = Math.round(temp);
  document.getElementById('weather-temp').textContent = `${temp}°${unit === 'f' ? 'F' : 'C'}`;
  document.getElementById('weather').classList.remove('hidden');
  if (state.settings.weatherPos === 'off') {
    document.getElementById('weather').classList.add('hidden');
  }
  updateWeatherIcon(w.weathercode);
}

function updateWeatherIcon(code) {
  const el = document.getElementById('weather-icon');
  // WMO weather codes: 0=clear, 1-3=cloudy, 51-67=rain, 71-77=snow, 95+=storm
  if (code === 0) {
    el.innerHTML = '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  } else if (code >= 51 && code <= 67) {
    el.innerHTML = '<path d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4 4 0 003 15z"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="12" y1="19" x2="12" y2="21"/><line x1="16" y1="19" x2="16" y2="21"/>';
  } else if (code >= 71 && code <= 77) {
    el.innerHTML = '<path d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4 4 0 003 15z"/><polyline points="8 19 8 22"/><polyline points="12 19 12 22"/><polyline points="16 19 16 22"/>';
  }
  // default: cloud icon stays as-is
}
