import '../styles/main.css';

document.getElementById('waitlist-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = document.getElementById('waitlist-msg');
  if (msg) msg.classList.remove('hidden');
});
