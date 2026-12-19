import { startRuntime } from '/@brishstack/css/runtime.js';

startRuntime({
  css: '@import "@brishstack/css";\n@custom-variant dark (&:where(.dark, .dark *));',
});
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    document.documentElement.classList.add('bs-ready');
  });
});

const STORAGE_KEYS = {
  upvotes: 'indie_index_upvotes',
  submitted: 'indie_index_submitted',
  theme: 'indie_index_theme',
};

const CATEGORIES = [
  {
    name: 'Design',
    description: 'Color tools, vector editors, icon packs, and typography utilities crafted for clean interfaces.',
    color: 'bg-pink-100 text-pink-800 dark:bg-pink-950/60 dark:text-pink-300',
    iconBg: 'bg-pink-600 text-white',
    glyph: 'D',
  },
  {
    name: 'Developer Tools',
    description: 'Lightweight CLIs, CSS engines, edge runtimes, and API clients with zero unnecessary bloat.',
    color: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    iconBg: 'bg-sky-600 text-white',
    glyph: 'Dev',
  },
  {
    name: 'Productivity',
    description: 'Calm task managers, keyboard-first launchers, and focus timers that respect your attention.',
    color: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    iconBg: 'bg-amber-600 text-white',
    glyph: 'P',
  },
  {
    name: 'Analytics',
    description: 'Privacy-friendly traffic metrics, uptime monitors, and event pipelines without cookie banners.',
    color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
    iconBg: 'bg-purple-600 text-white',
    glyph: 'A',
  },
  {
    name: 'Writing',
    description: 'Distraction-free editors, newsletter studios, and static publishing tools for essays and docs.',
    color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    iconBg: 'bg-emerald-600 text-white',
    glyph: 'W',
  },
  {
    name: 'Marketing',
    description: 'Simple landing page builders, changelog widgets, and honest email tools for small teams.',
    color: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
    iconBg: 'bg-orange-600 text-white',
    glyph: 'M',
  },
  {
    name: 'AI & Automation',
    description: 'Local-first assistants, workflow triggers, and focused helpers built around predictable output.',
    color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300',
    iconBg: 'bg-indigo-600 text-white',
    glyph: 'AI',
  },
  {
    name: 'Open Source',
    description: 'MIT and Apache licensed software you can inspect, self-host, and fork without lock-in.',
    color: 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300',
    iconBg: 'bg-teal-600 text-white',
    glyph: 'OS',
  },
];

