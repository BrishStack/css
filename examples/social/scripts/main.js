const STORAGE_KEYS = {
  theme: 'pulse_theme_v1',
  posts: 'pulse_posts_v1',
  likes: 'pulse_likes_v1',
  reposts: 'pulse_reposts_v1',
  bookmarks: 'pulse_bookmarks_v1',
  follows: 'pulse_follows_v1',
  readNotifications: 'pulse_read_notifs_v1',
  messages: 'pulse_messages_v1',
  profile: 'pulse_profile_v1',
};

const CURRENT_USER = {
  name: 'Amin Rahman',
  handle: 'amin',
  initials: 'AR',
  color: '#2563eb',
  bio: 'Building fast, zero-dependency tools for the web. Design systems, compilers, and quiet mornings.',
  location: 'Dhaka, BD',
  joined: 'Joined March 2023',
  followers: 1420,
};

const CREATORS = [
  {
    handle: 'nadia',
    name: 'Nadia Chen',
    initials: 'NC',
    color: '#0f766e',
    bio: 'Staff design engineer. Writing about OKLCH palettes and accessible motion.',
    followers: 4820,
  },
  {
    handle: 'devon',
    name: 'Devon Brooks',
    initials: 'DB',
    color: '#b45309',
    bio: 'Systems programming & local-first apps. Co-hosting Ship Log weekly.',
    followers: 3190,
  },
  {
    handle: 'priya',
    name: 'Priya Nair',
    initials: 'PN',
    color: '#7c3aed',
    bio: 'Product designer turning messy research into calm interfaces.',
    followers: 2740,
  },
  {
    handle: 'tomas',
    name: 'Tomas Lindqvist',
    initials: 'TL',
    color: '#be123c',
    bio: 'Type designer & CSS spec nerd. Obsessed with optical sizing.',
    followers: 6150,
  },
];

const SEED_POSTS = [
  {
    id: 'p1',
    author: 'nadia',
    topic: 'Design',
    time: '12m',
    body: 'Switched our entire product palette to OKLCH tokens this morning. Perceptual lightness makes dark mode tuning feel effortless instead of guesswork.',
    likes: 48,
    reposts: 11,
    replies: [
      {
        author: 'tomas',
        time: '8m',
        body: 'Agreed — keeping chroma proportional at lower lightness is the biggest win.',
      },
    ],
    following: true,
  },
  {
    id: 'p2',
    author: 'devon',
    topic: 'Engineering',
    time: '1h',
    body: 'Unpopular opinion: a well-structured multi-page HTML site with 12 KB of flat CSS beats a 400 KB SPA bundle for 80% of the web.',
    likes: 124,
    reposts: 37,
    replies: [
      {
        author: 'priya',
        time: '42m',
        body: 'Instant back/forward navigation and real URLs never go out of style.',
      },
    ],
    following: true,
  },
  {
    id: 'p3',
    author: 'priya',
    topic: 'Product',
    time: '3h',
    body: 'Three user interviews today confirmed something simple: people rarely want more dashboards. They want one clear next action.',
    likes: 86,
    reposts: 19,
    replies: [],
    following: false,
  },
  {
    id: 'p4',
    author: 'tomas',
    topic: 'CSS',
    time: '5h',
    body: 'Friendly reminder to test your sticky headers and focus rings on iOS 16.4 Safari too. Flat CSS output keeps compatibility predictable.',
    likes: 63,
    reposts: 14,
    replies: [],
    following: true,
  },
  {
    id: 'p5',
    author: 'amin',
    topic: 'Shipping',
    time: '1d',
    body: 'Wrapped up the new @brishstack/css standalone examples today — zero npm dependencies, flat output, and ready to open straight from disk.',
    likes: 91,
    reposts: 22,
    replies: [],
    following: true,
  },
];

const TRENDS = [
  { tag: '#OKLCH', topic: 'Design', count: '4.2K posts' },
  { tag: '#ZeroDeps', topic: 'Engineering', count: '2.9K posts' },
  { tag: '#WebPerf', topic: 'CSS', count: '1.8K posts' },
  { tag: '#DesignSystems', topic: 'Product', count: '6.4K posts' },
];

