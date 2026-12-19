// Relay — SaaS Marketing Landing Interactions

const THEME_STORAGE_KEY = 'relay_theme_v1';

// 1. Theme Toggle (persisted in localStorage)
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme', theme);
    if (!toggleBtn) return;
    const isDark = theme === 'dark';
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');

    const sunIcon = toggleBtn.querySelector('[data-icon="sun"]');
    const moonIcon = toggleBtn.querySelector('[data-icon="moon"]');
    if (sunIcon && moonIcon) {
      sunIcon.classList.toggle('is-hidden', !isDark);
      moonIcon.classList.toggle('is-hidden', isDark);
    }
  }

  let saved = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    saved = null;
  }

  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));

  toggleBtn?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  });
}

// 2. Billing Toggle (monthly / annual on pricing.html)
function initBillingToggle() {
  const buttons = document.querySelectorAll('[data-billing-btn]');
  const priceEls = document.querySelectorAll('[data-price-monthly]');
  const suffixEls = document.querySelectorAll('[data-billing-suffix]');
  const savingsBadge = document.getElementById('annual-savings-badge');

  if (!buttons.length || !priceEls.length) return;

  function setBilling(mode) {
    const isAnnual = mode === 'annual';

    buttons.forEach((btn) => {
      const active = btn.getAttribute('data-billing-btn') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    priceEls.forEach((el) => {
      const value = isAnnual ? el.getAttribute('data-price-annual') : el.getAttribute('data-price-monthly');
      el.textContent = value;
    });

    suffixEls.forEach((el) => {
      el.textContent = isAnnual ? '/ seat / mo · billed annually' : '/ seat / mo · billed monthly';
    });

    if (savingsBadge) {
      savingsBadge.textContent = isAnnual ? 'Saving 20% with annual billing' : 'Switch to annual billing to save 20%';
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setBilling(btn.getAttribute('data-billing-btn'));
    });
  });

  setBilling('annual');
}

// 3. Accordion (pricing FAQ)
function initAccordions() {
  const triggers = document.querySelectorAll('.relay-accordion-trigger');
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

// 4. Customer Story Industry Filter (customers.html)
function initCustomerFilters() {
  const chips = document.querySelectorAll('[data-filter-industry]');
  const cards = document.querySelectorAll('[data-story-industry]');

  if (!chips.length || !cards.length) return;

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selected = chip.getAttribute('data-filter-industry');

      chips.forEach((item) => {
        const active = item === chip;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const matches = selected === 'all' || card.getAttribute('data-story-industry') === selected;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });
}

// 5. Contact / Demo Request Form (contact.html)
function initContactForm() {
  const form = document.getElementById('contact-form');
  const formCard = document.getElementById('contact-form-card');
  const successCard = document.getElementById('contact-success');
  const errorEl = document.getElementById('contact-error');
  const resetBtn = document.getElementById('contact-reset-btn');
  const summaryEl = document.getElementById('contact-success-text');

  if (!form || !formCard || !successCard) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const company = form.elements.company.value.trim();

    if (!name || !email?.includes('@') || !company) {
      errorEl.textContent = 'Please fill in your name, work email, and company name.';
      errorEl.classList.remove('is-hidden');
      return;
    }

    errorEl.classList.add('is-hidden');
    if (summaryEl) {
      summaryEl.textContent = `Thanks, ${name}! Our solutions team received your request for ${company} and will follow up at ${email} within one business day.`;
    }
    formCard.classList.add('is-hidden');
    successCard.classList.remove('is-hidden');
  });

  resetBtn?.addEventListener('click', () => {
    form.reset();
    successCard.classList.add('is-hidden');
    formCard.classList.remove('is-hidden');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initBillingToggle();
  initAccordions();
  initCustomerFilters();
  initContactForm();
});