const SEED_TOOLS = [
  {
    id: 'brishstack-css',
    name: '@brishstack/css',
    tagline: 'Zero-dependency utility CSS engine with a safe browser runtime.',
    description:
      'A modern utility-first CSS engine built from scratch with zero runtime dependencies. Ship static CSS via CLI or Vite, or drop in the safe no-build runtime powered by adoptedStyleSheets.',
    category: 'Developer Tools',
    pricing: 'Free',
    platform: 'Web / Node.js',
    website: 'https://brishstack.dev/css',
    founded: '2025',
    tags: ['css', 'styling', 'zero-deps', 'runtime'],
    upvotes: 342,
    alternatives: ['kestrel-edge', 'glyph-icons', 'schema-desk'],
    features: [
      'Full utility vocabulary with deterministic CSS output',
      'Safe browser runtime with URL allow-list off by default',
      'Scoped @theme design tokens and custom variants',
      'Built-in class merging helper for component libraries',
    ],
    color: 'bg-emerald-600 text-white',
  },
  {
    id: 'brishstack-js',
    name: '@brishstack/js',
    tagline: 'Fine-grained reactive UI primitives without a virtual DOM.',
    description:
      'A tiny reactive library centered on signals, derived values, and direct DOM updates. Designed for fast startup, predictable memory usage, and straightforward debugging.',
    category: 'Open Source',
    pricing: 'Free',
    platform: 'Web / ES Modules',
    website: 'https://brishstack.dev/js',
    founded: '2025',
    tags: ['signals', 'reactive', 'open-source', 'ui'],
    upvotes: 289,
    alternatives: ['brishstack-css', 'sqlite-studio', 'gitbeam'],
    features: [
      'Zero virtual DOM diffing overhead',
      'TypeScript-first signal and effect APIs',
      'Clean interop with standard Web Components',
      'Works directly from native ES modules',
    ],
    color: 'bg-blue-600 text-white',
  },
  {
    id: 'pulse-analytics',
    name: 'Pulse Analytics',
    tagline: 'Privacy-first web metrics with zero cookie banners.',
    description:
      'Lightweight site analytics in a 1.4 KB script. Track pageviews, referrers, campaigns, and custom goals in one clean dashboard without collecting personal data or selling visitor profiles.',
    category: 'Analytics',
    pricing: 'Freemium',
    platform: 'Web / Self-hosted',
    website: 'https://pulseanalytics.example',
    founded: '2023',
    tags: ['privacy', 'metrics', 'gdpr', 'dashboard'],
    upvotes: 264,
    alternatives: ['beacon-uptime', 'funnel-lite', 'ledger-metrics'],
    features: [
      'Cookie-free aggregate visitor counts',
      'Public shareable stats links for indie makers',
      'CSV export and simple JSON API',
      'Real-time referrer and UTM campaign breakdown',
    ],
    color: 'bg-purple-600 text-white',
  },
  {
    id: 'field-notes',
    name: 'Field Notes',
    tagline: 'Fast, calm publishing studio for long-form essays.',
    description:
      'Write in clean Markdown, preview live typography, and publish fast static blogs with built-in RSS, dark mode, and automatic Open Graph cards. No theme store clutter or plugin updates.',
    category: 'Writing',
    pricing: 'Paid',
    platform: 'Web / macOS',
    website: 'https://fieldnotes.example',
    founded: '2024',
    tags: ['markdown', 'blogging', 'essays', 'rss'],
    upvotes: 218,
    alternatives: ['quill-docs', 'inkwell-mail', 'brishstack-css'],
    features: [
      'Distraction-free Markdown editor with keyboard shortcuts',
      'Instant static HTML export and RSS/Atom feeds',
      'Custom domains with automatic TLS',
      'Built-in footnote and citation formatting',
    ],
    color: 'bg-amber-600 text-white',
  },
  {
    id: 'kestrel-edge',
    name: 'Kestrel',
    tagline: 'Single-command edge deployments for TypeScript services.',
    description:
      'Deploy lightweight HTTP handlers and static sites to 30+ edge regions in under two seconds. Kestrel keeps logs, environment secrets, and instant rollbacks in one uncluttered terminal workflow.',
    category: 'Developer Tools',
    pricing: 'Freemium',
    platform: 'CLI / Web',
    website: 'https://kestrel.example',
    founded: '2024',
    tags: ['edge', 'hosting', 'typescript', 'cli'],
    upvotes: 247,
    alternatives: ['brishstack-css', 'beacon-uptime', 'schema-desk'],
    features: [
      'Zero-config TypeScript and static site builds',
      'Atomic rollbacks to any previous deployment',
      'Streaming request logs with latency percentiles',
      'Branch preview URLs for every pull request',
    ],
    color: 'bg-sky-600 text-white',
  },
  {
    id: 'palette-box',
    name: 'Palette Box',
    tagline: 'OKLCH color scale generator with live WCAG contrast checks.',
    description:
      'Build perceptually uniform color ramps for design systems in seconds. Check light and dark mode contrast pairs simultaneously and export straight to CSS custom properties or JSON tokens.',
    category: 'Design',
    pricing: 'Free',
    platform: 'Web',
    website: 'https://palettebox.example',
    founded: '2024',
    tags: ['color', 'oklch', 'accessibility', 'tokens'],
    upvotes: 311,
    alternatives: ['glyph-icons', 'typeframe', 'brishstack-css'],
    features: [
      'Perceptually balanced OKLCH lightness ramps',
      'Side-by-side AA and AAA contrast matrix',
      'One-click export to CSS variables and JSON',
      'Colorblindness simulation overlay',
    ],
    color: 'bg-pink-600 text-white',
  },
  {
    id: 'glyph-icons',
    name: 'Glyph Craft',
    tagline: 'Hand-tuned 24px vector icons with crisp 1.5px strokes.',
    description:
      'A cohesive library of 1,400+ open-source SVG icons designed on a strict optical grid. Copy inline SVG markup, tweak stroke weights, or import only the icons you use.',
    category: 'Design',
    pricing: 'Free',
    platform: 'Web / Figma',
    website: 'https://glyphcraft.example',
    founded: '2022',
    tags: ['icons', 'svg', 'ui', 'figma'],
    upvotes: 276,
    alternatives: ['palette-box', 'typeframe', 'looma-store'],
    features: [
      '1,400+ consistent vector icons in outline and solid styles',
      'Instant keyword search with keyboard navigation',
      'Copy raw SVG or React/Web Component snippets',
      'MIT licensed for commercial and personal projects',
    ],
    color: 'bg-rose-600 text-white',
  },
  {
    id: 'typeframe',
    name: 'Typeframe',
    tagline: 'Modular typography scale and pairing sandbox.',
    description:
      'Test fluid clamp() headings, line heights, and font pairings on realistic editorial layouts before writing a single line of CSS.',
    category: 'Design',
    pricing: 'Freemium',
    platform: 'Web',
    website: 'https://typeframe.example',
    founded: '2025',
    tags: ['typography', 'css', 'clamp', 'fonts'],
    upvotes: 158,
    alternatives: ['palette-box', 'glyph-icons', 'field-notes'],
    features: [
      'Generates ready-to-paste CSS clamp() fluid scales',
      'Real-time reading measure and line-height guides',
      'Shareable specimen URLs for client reviews',
      'Exports clean custom property definitions',
    ],
    color: 'bg-fuchsia-600 text-white',
  },
  {
    id: 'daybook',
    name: 'Daybook',
    tagline: 'Keyboard-first daily planner and calm time blocker.',
    description:
      'Plan your day in three minutes with a focused timeline, recurring habits, and local-first Markdown notes. Syncs across devices with end-to-end encryption.',
    category: 'Productivity',
    pricing: 'Paid',
    platform: 'macOS / iOS / Web',
    website: 'https://daybook.example',
    founded: '2023',
    tags: ['calendar', 'tasks', 'focus', 'local-first'],
    upvotes: 193,
    alternatives: ['focus-bell', 'quickclip', 'field-notes'],
    features: [
      'Command palette for instant task creation',
      'Drag-and-drop time blocks with buffer reminders',
      'Offline-first storage with encrypted sync',
      'Weekly review summary of completed priorities',
    ],
    color: 'bg-amber-500 text-white',
  },
  {
    id: 'focus-bell',
    name: 'Focus Bell',
    tagline: 'Menu-bar Pomodoro timer with ambient soundscapes.',
    description:
      'A tiny native timer that stays out of your way until it is time to step back. Includes gentle acoustic chimes, session streaks, and optional Do Not Disturb sync.',
    category: 'Productivity',
    pricing: 'Free',
    platform: 'macOS / Windows',
    website: 'https://focusbell.example',
    founded: '2024',
    tags: ['timer', 'pomodoro', 'focus', 'desktop'],
    upvotes: 141,
    alternatives: ['daybook', 'quickclip', 'quill-docs'],
    features: [
      'Customizable focus and break intervals',
      'Zero account required and zero telemetry',
      'Global hotkey to pause or start a sprint',
      'Minimal menu bar countdown display',
    ],
    color: 'bg-yellow-600 text-white',
  },
  {
    id: 'quickclip',
    name: 'QuickClip',
    tagline: 'Instant clipboard history and snippet expander.',
    description:
      'Search everything you copied over the last 90 days in milliseconds. Pin reusable snippets, strip rich formatting automatically, and keep sensitive fields excluded.',
    category: 'Productivity',
    pricing: 'Freemium',
    platform: 'macOS / Linux',
    website: 'https://quickclip.example',
    founded: '2022',
    tags: ['clipboard', 'snippets', 'shortcuts', 'utility'],
    upvotes: 175,
    alternatives: ['daybook', 'focus-bell', 'local-prompt'],
    features: [
      'Fuzzy search over text, code, and links',
      'Smart paste-as-plain-text shortcut',
      'Ignores password managers automatically',
      'Lightweight native footprint under 15 MB RAM',
    ],
    color: 'bg-lime-600 text-white',
  },
  {
    id: 'beacon-uptime',
    name: 'Beacon Uptime',
    tagline: 'Simple uptime checks and public status pages.',
    description:
      'Monitor HTTP endpoints, SSL expiry, and cron jobs every 60 seconds from global probes. Notify your team via email, webhook, or Slack the moment something slows down.',
    category: 'Analytics',
    pricing: 'Freemium',
    platform: 'Web / API',
    website: 'https://beaconuptime.example',
    founded: '2023',
    tags: ['uptime', 'monitoring', 'status-page', 'alerts'],
    upvotes: 204,
    alternatives: ['pulse-analytics', 'kestrel-edge', 'funnel-lite'],
    features: [
      '1-minute HTTP and keyword checks',
      'Custom-domain status pages with incident updates',
      'Automated SSL certificate expiration alerts',
      'Webhook integrations with HMAC verification',
    ],
    color: 'bg-violet-600 text-white',
  },
  {
    id: 'quill-docs',
    name: 'Quill Docs',
    tagline: 'Versioned product documentation straight from Git.',
    description:
      'Turn a folder of Markdown files into a searchable, accessible documentation site with automatic table of contents, callouts, and instant client-side search.',
    category: 'Writing',
    pricing: 'Free',
    platform: 'Web / CLI',
    website: 'https://quilldocs.example',
    founded: '2024',
    tags: ['docs', 'markdown', 'git', 'search'],
    upvotes: 187,
    alternatives: ['field-notes', 'brishstack-css', 'gitbeam'],
    features: [
      'Zero-config sidebar generation from directory layout',
      'Built-in full-text search index under 20 KB',
      'Light and dark code highlighting themes',
      'Edit-this-page links directly to GitHub or GitLab',
    ],
    color: 'bg-emerald-700 text-white',
  },
  {
    id: 'looma-notes',
    name: 'ReleaseLog',
    tagline: 'Beautiful changelogs that keep users in the loop.',
    description:
      'Publish weekly product updates, embed a subtle "What is New" badge in your app, and collect quick emoji feedback without building a whole notification backend.',
    category: 'Marketing',
    pricing: 'Freemium',
    platform: 'Web / Embed',
    website: 'https://releaselog.example',
    founded: '2024',
    tags: ['changelog', 'product', 'launch', 'widget'],
    upvotes: 162,
    alternatives: ['inkwell-mail', 'pulse-analytics', 'field-notes'],
    features: [
      'Lightweight 2 KB embeddable updates drawer',
      'Markdown editor with image and video uploads',
      'Email digest sent automatically to subscribers',
      'Category tags for features, fixes, and improvements',
    ],
    color: 'bg-orange-600 text-white',
  },
  {
    id: 'inkwell-mail',
    name: 'Inkwell Mail',
    tagline: 'Plain-text newsletters and transactional email for makers.',
    description:
      'Write newsletters that feel like real emails from a human. High deliverability, simple subscriber tagging, and predictable flat pricing as your list grows.',
    category: 'Marketing',
    pricing: 'Paid',
    platform: 'Web / API',
    website: 'https://inkwellmail.example',
    founded: '2023',
    tags: ['newsletter', 'email', 'marketing', 'api'],
    upvotes: 179,
    alternatives: ['looma-notes', 'field-notes', 'pulse-analytics'],
    features: [
      'Clean single-column templates with high inbox placement',
      'Simple REST API for welcome and receipt emails',
      'One-click list import and unsubscribe handling',
      'Transparent bounce and open-rate summaries',
    ],
    color: 'bg-red-600 text-white',
  },
  {
    id: 'local-prompt',
    name: 'LocalPrompt',
    tagline: 'Private desktop workbench for local and API models.',
    description:
      'Compare prompts side-by-side, organize reusable system instructions, and run local models offline without sending proprietary notes to third-party history logs.',
    category: 'AI & Automation',
    pricing: 'Paid',
    platform: 'macOS / Windows / Linux',
    website: 'https://localprompt.example',
    founded: '2025',
    tags: ['ai', 'local-first', 'prompts', 'privacy'],
    upvotes: 233,
    alternatives: ['flowhook', 'quickclip', 'schema-desk'],
    features: [
      'Unified UI for Ollama, llama.cpp, and BYOK APIs',
      'Side-by-side model output comparison',
      'Git-friendly plain JSON prompt library',
      'Strict local storage with zero telemetry',
    ],
    color: 'bg-indigo-600 text-white',
  },
  {
    id: 'flowhook',
    name: 'FlowHook',
    tagline: 'Deterministic webhook automation without dragging 40 boxes.',
    description:
      'Connect forms, Stripe events, GitHub pushes, and Slack alerts using tiny sandboxed JavaScript snippets with built-in retries, payload inspection, and replay.',
    category: 'AI & Automation',
    pricing: 'Freemium',
    platform: 'Web / Self-hosted',
    website: 'https://flowhook.example',
    founded: '2024',
    tags: ['automation', 'webhooks', 'workflows', 'api'],
    upvotes: 196,
    alternatives: ['local-prompt', 'kestrel-edge', 'beacon-uptime'],
    features: [
      'Full request payload inspector and one-click replay',
      'Automatic exponential backoff for failing destinations',
      'Built-in rate limiting and secret signing helpers',
      'Optional AI step to summarize or classify payloads',
    ],
    color: 'bg-indigo-700 text-white',
  },
  {
    id: 'sqlite-studio',
    name: 'PocketDB',
    tagline: 'Fast open-source SQLite browser and migration helper.',
    description:
      'Inspect local SQLite and libSQL databases with instant table filtering, inline editing, visual schema diffs, and export to clean SQL migration files.',
    category: 'Open Source',
    pricing: 'Free',
    platform: 'macOS / Windows / Linux',
    website: 'https://pocketdb.example',
    founded: '2023',
    tags: ['sqlite', 'database', 'open-source', 'sql'],
    upvotes: 254,
    alternatives: ['brishstack-js', 'schema-desk', 'gitbeam'],
    features: [
      'Handles multi-gigabyte SQLite files smoothly',
      'Visual diffing between staging and local schemas',
      'Keyboard-driven SQL editor with autocomplete',
      'Apache-2.0 licensed and fully offline',
    ],
    color: 'bg-teal-600 text-white',
  },
  {
    id: 'gitbeam',
    name: 'GitBeam',
    tagline: 'Minimal self-hosted Git forge in a single binary.',
    description:
      'Host private repositories, code reviews, and CI status checks on a $5 VPS. Written with low memory overhead and fast server-rendered HTML.',
    category: 'Open Source',
    pricing: 'Free',
    platform: 'Linux / Docker',
    website: 'https://gitbeam.example',
    founded: '2024',
    tags: ['git', 'self-hosted', 'open-source', 'code-review'],
    upvotes: 221,
    alternatives: ['sqlite-studio', 'brishstack-js', 'kestrel-edge'],
    features: [
      'Single static binary under 25 MB',
      'Lightweight pull requests and inline diff comments',
      'SSH key management and fine-grained repo tokens',
      'Built-in SQLite backup command',
    ],
    color: 'bg-cyan-700 text-white',
  },
  {
    id: 'schema-desk',
    name: 'SchemaDesk',
    tagline: 'Interactive API explorer that runs right in your browser.',
    description:
      'Drop in an OpenAPI 3.1 file and get a crisp request builder, curl generator, and response diff viewer with zero account creation.',
    category: 'Developer Tools',
    pricing: 'Free',
    platform: 'Web',
    website: 'https://schemadesk.example',
    founded: '2025',
    tags: ['openapi', 'api', 'rest', 'testing'],
    upvotes: 149,
    alternatives: ['kestrel-edge', 'brishstack-css', 'sqlite-studio'],
    features: [
      'Instant OpenAPI 3.0 and 3.1 parsing in browser memory',
      'Generates curl, fetch, and Python snippets',
      'Saves environment variables strictly in localStorage',
      'Zero cloud sync required',
    ],
    color: 'bg-slate-700 text-white',
  },
];

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return '#';
  try {
    const parsed = new URL(value, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes.
  }
}

