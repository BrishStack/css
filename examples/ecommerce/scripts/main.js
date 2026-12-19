const PRODUCTS = [
  {
    id: 'kora-ceramic-vase',
    name: 'Kora Ceramic Vase',
    category: 'Ceramics',
    price: 78,
    badge: 'Bestseller',
    rating: 4.9,
    reviewCount: 124,
    dimensions: '16 cm dia × 24 cm h',
    material: 'Hand-thrown stoneware clay, matte mineral glaze',
    care: 'Hand wash with mild soap; avoid thermal shock.',
    shipping: 'Ships in 1–2 business days. Free over $120.',
    description:
      'A quietly sculptural vessel thrown in small batches. Its unglazed foot ring and velvety chalk finish anchor seasonal branches or stand effortlessly on their own.',
    accent: '#c9b7a2',
    swatches: [
      { name: 'Chalk Sand', hex: '#d8cec1' },
      { name: 'Warm Clay', hex: '#b6896b' },
      { name: 'Slate Ash', hex: '#5f6368' },
    ],
    shape: 'vase',
  },
  {
    id: 'sola-table-lamp',
    name: 'Sola Linen Table Lamp',
    category: 'Lighting',
    price: 165,
    badge: 'Bestseller',
    rating: 4.8,
    reviewCount: 89,
    dimensions: '26 cm dia × 38 cm h',
    material: 'Natural Belgian linen shade, turned white oak base',
    care: 'Dust gently with a dry cloth. Uses E26 LED bulb (included).',
    shipping: 'Ships in 2–3 business days in plastic-free pulp packaging.',
    description:
      'Designed to cast a soft amber pool across bedside tables and reading corners. Features a braided linen cord and solid brass rotary dimmer.',
    accent: '#e2cba5',
    swatches: [
      { name: 'Raw Linen', hex: '#e2d7c5' },
      { name: 'Oatmeal', hex: '#c8b69e' },
      { name: 'Smoked Oak', hex: '#6c5a4a' },
    ],
    shape: 'lamp',
  },
  {
    id: 'mira-throw-blanket',
    name: 'Mira Waffle Throw',
    category: 'Textiles',
    price: 112,
    badge: 'New',
    rating: 4.9,
    reviewCount: 64,
    dimensions: '130 cm × 180 cm',
    material: '100% GOTS-certified organic cotton',
    care: 'Machine wash cold on gentle cycle. Tumble dry low.',
    shipping: 'Ships in 1–2 business days. Free returns within 30 days.',
    description:
      'Deeply textured waffle weave that breathes in summer and warms through winter evenings. Pre-washed for immediate drape and softness.',
    accent: '#9ca899',
    swatches: [
      { name: 'Sage Mist', hex: '#9ca899' },
      { name: 'Undyed Cream', hex: '#e6dfd3' },
      { name: 'Terracotta', hex: '#b8765c' },
    ],
    shape: 'textile',
  },
  {
    id: 'alder-side-table',
    name: 'Alder Stool / Side Table',
    category: 'Furniture',
    price: 245,
    badge: 'Limited',
    rating: 4.7,
    reviewCount: 41,
    dimensions: '34 cm dia × 44 cm h',
    material: 'FSC-certified solid ash wood, hardwax oil finish',
    care: 'Wipe spills promptly; re-oil annually for luster.',
    shipping: 'Ships flat-packed with zero-tool dowel assembly.',
    description:
      'Equally at home beside a low sofa or holding a ceramic pitcher in the hallway. Beveled underside edges give the solid timber an airy silhouette.',
    accent: '#bfa07d',
    swatches: [
      { name: 'Natural Ash', hex: '#d3b896' },
      { name: 'Walnut Stain', hex: '#765b45' },
      { name: 'Charcoal', hex: '#3d3a37' },
    ],
    shape: 'table',
  },
  {
    id: 'tala-stoneware-mugs',
    name: 'Tala Mug Set (Set of 2)',
    category: 'Kitchen',
    price: 46,
    badge: 'Bestseller',
    rating: 4.9,
    reviewCount: 210,
    dimensions: '8.5 cm dia × 9 cm h · 300 ml',
    material: 'Speckled high-fire stoneware',
    care: 'Dishwasher and microwave safe.',
    shipping: 'Ships in 1 business day.',
    description:
      'Generously sized morning mugs with a thumb-rest handle and subtly flared rim that concentrates aroma. Sold as a matched pair.',
    accent: '#b4a595',
    swatches: [
      { name: 'Speckled Oat', hex: '#d6cbc0' },
      { name: 'River Stone', hex: '#8e9699' },
      { name: 'Espresso', hex: '#54443b' },
    ],
    shape: 'mug',
  },
  {
    id: 'vesa-pendant-light',
    name: 'Vesa Dome Pendant',
    category: 'Lighting',
    price: 198,
    badge: 'New',
    rating: 4.8,
    reviewCount: 38,
    dimensions: '38 cm dia × 22 cm h · 2 m cord',
    material: 'Spun powder-coated aluminum, matte interior',
    care: 'Wipe with a soft lint-free cloth. Hardwire kit included.',
    shipping: 'Ships in 2–4 business days.',
    description:
      'Architectural dining lighting with a softly rolled lip that hides the bulb from direct view and focuses warm light onto the table below.',
    accent: '#c8c3ba',
    swatches: [
      { name: 'Chalk White', hex: '#e9e6e0' },
      { name: 'Olive Grey', hex: '#787a6e' },
      { name: 'Deep Ink', hex: '#2f3237' },
    ],
    shape: 'pendant',
  },
  {
    id: 'nori-linen-cushions',
    name: 'Nori Linen Cushion Cover',
    category: 'Textiles',
    price: 58,
    badge: '',
    rating: 4.6,
    reviewCount: 52,
    dimensions: '50 cm × 50 cm',
    material: 'Heavyweight European flax linen, concealed zip',
    care: 'Machine wash warm, line dry in shade.',
    shipping: 'Ships in 1–2 business days.',
    description:
      'Woven from 260 gsm flax linen that grows more supple with every wash. Finished with French seams and a color-matched brass zipper.',
    accent: '#b6896b',
    swatches: [
      { name: 'Sienna', hex: '#b67d5e' },
      { name: 'Flax', hex: '#d3c8b7' },
      { name: 'Harbor', hex: '#5c6f7e' },
    ],
    shape: 'textile',
  },
  {
    id: 'orlo-serving-bowl',
    name: 'Orlo Low Serving Bowl',
    category: 'Kitchen',
    price: 84,
    badge: 'Bestseller',
    rating: 4.8,
    reviewCount: 73,
    dimensions: '28 cm dia × 7 cm h',
    material: 'Wheel-thrown porcelain stoneware',
    care: 'Dishwasher safe; oven safe up to 200°C.',
    shipping: 'Ships in 1–2 business days.',
    description:
      'A wide, shallow centerpiece bowl crafted for shared salads, citrus, or pasta. Raised rim creates a quiet frame around the table.',
    accent: '#d8d2c7',
    swatches: [
      { name: 'Bone', hex: '#e3ddd2' },
      { name: 'Moss', hex: '#83917e' },
      { name: 'Pebble', hex: '#9f9991' },
    ],
    shape: 'bowl',
  },
  {
    id: 'fenn-oak-bench',
    name: 'Fenn Entryway Bench',
    category: 'Furniture',
    price: 420,
    badge: 'Limited',
    rating: 4.9,
    reviewCount: 29,
    dimensions: '115 cm × 34 cm × 44 cm',
    material: 'Solid European white oak, mortise-and-tenon joinery',
    care: 'Dust weekly; condition with natural beeswax oil.',
    shipping: 'White-glove delivery available in 5–7 business days.',
    description:
      'Slim proportions designed for hallways, bedrooms, and dining tables. Crafted without visible hardware so the continuous wood grain takes center stage.',
    accent: '#ba9a74',
    swatches: [
      { name: 'Soap Oak', hex: '#d8c0a0' },
      { name: 'Warm Oak', hex: '#b69065' },
    ],
    shape: 'bench',
  },
  {
    id: 'lin-carafe-set',
    name: 'Lin Ribbed Carafe',
    category: 'Kitchen',
    price: 62,
    badge: 'New',
    rating: 4.7,
    reviewCount: 44,
    dimensions: '10 cm dia × 22 cm h · 1.1 L',
    material: 'Mouth-blown borosilicate glass',
    care: 'Hand wash recommended to preserve clarity.',
    shipping: 'Ships in 1–2 business days.',
    description:
      'Delicate vertical fluting catches afternoon sunlight while keeping the carafe comfortable to grip and pour. Sized to fit standard refrigerator doors.',
    accent: '#b9cad0',
    swatches: [
      { name: 'Clear Mist', hex: '#c8d6dc' },
      { name: 'Smoke', hex: '#868d91' },
      { name: 'Amber', hex: '#cfa878' },
    ],
    shape: 'carafe',
  },
  {
    id: 'sable-incense-holder',
    name: 'Sable Ceramic Dish',
    category: 'Ceramics',
    price: 38,
    badge: '',
    rating: 4.8,
    reviewCount: 96,
    dimensions: '13 cm dia × 2.5 cm h',
    material: 'Raw black stoneware, satin interior glaze',
    care: 'Rinse gently with warm water.',
    shipping: 'Ships in 1 business day.',
    description:
      'A pocket-sized catchall for incense cones, rings, or keys by the front door. Sculptural dimple keeps ash neatly contained.',
    accent: '#635f5a',
    swatches: [
      { name: 'Basalt', hex: '#4f4c49' },
      { name: 'Limestone', hex: '#cdc5b8' },
    ],
    shape: 'bowl',
  },
  {
    id: 'hali-sconce',
    name: 'Hali Arc Wall Sconce',
    category: 'Lighting',
    price: 142,
    badge: '',
    rating: 4.7,
    reviewCount: 31,
    dimensions: '18 cm × 24 cm × 12 cm projection',
    material: 'Brushed brass arm, frosted opal glass globe',
    care: 'Wipe metal with a dry microfiber cloth.',
    shipping: 'Ships in 2–3 business days.',
    description:
      'Quietly luminous wall lighting designed for reading nooks and hallways. Mounts vertically or horizontally with an optional plug-in cord.',
    accent: '#d8c49e',
    swatches: [
      { name: 'Brushed Brass', hex: '#c9ae79' },
      { name: 'Matte Black', hex: '#343436' },
    ],
    shape: 'lamp',
  },
];

