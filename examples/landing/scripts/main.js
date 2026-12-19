import '../styles/main.css';

const toggle = document.getElementById('billing-toggle');
const pro = document.getElementById('price-pro');
let yearly = false;
toggle?.addEventListener('click', () => {
  yearly = !yearly;
  if (pro) pro.textContent = yearly ? '$19' : '$24';
  toggle.textContent = yearly ? 'Yearly (save 20%)' : 'Monthly';
});