const NOTIFICATIONS = [
  {
    id: 'n1',
    type: 'mention',
    actor: 'nadia',
    time: '5m',
    text: 'mentioned you in a reply: "Loving the @brishstack/css token approach!"',
  },
  {
    id: 'n2',
    type: 'like',
    actor: 'devon',
    time: '24m',
    text: 'liked your post about standalone zero-dependency examples.',
  },
  {
    id: 'n3',
    type: 'follow',
    actor: 'priya',
    time: '1h',
    text: 'started following you.',
  },
  {
    id: 'n4',
    type: 'mention',
    actor: 'tomas',
    time: '3h',
    text: 'mentioned you: "@amin have you benchmarked the minifier on large grids yet?"',
  },
  {
    id: 'n5',
    type: 'repost',
    actor: 'nadia',
    time: '6h',
    text: 'reposted your post about flat CSS output.',
  },
];

const SEED_MESSAGES = {
  nadia: [
    { from: 'nadia', time: '10:12 AM', text: 'Hey! Have you finalized the contrast tokens for dark mode?' },
    { from: 'amin', time: '10:15 AM', text: 'Yes, muted text is sitting around 0.68 L with strong readability.' },
    { from: 'nadia', time: '10:17 AM', text: 'Perfect, I will mirror those values in the component kit.' },
  ],
  devon: [
    { from: 'devon', time: 'Yesterday', text: 'Just tested the new CLI build — 9 KB minified is wild.' },
    { from: 'amin', time: 'Yesterday', text: 'Flat output for iOS 16.4 too, zero runtime cost.' },
  ],
  priya: [{ from: 'priya', time: 'Mon', text: 'Sharing the onboarding notes before our review call.' }],
};

function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors.
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getProfile() {
  return readStore(STORAGE_KEYS.profile, CURRENT_USER);
}

function getUser(handle) {
  if (handle === 'amin') return getProfile();
  return (
    CREATORS.find((c) => c.handle === handle) ?? {
      handle,
      name: handle,
      initials: handle.slice(0, 2).toUpperCase(),
      color: '#475569',
      bio: '',
      followers: 0,
    }
  );
}

function getPosts() {
  return readStore(STORAGE_KEYS.posts, SEED_POSTS);
}

function getSet(key) {
  return new Set(readStore(key, []));
}

function saveSet(key, set) {
  writeStore(key, Array.from(set));
}

function initTheme() {
  const saved = readStore(STORAGE_KEYS.theme, null);
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const apply = (theme) => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const isDark = theme === 'dark';
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = isDark ? 'Light mode' : 'Dark mode';
    });
  };
  apply(saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      writeStore(STORAGE_KEYS.theme, next);
      apply(next);
    });
  });
}

function updateUnreadBadge() {
  const read = getSet(STORAGE_KEYS.readNotifications);
  const unreadCount = NOTIFICATIONS.filter((n) => !read.has(n.id)).length;
  document.querySelectorAll('[data-unread-badge]').forEach((el) => {
    el.textContent = String(unreadCount);
    el.classList.toggle('hidden', unreadCount === 0);
  });
}

function renderRightSidebar() {
  const trendBox = document.getElementById('trends-list');
  if (trendBox) {
    trendBox.innerHTML = TRENDS.map(
      (t) => `
      <a href="explore.html?q=${encodeURIComponent(t.topic)}" class="flex flex-col gap-0.5 rounded-lg p-2 hover:bg-pulse-surface">
        <span class="text-xs text-pulse-muted">${escapeHtml(t.topic)}</span>
        <span class="text-sm font-semibold">${escapeHtml(t.tag)}</span>
        <span class="text-xs text-pulse-muted">${escapeHtml(t.count)}</span>
      </a>`,
    ).join('');
  }

  const followBox = document.getElementById('who-to-follow');
  if (followBox) {
    const follows = getSet(STORAGE_KEYS.follows);
    followBox.innerHTML = CREATORS.slice(0, 3)
      .map((c) => {
        const isFollowing = follows.has(c.handle);
        return `
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="pulse-avatar" style="background-color:${escapeHtml(c.color)}">${escapeHtml(c.initials)}</span>
            <div class="min-w-0">
              <div class="truncate text-sm font-semibold">${escapeHtml(c.name)}</div>
              <div class="truncate text-xs text-pulse-muted">@${escapeHtml(c.handle)}</div>
            </div>
          </div>
          <button type="button" class="${isFollowing ? 'pulse-btn-outline' : 'pulse-btn'}" data-follow-btn="${escapeHtml(c.handle)}">${isFollowing ? 'Following' : 'Follow'}</button>
        </div>`;
      })
      .join('');
    bindFollowButtons(followBox);
  }
}