function getUpvotedSet() {
  const arr = readJson(STORAGE_KEYS.upvotes, []);
  return new Set(Array.isArray(arr) ? arr : []);
}

function saveUpvotedSet(set) {
  writeJson(STORAGE_KEYS.upvotes, [...set]);
}

function getSubmittedTools() {
  const arr = readJson(STORAGE_KEYS.submitted, []);
  return Array.isArray(arr) ? arr : [];
}

function getAllTools() {
  return [...getSubmittedTools(), ...SEED_TOOLS];
}

function getCategoryMeta(name) {
  return (
    CATEGORIES.find((cat) => cat.name === name) ?? {
      name,
      description: 'Independent software curated by the community.',
      color: 'bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
      iconBg: 'bg-neutral-700 text-white',
      glyph: name.slice(0, 2).toUpperCase(),
    }
  );
}

function getPricingClass(pricing) {
  if (pricing === 'Free') {
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (pricing === 'Freemium') {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300';
  }
  return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300';
}

function getMonogram(name) {
  const cleaned = String(name ?? '')
    .replace(/^@/, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (parts[0] ?? 'II').slice(0, 2).toUpperCase();
}

function getEffectiveUpvotes(tool, upvotedSet) {
  return (Number(tool.upvotes) || 0) + (upvotedSet.has(tool.id) ? 1 : 0);
}

function toggleUpvote(toolId) {
  const upvoted = getUpvotedSet();
  if (upvoted.has(toolId)) {
    upvoted.delete(toolId);
  } else {
    upvoted.add(toolId);
  }
  saveUpvotedSet(upvoted);
  return upvoted;
}

function applyTheme(mode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = mode === 'dark' || (mode === 'system' && prefersDark);
  root.classList.toggle('dark', shouldBeDark);
  root.dataset.theme = mode;
}

function getSavedTheme() {
  const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  return 'system';
}

function updateThemeButton(btn) {
  if (!btn) return;
  const isDark = document.documentElement.classList.contains('dark');
  btn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  btn.setAttribute('aria-pressed', String(isDark));
  btn.innerHTML = isDark
    ? '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>'
    : '<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"></path></svg>';
}

function initSharedChrome() {
  applyTheme(getSavedTheme());

  const themeBtn = document.getElementById('theme-toggle');
  updateThemeButton(themeBtn);
  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    window.localStorage.setItem(STORAGE_KEYS.theme, next);
    applyTheme(next);
    updateThemeButton(themeBtn);
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getSavedTheme() === 'system') {
      applyTheme('system');
      updateThemeButton(themeBtn);
    }
  });

  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  mobileBtn?.addEventListener('click', () => {
    const expanded = mobileBtn.getAttribute('aria-expanded') === 'true';
    mobileBtn.setAttribute('aria-expanded', String(!expanded));
    mobileNav?.classList.toggle('hidden', expanded);
  });

  const page = document.body.dataset.page;
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    if (link.dataset.navLink === page) {
      link.setAttribute('aria-current', 'page');
      link.classList.add('text-neutral-950', 'dark:text-white', 'bg-neutral-100', 'dark:bg-neutral-800');
      link.classList.remove('text-neutral-600', 'dark:text-neutral-400');
    }
  });
}

