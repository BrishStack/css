const THEME_KEY = 'field_manual_theme_v1';

function getStoredTheme() {
  try {
    return window.localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function setStoredTheme(theme) {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.setAttribute('data-theme', theme);
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const isDark = theme === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    const label = toggle.querySelector('[data-theme-label]');
    if (label) label.textContent = isDark ? 'Light' : 'Dark';
  }
}

function initThemeToggle() {
  const stored = getStoredTheme();
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const initial = stored === 'dark' || stored === 'light' ? stored : prefersDark ? 'dark' : 'light';
  applyTheme(initial);

  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    setStoredTheme(next);
    applyTheme(next);
  });
}

function highlightActiveSidebarLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-sidebar-nav] a[href]').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const file = href.replace(/^\.\//, '').split('#')[0] || 'index.html';
    const isActive = file === path && !href.includes('#');
    if (isActive) {
      link.setAttribute('aria-current', 'page');
      link.classList.add(
        'bg-cobalt-50',
        'text-cobalt-600',
        'font-semibold',
        'dark:bg-cobalt-950/50',
        'dark:text-cobalt-400',
      );
    } else {
      link.removeAttribute('aria-current');
      link.classList.remove(
        'bg-cobalt-50',
        'text-cobalt-600',
        'font-semibold',
        'dark:bg-cobalt-950/50',
        'dark:text-cobalt-400',
      );
    }
  });
}

function initSearchFilter() {
  const input = document.getElementById('wiki-search');
  if (!input) return;

  const sidebarLinks = Array.from(document.querySelectorAll('[data-sidebar-nav] li'));
  const faqItems = Array.from(document.querySelectorAll('[data-faq-item]'));
  const statusEl = document.getElementById('search-status');

  const runFilter = () => {
    const query = input.value.trim().toLowerCase();
    let matches = 0;

    sidebarLinks.forEach((item) => {
      const text = item.textContent.toLowerCase();
      const show = !query || text.includes(query);
      item.classList.toggle('hidden', !show);
      if (show) matches += 1;
    });

    faqItems.forEach((item) => {
      const text = item.textContent.toLowerCase();
      const show = !query || text.includes(query);
      item.classList.toggle('hidden', !show);
      if (show && query) item.setAttribute('open', '');
    });

    if (statusEl) {
      statusEl.textContent = query ? `${matches} nav match${matches === 1 ? '' : 'es'}` : '';
    }
  };

  input.addEventListener('input', runFilter);

  document.addEventListener('keydown', (event) => {
    if (
      (event.key === '/' && document.activeElement?.tagName !== 'INPUT') ||
      ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
    ) {
      event.preventDefault();
      input.focus();
      input.select();
    } else if (event.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      runFilter();
      input.blur();
    }
  });
}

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
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-target');
      const target = id ? document.getElementById(id) : null;
      if (!target) return;

      const original = btn.textContent;
      try {
        await copyText(target.textContent.trim());
        btn.textContent = 'Copied';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        btn.textContent = 'Failed';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      }
    });
  });
}

function initSidebarToggle() {
  const btn = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('wiki-sidebar');
  if (!btn || !sidebar) return;

  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    sidebar.classList.toggle('hidden', expanded);
  });
}

function initFaqControls() {
  const expandAll = document.getElementById('faq-expand-all');
  const collapseAll = document.getElementById('faq-collapse-all');
  const items = Array.from(document.querySelectorAll('[data-faq-item]'));
  if (items.length === 0) return;

  expandAll?.addEventListener('click', () => {
    for (const item of items) item.setAttribute('open', '');
  });
  collapseAll?.addEventListener('click', () => {
    for (const item of items) item.removeAttribute('open');
  });
}

initThemeToggle();
highlightActiveSidebarLink();
initSearchFilter();
initCopyButtons();
initSidebarToggle();
initFaqControls();
