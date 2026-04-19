// app.js

let LIFE_EXPECTANCY = 75;

// ── Life Expectancy ────────────────────────────────────────────
async function fetchLifeExpectancy() {
  const raw = (CONFIG.country || 'India').toLowerCase().trim();
  const iso2 = COUNTRY_ISO2[raw];

  if (!iso2) {
    console.warn(`[Reflection] Unknown country "${CONFIG.country}" — using default 75`);
    return 75;
  }

  const cacheKey = `rfl_le_${iso2}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const { value, fetchedAt } = JSON.parse(cached);
      if (Date.now() - fetchedAt < 7 * 24 * 60 * 60 * 1000) {
        console.log(`[Reflection] Life expectancy from cache: ${value} (${iso2})`);
        return value;
      }
    }
  } catch (_) { }

  try {
    const url = `https://api.worldbank.org/v2/country/${iso2}/indicator/SP.DYN.LE00.IN?format=json&mrv=1`;
    const resp = await fetch(url);
    const json = await resp.json();
    const raw_val = json?.[1]?.[0]?.value;
    if (raw_val && !isNaN(raw_val)) {
      const le = Math.round(raw_val * 10) / 10;
      localStorage.setItem(cacheKey, JSON.stringify({ value: le, fetchedAt: Date.now() }));
      console.log(`[Reflection] Life expectancy from API: ${le} (${iso2})`);
      return le;
    }
  } catch (e) {
    console.warn('[Reflection] World Bank API unavailable, using fallback table');
  }

  const fallback = LIFE_EXPECTANCY_FALLBACK[iso2] ?? 75;
  console.log(`[Reflection] Life expectancy from fallback: ${fallback} (${iso2})`);
  return fallback;
}

// ── Universe Timer ─────────────────────────────────────────────
function updateUniverseTimer() {
  const now = new Date();
  const yrs = (13_787_000_000 + (now.getFullYear() - 2024)).toLocaleString();
  const mo = String(now.getMonth()).padStart(2, '0');
  const d = String(now.getDate() - 1).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const ms = String(now.getMilliseconds()).padStart(3, '0');
  document.getElementById('universeTimer').innerHTML =
    `<span class="t-val">${yrs}</span><span class="t-unit">yrs</span>` +
    `<span class="t-val">${mo}</span><span class="t-unit">mo</span>` +
    `<span class="t-val">${d}</span><span class="t-unit">d</span>` +
    `<span class="t-val">${h}</span><span class="t-unit">h</span>` +
    `<span class="t-val">${m}</span><span class="t-unit">m</span>` +
    `<span class="t-val">${s}</span><span class="t-unit">s</span>` +
    `<span class="t-ms mono">${ms}</span><span class="t-unit">ms</span>`;
}