function bindFollowButtons(container) {
  container.querySelectorAll('[data-follow-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const handle = btn.getAttribute('data-follow-btn');
      const follows = getSet(STORAGE_KEYS.follows);
      if (follows.has(handle)) {
        follows.delete(handle);
      } else {
        follows.add(handle);
      }
      saveSet(STORAGE_KEYS.follows, follows);
      renderRightSidebar();
      const creatorsGrid = document.getElementById('explore-creators');
      if (creatorsGrid && typeof window.__renderExplore === 'function') {
        window.__renderExplore();
      }
    });
  });
}

function renderPostCard(post) {
  const author = getUser(post.author);
  const likes = getSet(STORAGE_KEYS.likes);
  const reposts = getSet(STORAGE_KEYS.reposts);
  const bookmarks = getSet(STORAGE_KEYS.bookmarks);
  const isLiked = likes.has(post.id);
  const isReposted = reposts.has(post.id);
  const isBookmarked = bookmarks.has(post.id);
  const likeCount = post.likes + (isLiked ? 1 : 0);
  const repostCount = post.reposts + (isReposted ? 1 : 0);

  const repliesHtml = (post.replies ?? [])
    .map((r) => {
      const ru = getUser(r.author);
      return `
      <div class="mt-2 rounded-lg bg-pulse-surface p-2.5 text-sm">
        <div class="flex items-center gap-1.5 text-xs">
          <span class="font-semibold">${escapeHtml(ru.name)}</span>
          <span class="text-pulse-muted">@${escapeHtml(ru.handle)} · ${escapeHtml(r.time)}</span>
        </div>
        <p class="mt-1">${escapeHtml(r.body)}</p>
      </div>`;
    })
    .join('');

  return `
  <article class="pulse-post" data-post-id="${escapeHtml(post.id)}">
    <span class="pulse-avatar" style="background-color:${escapeHtml(author.color)}">${escapeHtml(author.initials)}</span>
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
        <span class="font-semibold">${escapeHtml(author.name)}</span>
        <span class="text-pulse-muted">@${escapeHtml(author.handle)} · ${escapeHtml(post.time)}</span>
        <span class="pulse-tag">${escapeHtml(post.topic)}</span>
      </div>
      <p class="mt-1.5 text-sm leading-relaxed">${escapeHtml(post.body)}</p>
      <div class="mt-2.5 flex flex-wrap items-center gap-2">
        <button type="button" class="pulse-action-btn" data-reply-toggle="${escapeHtml(post.id)}" aria-label="Reply to post">
          Reply <span>${(post.replies ?? []).length}</span>
        </button>
        <button type="button" class="pulse-action-btn ${isReposted ? 'pulse-reposted' : ''}" data-repost-btn="${escapeHtml(post.id)}" aria-pressed="${isReposted}">
          Repost <span>${repostCount}</span>
        </button>
        <button type="button" class="pulse-action-btn ${isLiked ? 'pulse-liked' : ''}" data-like-btn="${escapeHtml(post.id)}" aria-pressed="${isLiked}">
          Like <span>${likeCount}</span>
        </button>
        <button type="button" class="pulse-action-btn ${isBookmarked ? 'pulse-bookmarked' : ''}" data-bookmark-btn="${escapeHtml(post.id)}" aria-pressed="${isBookmarked}">
          ${isBookmarked ? 'Saved' : 'Save'}
        </button>
      </div>
      <div class="hidden" data-reply-box="${escapeHtml(post.id)}">
        ${repliesHtml}
        <form class="mt-2 flex gap-2" data-reply-form="${escapeHtml(post.id)}">
          <input type="text" name="reply" class="pulse-input" placeholder="Write a reply..." aria-label="Write a reply" required />
          <button type="submit" class="pulse-btn">Send</button>
        </form>
      </div>
    </div>
  </article>`;
}