function renderToolCard(tool, upvotedSet) {
  const isUpvoted = upvotedSet.has(tool.id);
  const count = getEffectiveUpvotes(tool, upvotedSet);
  const catMeta = getCategoryMeta(tool.category);
  const pricingClass = getPricingClass(tool.pricing);
  const monogram = getMonogram(tool.name);
  const tagsHtml = (tool.tags ?? [])
    .slice(0, 3)
    .map(
      (tag) =>
        `<span class="rounded-md bg-neutral-100 px-2 py-0.5 font-mono text-[11px] text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">#${escapeHtml(tag)}</span>`,
    )
    .join('');

  return `
    <article class="group flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:border-neutral-300 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
      <div class="flex items-start justify-between gap-3">
        <a href="tool.html?id=${encodeURIComponent(tool.id)}" class="flex min-w-0 items-center gap-3 focus:outline-none">
          <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-xs ${escapeHtml(tool.color || catMeta.iconBg)}">
            ${escapeHtml(monogram)}
          </div>
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold tracking-tight text-neutral-900 group-hover:text-emerald-700 dark:text-neutral-100 dark:group-hover:text-emerald-400">
              ${escapeHtml(tool.name)}
            </h2>
            <p class="truncate text-xs text-neutral-500 dark:text-neutral-400">${escapeHtml(tool.platform || 'Web')}</p>
          </div>
        </a>
        <button
          type="button"
          data-upvote-btn="${escapeHtml(tool.id)}"
          aria-pressed="${isUpvoted}"
          aria-label="Upvote ${escapeHtml(tool.name)} (${count} upvotes)"
          class="flex shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            isUpvoted
              ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:border-neutral-600'
          }"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="${isUpvoted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m18 15-6-6-6 6"></path>
          </svg>
          <span class="tabular-nums">${count}</span>
        </button>
      </div>

      <p class="mt-3 flex-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
        ${escapeHtml(tool.tagline)}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-1.5">
        <span class="rounded-full px-2.5 py-0.5 text-xs font-medium ${catMeta.color}">
          ${escapeHtml(tool.category)}
        </span>
        <span class="rounded-full px-2.5 py-0.5 text-xs font-medium ${pricingClass}">
          ${escapeHtml(tool.pricing)}
        </span>
        ${tool.isSubmitted ? '<span class="rounded-full bg-neutral-900 px-2 py-0.5 text-[11px] font-medium text-white dark:bg-white dark:text-neutral-900">Community</span>' : ''}
      </div>

      <div class="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <div class="flex flex-wrap gap-1">${tagsHtml}</div>
        <a
          href="tool.html?id=${encodeURIComponent(tool.id)}"
          class="shrink-0 text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
        >
          Details →
        </a>
      </div>
    </article>
  `;
}

