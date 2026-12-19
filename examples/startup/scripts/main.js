const WAITLIST_KEY = 'kestrel_waitlist_v1';

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

function initCopyButtons() {
  document.querySelectorAll('[data-copy], [data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const targetEl = targetId ? document.getElementById(targetId) : null;
      const text = targetEl ? targetEl.textContent.trim() : (btn.getAttribute('data-copy') ?? '');
      if (!text) return;

      const label = btn.querySelector('[data-copy-label]') ?? btn;
      const original = label.textContent;
      try {
        await copyText(text);
        label.textContent = 'Copied';
        btn.setAttribute('data-copied', 'true');
        window.setTimeout(() => {
          label.textContent = original;
          btn.removeAttribute('data-copied');
        }, 1800);
      } catch {
        label.textContent = 'Failed';
        window.setTimeout(() => {
          label.textContent = original;
        }, 1800);
      }
    });
  });
}

function loadWaitlist() {
  try {
    const raw = window.localStorage.getItem(WAITLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWaitlist(entries) {
  try {
    window.localStorage.setItem(WAITLIST_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

function initWaitlistForms() {
  document.querySelectorAll('[data-waitlist-form]').forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const msg = form.parentElement?.querySelector('[data-waitlist-msg]');
    if (!input || !msg) return;

    const existing = loadWaitlist();
    if (existing.length > 0) {
      msg.textContent = `✓ Registered ${existing[existing.length - 1]} (saved locally · ${existing.length} total).`;
      msg.classList.remove('hidden');
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (!email) return;

      const entries = loadWaitlist();
      if (!entries.includes(email)) {
        entries.push(email);
        saveWaitlist(entries);
      }

      msg.textContent = `✓ You are on the early access list as ${email} (saved locally · ${entries.length} total).`;
      msg.classList.remove('hidden');
      input.value = '';
    });
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('mobile-menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('hidden', expanded);
  });
}

function initTabs() {
  document.querySelectorAll('[data-tab-group]').forEach((group) => {
    const tabs = Array.from(group.querySelectorAll('[data-tab]'));
    const panels = Array.from(group.querySelectorAll('[data-tab-panel]'));

    const activate = (name) => {
      tabs.forEach((tab) => {
        const isActive = tab.getAttribute('data-tab') === name;
        tab.setAttribute('aria-selected', String(isActive));
        tab.classList.toggle('kestrel-tab-active', isActive);
      });
      panels.forEach((panel) => {
        const isMatch = panel.getAttribute('data-tab-panel') === name;
        panel.classList.toggle('hidden', !isMatch);
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const name = tab.getAttribute('data-tab');
        if (name) activate(name);
      });
    });
  });
}

function initChangelogFilter() {
  const filterGroup = document.querySelector('[data-filter-group]');
  if (!filterGroup) return;

  const buttons = Array.from(filterGroup.querySelectorAll('[data-filter]'));
  const items = Array.from(document.querySelectorAll('[data-release]'));
  const countEl = document.getElementById('changelog-count');

  const applyFilter = (category) => {
    let visible = 0;
    buttons.forEach((btn) => {
      const active = btn.getAttribute('data-filter') === category;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('kestrel-filter-btn-active', active);
    });

    items.forEach((release) => {
      const categories = (release.getAttribute('data-categories') ?? '').split(/\s+/);
      const show = category === 'all' || categories.includes(category);
      release.classList.toggle('hidden', !show);
      if (show) visible += 1;
    });

    if (countEl) {
      countEl.textContent = `Showing ${visible} release${visible === 1 ? '' : 's'}`;
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyFilter(btn.getAttribute('data-filter') ?? 'all');
    });
  });
}

function initPricingCalculator() {
  const calc = document.getElementById('pricing-calc');
  if (!calc) return;

  const reqSlider = document.getElementById('calc-requests');
  const bwSlider = document.getElementById('calc-bandwidth');
  const reqVal = document.getElementById('calc-requests-val');
  const bwVal = document.getElementById('calc-bandwidth-val');
  const totalEl = document.getElementById('calc-total');
  const planEl = document.getElementById('calc-plan');
  const breakdownEl = document.getElementById('calc-breakdown');

  if (!reqSlider || !bwSlider || !reqVal || !bwVal || !totalEl || !planEl || !breakdownEl) {
    return;
  }

  const update = () => {
    const reqMillions = Number(reqSlider.value);
    const bwGb = Number(bwSlider.value);

    reqVal.textContent = `${reqMillions}M req / mo`;
    bwVal.textContent = `${bwGb} GB / mo`;

    if (reqMillions <= 2 && bwGb <= 50) {
      totalEl.textContent = '$0';
      planEl.textContent = 'Hobby';
      breakdownEl.textContent = 'Included in free tier (up to 2M requests & 50 GB egress).';
      return;
    }

    if (reqMillions > 250 || bwGb > 5000) {
      totalEl.textContent = 'Custom';
      planEl.textContent = 'Enterprise';
      breakdownEl.textContent = 'High-volume commitment with dedicated PoP capacity & SLA.';
      return;
    }

    const base = 29;
    const extraReq = Math.max(0, reqMillions - 20);
    const extraBw = Math.max(0, bwGb - 500);
    const reqCost = Math.round(extraReq * 0.45 * 100) / 100;
    const bwCost = Math.round(extraBw * 0.08 * 100) / 100;
    const total = Math.round(base + reqCost + bwCost);

    totalEl.textContent = `$${total}`;
    planEl.textContent = 'Pro';
    breakdownEl.textContent = `$29 base + $${reqCost.toFixed(2)} request overage + $${bwCost.toFixed(2)} egress overage.`;
  };

  reqSlider.addEventListener('input', update);
  bwSlider.addEventListener('input', update);
  update();
}

initCopyButtons();
initWaitlistForms();
initMobileMenu();
initTabs();
initChangelogFilter();
initPricingCalculator();