function bindPostActions(container, rerender) {
  container.querySelectorAll('[data-like-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-like-btn');
      const set = getSet(STORAGE_KEYS.likes);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      saveSet(STORAGE_KEYS.likes, set);
      rerender();
    });
  });

  container.querySelectorAll('[data-repost-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-repost-btn');
      const set = getSet(STORAGE_KEYS.reposts);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      saveSet(STORAGE_KEYS.reposts, set);
      rerender();
    });
  });

  container.querySelectorAll('[data-bookmark-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-bookmark-btn');
      const set = getSet(STORAGE_KEYS.bookmarks);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      saveSet(STORAGE_KEYS.bookmarks, set);
      rerender();
    });
  });

  container.querySelectorAll('[data-reply-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reply-toggle');
      const box = container.querySelector(`[data-reply-box="${id}"]`);
      box?.classList.toggle('hidden');
    });
  });

  container.querySelectorAll('[data-reply-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const id = form.getAttribute('data-reply-form');
      const text = form.elements.reply.value.trim();
      if (!text) return;
      const posts = getPosts();
      const target = posts.find((p) => p.id === id);
      if (target) {
        target.replies = [...(target.replies ?? []), { author: 'amin', time: 'now', body: text }];
        writeStore(STORAGE_KEYS.posts, posts);
        rerender();
      }
    });
  });
}

function initHomePage() {
  const feedEl = document.getElementById('home-feed');
  if (!feedEl) return;
  let activeTab = 'foryou';

  const render = () => {
    const follows = getSet(STORAGE_KEYS.follows);
    const posts = getPosts().filter((p) => {
      if (activeTab === 'foryou') return true;
      return p.author === 'amin' || p.following || follows.has(p.author);
    });
    feedEl.innerHTML = posts.length
      ? posts.map(renderPostCard).join('')
      : '<div class="p-8 text-center text-sm text-pulse-muted">No posts yet in this tab.</div>';
    bindPostActions(feedEl, render);
  };

  document.querySelectorAll('[data-feed-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-feed-tab');
      document.querySelectorAll('[data-feed-tab]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('pulse-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render();
    });
  });

  const composer = document.getElementById('post-composer');
  const textarea = document.getElementById('composer-text');
  const counter = document.getElementById('composer-count');
  textarea?.addEventListener('input', () => {
    if (counter) counter.textContent = `${textarea.value.length}/280`;
  });

  composer?.addEventListener('submit', (event) => {
    event.preventDefault();
    const body = textarea.value.trim();
    const topic = composer.elements.topic.value;
    if (!body) return;
    const posts = getPosts();
    posts.unshift({
      id: `p${Date.now()}`,
      author: 'amin',
      topic,
      time: 'now',
      body,
      likes: 0,
      reposts: 0,
      replies: [],
      following: true,
    });
    writeStore(STORAGE_KEYS.posts, posts);
    textarea.value = '';
    if (counter) counter.textContent = '0/280';
    render();
  });

  render();
}

function initExplorePage() {
  const resultsEl = document.getElementById('explore-results');
  const creatorsEl = document.getElementById('explore-creators');
  const searchInput = document.getElementById('explore-search');
  if (!resultsEl || !creatorsEl) return;

  const params = new URLSearchParams(window.location.search);
  if (params.get('q') && searchInput) {
    searchInput.value = params.get('q');
  }

  const render = () => {
    const q = (searchInput?.value ?? '').trim().toLowerCase();
    const follows = getSet(STORAGE_KEYS.follows);

    const matchedCreators = CREATORS.filter(
      (c) =>
        !q || c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q) || c.bio.toLowerCase().includes(q),
    );
    creatorsEl.innerHTML = matchedCreators.length
      ? matchedCreators
          .map((c) => {
            const isFollowing = follows.has(c.handle);
            return `
            <div class="pulse-card flex flex-col justify-between gap-3">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5">
                  <span class="pulse-avatar" style="background-color:${escapeHtml(c.color)}">${escapeHtml(c.initials)}</span>
                  <div>
                    <div class="text-sm font-semibold">${escapeHtml(c.name)}</div>
                    <div class="text-xs text-pulse-muted">@${escapeHtml(c.handle)} · ${c.followers.toLocaleString()} followers</div>
                  </div>
                </div>
                <button type="button" class="${isFollowing ? 'pulse-btn-outline' : 'pulse-btn'}" data-follow-btn="${escapeHtml(c.handle)}">${isFollowing ? 'Following' : 'Follow'}</button>
              </div>
              <p class="text-sm text-pulse-muted">${escapeHtml(c.bio)}</p>
            </div>`;
          })
          .join('')
      : '<p class="text-sm text-pulse-muted">No matching creators.</p>';
    bindFollowButtons(creatorsEl);

    const matchedPosts = getPosts().filter(
      (p) =>
        !q ||
        p.body.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q),
    );
    resultsEl.innerHTML = matchedPosts.length
      ? matchedPosts.map(renderPostCard).join('')
      : '<div class="p-8 text-center text-sm text-pulse-muted">No posts match your search.</div>';
    bindPostActions(resultsEl, render);
  };

  window.__renderExplore = render;
  searchInput?.addEventListener('input', render);
  render();
}