const CATEGORIES = ['All', 'Ceramics', 'Lighting', 'Textiles', 'Furniture', 'Kitchen'];
const CART_KEY = 'looma_cart';
const PROMO_KEY = 'looma_promo';
const THEME_KEY = 'looma_theme';

const SAMPLE_REVIEWS = [
  {
    author: 'Hannah K.',
    rating: 5,
    date: '2 weeks ago',
    body: 'The finish feels genuinely handmade and pairs beautifully with neutral linen and oak. Packed thoughtfully with zero plastic.',
  },
  {
    author: 'David R.',
    rating: 5,
    date: '1 month ago',
    body: 'Exactly as described—understated, weighty, and built to last. Already ordered a second piece for our dining shelf.',
  },
  {
    author: 'Maya S.',
    rating: 4,
    date: '1 month ago',
    body: 'Gorgeous silhouette and fast shipping. Slightly warmer in tone under evening light, which we actually love.',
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

function formatMoney(amount) {
  return `$${Number(amount).toFixed(2).replace(/\.00$/, '')}`;
}

function formatMoneyExact(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];
}

function addToCart(productId, qty = 1, swatchName = '') {
  const product = getProductById(productId);
  const chosenSwatch = swatchName || product.swatches[0]?.name || 'Standard';
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id && item.swatch === chosenSwatch);

  if (existing) {
    existing.qty = Math.min(20, existing.qty + qty);
  } else {
    cart.push({ id: product.id, qty, swatch: chosenSwatch });
  }

  saveCart(cart);
  showToast(`Added ${product.name} to bag`);
}

