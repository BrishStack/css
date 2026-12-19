// Aarav & Maya — Wedding Website Interactions

const WEDDING_DATE = new Date('2027-05-15T16:30:00-07:00').getTime();
const RSVP_STORAGE_KEY = 'aarav_maya_rsvp_v1';
const REGISTRY_STORAGE_KEY = 'aarav_maya_registry_v1';

// 1. Live Countdown Timer
function initCountdown() {
  const daysEl = document.querySelector('[data-countdown="days"]');
  const hoursEl = document.querySelector('[data-countdown="hours"]');
  const minutesEl = document.querySelector('[data-countdown="minutes"]');
  const secondsEl = document.querySelector('[data-countdown="seconds"]');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  function pad(value) {
    return String(Math.max(0, value)).padStart(2, '0');
  }

  function tick() {
    const now = Date.now();
    const diff = Math.max(0, WEDDING_DATE - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  tick();
  window.setInterval(tick, 1000);
}

// 2. Schedule Day Tabs
function initScheduleTabs() {
  const tabs = document.querySelectorAll('[data-day-tab]');
  const panels = document.querySelectorAll('[data-day-panel]');

  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-day-tab');

      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        const matches = target === 'all' || panel.getAttribute('data-day-panel') === target;
        panel.classList.toggle('is-hidden', !matches);
      });
    });
  });
}

// 3. FAQ Accordion
function initAccordions() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.classList.toggle('is-hidden', expanded);
      }
    });
  });
}