function initNotificationsPage() {
  const listEl = document.getElementById('notifications-list');
  const markBtn = document.getElementById('mark-all-read');
  if (!listEl) return;
  let filter = 'all';

  const render = () => {
    const read = getSet(STORAGE_KEYS.readNotifications);
    const items = NOTIFICATIONS.filter((n) => (filter === 'all' ? true : n.type === 'mention'));
    listEl.innerHTML = items
      .map((n) => {
        const actor = getUser(n.actor);
        const isUnread = !read.has(n.id);
        return `
        <button type="button" class="pulse-post w-full text-left" data-notif-id="${escapeHtml(n.id)}">
          <span class="pulse-avatar" style="background-color:${escapeHtml(actor.color)}">${escapeHtml(actor.initials)}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <p class="text-sm"><span class="font-semibold">${escapeHtml(actor.name)}</span> ${escapeHtml(n.text)}</p>
              ${isUnread ? '<span class="pulse-dot" aria-label="Unread"></span>' : ''}
            </div>
            <span class="mt-1 inline-block text-xs text-pulse-muted">${escapeHtml(n.time)} ago</span>
          </div>
        </button>`;
      })
      .join('');

    listEl.querySelectorAll('[data-notif-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-notif-id');
        const next = getSet(STORAGE_KEYS.readNotifications);
        next.add(id);
        saveSet(STORAGE_KEYS.readNotifications, next);
        updateUnreadBadge();
        render();
      });
    });
  };

  document.querySelectorAll('[data-notif-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.getAttribute('data-notif-tab');
      document.querySelectorAll('[data-notif-tab]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('pulse-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render();
    });
  });

  markBtn?.addEventListener('click', () => {
    saveSet(STORAGE_KEYS.readNotifications, new Set(NOTIFICATIONS.map((n) => n.id)));
    updateUnreadBadge();
    render();
  });

  render();
}