function updateCartBadge() {
  const totalQty = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(totalQty);
    el.style.display = totalQty > 0 ? 'inline-flex' : 'none';
  });
}

let toastTimer;
function showToast(message) {
  let toast = document.querySelector('.looma-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'looma-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = 'none';
  }, 2400);
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    const sun = btn.querySelector('[data-icon-sun]');
    const moon = btn.querySelector('[data-icon-moon]');
    if (sun && moon) {
      sun.style.display = theme === 'dark' ? 'block' : 'none';
      moon.style.display = theme === 'dark' ? 'none' : 'block';
    }
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  });
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved ?? preferred);

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  });
}

function productSvg(product, overrideColor) {
  const color = escapeHtml(overrideColor || product.accent);
  const silhouettes = {
    vase: `<path d="M84 48h32l-4 18c16 14 24 38 22 68-2 22-14 38-34 38s-32-16-34-38c-2-30 6-54 22-68l-4-18z" fill="${color}" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/><ellipse cx="100" cy="48" rx="16" ry="5" fill="currentColor" fill-opacity="0.12"/>`,
    lamp: `<path d="M62 86h76l-14-38H76L62 86z" fill="${color}" stroke="currentColor" stroke-opacity="0.16" stroke-width="2"/><rect x="96" y="86" width="8" height="62" rx="4" fill="currentColor" fill-opacity="0.26"/><rect x="74" y="148" width="52" height="12" rx="6" fill="currentColor" fill-opacity="0.22"/>`,
    pendant: `<line x1="100" y1="20" x2="100" y2="70" stroke="currentColor" stroke-opacity="0.35" stroke-width="2.5"/><path d="M46 124c0-32 24-56 54-56s54 24 54 56H46z" fill="${color}" stroke="currentColor" stroke-opacity="0.16" stroke-width="2"/><ellipse cx="100" cy="124" rx="54" ry="8" fill="currentColor" fill-opacity="0.08"/>`,
    textile: `<rect x="46" y="54" width="108" height="92" rx="12" fill="${color}" stroke="currentColor" stroke-opacity="0.15" stroke-width="2"/><line x1="46" y1="84" x2="154" y2="84" stroke="currentColor" stroke-opacity="0.12" stroke-width="2"/><line x1="46" y1="114" x2="154" y2="114" stroke="currentColor" stroke-opacity="0.12" stroke-width="2"/>`,
    table: `<ellipse cx="100" cy="68" rx="54" ry="14" fill="${color}" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/><path d="M68 80l-12 72h14l10-70M132 80l12 72h-14l-10-70" stroke="currentColor" stroke-opacity="0.28" stroke-width="6" stroke-linecap="round"/>`,
    bench: `<rect x="34" y="84" width="132" height="18" rx="6" fill="${color}" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/><rect x="48" y="102" width="12" height="44" rx="4" fill="currentColor" fill-opacity="0.28"/><rect x="140" y="102" width="12" height="44" rx="4" fill="currentColor" fill-opacity="0.28"/>`,
    mug: `<rect x="66" y="68" width="60" height="72" rx="12" fill="${color}" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/><path d="M126 84h12c10 0 16 7 16 18s-6 18-16 18h-12" fill="none" stroke="currentColor" stroke-opacity="0.26" stroke-width="6" stroke-linecap="round"/>`,
    bowl: `<path d="M40 94h120c-4 34-26 52-60 52s-56-18-60-52z" fill="${color}" stroke="currentColor" stroke-opacity="0.18" stroke-width="2"/><ellipse cx="100" cy="94" rx="60" ry="10" fill="currentColor" fill-opacity="0.1"/>`,
    carafe: `<path d="M84 42h32v24l18 44c6 18-2 46-34 46s-40-28-34-46l18-44V42z" fill="${color}" fill-opacity="0.72" stroke="currentColor" stroke-opacity="0.22" stroke-width="2"/><line x1="90" y1="74" x2="90" y2="140" stroke="white" stroke-opacity="0.45" stroke-width="3"/>`,
  };
  const body = silhouettes[product.shape] ?? silhouettes.vase;
  return `<svg viewBox="0 0 200 200" width="100%" height="100%" aria-hidden="true">${body}</svg>`;
}

