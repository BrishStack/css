// Northwind Advisory — client interactions (zero dependencies)

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Theme toggle (persisted in localStorage)
const THEME_KEY = 'nw-theme';
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const iconSun = document.getElementById('icon-sun');
const iconMoon = document.getElementById('icon-moon');

function applyTheme(isDark) {
  root.classList.toggle('dark', isDark);
  if (iconSun) iconSun.classList.toggle('hidden', !isDark);
  if (iconMoon) iconMoon.classList.toggle('hidden', isDark);
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

const storedTheme = localStorage.getItem(THEME_KEY);
applyTheme(storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches));

themeToggle?.addEventListener('click', () => {
  const next = !root.classList.contains('dark');
  localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  applyTheme(next);
});

// Mobile menu toggle
const menuBtn = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');

menuBtn?.addEventListener('click', () => {
  if (!mobileNav) return;
  const isOpen = !mobileNav.classList.contains('hidden');
  mobileNav.classList.toggle('hidden', isOpen);
  menuBtn.setAttribute('aria-expanded', String(!isOpen));
});

// Accordions (services FAQ)
document.querySelectorAll('[data-accordion-trigger]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    const panelId = trigger.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    trigger.setAttribute('aria-expanded', String(!expanded));
    if (panel) panel.classList.toggle('hidden', expanded);
  });
});

// Case studies dataset & filter + detail drawer
const CASE_STUDIES = [
  {
    id: 'meridian-pay-expansion',
    industry: 'FinTech',
    client: 'Veridian Payments',
    region: 'North America & UK',
    year: '2026',
    title: 'Scaling cross-border treasury operations across 14 markets',
    headlineMetric: '+38%',
    metricLabel: 'Net margin improvement',
    summary:
      'Redesigned clearing infrastructure, regulatory onboarding, and pricing governance for a Series D payments platform preparing for public listing.',
    challenge:
      'Rapid international growth created fragmented banking partnerships, slow settlement cycles averaging 4.2 days, and inconsistent FX pricing across regional desks.',
    approach:
      'Northwind established a unified treasury operating model, consolidated 11 regional correspondent relationships into 4 core hubs, and deployed automated pricing guardrails.',
    impact: [
      '38% net margin lift on cross-border corridors within 9 months',
      'Settlement turnaround reduced from 4.2 days to 14 hours',
      '$18.4M annualized liquidity freed for product expansion',
    ],
  },
  {
    id: 'helix-hospital-network',
    industry: 'Healthcare',
    client: 'St. Jude Regional Health',
    region: 'United States',
    year: '2025',
    title: 'Clinical capacity turnaround across a 9-hospital system',
    headlineMetric: '$64M',
    metricLabel: 'Annualized cost savings',
    summary:
      'Partnered with nursing leadership and finance to modernize surgical scheduling, procurement contracts, and outpatient routing.',
    challenge:
      'Rising agency labor costs and underutilized operating rooms pressured EBITDA margins below 2.1% while patient wait times increased.',
    approach:
      'Built a centralized capacity command center, renegotiated top 40 medical device contracts, and introduced predictive staffing templates aligned with procedure mix.',
    impact: [
      '$64M in recurring annual operating savings realized',
      '22% reduction in agency nursing spend in year one',
      'Average elective surgery wait time shortened by 11 days',
    ],
  },
  {
    id: 'nordic-grid-storage',
    industry: 'Energy',
    client: 'Skandia Power Group',
    region: 'Northern Europe',
    year: '2026',
    title: 'Capital allocation strategy for a 2.4 GW battery storage rollout',
    headlineMetric: '2.4 GW',
    metricLabel: 'Bankable pipeline approved',
    summary:
      'Structured phased investment gates, grid interconnection prioritization, and long-term offtake agreements across four Nordic jurisdictions.',
    challenge:
      'Volatile wholesale electricity spreads and shifting subsidy regimes stalled board approval for utility-scale storage investments.',
    approach:
      'Developed stochastic revenue modeling under 18 market scenarios and engineered blended financing structures pairing green bonds with municipal partnerships.',
    impact: [
      'Board approved €1.1B phased deployment ahead of schedule',
      'Projected project IRR increased by 310 bps',
      'Secured 12-year revenue floor agreements covering 65% of output',
    ],
  },
  {
    id: 'kestrel-industrial-supply',
    industry: 'Manufacturing',
    client: 'Kestrel Precision Systems',
    region: 'Germany & Poland',
    year: '2025',
    title: 'Dual-sourcing and resilience blueprint for aerospace tooling',
    headlineMetric: '-31%',
    metricLabel: 'Lead-time reduction',
    summary:
      'Re-architected tier-1 and tier-2 supplier networks and implemented digital twin inventory buffers across five precision fabrication plants.',
    challenge:
      'Single-source dependencies exposed the firm to 16-week component delays, causing missed delivery SLAs with major OEM customers.',
    approach:
      'Mapped 480 critical SKUs by geopolitical and capacity risk, qualified dual regional suppliers for top bottlenecks, and standardized S&OP cadence.',
    impact: [
      'Average order-to-delivery lead time cut by 31%',
      'On-time-in-full (OTIF) improved from 78% to 97.4%',
      '$27M in working capital released from safety stock',
    ],
  },
  {
    id: 'harbor-omnichannel-retail',
    industry: 'Retail',
    client: 'Harbor & Loom',
    region: 'UK & Benelux',
    year: '2026',
    title: 'Omnichannel fulfillment and markdown optimization for specialty retail',
    headlineMetric: '+19%',
    metricLabel: 'Gross margin expansion',
    summary:
      'Unified store and e-commerce inventory pools across 185 locations and rolled out algorithmic seasonal replenishment.',
    challenge:
      'Heavy end-of-season discounting and siloed warehouse stock eroded profitability despite steady top-line foot traffic.',
    approach:
      'Piloted ship-from-store routing in 30 flagship locations, replaced static allocation spreadsheets with demand-sensing models, and retrained merchandising buyers.',
    impact: [
      'Gross margin expanded 19% YoY across core apparel lines',
      'Online out-of-stock rates declined by 44%',
      'Full-price sell-through climbed from 61% to 79%',
    ],
  },
  {
    id: 'clearbank-core-migration',
    industry: 'FinTech',
    client: 'Alder Commercial Bank',
    region: 'Singapore & ASEAN',
    year: '2025',
    title: 'Post-merger core banking integration with zero downtime',
    headlineMetric: '100%',
    metricLabel: 'Cutover continuity',
    summary:
      'Led the 14-month integration office combining two commercial lending institutions serving 42,000 SME clients.',
    challenge:
      'Legacy credit systems and duplicated compliance workflows threatened regulatory deadlines and customer retention following a $820M acquisition.',
    approach:
      'Ran parallel shadow ledgers, phased client migrations in five risk-tiered waves, and established executive weekly tollgates for IT and compliance.',
    impact: [
      'Zero unscheduled downtime across 42,000 migrated accounts',
      'Delivered $41M in run-rate synergy savings (114% of target)',
      'Client attrition held under 1.2% post-integration',
    ],
  },
];

