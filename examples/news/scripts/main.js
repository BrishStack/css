const THEME_KEY = 'meridian_theme_v1';
const SAVED_KEY = 'meridian_saved_v1';

const ARTICLES = [
  {
    id: 'europe-rail-expansion',
    category: 'World',
    kicker: 'World · Infrastructure',
    title: 'Night trains return across central Europe as regional rail demand hits a decade high',
    deck: 'New cross-border sleeper routes and unified ticketing are pulling short-haul flyers back onto the tracks.',
    author: 'Elena Novak',
    authorBio: 'Senior European Correspondent covering transport, energy, and urban policy from Vienna.',
    date: 'December 19, 2026',
    readTime: '6 min read',
    tags: ['Rail', 'Europe', 'Transit', 'Climate'],
    body: [
      'Across Vienna, Zurich, Prague, and Milan, overnight platforms that sat quiet ten years ago are bustling again. Operators report load factors above 88% on newly introduced sleeper corridors, driven by business travelers and families alike.',
      'The rebound did not happen overnight. National rail companies spent five years harmonizing signaling standards, simplifying cross-border fare tables, and investing in quieter, modular sleeping cars designed for privacy.',
      '“When a single ticket lets you board at dinner and wake up downtown, rail stops feeling like a compromise,” said Henrik Lind, director of European passenger policy.',
      'Analysts expect at least eight additional routes to open over the next eighteen months, alongside expanded rolling-stock orders financed by green infrastructure bonds.',
    ],
    pullQuote:
      '“When a single ticket lets you board at dinner and wake up downtown, rail stops feeling like a compromise.”',
  },
  {
    id: 'local-first-software',
    category: 'Technology',
    kicker: 'Technology · Software',
    title: 'Why engineering teams are rediscovering fast, zero-dependency web architectures',
    deck: 'Tired of spiraling bundle sizes and brittle build pipelines, startups are shipping leaner HTML and CSS.',
    author: 'Marcus Grant',
    authorBio: 'Technology Editor writing about web standards, developer tooling, and software craft.',
    date: 'December 18, 2026',
    readTime: '5 min read',
    tags: ['Web', 'Performance', 'Tooling'],
    body: [
      'For over a decade, frontend teams added layers of abstraction to manage complexity. Now many are measuring the hidden cost of those choices: slower cold loads, fragile upgrades, and bloated mobile bundles.',
      'A growing wave of product teams is returning to server-rendered pages paired with flat, cacheable stylesheets and small, targeted JavaScript modules.',
      'The payoff shows up quickly in Core Web Vitals, accessibility audits, and engineering velocity during onboarding.',
    ],
    pullQuote: '“Shipping 12 KB of flat CSS beats spending two sprints debugging a bundler upgrade.”',
  },
  {
    id: 'grid-battery-boom',
    category: 'Climate',
    kicker: 'Climate · Energy',
    title: 'Utility-scale batteries cut evening peak prices in three major power markets',
    deck: 'Falling lithium-iron-phosphate costs have accelerated grid storage deployments ahead of 2028 forecasts.',
    author: 'Sadia Rahman',
    authorBio: 'Climate and Energy Reporter based in London.',
    date: 'December 18, 2026',
    readTime: '4 min read',
    tags: ['Energy', 'Grid', 'Batteries'],
    body: [
      'Grid operators in California, Texas, and the UK say record battery additions shaved up to 18% off wholesale price spikes during evening demand peaks this quarter.',
      'Unlike gas peaker plants that require long permitting cycles, containerized storage blocks can be installed adjacent to existing substations in months.',
      'Industry researchers note that the next bottleneck is grid interconnection queues rather than cell manufacturing capacity.',
    ],
    pullQuote: '“Storage has moved from pilot projects to the backbone of evening reliability.”',
  },
  {
    id: 'independent-bookshops',
    category: 'Culture',
    kicker: 'Culture · Books',
    title: 'Neighborhood bookshops thrive by turning into late-night community rooms',
    deck: 'Reading clubs, small press launches, and quiet café hours are lifting foot traffic across mid-sized cities.',
    author: 'Claire Sato',
    authorBio: 'Culture Columnist covering books, architecture, and civic spaces.',
    date: 'December 17, 2026',
    readTime: '5 min read',
    tags: ['Books', 'Cities', 'Community'],
    body: [
      'Independent bookshops are leaning into what algorithms cannot replicate: warm lighting, unhurried curation, and live conversations with neighbors.',
      'Shops that extended Friday and Saturday hours report a steady rise in younger readers seeking offline gathering places.',
    ],
    pullQuote: '“A good bookstore sells discovery, not just inventory.”',
  },
  {
    id: 'supply-chain-reshoring',
    category: 'Business',
    kicker: 'Business · Economy',
    title: 'Mid-sized manufacturers balance regional hubs with disciplined inventory buffers',
    deck: 'Operations chiefs say resilience now carries equal weight to unit cost in annual supplier reviews.',
    author: 'David Okoro',
    authorBio: 'Business & Industry Correspondent covering global trade and manufacturing.',
    date: 'December 16, 2026',
    readTime: '4 min read',
    tags: ['Trade', 'Operations', 'Economy'],
    body: [
      'Rather than abandoning global suppliers, many industrial firms are adopting a dual-sourcing strategy that pairs lower-cost international lines with regional assembly partners.',
      'CFOs report that modestly higher baseline costs are easily offset when port delays or weather disruptions strike.',
    ],
    pullQuote: '“Resilience has moved from a contingency line item to a board-level metric.”',
  },
  {
    id: 'case-for-slow-news',
    category: 'Opinion',
    kicker: 'Opinion · Editorial',
    title: 'The case for publishing fewer, better-verified stories every day',
    deck: 'Constant alerts exhaust readers. Depth, context, and transparent corrections are what earn lasting trust.',
    author: 'Editorial Board',
    authorBio: 'The Meridian Editorial Board meets weekly to debate journalism standards and public policy.',
    date: 'December 15, 2026',
    readTime: '3 min read',
    tags: ['Journalism', 'Media', 'Editorial'],
    body: [
      'The modern news feed rewards speed and outrage. Yet readers consistently tell us they value clarity over volume.',
      'At The Meridian, our commitment remains simple: verify twice, cite sources plainly, and admit mistakes prominently.',
    ],
    pullQuote: '“Readers do not need every rumor first; they need the truth clearly.”',
  },
];

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getSaved() {
  try {
    return new Set(JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

function setSaved(set) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage errors.
  }
}

function initTheme() {
  const saved = (() => {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  })();
  const apply = (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
    });
  };
  apply(saved === 'dark' || saved === 'light' ? saved : 'light');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors.
      }
      apply(next);
    });
  });
}