function renderProductCard(product) {
  const badgeHtml = product.badge
    ? `<span class="looma-badge" style="position:absolute;top:0.75rem;left:0.75rem;">${escapeHtml(product.badge)}</span>`
    : '';

  return `
    <article class="looma-card">
      <a href="product.html?id=${encodeURIComponent(product.id)}" style="position:relative;display:block;aspect-ratio:1/1;background-color:var(--color-surface);padding:1.25rem;">
        ${badgeHtml}
        ${productSvg(product)}
      </a>
      <div class="p-4 flex flex-col gap-2" style="flex:1;">
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-xs text-looma-muted uppercase tracking-wider">${escapeHtml(product.category)}</p>
            <h3 class="text-base font-medium mt-0.5">
              <a href="product.html?id=${encodeURIComponent(product.id)}" class="hover:underline">${escapeHtml(product.name)}</a>
            </h3>
          </div>
          <span class="text-sm font-semibold">${formatMoney(product.price)}</span>
        </div>
        <div class="flex items-center justify-between gap-2 mt-auto pt-2">
          <span class="text-xs text-looma-muted">★ ${product.rating.toFixed(1)} (${product.reviewCount})</span>
          <button type="button" class="looma-btn-outline" style="padding:0.35rem 0.85rem;font-size:0.8rem;" data-add-id="${escapeHtml(product.id)}">
            Add to bag
          </button>
        </div>
      </div>
    </article>
  `;
}

