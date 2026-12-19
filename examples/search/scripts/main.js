const SETTINGS_KEY = 'findr_settings_v1';
const HISTORY_KEY = 'findr_history_v1';

const DEFAULT_SETTINGS = {
  theme: 'system',
  resultsPerPage: 5,
  safeSearch: true,
  openInNewTab: false,
};

const INDEX = [
  {
    id: 'r1',
    title: '@brishstack/css — Zero-Dependency Utility CSS Engine',
    url: 'https://brishstack.dev/css',
    domain: 'brishstack.dev/css',
    category: 'docs',
    updated: 'Dec 2026',
    snippet:
      '100% Tailwind 4.3.5 vocabulary parity, flat iOS 16.4 output, safe browser runtime, built-in components, and bx() merging.',
    tags: ['css', 'engine', 'tailwind', 'zero-dependency', 'tokens'],
  },
  {
    id: 'r2',
    title: 'Safe Browser Runtime — adoptedStyleSheets Guide',
    url: 'https://brishstack.dev/css/runtime',
    domain: 'brishstack.dev/css/runtime',
    category: 'docs',
    updated: 'Dec 2026',
    snippet:
      'Run utility CSS directly in the browser with zero bundler. External url() values are blocked by default unless allow-listed.',
    tags: ['runtime', 'no-build', 'security', 'browser', 'css'],
  },
  {
    id: 'r3',
    title: 'Scoped @theme dark & OKLCH Design Tokens',
    url: 'https://brishstack.dev/css/theme',
    domain: 'brishstack.dev/css/theme',
    category: 'guides',
    updated: 'Dec 2026',
    snippet: 'Author light, dark, and custom themes with perceptual OKLCH tokens inside @layer bs.theme.',
    tags: ['theme', 'dark-mode', 'oklch', 'tokens', 'css'],
  },
  {
    id: 'r4',
    title: 'bscss CLI Reference & Watch Mode',
    url: 'https://brishstack.dev/css/cli',
    domain: 'brishstack.dev/css/cli',
    category: 'docs',
    updated: 'Dec 2026',
    snippet:
      'Compile and minify stylesheets fast from the command line using bscss build styles/main.css -o dist/main.css --minify.',
    tags: ['cli', 'build', 'watch', 'minify', 'css'],
  },
  {
    id: 'r5',
    title: 'Looma Storefront Example — Multi-Page E-commerce',
    url: 'https://brishstack.dev/examples/ecommerce',
    domain: 'brishstack.dev/examples/ecommerce',
    category: 'tools',
    updated: 'Dec 2026',
    snippet: 'Minimal home goods storefront with category filtering, product details, and localStorage cart drawer.',
    tags: ['ecommerce', 'example', 'store', 'html'],
  },
  {
    id: 'r6',
    title: 'Pulse Social Feed — 3-Column App Shell',
    url: 'https://brishstack.dev/examples/social',
    domain: 'brishstack.dev/examples/social',
    category: 'tools',
    updated: 'Dec 2026',
    snippet: 'Interactive social feed with post composer, likes, bookmarks, notifications, DMs, and editable profile.',
    tags: ['social', 'example', 'app', 'dark-mode'],
  },
  {
    id: 'r7',
    title: 'Night Trains Return Across Central Europe',
    url: 'https://meridian.example/europe-rail',
    domain: 'meridian.example/europe-rail',
    category: 'news',
    updated: 'Dec 2026',
    snippet: 'New cross-border sleeper routes and unified ticketing are driving record regional rail demand.',
    tags: ['news', 'rail', 'europe', 'climate'],
  },
  {
    id: 'r8',
    title: 'Why Teams Are Returning to Lean HTML & Flat CSS',
    url: 'https://meridian.example/lean-web',
    domain: 'meridian.example/lean-web',
    category: 'news',
    updated: 'Dec 2026',
    snippet:
      'Engineering leaders report faster loads and simpler upgrades after dropping unnecessary frontend dependencies.',
    tags: ['news', 'web', 'performance', 'css'],
  },
  {
    id: 'r9',
    title: 'Building Accessible Focus States & Navigation',
    url: 'https://brishstack.dev/guides/a11y',
    domain: 'brishstack.dev/guides/a11y',
    category: 'guides',
    updated: 'Nov 2026',
    snippet:
      'Practical checklist covering semantic landmarks, aria-current, focus rings, and decorative SVG attributes.',
    tags: ['accessibility', 'a11y', 'guides', 'html'],
  },
  {
    id: 'r10',
    title: 'Indie Index — Curated Developer & Design Tools',
    url: 'https://brishstack.dev/examples/directory',
    domain: 'brishstack.dev/examples/directory',
    category: 'tools',
    updated: 'Dec 2026',
    snippet: 'Searchable directory of independent software tools with categories, upvotes, and live submissions.',
    tags: ['directory', 'tools', 'indie', 'search'],
  },
  {
    id: 'r11',
    title: 'Grid Batteries Cut Evening Peak Prices',
    url: 'https://meridian.example/grid-batteries',
    domain: 'meridian.example/grid-batteries',
    category: 'news',
    updated: 'Dec 2026',
    snippet: 'Containerized storage installations shaved up to 18% off peak wholesale prices in three major markets.',
    tags: ['news', 'energy', 'climate', 'batteries'],
  },
  {
    id: 'r12',
    title: 'iOS 16.4 Safari CSS Compatibility Checklist',
    url: 'https://brishstack.dev/guides/ios-16-4',
    domain: 'brishstack.dev/guides/ios-16-4',
    category: 'guides',
    updated: 'Dec 2026',
    snippet:
      'Keep emitted CSS flat without native nesting rules so older Safari versions render every component predictably.',
    tags: ['safari', 'ios', 'css', 'compatibility'],
  },
];

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? '{}') };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors.
  }
}

