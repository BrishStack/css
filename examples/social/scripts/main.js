document.getElementById('theme-btn')?.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});

function wireLikes(scope = document) {
  scope.querySelectorAll('[data-like]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const span = btn.querySelector('span');
      if (!span) return;
      const liked = btn.dataset.liked === '1';
      btn.dataset.liked = liked ? '0' : '1';
      span.textContent = String(Number(span.textContent) + (liked ? -1 : 1));
    });
  });
}

wireLikes();

document.getElementById('post-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('post-input');
  const feed = document.getElementById('feed');
  const text = input?.value.trim();
  if (!text || !feed) return;
  const article = document.createElement('article');
  article.className = 'flex gap-3 p-4';
  const safe = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  article.innerHTML = `<div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-200 font-mono text-xs font-bold dark:bg-neutral-800">YU</div><div class="flex-1"><div class="flex items-center gap-2 text-sm"><span class="font-semibold">You</span><span class="text-soc-muted">@you · now</span></div><p class="mt-1 text-sm leading-relaxed">${safe}</p><div class="mt-3 flex gap-6 text-xs text-soc-muted"><button type="button" data-like="0">♡ <span>0</span></button></div></div>`;
  feed.prepend(article);
  wireLikes(article);
  input.value = '';
});