function bindAddButtons(root = document) {
  root.querySelectorAll('[data-add-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(btn.getAttribute('data-add-id'), 1);
    });
  });
}

function initHome() {
  const grid = document.querySelector('[data-bestseller-grid]');
  if (grid) {
    const featured = PRODUCTS.filter((p) => p.badge === 'Bestseller').slice(0, 4);
    grid.innerHTML = featured.map(renderProductCard).join('');
    bindAddButtons(grid);
  }

  const newsletterForm = document.querySelector('[data-newsletter-form]');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const message = newsletterForm.querySelector('[data-newsletter-msg]');
      const email = (input?.value ?? '').trim();
      if (!email?.includes('@')) {
        if (message) {
          message.textContent = 'Please enter a valid email address.';
          message.className = 'text-xs text-looma-danger mt-2';
        }
        return;
      }
      if (message) {
        message.textContent = `Welcome to Looma — ${email} is now subscribed for seasonal drops.`;
        message.className = 'text-xs text-looma-success mt-2';
      }
      if (input) input.value = '';
    });
  }
}

function initShop() {
  const chipRow = document.querySelector('[data-category-chips]');
  const grid = document.querySelector('[data-shop-grid]');
  const countEl = document.querySelector('[data-shop-count]');
  const searchInput = document.querySelector('[data-shop-search]');
  const sortSelect = document.querySelector('[data-shop-sort]');
  if (!grid || !chipRow) return;

  const params = new URLSearchParams(window.location.search);
  let activeCategory = CATEGORIES.includes(params.get('category')) ? params.get('category') : 'All';

  function renderChips() {
    chipRow.innerHTML = CATEGORIES.map(
      (cat) => `
        <button type="button" class="looma-chip ${cat === activeCategory ? 'looma-chip-active' : ''}" data-category="${escapeHtml(cat)}">
          ${escapeHtml(cat)}
        </button>
      `,
    ).join('');
    chipRow.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category');
        renderChips();
        renderGrid();
      });
    });
  }

  function renderGrid() {
    const query = (searchInput?.value ?? '').trim().toLowerCase();
    const sort = sortSelect?.value ?? 'featured';

    let items = PRODUCTS.filter((p) => {
      const matchCat = activeCategory === 'All' || p.category === activeCategory;
      const matchQuery =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query);
      return matchCat && matchQuery;
    });

    if (sort === 'price-asc') items = [...items].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') items = [...items].sort((a, b) => b.price - a.price);
    if (sort === 'rating') items = [...items].sort((a, b) => b.rating - a.rating);

    if (countEl) {
      countEl.textContent = `${items.length} ${items.length === 1 ? 'object' : 'objects'}`;
    }

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="p-10 text-center border border-looma rounded-2xl bg-looma-card" style="grid-column:1 / -1;">
          <p class="font-medium">No objects match your search.</p>
          <p class="text-sm text-looma-muted mt-1">Try clearing filters or searching for lighting, linen, or stoneware.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map(renderProductCard).join('');
    bindAddButtons(grid);
  }

  searchInput?.addEventListener('input', renderGrid);
  sortSelect?.addEventListener('change', renderGrid);
  renderChips();
  renderGrid();
}