// ── Header Time ────────────────────────────────────────────────
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function updateHeaderTime() {
  const now = new Date();
  const timeStr = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
  const dateStr = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS_LONG[now.getMonth()]} ${now.getFullYear()}`;
  document.getElementById('headerTime').textContent = timeStr;
  document.getElementById('headerDate').textContent = dateStr;
}

// ── Date helpers ───────────────────────────────────────────────
function getAge(birthdate) {
  const b = new Date(birthdate);
  if (isNaN(b)) return null;
  const now = new Date();
  let y = now.getFullYear() - b.getFullYear();
  let mo = now.getMonth() - b.getMonth();
  let d = now.getDate() - b.getDate();
  if (d < 0) { mo--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
  if (mo < 0) { y--; mo += 12; }
  return { y, mo, d, h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() };
}

function getNextBirthday(birthdate) {
  const b = new Date(birthdate);
  if (isNaN(b)) return null;
  const now = new Date();
  let next = new Date(now.getFullYear(), b.getMonth(), b.getDate());
  if (next <= now) next = new Date(now.getFullYear() + 1, b.getMonth(), b.getDate());
  const diff = next - now;
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

function getLifePct(birthdate, lifespan) {
  const b = new Date(birthdate);
  if (isNaN(b) || !lifespan) return 0;
  return Math.min(((Date.now() - b) / (lifespan * 365.25 * 86400000)) * 100, 100);
}

function pad(n, len = 2) { return String(n).padStart(len, '0'); }

// ── Family Cards ───────────────────────────────────────────────
function buildFamilyCards() {
  const grid = document.getElementById('familyGrid');
  if (!grid) return;
  CONFIG.family.forEach((member, i) => {
    if (isNaN(new Date(member.birthdate))) {
      console.warn(`[Reflection] Invalid birthdate for "${member.name}" — skipping`);
      return;
    }
    const pct = getLifePct(member.birthdate, LIFE_EXPECTANCY);
    const rem = Math.max(0, Math.round(LIFE_EXPECTANCY - (pct / 100) * LIFE_EXPECTANCY));
    const isYoung = pct < 50;
    const card = document.createElement('div');
    card.className = `family-card mono${member.role === 'self' ? ' self' : ''}`;
    card.innerHTML = `
      <div class="fc-top">
        <div class="fc-name">${member.name}</div>
        <div class="fc-age" id="fc-age-${i}">--</div>
      </div>
      <div class="fc-live" id="fc-live-${i}">--</div>
      <div class="fc-bday-label">Next Birthday</div>
      <div class="fc-bday" id="fc-bday-${i}">--</div>
      <div class="fc-progress">
        <div class="fc-progress-row">
          <span class="fc-progress-label">Life Progress</span>
          <span class="fc-progress-pct">${pct.toFixed(0)}%</span>
        </div>
        <div class="fc-bar-bg">
          <div class="fc-bar${isYoung ? ' young' : ''}" style="width:${pct.toFixed(2)}%"></div>
        </div>
        <div class="fc-remaining">~${rem} yrs remaining</div>
      </div>`;
    grid.appendChild(card);
  });
}

function updateFamilyTimers() {
  CONFIG.family.forEach((member, i) => {
    if (isNaN(new Date(member.birthdate))) return;
    const age = getAge(member.birthdate);
    const bday = getNextBirthday(member.birthdate);
    if (!age || !bday) return;
    const ageEl = document.getElementById(`fc-age-${i}`);
    const liveEl = document.getElementById(`fc-live-${i}`);
    const bdayEl = document.getElementById(`fc-bday-${i}`);
    if (ageEl) ageEl.textContent = age.y;
    if (liveEl) liveEl.textContent = `${age.y}y ${age.mo}m ${age.d}d · ${pad(age.h)}:${pad(age.m)}:${pad(age.s)}`;
    if (bdayEl) bdayEl.textContent = `${bday.d}d ${pad(bday.h)}h ${pad(bday.m)}m ${pad(bday.s)}s`;
  });
}

// ── Daily Content ──────────────────────────────────────────────
function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

const BADGE_CLASS = { health: 'badge-health', family: 'badge-family', money: 'badge-money', career: 'badge-career', courage: 'badge-courage', cleanup: 'badge-cleanup' };

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderDailyContent() {
  const day = getDayOfYear();
  const fact = FACTS[day % FACTS.length];
  const action = ACTIONS[day % ACTIONS.length];

  const factImg = document.getElementById('factImage');
  if (factImg) {
    factImg.src = fact.image;
    factImg.onerror = () => { factImg.style.display = 'none'; document.getElementById('factImageWrap').style.background = 'linear-gradient(135deg,#1c160e,#2d1f0a)'; };
  }
  setText('factText', `"${fact.text}"`);
  setText('factMeta', fact.category);

  const actionImg = document.getElementById('actionImage');
  if (actionImg) {
    actionImg.src = action.image;
    actionImg.onerror = () => { actionImg.style.display = 'none'; document.getElementById('actionImageWrap').style.background = 'linear-gradient(135deg,#0c1a0e,#0c0a08)'; };
  }
  setText('actionTitle', action.title);
  setText('actionDesc', action.desc);

  const badge = document.getElementById('actionBadge');
  if (badge) {
    badge.textContent = action.category;
    badge.className = `card-badge action-badge ${BADGE_CLASS[action.category] || 'badge-cleanup'}`;
  }
}

// ── Charts ─────────────────────────────────────────────────────
function initCharts() {
  const GRID = 'rgba(255,255,255,0.04)';
  const TICKS = { color: '#78716c', font: { size: 9 } };
  const validMembers = CONFIG.family.filter(m => !isNaN(new Date(m.birthdate)));
  const names = validMembers.map(m => m.name);
  const ages = validMembers.map(m => getAge(m.birthdate)?.y ?? 0);
  const remaining = validMembers.map(m => {
    const pct = getLifePct(m.birthdate, LIFE_EXPECTANCY);
    return Math.max(0, Math.round(LIFE_EXPECTANCY - (pct / 100) * LIFE_EXPECTANCY));
  });
  const self = CONFIG.family.find(m => m.role === 'self');
  const selfPct = self ? getLifePct(self.birthdate, LIFE_EXPECTANCY) : 0;

  new Chart(document.getElementById('chartLife'), {
    type: 'doughnut',
    data: { datasets: [{ data: [selfPct, 100 - selfPct], backgroundColor: ['rgba(245,158,11,0.85)', 'rgba(255,255,255,0.05)'], borderWidth: 0 }] },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '72%', animation: false, plugins: {
        legend: { display: false }, tooltip: {
          callbacks: {
            label: ctx => ctx.da
              + taIndex === 0 ? ` ${selfPct.toFixed(1)}% lived` : ` ${(100 - selfPct).toFixed(1)}% remaining`
          }
        }
      }
    },
  });

  new Chart(document.getElementById('chartAges'), {
    type: 'bar',
    data: { labels: names, datasets: [{ data: ages, backgroundColor: names.map((_, i) => i === validMembers.findIndex(m => m.role === 'self') ? 'rgba(252,211,77,0.9)' : 'rgba(245,158,11,0.65)'), borderRadius: 4, borderWidth: 0 }] },
    options: { plugins: { legend: { display: false } }, scales: { x: { ticks: TICKS, grid: { color: GRID } }, y: { ticks: TICKS, grid: { color: GRID } } } },
  });

  const remColors = validMembers.map(m => {
    const pct = getLifePct(m.birthdate, LIFE_EXPECTANCY);
    if (pct >= 70) return 'rgba(239,68,68,0.75)';
    if (pct >= 50) return 'rgba(245,158,11,0.75)';
    return 'rgba(252,211,77,0.80)';
  });

  new Chart(document.getElementById('chartRemaining'), {
    type: 'bar',
    data: { labels: names, datasets: [{ data: remaining, backgroundColor: remColors, borderRadius: 4, borderWidth: 0 }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { ticks: TICKS, grid: { color: GRID } }, y: { ticks: TICKS, grid: { color: GRID } } } },
  });
}

// ── Init ───────────────────────────────────────────────────────
async function init() {
  LIFE_EXPECTANCY = await fetchLifeExpectancy();

  const lifeExpDisplay = document.getElementById('lifeExpDisplay');
  if (lifeExpDisplay) lifeExpDisplay.textContent = LIFE_EXPECTANCY;

  updateUniverseTimer();
  updateHeaderTime();
  buildFamilyCards();
  updateFamilyTimers();
  renderDailyContent();
  initCharts();

  setInterval(updateUniverseTimer, 50);
  setInterval(() => { updateHeaderTime(); updateFamilyTimers(); }, 1000);
}

document.addEventListener('DOMContentLoaded', init);