// 4. Interactive RSVP Form (localStorage)
function loadRsvp() {
  try {
    const raw = window.localStorage.getItem(RSVP_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveRsvp(data) {
  window.localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(data));
}

function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const summaryCard = document.getElementById('rsvp-summary');
  const formCard = document.getElementById('rsvp-form-card');
  const errorEl = document.getElementById('rsvp-error');
  const editBtn = document.getElementById('rsvp-edit-btn');
  const clearBtn = document.getElementById('rsvp-clear-btn');
  const attendingFields = document.getElementById('attending-details');

  if (!form || !summaryCard || !formCard) return;

  function syncAttendanceVisibility() {
    const selected = form.querySelector('input[name="attending"]:checked');
    const isAttending = !selected || selected.value === 'yes';
    if (attendingFields) {
      attendingFields.classList.toggle('is-hidden', !isAttending);
    }
  }

  function populateForm(data) {
    if (!data) return;
    form.elements.fullName.value = data.fullName || '';
    form.elements.email.value = data.email || '';
    const radio = form.querySelector(`input[name="attending"][value="${data.attending}"]`);
    if (radio) radio.checked = true;
    form.elements.guests.value = data.guests || '1';
    form.elements.welcomeDrinks.value = data.welcomeDrinks || 'attending';
    form.elements.receptionMeal.value = data.receptionMeal || 'seasonal-veg';
    form.elements.brunch.value = data.brunch || 'attending';
    form.elements.dietary.value = data.dietary || '';
    form.elements.song.value = data.song || '';
    form.elements.note.value = data.note || '';
    syncAttendanceVisibility();
  }

  function renderSummary(data) {
    const heading = document.getElementById('summary-heading');
    const lead = document.getElementById('summary-lead');
    const details = document.getElementById('summary-details');

    const isYes = data.attending === 'yes';
    heading.textContent = isYes
      ? `We cannot wait to celebrate with you, ${data.fullName}!`
      : `Thank you for letting us know, ${data.fullName}.`;
    lead.textContent = isYes
      ? 'Your RSVP has been saved on this device. You can update your choices anytime before April 1, 2027.'
      : 'We will miss having you in Napa Valley and appreciate your warm wishes.';

    const mealLabels = {
      'seasonal-veg': 'Herb-Roasted Heirloom Vegetables',
      'pacific-salmon': 'Pan-Seared Pacific Salmon',
      'saffron-risotto': 'Saffron & Wild Mushroom Risotto',
      'braised-short-rib': 'Cabernet Braised Short Rib',
    };

    const items = [
      { label: 'Response', value: isYes ? 'Joyfully Accepts' : 'Regretfully Declines' },
      { label: 'Email', value: data.email },
    ];

    if (isYes) {
      items.push(
        { label: 'Party Size', value: `${data.guests} ${Number(data.guests) === 1 ? 'Guest' : 'Guests'}` },
        { label: 'Friday Welcome Drinks', value: data.welcomeDrinks === 'attending' ? 'Attending' : 'Not attending' },
        { label: 'Saturday Dinner Entree', value: mealLabels[data.receptionMeal] || data.receptionMeal },
        { label: 'Sunday Farewell Brunch', value: data.brunch === 'attending' ? 'Attending' : 'Not attending' },
      );
      if (data.dietary) items.push({ label: 'Dietary Notes', value: data.dietary });
      if (data.song) items.push({ label: 'Song Request', value: data.song });
    }

    if (data.note) items.push({ label: 'Note for the Couple', value: data.note });

    details.innerHTML = '';
    items.forEach((item) => {
      const wrapper = document.createElement('div');
      const label = document.createElement('div');
      label.className = 'summary-label';
      label.textContent = item.label;
      const value = document.createElement('div');
      value.className = 'summary-value';
      value.textContent = item.value;
      wrapper.append(label, value);
      details.appendChild(wrapper);
    });

    formCard.classList.add('is-hidden');
    summaryCard.classList.remove('is-hidden');
  }

  form.querySelectorAll('input[name="attending"]').forEach((input) => {
    input.addEventListener('change', syncAttendanceVisibility);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fullName = form.elements.fullName.value.trim();
    const email = form.elements.email.value.trim();
    const attending = form.querySelector('input[name="attending"]:checked')?.value || 'yes';

    if (!fullName || !email?.includes('@')) {
      errorEl.textContent = 'Please enter your full name and a valid email address.';
      errorEl.classList.remove('is-hidden');
      return;
    }

    errorEl.classList.add('is-hidden');
    const payload = {
      fullName,
      email,
      attending,
      guests: form.elements.guests.value,
      welcomeDrinks: form.elements.welcomeDrinks.value,
      receptionMeal: form.elements.receptionMeal.value,
      brunch: form.elements.brunch.value,
      dietary: form.elements.dietary.value.trim(),
      song: form.elements.song.value.trim(),
      note: form.elements.note.value.trim(),
      updatedAt: new Date().toISOString(),
    };

    saveRsvp(payload);
    renderSummary(payload);
  });

  editBtn?.addEventListener('click', () => {
    populateForm(loadRsvp());
    summaryCard.classList.add('is-hidden');
    formCard.classList.remove('is-hidden');
  });

  clearBtn?.addEventListener('click', () => {
    window.localStorage.removeItem(RSVP_STORAGE_KEY);
    form.reset();
    syncAttendanceVisibility();
    summaryCard.classList.add('is-hidden');
    formCard.classList.remove('is-hidden');
  });

  const existing = loadRsvp();
  if (existing) {
    renderSummary(existing);
  } else {
    syncAttendanceVisibility();
  }
}

// 5. Interactive Registry Pledge / Reserve State (localStorage)
function loadRegistryState() {
  try {
    const raw = window.localStorage.getItem(REGISTRY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { funds: {}, reserved: {} };
  } catch {
    return { funds: {}, reserved: {} };
  }
}

function saveRegistryState(state) {
  window.localStorage.setItem(REGISTRY_STORAGE_KEY, JSON.stringify(state));
}

function initRegistry() {
  const fundButtons = document.querySelectorAll('[data-fund-pledge]');
  const reserveButtons = document.querySelectorAll('[data-reserve-item]');
  const countEl = document.getElementById('registry-saved-count');

  if (!fundButtons.length && !reserveButtons.length) return;

  const state = loadRegistryState();

  function updateSummaryCount() {
    if (!countEl) return;
    const pledgedFunds = Object.values(state.funds).filter((amount) => amount > 0).length;
    const reservedItems = Object.values(state.reserved).filter(Boolean).length;
    const total = pledgedFunds + reservedItems;
    countEl.textContent =
      total === 0
        ? 'No gifts reserved on this device yet.'
        : `${total} ${total === 1 ? 'selection' : 'selections'} saved on this device (${pledgedFunds} fund ${pledgedFunds === 1 ? 'pledge' : 'pledges'}, ${reservedItems} home ${reservedItems === 1 ? 'gift' : 'gifts'}).`;
  }

  function renderFunds() {
    document.querySelectorAll('[data-fund-id]').forEach((card) => {
      const id = card.getAttribute('data-fund-id');
      const base = Number(card.getAttribute('data-fund-base') || 0);
      const goal = Number(card.getAttribute('data-fund-goal') || 1);
      const extra = Number(state.funds[id] || 0);
      const current = Math.min(goal, base + extra);
      const pct = Math.round((current / goal) * 100);

      const amountEl = card.querySelector('[data-fund-amount]');
      const fillEl = card.querySelector('[data-fund-fill]');
      const badgeEl = card.querySelector('[data-fund-badge]');

      if (amountEl) {
        amountEl.textContent = `$${current.toLocaleString()} of $${goal.toLocaleString()}`;
      }
      if (fillEl) {
        fillEl.style.width = `${pct}%`;
      }
      if (badgeEl) {
        badgeEl.textContent = extra > 0 ? `You pledged $${extra}` : `${pct}% funded`;
      }
    });
  }

  function renderReservedItems() {
    reserveButtons.forEach((btn) => {
      const id = btn.getAttribute('data-reserve-item');
      const isReserved = Boolean(state.reserved[id]);
      btn.textContent = isReserved ? 'Reserved ✓' : 'Reserve Gift';
      btn.classList.toggle('btn-wedding-reserved', isReserved);
      btn.classList.toggle('btn-wedding-outline', !isReserved);
      btn.setAttribute('aria-pressed', String(isReserved));
    });
  }

  fundButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-fund-pledge');
      const amount = Number(btn.getAttribute('data-amount') || 100);
      state.funds[id] = Number(state.funds[id] || 0) + amount;
      saveRegistryState(state);
      renderFunds();
      updateSummaryCount();
    });
  });

  reserveButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reserve-item');
      state.reserved[id] = !state.reserved[id];
      saveRegistryState(state);
      renderReservedItems();
      updateSummaryCount();
    });
  });

  renderFunds();
  renderReservedItems();
  updateSummaryCount();
}

document.addEventListener('DOMContentLoaded', () => {
  initCountdown();
  initScheduleTabs();
  initAccordions();
  initRsvpForm();
  initRegistry();
});