function initProduct() {
  const container = document.querySelector('[data-product-detail]');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const product = getProductById(params.get('id'));
  let selectedSwatch = product.swatches[0]?.name ?? 'Standard';
  let selectedSwatchHex = product.swatches[0]?.hex ?? product.accent;
  let qty = 1;

  document.title = `${product.name} — Looma`;

  const swatchesHtml = product.swatches
    .map(
      (swatch, index) => `
        <button
          type="button"
          class="looma-swatch ${index === 0 ? 'looma-swatch-active' : ''}"
          style="background-color:${escapeHtml(swatch.hex)};"
          aria-label="Select finish ${escapeHtml(swatch.name)}"
          data-swatch-name="${escapeHtml(swatch.name)}"
          data-swatch-hex="${escapeHtml(swatch.hex)}"
        ></button>
      `,
    )
    .join('');

  container.innerHTML = `
    <div class="grid gap-10" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));align-items:start;">
      <div class="rounded-2xl border border-looma bg-looma-surface p-8 flex items-center justify-center" style="aspect-ratio:1/1;" data-product-visual>
        ${productSvg(product, selectedSwatchHex)}
      </div>
      <div class="flex flex-col gap-5">
        <div>
          <p class="text-xs text-looma-muted uppercase tracking-wider">${escapeHtml(product.category)}</p>
          <h1 class="text-3xl font-semibold tracking-tight mt-1">${escapeHtml(product.name)}</h1>
          <div class="flex items-center gap-3 mt-2">
            <span class="text-xl font-semibold">${formatMoney(product.price)}</span>
            <span class="text-sm text-looma-muted">★ ${product.rating.toFixed(1)} · ${product.reviewCount} reviews</span>
            ${product.badge ? `<span class="looma-badge">${escapeHtml(product.badge)}</span>` : ''}
          </div>
        </div>

        <p class="text-sm text-looma-muted leading-relaxed">${escapeHtml(product.description)}</p>

        <div>
          <p class="text-xs font-medium uppercase tracking-wider text-looma-muted mb-2">
            Finish: <span class="text-looma" data-swatch-label>${escapeHtml(selectedSwatch)}</span>
          </p>
          <div class="flex items-center gap-3">${swatchesHtml}</div>
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-1">
          <div class="looma-stepper" role="group" aria-label="Quantity">
            <button type="button" class="looma-stepper-btn" data-qty-minus aria-label="Decrease quantity">−</button>
            <span class="px-4 text-sm font-medium" data-qty-val>1</span>
            <button type="button" class="looma-stepper-btn" data-qty-plus aria-label="Increase quantity">+</button>
          </div>
          <button type="button" class="looma-btn" style="flex:1;min-width:180px;" data-detail-add>
            Add to bag — ${formatMoney(product.price)}
          </button>
        </div>

        <div class="border-t border-looma pt-4 mt-2 flex flex-col gap-3">
          <details open class="border-b border-looma pb-3">
            <summary class="text-sm font-medium cursor-pointer">Dimensions</summary>
            <p class="text-sm text-looma-muted mt-2">${escapeHtml(product.dimensions)}</p>
          </details>
          <details class="border-b border-looma pb-3">
            <summary class="text-sm font-medium cursor-pointer">Materials</summary>
            <p class="text-sm text-looma-muted mt-2">${escapeHtml(product.material)}</p>
          </details>
          <details class="border-b border-looma pb-3">
            <summary class="text-sm font-medium cursor-pointer">Care</summary>
            <p class="text-sm text-looma-muted mt-2">${escapeHtml(product.care)}</p>
          </details>
          <details class="border-b border-looma pb-3">
            <summary class="text-sm font-medium cursor-pointer">Shipping &amp; returns</summary>
            <p class="text-sm text-looma-muted mt-2">${escapeHtml(product.shipping)}</p>
          </details>
        </div>
      </div>
    </div>
  `;

  const visual = container.querySelector('[data-product-visual]');
  const swatchLabel = container.querySelector('[data-swatch-label]');
  const qtyVal = container.querySelector('[data-qty-val]');
  const addBtn = container.querySelector('[data-detail-add]');

  container.querySelectorAll('[data-swatch-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      for (const b of container.querySelectorAll('[data-swatch-name]')) {
        b.classList.remove('looma-swatch-active');
      }
      btn.classList.add('looma-swatch-active');
      selectedSwatch = btn.getAttribute('data-swatch-name');
      selectedSwatchHex = btn.getAttribute('data-swatch-hex');
      if (swatchLabel) swatchLabel.textContent = selectedSwatch;
      if (visual) visual.innerHTML = productSvg(product, selectedSwatchHex);
    });
  });

  function updateQtyUi() {
    if (qtyVal) qtyVal.textContent = String(qty);
    if (addBtn) addBtn.textContent = `Add to bag — ${formatMoney(product.price * qty)}`;
  }

  container.querySelector('[data-qty-minus]')?.addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    updateQtyUi();
  });
  container.querySelector('[data-qty-plus]')?.addEventListener('click', () => {
    qty = Math.min(20, qty + 1);
    updateQtyUi();
  });
  addBtn?.addEventListener('click', () => addToCart(product.id, qty, selectedSwatch));

  const reviewsEl = document.querySelector('[data-product-reviews]');
  if (reviewsEl) {
    reviewsEl.innerHTML = SAMPLE_REVIEWS.map(
      (review) => `
        <article class="p-5 rounded-xl border border-looma bg-looma-card">
          <div class="flex items-center justify-between gap-2">
            <span class="font-medium text-sm">${escapeHtml(review.author)}</span>
            <span class="text-xs text-looma-muted">${escapeHtml(review.date)}</span>
          </div>
          <p class="text-xs text-looma-accent mt-1">${'★'.repeat(review.rating)}</p>
          <p class="text-sm text-looma-muted mt-2 leading-relaxed">${escapeHtml(review.body)}</p>
        </article>
      `,
    ).join('');
  }

  const relatedEl = document.querySelector('[data-related-grid]');
  if (relatedEl) {
    const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
    relatedEl.innerHTML = related.map(renderProductCard).join('');
    bindAddButtons(relatedEl);
  }
}

