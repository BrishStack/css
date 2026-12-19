// Theme switcher (persisted in localStorage, respects system preference)
const root = document.documentElement;
const themeBtn = document.getElementById('theme-toggle');
const themeIconSun = document.getElementById('icon-sun');
const themeIconMoon = document.getElementById('icon-moon');

function applyTheme(isDark) {
  root.classList.toggle('dark', isDark);
  if (themeIconSun) themeIconSun.classList.toggle('hidden', !isDark);
  if (themeIconMoon) themeIconMoon.classList.toggle('hidden', isDark);
}

const savedTheme = localStorage.getItem('ab-theme');
applyTheme(savedTheme === 'dark' || (!savedTheme && matchMedia('(prefers-color-scheme: dark)').matches));

themeBtn?.addEventListener('click', () => {
  const next = !root.classList.contains('dark');
  localStorage.setItem('ab-theme', next ? 'dark' : 'light');
  applyTheme(next);
});

// Mobile navigation sheet (Escape to close, lock scroll, auto-close >= 1024px)
const menuOpenBtn = document.getElementById('menu-open');
const menuCloseBtn = document.getElementById('menu-close');
const mobileSheet = document.getElementById('mobile-sheet');

function setSheetOpen(open) {
  if (!mobileSheet) return;
  mobileSheet.classList.toggle('hidden', !open);
  document.body.style.overflow = open ? 'hidden' : '';
}

menuOpenBtn?.addEventListener('click', () => setSheetOpen(true));
menuCloseBtn?.addEventListener('click', () => setSheetOpen(false));
mobileSheet?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setSheetOpen(false));
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setSheetOpen(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth >= 1024) setSheetOpen(false);
});

// Dynamic copyright year
const yearEl = document.getElementById('current-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Case study category filtering (on /case-studies/ and home preview)
const filterButtons = document.querySelectorAll('[data-filter]');
const filterCards = document.querySelectorAll('[data-category]');

for (const btn of filterButtons) {
  btn.addEventListener('click', () => {
    const selected = btn.getAttribute('data-filter');
    for (const b of filterButtons) {
      b.className = b === btn ? 'ab-btn h-8 px-4 text-xs' : 'ab-btn-outline h-8 px-4 text-xs';
    }
    for (const card of filterCards) {
      const match = selected === 'all' || card.getAttribute('data-category') === selected;
      card.classList.toggle('hidden', !match);
    }
  });
}

// Contact form validation & demo submit
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success');
const formError = document.getElementById('form-error');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(contactForm);
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const subject = String(data.get('subject') ?? '').trim();
  const message = String(data.get('message') ?? '').trim();

  if (name.length < 2 || !email.includes('@') || subject.length < 3 || message.length < 10) {
    formSuccess?.classList.add('hidden');
    if (formError) {
      formError.textContent = 'Please complete all fields (message must be at least 10 characters).';
      formError.classList.remove('hidden');
    }
    return;
  }

  formError?.classList.add('hidden');
  formSuccess?.classList.remove('hidden');
  contactForm.reset();
});