function initMessagesPage() {
  const convList = document.getElementById('conversations-list');
  const threadEl = document.getElementById('chat-thread');
  const headerEl = document.getElementById('chat-header');
  const form = document.getElementById('chat-form');
  if (!convList || !threadEl || !form) return;

  let activeHandle = 'nadia';

  const render = () => {
    const store = readStore(STORAGE_KEYS.messages, SEED_MESSAGES);
    const handles = Object.keys(store);

    convList.innerHTML = handles
      .map((h) => {
        const user = getUser(h);
        const list = store[h] ?? [];
        const last = list[list.length - 1];
        const isActive = h === activeHandle;
        return `
        <button type="button" class="flex w-full items-center gap-2.5 border-b border-pulse p-3 text-left ${isActive ? 'bg-pulse-surface' : ''}" data-conv="${escapeHtml(h)}">
          <span class="pulse-avatar" style="background-color:${escapeHtml(user.color)}">${escapeHtml(user.initials)}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span class="truncate text-sm font-semibold">${escapeHtml(user.name)}</span>
              <span class="text-xs text-pulse-muted">${escapeHtml(last?.time ?? '')}</span>
            </div>
            <p class="truncate text-xs text-pulse-muted">${escapeHtml(last?.text ?? '')}</p>
          </div>
        </button>`;
      })
      .join('');

    convList.querySelectorAll('[data-conv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeHandle = btn.getAttribute('data-conv');
        render();
      });
    });

    const peer = getUser(activeHandle);
    if (headerEl) {
      headerEl.innerHTML = `
      <span class="pulse-avatar" style="background-color:${escapeHtml(peer.color)}">${escapeHtml(peer.initials)}</span>
      <div>
        <div class="text-sm font-semibold">${escapeHtml(peer.name)}</div>
        <div class="text-xs text-pulse-muted">@${escapeHtml(peer.handle)}</div>
      </div>`;
    }

    const messages = store[activeHandle] ?? [];
    threadEl.innerHTML = messages
      .map((m) => {
        const mine = m.from === 'amin';
        return `
        <div class="flex ${mine ? 'justify-end' : 'justify-start'}">
          <div class="max-w-xs rounded-2xl px-3.5 py-2 text-sm ${mine ? 'bg-pulse-card border border-pulse' : 'bg-pulse-surface'}">
            <p>${escapeHtml(m.text)}</p>
            <span class="mt-1 block text-xs text-pulse-muted">${escapeHtml(m.time)}</span>
          </div>
        </div>`;
      })
      .join('');
    threadEl.scrollTop = threadEl.scrollHeight;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = form.elements.message;
    const text = input.value.trim();
    if (!text) return;
    const store = readStore(STORAGE_KEYS.messages, SEED_MESSAGES);
    store[activeHandle] = [...(store[activeHandle] ?? []), { from: 'amin', time: 'now', text }];
    writeStore(STORAGE_KEYS.messages, store);
    input.value = '';
    render();
  });

  render();
}

function initProfilePage() {
  const feedEl = document.getElementById('profile-feed');
  if (!feedEl) return;
  let activeTab = 'posts';

  const renderHeader = () => {
    const profile = getProfile();
    const follows = getSet(STORAGE_KEYS.follows);
    document.getElementById('profile-name').textContent = profile.name;
    document.getElementById('profile-handle').textContent = `@${profile.handle}`;
    document.getElementById('profile-bio').textContent = profile.bio;
    document.getElementById('profile-location').textContent = profile.location;
    document.getElementById('profile-following-count').textContent = String(18 + follows.size);
    document.getElementById('profile-followers-count').textContent = profile.followers.toLocaleString();
  };

  const renderFeed = () => {
    const likes = getSet(STORAGE_KEYS.likes);
    const bookmarks = getSet(STORAGE_KEYS.bookmarks);
    const posts = getPosts().filter((p) => {
      if (activeTab === 'posts') return p.author === 'amin';
      if (activeTab === 'likes') return likes.has(p.id);
      return bookmarks.has(p.id);
    });
    feedEl.innerHTML = posts.length
      ? posts.map(renderPostCard).join('')
      : `<div class="p-8 text-center text-sm text-pulse-muted">No ${escapeHtml(activeTab)} yet.</div>`;
    bindPostActions(feedEl, renderFeed);
  };

  document.querySelectorAll('[data-profile-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-profile-tab');
      document.querySelectorAll('[data-profile-tab]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('pulse-tab-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderFeed();
    });
  });

  const modal = document.getElementById('edit-profile-modal');
  const openBtn = document.getElementById('edit-profile-btn');
  const closeBtn = document.getElementById('close-profile-modal');
  const form = document.getElementById('edit-profile-form');

  openBtn?.addEventListener('click', () => {
    const p = getProfile();
    form.elements.name.value = p.name;
    form.elements.bio.value = p.bio;
    form.elements.location.value = p.location;
    modal.classList.remove('hidden');
  });

  closeBtn?.addEventListener('click', () => modal.classList.add('hidden'));

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const p = getProfile();
    p.name = form.elements.name.value.trim() || p.name;
    p.bio = form.elements.bio.value.trim();
    p.location = form.elements.location.value.trim();
    writeStore(STORAGE_KEYS.profile, p);
    modal.classList.add('hidden');
    renderHeader();
    renderFeed();
  });

  renderHeader();
  renderFeed();
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  updateUnreadBadge();
  renderRightSidebar();
  initHomePage();
  initExplorePage();
  initNotificationsPage();
  initMessagesPage();
  initProfilePage();
});