function initCart() {
  const itemsEl = document.querySelector('[data-cart-items]');
  const summaryEl = document.querySelector('[data-cart-summary]');
  const emptyEl = document.querySelector('[data-cart-empty]');
  const layoutEl = document.querySelector('[data-cart-layout]');
  const confirmEl = document.querySelector('[data-order-confirmation]');
  const promoForm = document.querySelector('[data-promo-form]');
  const promoMsg = document.querySelector('[data-promo-msg]');
  const checkoutForm = document.querySelector('[data-checkout-form]');
  if (!itemsEl || !summaryEl) return;

  let appliedPromo = localStorage.getItem(PROMO_KEY) === 'LOOMA10' ? 'LOOMA10' : '';

  function renderCart() {
    const cart = getCart();
    if (cart.length === 0) {
      if (layoutEl) layoutEl.style.display = 'none';
      if (emptyEl) emptyEl.style.display = 'block';
      return;
    }

    if (layoutEl) layoutEl.style.display = 'grid';
    if (emptyEl) emptyEl.style.display = 'none';

    itemsEl.innerHTML = cart
      .map((item, idx) => {
        const product = getProductById(item.id);
        const swatchObj = product.swatches.find((s) => s.name === item.swatch);
        return `
          <div class="flex flex-wrap items-center gap-4 p-4 rounded-xl border border-looma bg-looma-card">
            <a href="product.html?id=${encodeURIComponent(product.id)}" class="rounded-lg bg-looma-surface p-2 shrink-0" style="width:76px;height:76px;display:block;">
              ${productSvg(product, swatchObj?.hex)}
            </a>
            <div style="flex:1;min-width:160px;">
              <h3 class="font-medium text-sm">
                <a href="product.html?id=${encodeURIComponent(product.id)}" class="hover:underline">${escapeHtml(product.name)}</a>
              </h3>
              <p class="text-xs text-looma-muted mt-0.5">Finish: ${escapeHtml(item.swatch)}</p>
              <p class="text-sm font-medium mt-1">${formatMoney(product.price)}</p>
            </div>
            <div class="looma-stepper">
              <button type="button" class="looma-stepper-btn" data-dec="${idx}" aria-label="Decrease quantity of ${escapeHtml(product.name)}">−</button>
              <span class="px-3 text-sm font-medium">${item.qty}</span>
              <button type="button" class="looma-stepper-btn" data-inc="${idx}" aria-label="Increase quantity of ${escapeHtml(product.name)}">+</button>
            </div>
            <div class="flex flex-col items-end gap-1" style="min-width:74px;">
              <span class="font-semibold text-sm">${formatMoney(product.price * item.qty)}</span>
              <button type="button" class="text-xs text-looma-muted hover:underline" data-remove="${idx}">Remove</button>
            </div>
          </div>
        `;
      })
      .join('');

    itemsEl.querySelectorAll('[data-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dec'));
        const next = getCart();
        if (next[idx].qty <= 1) {
          next.splice(idx, 1);
        } else {
          next[idx].qty -= 1;
        }
        saveCart(next);
        renderCart();
      });
    });

    itemsEl.querySelectorAll('[data-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-inc'));
        const next = getCart();
        next[idx].qty = Math.min(20, next[idx].qty + 1);
        saveCart(next);
        renderCart();
      });
    });

    itemsEl.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-remove'));
        const next = getCart();
        next.splice(idx, 1);
        saveCart(next);
        renderCart();
      });
    });

    const subtotal = cart.reduce((sum, item) => sum + getProductById(item.id).price * item.qty, 0);
    const discount = appliedPromo === 'LOOMA10' ? subtotal * 0.1 : 0;
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= 120 ? 0 : 12;
    const tax = afterDiscount * 0.08;
    const total = afterDiscount + shipping + tax;

    summaryEl.innerHTML = `
      <div class="flex justify-between text-sm"><span class="text-looma-muted">Subtotal</span><span>${formatMoneyExact(subtotal)}</span></div>
      ${
        discount > 0
          ? `<div class="flex justify-between text-sm text-looma-success"><span>Promo (LOOMA10)</span><span>−${formatMoneyExact(discount)}</span></div>`
          : ''
      }
      <div class="flex justify-between text-sm"><span class="text-looma-muted">Shipping</span><span>${shipping === 0 ? 'Free' : formatMoneyExact(shipping)}</span></div>
      <div class="flex justify-between text-sm"><span class="text-looma-muted">Estimated tax</span><span>${formatMoneyExact(tax)}</span></div>
      <div class="flex justify-between text-base font-semibold border-t border-looma pt-3 mt-1"><span>Total</span><span>${formatMoneyExact(total)}</span></div>
    `;
  }

  promoForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = promoForm.querySelector('input');
    const code = (input?.value ?? '').trim().toUpperCase();
    if (code === 'LOOMA10') {
      appliedPromo = 'LOOMA10';
      localStorage.setItem(PROMO_KEY, 'LOOMA10');
      if (promoMsg) {
        promoMsg.textContent = '10% discount applied with LOOMA10.';
        promoMsg.className = 'text-xs text-looma-success mt-2';
      }
    } else {
      appliedPromo = '';
      localStorage.removeItem(PROMO_KEY);
      if (promoMsg) {
        promoMsg.textContent = 'Unknown code. Try LOOMA10 for 10% off.';
        promoMsg.className = 'text-xs text-looma-danger mt-2';
      }
    }
    renderCart();
  });

  checkoutForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const errorEl = checkoutForm.querySelector('[data-checkout-error]');
    const name = checkoutForm.querySelector('[name="fullName"]')?.value.trim();
    const email = checkoutForm.querySelector('[name="email"]')?.value.trim();
    const address = checkoutForm.querySelector('[name="address"]')?.value.trim();
    const city = checkoutForm.querySelector('[name="city"]')?.value.trim();
    const card = checkoutForm.querySelector('[name="card"]')?.value.trim();

    if (!name || !email?.includes('@') || !address || !city || !card || card.length < 4) {
      if (errorEl) {
        errorEl.textContent = 'Please complete all shipping fields and a valid email address.';
        errorEl.style.display = 'block';
      }
      return;
    }

    if (errorEl) errorEl.style.display = 'none';
    const orderNum = `LM-${Math.floor(100000 + Math.random() * 900000)}`;
    saveCart([]);
    localStorage.removeItem(PROMO_KEY);
    if (layoutEl) layoutEl.style.display = 'none';
    if (emptyEl) emptyEl.style.display = 'none';
    if (confirmEl) {
      confirmEl.style.display = 'block';
      confirmEl.innerHTML = `
        <div class="p-10 rounded-2xl border border-looma bg-looma-card text-center max-w-xl mx-auto">
          <p class="looma-badge mb-3">Order confirmed</p>
          <h2 class="text-2xl font-semibold">Thank you, ${escapeHtml(name)}.</h2>
          <p class="text-sm text-looma-muted mt-2">
            Your order <strong>${escapeHtml(orderNum)}</strong> has been received. A confirmation receipt was sent to ${escapeHtml(email)}.
          </p>
          <a href="shop.html" class="looma-btn mt-6">Continue shopping</a>
        </div>
      `;
    }
  });

  renderCart();
}

function initActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    const target = link.getAttribute('href');
    if (target === current || (current === '' && target === 'index.html')) {
      link.classList.add('looma-nav-link-active');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initActiveNav();
  updateCartBadge();

  const page = document.body.getAttribute('data-page');
  if (page === 'home') initHome();
  if (page === 'shop') initShop();
  if (page === 'product') initProduct();
  if (page === 'cart') initCart();
});
