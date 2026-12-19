const root = document.documentElement;
const toggle = document.getElementById('theme-toggle');
const label = document.getElementById('theme-label');

const saved = localStorage.getItem('theme');
if (saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)) {
  root.classList.add('dark');
  if (label) label.textContent = 'Light';
}

toggle?.addEventListener('click', () => {
  const isDark = root.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  if (label) label.textContent = isDark ? 'Light' : 'Dark';
});

const filterBtns = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('#projects-grid [data-category]');

for (const btn of filterBtns) {
  btn.addEventListener('click', () => {
    const filter = btn.getAttribute('data-filter');
    for (const b of filterBtns) {
      b.className = b === btn ? 'btn-mono px-3 py-1 text-xs' : 'btn-mono-outline px-3 py-1 text-xs';
    }
    for (const card of cards) {
      const match = filter === 'all' || card.getAttribute('data-category') === filter;
      card.classList.toggle('hidden', !match);
    }
  });
}

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (status) {
    status.textContent = 'Thanks — message captured (demo mode).';
    status.classList.remove('hidden');
  }
  form.reset();
});