function initIndexPage() {
  const grid = document.getElementById('dir-grid');
  const searchInput = document.getElementById('dir-search');
  const pricingSelect = document.getElementById('pricing-filter');
  const sortSelect = document.getElementById('sort-select');
  const chipsContainer = document.getElementById('category-chips');
  const countLabel = document.getElementById('results-count');
  const emptyState = document.getElementById('empty-state');
  const clearBtn = document.getElementById('clear-filters');
  const totalBadge = document.getElementById('hero-total-count');

  const params = new URLSearchParams(window.location.search);
  let activeCategory = params.get('cat') || 'All';
  let searchQuery = params.get('q') || '';
  let pricingFilter = 'All';
  let sortMode = 'upvotes';

  if (searchInput && searchQuery) {
    searchInput.value = searchQuery;
  }

  function renderChips() {
    if (!chipsContainer) return;
    const allTools = getAllTools();
    const chipNames = ['All', ...CATEGORIES.map((c) => c.name)];
    chipsContainer.innerHTML = chipNames
      .map((name) => {
        const count = name === 'All' ? allTools.length : allTools.filter((t) => t.category === name).length;
        const active = activeCategory === name;
        return `
          <button
            type="button"
            data-cat-chip="${escapeHtml(name)}"
            aria-pressed="${active}"
            class="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              active
                ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700'
            }"
          >
            <span>${escapeHtml(name)}</span>
            <span class="rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
              active
                ? 'bg-white/20 text-white dark:bg-neutral-900/15 dark:text-neutral-900'
                : 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'
            }">${count}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderGrid() {
    const allTools = getAllTools();
    const upvoted = getUpvotedSet();
    if (totalBadge) {
      totalBadge.textContent = `${allTools.length} curated tools`;
    }

    const q = searchQuery.trim().toLowerCase();
    const filtered = allTools.filter((tool) => {
      if (activeCategory !== 'All' && tool.category !== activeCategory) return false;
      if (pricingFilter !== 'All' && tool.pricing !== pricingFilter) return false;
      if (!q) return true;
      const haystack = [tool.name, tool.tagline, tool.description, tool.category, tool.platform, ...(tool.tags ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    filtered.sort((a, b) => {
      if (sortMode === 'name') {
        return a.name.localeCompare(b.name);
      }
      if (sortMode === 'newest') {
        const yearDiff = (Number(b.founded) || 0) - (Number(a.founded) || 0);
        if (yearDiff !== 0) return yearDiff;
        if (a.isSubmitted && !b.isSubmitted) return -1;
        if (!a.isSubmitted && b.isSubmitted) return 1;
        return getEffectiveUpvotes(b, upvoted) - getEffectiveUpvotes(a, upvoted);
      }
      return getEffectiveUpvotes(b, upvoted) - getEffectiveUpvotes(a, upvoted);
    });

    if (countLabel) {
      const noun = filtered.length === 1 ? 'tool' : 'tools';
      const suffix = activeCategory !== 'All' ? ` in ${activeCategory}` : '';
      countLabel.textContent = `Showing ${filtered.length} ${noun}${suffix}`;
    }

    if (!grid || !emptyState) return;
    if (filtered.length === 0) {
      grid.innerHTML = '';
      grid.classList.add('hidden');
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    grid.classList.remove('hidden');
    grid.innerHTML = filtered.map((tool) => renderToolCard(tool, upvoted)).join('');
  }

  function syncUrl() {
    const url = new URL(window.location.href);
    if (activeCategory && activeCategory !== 'All') {
      url.searchParams.set('cat', activeCategory);
    } else {
      url.searchParams.delete('cat');
    }
    if (searchQuery.trim()) {
      url.searchParams.set('q', searchQuery.trim());
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState({}, '', url);
  }

  chipsContainer?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-cat-chip]');
    if (!btn) return;
    activeCategory = btn.dataset.catChip || 'All';
    syncUrl();
    renderChips();
    renderGrid();
  });

  grid?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-upvote-btn]');
    if (!btn) return;
    toggleUpvote(btn.dataset.upvoteBtn);
    renderGrid();
  });

  searchInput?.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    syncUrl();
    renderGrid();
  });

  pricingSelect?.addEventListener('change', (event) => {
    pricingFilter = event.target.value;
    renderGrid();
  });

  sortSelect?.addEventListener('change', (event) => {
    sortMode = event.target.value;
    renderGrid();
  });

  clearBtn?.addEventListener('click', () => {
    activeCategory = 'All';
    searchQuery = '';
    pricingFilter = 'All';
    sortMode = 'upvotes';
    if (searchInput) searchInput.value = '';
    if (pricingSelect) pricingSelect.value = 'All';
    if (sortSelect) sortSelect.value = 'upvotes';
    syncUrl();
    renderChips();
    renderGrid();
  });

  renderChips();
  renderGrid();
}

function initToolPage() {
  const container = document.getElementById('tool-detail');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const allTools = getAllTools();
  const tool = allTools.find((item) => item.id === id) ?? allTools[0];
  if (!tool) return;

  document.title = `${tool.name} — Indie Index`;

  function render() {
    const upvoted = getUpvotedSet();
    const isUpvoted = upvoted.has(tool.id);
    const count = getEffectiveUpvotes(tool, upvoted);
    const catMeta = getCategoryMeta(tool.category);
    const pricingClass = getPricingClass(tool.pricing);
    const monogram = getMonogram(tool.name);
    const siteHref = safeUrl(tool.website);

    const relatedIds = Array.isArray(tool.alternatives) ? tool.alternatives : [];
    let related = relatedIds
      .map((altId) => allTools.find((item) => item.id === altId))
      .filter((item) => item && item.id !== tool.id);
    if (related.length < 3) {
      const sameCategory = allTools.filter(
        (item) => item.id !== tool.id && !related.some((r) => r.id === item.id) && item.category === tool.category,
      );
      const others = allTools.filter(
        (item) => item.id !== tool.id && !related.some((r) => r.id === item.id) && !sameCategory.includes(item),
      );
      related = [...related, ...sameCategory, ...others].slice(0, 3);
    } else {
      related = related.slice(0, 3);
    }

    const featuresList =
      Array.isArray(tool.features) && tool.features.length > 0
        ? tool.features
        : [
            'Built with a focus on speed, clarity, and low bloat',
            'Clear pricing and straightforward onboarding',
            'Active independent maintenance and responsive support',
          ];

    const breadcrumb = document.getElementById('breadcrumb-tool');
    if (breadcrumb) breadcrumb.textContent = tool.name;

    container.innerHTML = `
      <div class="grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div class="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
            <div class="flex flex-wrap items-start justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold shadow-xs ${escapeHtml(tool.color || catMeta.iconBg)}">
                  ${escapeHtml(monogram)}
                </div>
                <div>
                  <div class="flex flex-wrap items-center gap-2">
                    <h1 class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
                      ${escapeHtml(tool.name)}
                    </h1>
                    ${tool.isSubmitted ? '<span class="rounded-full bg-neutral-900 px-2.5 py-0.5 text-xs font-medium text-white dark:bg-white dark:text-neutral-900">Community</span>' : ''}
                  </div>
                  <p class="mt-1 text-base text-neutral-600 dark:text-neutral-300">${escapeHtml(tool.tagline)}</p>
                </div>
              </div>
            </div>

            <div class="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="index.html?cat=${encodeURIComponent(tool.category)}"
                class="rounded-full px-3 py-1 text-xs font-medium ${catMeta.color}"
              >
                ${escapeHtml(tool.category)}
              </a>
              <span class="rounded-full px-3 py-1 text-xs font-medium ${pricingClass}">
                ${escapeHtml(tool.pricing)}
              </span>
              <span class="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                ${escapeHtml(tool.platform || 'Web')}
              </span>
            </div>

            <div class="mt-6 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-6 dark:border-neutral-800">
              <a
                href="${escapeHtml(siteHref)}"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                <span>Visit Site</span>
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
              </a>
              <button
                type="button"
                id="detail-upvote-btn"
                aria-pressed="${isUpvoted}"
                class="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
                  isUpvoted
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-500/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700'
                }"
              >
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="${isUpvoted ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="m18 15-6-6-6 6"></path>
                </svg>
                <span>${isUpvoted ? 'Upvoted' : 'Upvote'}</span>
                <span class="rounded-full bg-black/5 px-2 py-0.5 text-xs tabular-nums dark:bg-white/10">${count}</span>
              </button>
            </div>
          </div>

          <section class="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
            <h2 class="text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">About ${escapeHtml(tool.name)}</h2>
            <p class="mt-3 text-sm leading-7 text-neutral-600 sm:text-base dark:text-neutral-300">
              ${escapeHtml(tool.description)}
            </p>

            <h3 class="mt-8 text-base font-semibold tracking-tight text-neutral-950 dark:text-white">Key features</h3>
            <ul class="mt-3 space-y-2.5">
              ${featuresList
                .map(
                  (feat) => `
                <li class="flex items-start gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                  <svg class="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>${escapeHtml(feat)}</span>
                </li>
              `,
                )
                .join('')}
            </ul>
          </section>
        </div>

        <aside class="space-y-6">
          <div class="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
            <h2 class="text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">Details</h2>
            <dl class="mt-4 divide-y divide-neutral-100 text-sm dark:divide-neutral-800">
              <div class="flex items-center justify-between py-3">
                <dt class="text-neutral-500 dark:text-neutral-400">Pricing</dt>
                <dd class="font-medium text-neutral-900 dark:text-neutral-100">${escapeHtml(tool.pricing)}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-neutral-500 dark:text-neutral-400">Platform</dt>
                <dd class="font-medium text-neutral-900 dark:text-neutral-100">${escapeHtml(tool.platform || 'Web')}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-neutral-500 dark:text-neutral-400">Founded</dt>
                <dd class="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">${escapeHtml(tool.founded || '2025')}</dd>
              </div>
              <div class="flex items-center justify-between py-3">
                <dt class="text-neutral-500 dark:text-neutral-400">Category</dt>
                <dd>
                  <a href="index.html?cat=${encodeURIComponent(tool.category)}" class="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
                    ${escapeHtml(tool.category)}
                  </a>
                </dd>
              </div>
            </dl>

            <div class="mt-5 border-t border-neutral-100 pt-5 dark:border-neutral-800">
              <h3 class="text-xs font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">Tags</h3>
              <div class="mt-3 flex flex-wrap gap-1.5">
                ${(tool.tags ?? [])
                  .map(
                    (tag) =>
                      `<a href="index.html?q=${encodeURIComponent(tag)}" class="rounded-md bg-neutral-100 px-2.5 py-1 font-mono text-xs text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700">#${escapeHtml(tag)}</a>`,
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-900/60">
            <h3 class="text-sm font-semibold text-neutral-900 dark:text-white">Know an alternative?</h3>
            <p class="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">Share your favorite indie tool and it will appear in the directory immediately.</p>
            <a
              href="submit.html"
              class="mt-4 inline-flex items-center rounded-full border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700"
            >
              Submit a tool →
            </a>
          </div>
        </aside>
      </div>

      <section class="mt-12">
        <div class="mb-5 flex items-center justify-between gap-4">
          <h2 class="text-xl font-bold tracking-tight text-neutral-950 dark:text-white">Related &amp; alternative tools</h2>
          <a href="index.html" class="text-sm font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white">Browse all →</a>
        </div>
        <div id="related-grid" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          ${related.map((item) => renderToolCard(item, upvoted)).join('')}
        </div>
      </section>
    `;

    document.getElementById('detail-upvote-btn')?.addEventListener('click', () => {
      toggleUpvote(tool.id);
      render();
    });

    document.getElementById('related-grid')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-upvote-btn]');
      if (!btn) return;
      toggleUpvote(btn.dataset.upvoteBtn);
      render();
    });
  }

  render();
}

function initCategoriesPage() {
  const grid = document.getElementById('categories-grid');
  if (!grid) return;

  const allTools = getAllTools();
  const upvoted = getUpvotedSet();
  const summary = document.getElementById('categories-summary');
  if (summary) {
    summary.textContent = `${CATEGORIES.length} categories · ${allTools.length} independent tools`;
  }

  grid.innerHTML = CATEGORIES.map((cat) => {
    const tools = allTools
      .filter((t) => t.category === cat.name)
      .sort((a, b) => getEffectiveUpvotes(b, upvoted) - getEffectiveUpvotes(a, upvoted));
    const featured = tools.slice(0, 3);

    return `
      <article class="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:border-neutral-300 hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${cat.iconBg}">
              ${escapeHtml(cat.glyph)}
            </div>
            <div>
              <h2 class="text-lg font-bold tracking-tight text-neutral-950 dark:text-white">${escapeHtml(cat.name)}</h2>
              <span class="text-xs font-medium text-neutral-500 tabular-nums dark:text-neutral-400">
                ${tools.length} ${tools.length === 1 ? 'tool' : 'tools'}
              </span>
            </div>
          </div>
          <a
            href="index.html?cat=${encodeURIComponent(cat.name)}"
            class="rounded-full bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-800 transition-colors hover:bg-neutral-900 hover:text-white dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-white dark:hover:text-neutral-950"
          >
            Browse
          </a>
        </div>

        <p class="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          ${escapeHtml(cat.description)}
        </p>

        <div class="mt-5 flex-1 border-t border-neutral-100 pt-4 dark:border-neutral-800">
          <div class="mb-2 text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">Featured</div>
          <ul class="space-y-2">
            ${featured
              .map(
                (tool) => `
              <li>
                <a
                  href="tool.html?id=${encodeURIComponent(tool.id)}"
                  class="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/70"
                >
                  <span class="truncate font-medium text-neutral-800 dark:text-neutral-200">${escapeHtml(tool.name)}</span>
                  <span class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${getPricingClass(tool.pricing)}">
                    ${escapeHtml(tool.pricing)}
                  </span>
                </a>
              </li>
            `,
              )
              .join('')}
          </ul>
        </div>
      </article>
    `;
  }).join('');
}

function initSubmitPage() {
  const form = document.getElementById('submit-form');
  const categorySelect = document.getElementById('tool-category');
  const banner = document.getElementById('submit-success');
  const bannerText = document.getElementById('submit-success-text');
  const bannerLink = document.getElementById('submit-success-link');
  const errorBox = document.getElementById('submit-error');
  const recentList = document.getElementById('recent-submissions');

  if (categorySelect && categorySelect.options.length === 0) {
    categorySelect.innerHTML = CATEGORIES.map(
      (cat) => `<option value="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</option>`,
    ).join('');
  }

  function renderRecent() {
    if (!recentList) return;
    const submitted = getSubmittedTools();
    if (submitted.length === 0) {
      recentList.innerHTML =
        '<p class="text-sm text-neutral-500 dark:text-neutral-400">No community submissions saved in this browser yet.</p>';
      return;
    }
    recentList.innerHTML = `
      <ul class="divide-y divide-neutral-100 dark:divide-neutral-800">
        ${submitted
          .map(
            (tool) => `
          <li class="flex items-center justify-between gap-3 py-2.5">
            <div class="min-w-0">
              <a href="tool.html?id=${encodeURIComponent(tool.id)}" class="truncate text-sm font-semibold text-neutral-900 hover:text-emerald-700 dark:text-neutral-100 dark:hover:text-emerald-400">
                ${escapeHtml(tool.name)}
              </a>
              <p class="truncate text-xs text-neutral-500 dark:text-neutral-400">${escapeHtml(tool.category)} · ${escapeHtml(tool.pricing)}</p>
            </div>
            <a href="tool.html?id=${encodeURIComponent(tool.id)}" class="shrink-0 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400">View →</a>
          </li>
        `,
          )
          .join('')}
      </ul>
    `;
  }

  renderRecent();

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox?.classList.add('hidden');
    banner?.classList.add('hidden');

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const tagline = String(data.get('tagline') ?? '').trim();
    const urlRaw = String(data.get('url') ?? '').trim();
    const category = String(data.get('category') ?? 'Developer Tools').trim();
    const pricing = String(data.get('pricing') ?? 'Free').trim();
    const platform = String(data.get('platform') ?? 'Web').trim() || 'Web';
    const description = String(data.get('description') ?? '').trim();
    const tagsRaw = String(data.get('tags') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();

    const errors = [];
    if (name.length < 2) errors.push('Please enter a tool name (at least 2 characters).');
    if (tagline.length < 10) errors.push('Please add a short tagline (at least 10 characters).');
    if (!/^https?:\/\/\S+\.\S+/i.test(urlRaw))
      errors.push('Please enter a valid website URL starting with https:// or http://.');
    if (description.length < 20) errors.push('Please write a brief description (at least 20 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Please enter a valid contact email address.');

    if (errors.length > 0) {
      if (errorBox) {
        errorBox.innerHTML = errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('');
        errorBox.classList.remove('hidden');
        errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);
    const id = `${slug || 'tool'}-${Date.now().toString(36)}`;
    const catMeta = getCategoryMeta(category);
    const tags = tagsRaw
      ? tagsRaw
          .split(',')
          .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
          .filter(Boolean)
          .slice(0, 5)
      : [category.toLowerCase().replace(/[^a-z0-9]+/g, '-')];

    const newTool = {
      id,
      name,
      tagline,
      description,
      category,
      pricing,
      platform,
      website: urlRaw,
      founded: String(new Date().getFullYear()),
      tags,
      upvotes: 1,
      alternatives: [],
      features: [
        `Available on ${platform} with ${pricing.toLowerCase()} pricing`,
        'Submitted directly via Indie Index community form',
        'Saved locally in this browser for immediate browsing',
      ],
      color: catMeta.iconBg,
      isSubmitted: true,
    };

    const existing = getSubmittedTools();
    existing.unshift(newTool);
    writeJson(STORAGE_KEYS.submitted, existing);

    const upvoted = getUpvotedSet();
    upvoted.add(id);
    saveUpvotedSet(upvoted);

    form.reset();
    renderRecent();

    if (banner && bannerText && bannerLink) {
      bannerText.textContent = `"${name}" has been added to the directory and saved in your browser.`;
      bannerLink.href = `tool.html?id=${encodeURIComponent(id)}`;
      banner.classList.remove('hidden');
      banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

initSharedChrome();

const currentPage = document.body.dataset.page;
if (currentPage === 'directory') initIndexPage();
else if (currentPage === 'tool') initToolPage();
else if (currentPage === 'categories') initCategoriesPage();
else if (currentPage === 'submit') initSubmitPage();