const caseGrid = document.getElementById('case-studies-grid');
const caseCount = document.getElementById('case-count');
const filterChips = document.querySelectorAll('[data-filter-industry]');
const drawerBackdrop = document.getElementById('case-drawer');
const drawerBody = document.getElementById('case-drawer-body');
const drawerClose = document.getElementById('case-drawer-close');

function renderCaseStudies(industry = 'All') {
  if (!caseGrid) return;
  const filtered = industry === 'All' ? CASE_STUDIES : CASE_STUDIES.filter((item) => item.industry === industry);

  if (caseCount) {
    caseCount.textContent = `Showing ${filtered.length} of ${CASE_STUDIES.length} engagements`;
  }

  caseGrid.innerHTML = filtered
    .map(
      (item) => `
      <article class="nw-card nw-card-interactive p-6 flex flex-col justify-between gap-5">
        <div>
          <div class="flex items-center justify-between gap-2 mb-4">
            <span class="nw-badge">${escapeHtml(item.industry)}</span>
            <span class="text-xs text-nw-muted">${escapeHtml(item.year)} · ${escapeHtml(item.region)}</span>
          </div>
          <p class="text-xs font-semibold uppercase tracking-wider text-nw-muted mb-1">${escapeHtml(item.client)}</p>
          <h2 class="text-lg font-semibold leading-snug text-nw-ink mb-3">${escapeHtml(item.title)}</h2>
          <p class="text-sm text-nw-muted leading-relaxed">${escapeHtml(item.summary)}</p>
        </div>
        <div class="pt-4 border-t border-nw flex items-end justify-between gap-4">
          <div>
            <p class="text-2xl font-bold tracking-tight text-nw-accent">${escapeHtml(item.headlineMetric)}</p>
            <p class="text-xs text-nw-muted">${escapeHtml(item.metricLabel)}</p>
          </div>
          <button
            type="button"
            class="nw-btn nw-btn-secondary text-xs"
            data-open-case="${escapeHtml(item.id)}"
          >
            View Details
          </button>
        </div>
      </article>
    `,
    )
    .join('');

  caseGrid.querySelectorAll('[data-open-case]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-case');
      const found = CASE_STUDIES.find((c) => c.id === id);
      if (found) openCaseDrawer(found);
    });
  });
}