function initArticlePage() {
  const root = document.getElementById('article-reader');
  if (!root) return;
  const id = new URLSearchParams(window.location.search).get('id');
  const article = ARTICLES.find((a) => a.id === id) ?? ARTICLES[0];

  document.title = `${article.title} — The Meridian`;
  const saved = getSaved();
  const isSaved = saved.has(article.id);

  root.innerHTML = `
    <div class="news-kicker">${escapeHtml(article.kicker)}</div>
    <h1 class="mt-2 font-serif text-4xl font-bold leading-tight md:text-5xl">${escapeHtml(article.title)}</h1>
    <p class="mt-4 text-lg text-news-muted">${escapeHtml(article.deck)}</p>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-news py-3 text-sm">
      <div>
        <span class="font-semibold">By ${escapeHtml(article.author)}</span>
        <span class="text-news-muted"> · ${escapeHtml(article.date)} · ${escapeHtml(article.readTime)}</span>
      </div>
      <div class="flex gap-2">
        <button id="bookmark-article-btn" type="button" class="news-btn-outline">${isSaved ? 'Saved' : 'Save story'}</button>
        <button id="copy-link-btn" type="button" class="news-btn-outline">Copy link</button>
      </div>
    </div>
    <div class="mt-8 space-y-5 font-serif text-lg leading-relaxed">
      ${article.body
        .map((p, i) => {
          const quote =
            i === 1 ? `<blockquote class="news-pullquote">${escapeHtml(article.pullQuote)}</blockquote>` : '';
          return `<p>${escapeHtml(p)}</p>${quote}`;
        })
        .join('')}
    </div>
    <div class="mt-8 flex flex-wrap gap-2">
      ${article.tags.map((t) => `<span class="border border-news px-2.5 py-1 text-xs font-medium">${escapeHtml(t)}</span>`).join('')}
    </div>
    <div class="news-card mt-8">
      <div class="news-kicker">About the author</div>
      <div class="mt-1 font-semibold">${escapeHtml(article.author)}</div>
      <p class="mt-1 text-sm text-news-muted">${escapeHtml(article.authorBio)}</p>
    </div>`;

  document.getElementById('bookmark-article-btn')?.addEventListener('click', (e) => {
    const set = getSaved();
    if (set.has(article.id)) {
      set.delete(article.id);
      e.currentTarget.textContent = 'Save story';
    } else {
      set.add(article.id);
      e.currentTarget.textContent = 'Saved';
    }
    setSaved(set);
  });

  document.getElementById('copy-link-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(window.location.href);
      btn.textContent = 'Link copied';
    } catch {
      btn.textContent = 'Copied';
    }
    window.setTimeout(() => {
      btn.textContent = 'Copy link';
    }, 1600);
  });

  const relatedEl = document.getElementById('related-articles');
  if (relatedEl) {
    relatedEl.innerHTML = ARTICLES.filter((a) => a.id !== article.id)
      .slice(0, 3)
      .map(
        (a) => `
        <a href="article.html?id=${encodeURIComponent(a.id)}" class="news-card news-card-link block">
          <div class="news-kicker">${escapeHtml(a.category)}</div>
          <h3 class="mt-1 font-serif text-lg font-bold leading-snug">${escapeHtml(a.title)}</h3>
          <p class="mt-2 text-xs text-news-muted">${escapeHtml(a.date)} · ${escapeHtml(a.readTime)}</p>
        </a>`,
      )
      .join('');
  }
}

