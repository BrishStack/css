document.getElementById('rsvp-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('rsvp-msg')?.classList.remove('hidden');
});