function addHistory(query) {
  if (!query) return;
  try {
    const prev = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? '[]');
    const next = [query, ...prev.filter((q) => q !== query)].slice(0, 8);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors.
  }
}

function applyTheme(pref) {
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const theme = pref === 'dark' || pref === 'light' ? pref : prefersDark ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  });
}

function initThemeToggle() {
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const settings = getSettings();
      const isDark = document.documentElement.classList.contains('dark');
      settings.theme = isDark ? 'light' : 'dark';
      saveSettings(settings);
      applyTheme(settings.theme);
    });
  });
}

function initKeyboardShortcut() {
  const input = document.getElementById('q');
  if (!input) return;
  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA'
    ) {
      e.preventDefault();
      input.focus();
    } else if (e.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      input.blur();
    }
  });
}

function initResultsPage() {
  const container = document.getElementById('results-list');
  if (!container) return;

  const settings = getSettings();
  const params = new URLSearchParams(window.location.search);
  const query = (params.get('q') ?? '').trim();
  const activeTab = (params.get('tab') ?? 'all').toLowerCase();
  const page = Math.max(1, Number(params.get('page') ?? 1));

  const input = document.getElementById('q');
  if (input) input.value = query;
  if (query) {
    document.title = `${query} — Findr Search`;
    addHistory(query);
  }

  const qLower = query.toLowerCase();
  const matchesQuery = INDEX.filter((item) => {
    if (!qLower) return true;
    const hay = `${item.title} ${item.snippet} ${item.domain} ${item.tags.join(' ')}`.toLowerCase();
    return qLower.split(/\s+/).every((term) => hay.includes(term));
  });

  const tabs = ['all', 'docs', 'tools', 'news', 'guides'];
  const tabsEl = document.getElementById('results-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = tabs
      .map((tab) => {
        const count = tab === 'all' ? matchesQuery.length : matchesQuery.filter((i) => i.category === tab).length;
        const active = tab === activeTab;
        const href = `results.html?q=${encodeURIComponent(query)}&tab=${encodeURIComponent(tab)}`;
        return `<a href="${href}" class="border-b-2 pb-2 text-sm font-medium capitalize ${
          active
            ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
            : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
        }">${escapeHtml(tab)} <span class="font-mono text-xs opacity-70">(${count})</span></a>`;
      })
      .join('');
  }

  const filtered = activeTab === 'all' ? matchesQuery : matchesQuery.filter((i) => i.category === activeTab);
  const perPage = Number(settings.resultsPerPage) || 5;
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const slice = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  const metaEl = document.getElementById('results-meta');
  if (metaEl) {
    metaEl.textContent = `${filtered.length} result${filtered.length === 1 ? '' : 's'}${query ? ` for "${query}"` : ''} · 0.01s · page ${safePage} of ${totalPages}`;
  }

  const targetAttr = settings.openInNewTab ? ' target="_blank" rel="noopener noreferrer"' : '';
  container.innerHTML = slice.length
    ? slice
        .map(
          (item) => `
          <article class="space-y-1">
            <div class="flex items-center gap-2 font-mono text-xs text-neutral-500">
              <span>${escapeHtml(item.domain)}</span>
              <span>·</span>
              <span class="uppercase">${escapeHtml(item.category)}</span>
              <span>·</span>
              <span>${escapeHtml(item.updated)}</span>
            </div>
            <h2 class="text-lg font-semibold text-blue-700 hover:underline dark:text-blue-400">
              <a href="${escapeHtml(item.url)}"${targetAttr}>${escapeHtml(item.title)}</a>
            </h2>
            <p class="max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">${escapeHtml(item.snippet)}</p>
          </article>`,
        )
        .join('')
    : `<div class="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">No results matched <strong>${escapeHtml(query)}</strong>. Try a broader term like <code>css</code>, <code>runtime</code>, or <code>news</code>.</div>`;

  const paginationEl = document.getElementById('results-pagination');
  if (paginationEl && totalPages > 1) {
    paginationEl.innerHTML = Array.from({ length: totalPages }, (_, i) => i + 1)
      .map((p) => {
        const href = `results.html?q=${encodeURIComponent(query)}&tab=${encodeURIComponent(activeTab)}&page=${p}`;
        return `<a href="${href}" class="rounded-md border px-3 py-1.5 text-xs font-medium ${
          p === safePage ? 'border-blue-600 bg-blue-600 text-white' : 'border-neutral-300 hover:bg-neutral-100'
        }">${p}</a>`;
      })
      .join('');
  }
}

function initSettingsPage() {
  const form = document.getElementById('settings-form');
  if (!form) return;
  const settings = getSettings();

  form.elements.theme.value = settings.theme;
  form.elements.resultsPerPage.value = String(settings.resultsPerPage);
  form.elements.safeSearch.checked = Boolean(settings.safeSearch);
  form.elements.openInNewTab.checked = Boolean(settings.openInNewTab);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const next = {
      theme: form.elements.theme.value,
      resultsPerPage: Number(form.elements.resultsPerPage.value),
      safeSearch: form.elements.safeSearch.checked,
      openInNewTab: form.elements.openInNewTab.checked,
    };
    saveSettings(next);
    applyTheme(next.theme);
    const toast = document.getElementById('settings-saved');
    if (toast) {
      toast.classList.remove('hidden');
      window.setTimeout(() => toast.classList.add('hidden'), 2000);
    }
  });

  document.getElementById('clear-history-btn')?.addEventListener('click', () => {
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore storage errors.
    }
    const toast = document.getElementById('history-cleared');
    if (toast) toast.classList.remove('hidden');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(getSettings().theme);
  initThemeToggle();
  initKeyboardShortcut();
  initResultsPage();
  initSettingsPage();
});