function openCaseDrawer(item) {
  if (!drawerBackdrop || !drawerBody) return;
  drawerBody.innerHTML = `
    <div class="flex items-center gap-2 mb-3">
      <span class="nw-badge">${escapeHtml(item.industry)}</span>
      <span class="text-xs text-nw-muted">${escapeHtml(item.region)} · ${escapeHtml(item.year)}</span>
    </div>
    <p class="text-xs font-semibold uppercase tracking-wider text-nw-muted mb-1">${escapeHtml(item.client)}</p>
    <h2 id="case-drawer-title" class="text-2xl font-bold leading-tight text-nw-ink mb-6">${escapeHtml(item.title)}</h2>
    <div class="rounded-lg bg-nw-surface-alt border border-nw p-5 mb-6">
      <p class="text-3xl font-bold text-nw-accent">${escapeHtml(item.headlineMetric)}</p>
      <p class="text-sm text-nw-muted mt-1">${escapeHtml(item.metricLabel)}</p>
    </div>
    <div class="space-y-5 text-sm leading-relaxed">
      <section>
        <h3 class="text-xs font-bold uppercase tracking-wider text-nw-ink mb-2">Challenge</h3>
        <p class="text-nw-muted">${escapeHtml(item.challenge)}</p>
      </section>
      <section>
        <h3 class="text-xs font-bold uppercase tracking-wider text-nw-ink mb-2">Approach</h3>
        <p class="text-nw-muted">${escapeHtml(item.approach)}</p>
      </section>
      <section>
        <h3 class="text-xs font-bold uppercase tracking-wider text-nw-ink mb-2">Measured Impact</h3>
        <ul class="space-y-2 text-nw-muted list-disc pl-5">
          ${item.impact.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
        </ul>
      </section>
    </div>
    <div class="mt-8 pt-6 border-t border-nw flex flex-wrap gap-3">
      <a href="contact.html" class="nw-btn nw-btn-primary">Discuss a similar mandate</a>
      <button type="button" class="nw-btn nw-btn-secondary" id="drawer-close-inline">Close</button>
    </div>
  `;
  drawerBackdrop.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  document.getElementById('drawer-close-inline')?.addEventListener('click', closeCaseDrawer);
}

function closeCaseDrawer() {
  if (!drawerBackdrop) return;
  drawerBackdrop.classList.add('hidden');
  document.body.style.overflow = '';
}

drawerClose?.addEventListener('click', closeCaseDrawer);
drawerBackdrop?.addEventListener('click', (e) => {
  if (e.target === drawerBackdrop) closeCaseDrawer();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCaseDrawer();
});

if (caseGrid) {
  renderCaseStudies('All');
  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const industry = chip.getAttribute('data-filter-industry') ?? 'All';
      for (const c of filterChips) {
        c.setAttribute('aria-pressed', String(c === chip));
      }
      renderCaseStudies(industry);
    });
  });
}

// Contact consultation form validation & confirmation receipt
const contactForm = document.getElementById('contact-form');
const contactReceipt = document.getElementById('contact-receipt');
const receiptRef = document.getElementById('receipt-ref');
const receiptSummary = document.getElementById('receipt-summary');
const receiptReset = document.getElementById('receipt-reset');

function setFieldError(id, message) {
  const input = document.getElementById(id);
  const err = document.getElementById(`${id}-error`);
  if (input) input.classList.toggle('nw-input-error', Boolean(message));
  if (err) {
    err.textContent = message;
    err.classList.toggle('hidden', !message);
  }
}

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('full-name')?.value.trim() ?? '';
  const email = document.getElementById('work-email')?.value.trim() ?? '';
  const company = document.getElementById('company')?.value.trim() ?? '';
  const service = document.getElementById('service-area')?.value.trim() ?? '';
  const budget = document.getElementById('budget-range')?.value.trim() ?? '';
  const message = document.getElementById('message')?.value.trim() ?? '';

  let valid = true;
  if (name.length < 2) {
    setFieldError('full-name', 'Please enter your full name.');
    valid = false;
  } else {
    setFieldError('full-name', '');
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    setFieldError('work-email', 'Please enter a valid work email address.');
    valid = false;
  } else {
    setFieldError('work-email', '');
  }

  if (company.length < 2) {
    setFieldError('company', 'Please enter your organization name.');
    valid = false;
  } else {
    setFieldError('company', '');
  }

  if (!service) {
    setFieldError('service-area', 'Please select a primary practice area.');
    valid = false;
  } else {
    setFieldError('service-area', '');
  }

  if (message.length < 15) {
    setFieldError('message', 'Please provide at least a brief summary (15+ characters).');
    valid = false;
  } else {
    setFieldError('message', '');
  }

  if (!valid) return;

  const refCode = `NW-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  if (receiptRef) receiptRef.textContent = refCode;
  if (receiptSummary) {
    receiptSummary.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div><span class="text-nw-muted">Contact:</span> <strong class="text-nw-ink">${escapeHtml(name)}</strong></div>
        <div><span class="text-nw-muted">Email:</span> <strong class="text-nw-ink">${escapeHtml(email)}</strong></div>
        <div><span class="text-nw-muted">Organization:</span> <strong class="text-nw-ink">${escapeHtml(company)}</strong></div>
        <div><span class="text-nw-muted">Practice:</span> <strong class="text-nw-ink">${escapeHtml(service)}</strong></div>
        ${budget ? `<div><span class="text-nw-muted">Budget Range:</span> <strong class="text-nw-ink">${escapeHtml(budget)}</strong></div>` : ''}
      </div>
    `;
  }

  contactForm.classList.add('hidden');
  contactReceipt?.classList.remove('hidden');
  contactReceipt?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

receiptReset?.addEventListener('click', () => {
  if (contactForm) {
    contactForm.reset();
    contactForm.classList.remove('hidden');
  }
  contactReceipt?.classList.add('hidden');
});
