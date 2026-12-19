const cart = [];
const drawer = document.getElementById('cart-drawer');
const list = document.getElementById('cart-items');
const count = document.getElementById('cart-count');
const total = document.getElementById('cart-total');

function renderCart() {
  if (count) count.textContent = String(cart.length);
  if (list) {
    list.innerHTML = cart.length
      ? cart
          .map(
            (i) =>
              `<li class="flex justify-between"><span>${i.name}</span><span class="font-mono">$${i.price}</span></li>`,
          )
          .join('')
      : '<li class="text-shop-muted">Your cart is empty.</li>';
  }
  if (total) total.textContent = `$${cart.reduce((sum, i) => sum + i.price, 0)}`;
}

document.querySelectorAll('[data-add]').forEach((btn) => {
  btn.addEventListener('click', () => {
    cart.push({ name: btn.dataset.add, price: Number(btn.dataset.price) });
    renderCart();
    drawer?.classList.remove('hidden');
  });
});

document.getElementById('cart-open')?.addEventListener('click', () => drawer?.classList.remove('hidden'));
document.getElementById('cart-close')?.addEventListener('click', () => drawer?.classList.add('hidden'));
document
  .getElementById('theme-btn')
  ?.addEventListener('click', () => document.documentElement.classList.toggle('dark'));

document.querySelectorAll('[data-cat]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    document.querySelectorAll('[data-category]').forEach((card) => {
      card.classList.toggle('hidden', cat !== 'all' && card.dataset.category !== cat);
    });
  });
});

renderCart();