function initSectionPage() {
  const listEl = document.getElementById('section-list');
  const titleEl = document.getElementById('section-title');
  if (!listEl) return;

  const categories = ['All', 'World', 'Technology', 'Business', 'Climate', 'Culture', 'Opinion'];
  let active = new URLSearchParams(window.location.search).get('cat') || 'All';

  const filterBar = document.getElementById('section-filters');
  const render = () => {
    if (titleEl) titleEl.textContent = active === 'All' ? 'All Sections' : active;
    if (filterBar) {
      filterBar.innerHTML = categories
        .map(
          (cat) => `
          <button type="button" class="${cat === active ? 'news-btn' : 'news-btn-outline'}" data-cat-btn="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`,
        )
        .join('');
      filterBar.querySelectorAll('[data-cat-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          active = btn.getAttribute('data-cat-btn');
          render();
        });
      });
    }

    const filtered = ARTICLES.filter((a) => active === 'All' || a.category.toLowerCase() === active.toLowerCase());
    listEl.innerHTML = filtered
      .map(
        (a) => `
        <article class="border-b border-news py-5">
          <div class="news-kicker">${escapeHtml(a.kicker)}</div>
          <h2 class="mt-1 font-serif text-2xl font-bold leading-snug">
            <a href="article.html?id=${encodeURIComponent(a.id)}" class="hover:underline">${escapeHtml(a.title)}</a>
          </h2>
          <p class="mt-2 text-sm text-news-muted">${escapeHtml(a.deck)}</p>
          <div class="mt-2 text-xs text-news-muted">By ${escapeHtml(a.author)} · ${escapeHtml(a.date)} · ${escapeHtml(a.readTime)}</div>
        </article>`,
      )
      .join('');
  };

  render();
}

function initNewsletterForms() {
  document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = form.querySelector('[data-form-status]');
      const email = form.elements.email.value.trim();
      if (!email?.includes('@')) return;
      if (status) {
        status.textContent = `Subscribed ${email} to the morning briefing.`;
        status.classList.remove('hidden');
      }
      form.reset();
    });
  });
}

function initSubscribePage() {
  const buttons = document.querySelectorAll('[data-plan-billing]');
  const priceEl = document.getElementById('digital-price');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-plan-billing');
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('news-btn', active);
        b.classList.toggle('news-btn-outline', !active);
      });
      if (priceEl) {
        priceEl.textContent = mode === 'annual' ? '$8/mo' : '$12/mo';
      }
    });
  });
}

function initActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  const cat = new URLSearchParams(window.location.search).get('cat');
  document.querySelectorAll('[data-news-nav] a[href]').forEach((link) => {
    const href = link.getAttribute('href') ?? '';
    const isMatch =
      (path === 'index.html' && href === 'index.html') ||
      (path === 'opinion.html' && href === 'opinion.html') ||
      (path === 'subscribe.html' && href === 'subscribe.html') ||
      (path === 'section.html' && cat && href === `section.html?cat=${cat}`);
    link.classList.toggle('news-nav-link-active', Boolean(isMatch));
    if (isMatch) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initActiveNav();
  initArticlePage();
  initSectionPage();
  initNewsletterForms();
  initSubscribePage();
});
