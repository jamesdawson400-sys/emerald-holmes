/* ============================================================
   EMERALD HOLMES — shared site script
   Pages share product catalogue, cart, drawers, FAQ behaviour.
   Each module is bound only if its DOM hooks exist on the page,
   so the same script can power the homepage and the PDP.
   Cart persists in localStorage so it survives navigation.
   In Shopify: products → product.json, cart → /cart.js endpoints,
   subscribe → selling_plan_groups.
   ============================================================ */

/* -----------------------------------------------------------
   PRODUCT CATALOGUE
   ----------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 'pack-60',
    name: '60 Sheets',
    sub: '1 Pack · 60 washes',
    sheets: 60,
    price: 20.99,
    rrp: null,
    featured: false,
    badge: null,
    href: 'product.html',
    img: 'https://myemeraldhomes.com/cdn/shop/files/Welcome_Pacl_60_Eco_Laundry_Sheets_Non_Bio.png?v=1767183335&width=900',
    gallery: [
      'https://myemeraldhomes.com/cdn/shop/files/Welcome_Pacl_60_Eco_Laundry_Sheets_Non_Bio.png?v=1767183335&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/IMG_2631_3.jpg?v=1767183335&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Ingredients_2.jpg?v=1748552335&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Ingredients_4.jpg?v=1748552334&width=1400'
    ],
    features: [
      '60 pre-measured sheets',
      'OECD-301B biodegradable',
      'Fresh linen scent'
    ]
  },
  {
    id: 'pack-120',
    name: '2 Pack',
    sub: '120 sheets · 120 washes',
    sheets: 120,
    price: 33.58,
    rrp: 41.98,
    featured: true,
    badge: 'Most Popular',
    href: 'product.html',
    img: 'https://myemeraldhomes.com/cdn/shop/files/Untitled_design_2-removebg-preview.png?v=1733340968&width=900',
    gallery: [
      'https://myemeraldhomes.com/cdn/shop/files/Untitled_design_2-removebg-preview.png?v=1733340968&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Welcome_Pacl_60_Eco_Laundry_Sheets_Non_Bio.png?v=1767183335&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Gemini_Generated_Image_fy6cnvfy6cnvfy6c_4.png?v=1767183945&width=1400'
    ],
    features: [
      'Save €8.40 vs buying singles',
      'Free shipping',
      '~4 months of washes'
    ]
  },
  {
    id: 'pack-180',
    name: '3 Pack',
    sub: '180 sheets · 180 washes',
    sheets: 180,
    price: 45.00,
    rrp: 62.97,
    featured: false,
    badge: 'Best Value',
    href: 'product.html',
    img: 'https://myemeraldhomes.com/cdn/shop/files/Gemini_Generated_Image_fy6cnvfy6cnvfy6c_4.png?v=1767183945&width=900',
    gallery: [
      'https://myemeraldhomes.com/cdn/shop/files/Gemini_Generated_Image_fy6cnvfy6cnvfy6c_4.png?v=1767183945&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Untitled_design_2-removebg-preview.png?v=1733340968&width=1400',
      'https://myemeraldhomes.com/cdn/shop/files/Welcome_Pacl_60_Eco_Laundry_Sheets_Non_Bio.png?v=1767183335&width=1400'
    ],
    features: [
      'Save €17.97 vs buying singles',
      'Free shipping',
      '~6 months of washes'
    ]
  }
];

const SUB_DISCOUNT = 0.15; // default subscribe rate (6-week cadence)
const CADENCE_DISCOUNT = { 8: 0.10, 6: 0.15, 4: 0.20 };
const fmt = n => '€' + n.toFixed(2);
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* -----------------------------------------------------------
   CART — localStorage-backed, shared across pages
   ----------------------------------------------------------- */
const CART_KEY = 'eh.cart.v1';
let cart = [];
try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { cart = []; }
function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

function addToCart(productId, purchaseType, cadence, qty) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  const unit = purchaseType === 'sub'
    ? p.price * (1 - CADENCE_DISCOUNT[cadence])
    : p.price;
  const existing = cart.find(i =>
    i.productId === productId &&
    i.purchaseType === purchaseType &&
    (purchaseType === 'one' || i.cadence === cadence)
  );
  if (existing) existing.qty += qty;
  else cart.push({ productId, purchaseType, cadence, qty, unitPrice: unit });
  saveCart();
  renderCart();
}

function renderCart() {
  const cartCount = $('#cartCount');
  const cartBody = $('#cartBody');
  const cartFoot = $('#cartFoot');

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  if (cartCount) cartCount.textContent = totalQty;
  if (!cartBody) return;

  if (cart.length === 0) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <h4>Your bag is empty</h4>
        <p>Time to make the switch.</p>
        <a href="index.html#products" class="btn btn-primary btn-sm" style="margin-top:20px;">Shop sheets</a>
      </div>`;
    if (cartFoot) cartFoot.style.display = 'none';
    return;
  }

  cartBody.innerHTML = `<div class="cart-items">${cart.map((item, idx) => {
    const p = PRODUCTS.find(x => x.id === item.productId);
    const subBadge = item.purchaseType === 'sub'
      ? `<span class="badge-sub">Save ${Math.round(CADENCE_DISCOUNT[item.cadence] * 100)}%</span>`
      : '';
    return `
      <div class="cart-item">
        <div class="cart-thumb"><img src="${p.img}" alt=""></div>
        <div>
          <div class="cart-name">${p.name}</div>
          <div class="cart-meta">${item.purchaseType === 'sub' ? `Every ${item.cadence} weeks` : 'One-time'}${subBadge}</div>
          <div class="cart-qty">
            <button data-action="dec" data-idx="${idx}">−</button>
            <span class="val">${item.qty}</span>
            <button data-action="inc" data-idx="${idx}">+</button>
          </div>
        </div>
        <div class="cart-right">
          <div class="cart-price">${fmt(item.unitPrice * item.qty)}</div>
          <button class="cart-remove" data-action="rm" data-idx="${idx}">Remove</button>
        </div>
      </div>`;
  }).join('')}</div>`;

  if (cartFoot) cartFoot.style.display = 'block';
  const subtotal = cart.reduce((s, i) => s + (i.unitPrice * i.qty), 0);
  const totalPacks = cart.reduce((s, i) => s + i.qty, 0);
  const subtotalEl = $('#cartSubtotal');
  if (subtotalEl) subtotalEl.textContent = fmt(subtotal);

  const ship = $('#shipProgress');
  if (ship) {
    if (totalPacks >= 2) {
      ship.innerHTML = `<strong>✓ You've unlocked free shipping.</strong>`;
    } else {
      const pct = (totalPacks / 2) * 100;
      ship.innerHTML = `Add ${2 - totalPacks} more pack for free shipping
        <div class="ship-bar"><div class="ship-bar-fill" style="width:${pct}%"></div></div>`;
    }
  }

  cartBody.querySelectorAll('[data-action]').forEach(b => {
    b.addEventListener('click', () => {
      const idx = +b.dataset.idx;
      const a = b.dataset.action;
      if (a === 'inc') cart[idx].qty++;
      if (a === 'dec') { cart[idx].qty--; if (cart[idx].qty < 1) cart.splice(idx, 1); }
      if (a === 'rm') cart.splice(idx, 1);
      saveCart();
      renderCart();
    });
  });
}

/* -----------------------------------------------------------
   CART DRAWER (right-side slide-in)
   ----------------------------------------------------------- */
function initCartDrawer() {
  const cartEl = $('#cart');
  const cartOverlay = $('#cartOverlay');
  if (!cartEl) return;

  const open = () => { cartEl.classList.add('open'); cartOverlay.classList.add('open'); document.body.classList.add('no-scroll'); };
  const close = () => { cartEl.classList.remove('open'); cartOverlay.classList.remove('open'); document.body.classList.remove('no-scroll'); };

  $('#cartOpen')?.addEventListener('click', open);
  $('#cartClose')?.addEventListener('click', close);
  cartOverlay?.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cartEl.classList.contains('open')) close(); });

  // Expose for cross-page hooks
  window.openCart = open;
  window.closeCart = close;
}

/* -----------------------------------------------------------
   PRODUCT CARDS (homepage grid)
   ----------------------------------------------------------- */
function initProductGrid() {
  const grid = $('#productGrid');
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(p => {
    const subPrice = p.price * (1 - SUB_DISCOUNT);
    const strike = p.rrp || p.price;
    return `
      <article class="product-card ${p.featured ? 'featured' : ''}" data-id="${p.id}">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        <a href="${p.href}?id=${p.id}" class="card-visual">
          <img src="${p.img}" alt="${p.name}" loading="lazy" />
        </a>
        <h3><a href="${p.href}?id=${p.id}">${p.name}</a></h3>
        <div class="sub">${p.sub}</div>
        <ul class="card-features">${p.features.map(f => `<li>${f}</li>`).join('')}</ul>
        <div class="price-row">
          <span class="price">${fmt(subPrice)}</span>
          <span class="price-strike">${fmt(strike)}</span>
        </div>
        <div class="per-wash">${fmt(subPrice / p.sheets)} per wash · Subscribe price</div>
        <div class="card-actions">
          <a href="${p.href}?id=${p.id}" class="btn ${p.featured ? 'btn-primary' : 'btn-outline'} btn-block">View product</a>
          <button class="btn btn-link open-drawer" data-id="${p.id}">Quick add →</button>
        </div>
      </article>`;
  }).join('');
}

/* -----------------------------------------------------------
   PRODUCT QUICK-ADD DRAWER (homepage only)
   ----------------------------------------------------------- */
function initQuickDrawer() {
  const drawer = $('#drawer');
  const overlay = $('#drawerOverlay');
  if (!drawer) return;

  let state = { productId: null, purchaseType: 'sub', cadence: 6, qty: 1 };

  const open = (id) => {
    state = { productId: id, purchaseType: 'sub', cadence: 6, qty: 1 };
    render();
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.classList.add('no-scroll');
  };
  const close = () => {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
  };

  function priceObj() {
    const p = PRODUCTS.find(x => x.id === state.productId);
    if (!p) return { price: 0 };
    if (state.purchaseType === 'sub') {
      const disc = CADENCE_DISCOUNT[state.cadence];
      const price = p.price * (1 - disc);
      return { price, strike: p.price, save: `Save ${Math.round(disc * 100)}%` };
    }
    return { price: p.price, strike: p.rrp, save: p.rrp ? `Save ${fmt(p.rrp - p.price)}` : null };
  }

  function render() {
    const p = PRODUCTS.find(x => x.id === state.productId);
    if (!p) return;
    $('#drTitle').textContent = p.name;
    $('#drName').textContent = p.name;
    $('#drSub').textContent = p.sub;

    $('#drMainImg').src = p.gallery[0];
    $('#drMainImg').alt = p.name;
    const thumbs = $('#drThumbs');
    thumbs.innerHTML = p.gallery.slice(0, 4).map((src, i) => `
      <div class="dr-thumb ${i === 0 ? 'active' : ''}" data-idx="${i}">
        <img src="${src}" alt="" loading="lazy"/>
      </div>`).join('');
    thumbs.querySelectorAll('.dr-thumb').forEach(t => {
      t.addEventListener('click', () => {
        thumbs.querySelectorAll('.dr-thumb').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        $('#drMainImg').src = p.gallery[+t.dataset.idx];
      });
    });

    $$('#purchaseType .ptype').forEach(b => b.classList.toggle('active', b.dataset.ptype === state.purchaseType));
    $('#cadence').classList.toggle('active', state.purchaseType === 'sub');
    $$('.cad-btn').forEach(b => b.classList.toggle('active', +b.dataset.cad === state.cadence));
    $('#drQty').textContent = state.qty;

    const pr = priceObj();
    $('#drPrice').textContent = fmt(pr.price);
    $('#drStrike').textContent = pr.strike ? fmt(pr.strike) : '';
    $('#drStrike').style.display = pr.strike ? 'inline' : 'none';
    $('#drSave').textContent = pr.save || '';
    $('#drSave').style.display = pr.save ? 'inline-block' : 'none';
    $('#drTotal').textContent = fmt(pr.price * state.qty);
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.open-drawer');
    if (btn) { e.preventDefault(); open(btn.dataset.id); }
  });
  $('#drawerClose').addEventListener('click', close);
  overlay.addEventListener('click', close);
  $('#purchaseType').addEventListener('click', e => {
    const b = e.target.closest('.ptype');
    if (!b) return;
    state.purchaseType = b.dataset.ptype;
    render();
  });
  $$('.cad-btn').forEach(b => b.addEventListener('click', () => { state.cadence = +b.dataset.cad; render(); }));
  $('#drQtyDown').addEventListener('click', () => { if (state.qty > 1) { state.qty--; render(); } });
  $('#drQtyUp').addEventListener('click', () => { state.qty++; render(); });
  $('#drAdd').addEventListener('click', () => {
    addToCart(state.productId, state.purchaseType, state.cadence, state.qty);
    close();
    showToast('Added to bag');
    setTimeout(() => window.openCart?.(), 280);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) close(); });
}

/* -----------------------------------------------------------
   PRODUCT DETAIL PAGE (product.html)
   ----------------------------------------------------------- */
function initPDP() {
  const pdp = $('#pdp');
  if (!pdp) return;

  // Determine product from ?id=
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id') || 'pack-60';
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];

  // Hydrate breadcrumb + sticky-bar product name (leave the marketing H1 as authored)
  $('#pdpCrumb').textContent = p.name;
  const stickyName = $('#pdpStickyName');
  if (stickyName) stickyName.textContent = p.name;

  // Gallery
  const main = $('#pdpMainImg');
  main.src = p.gallery[0];
  main.alt = p.name;
  const thumbs = $('#pdpThumbs');
  thumbs.innerHTML = p.gallery.map((src, i) => `
    <button class="pdp-thumb ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="View image ${i + 1}">
      <img src="${src}" alt=""/>
    </button>`).join('');
  thumbs.querySelectorAll('.pdp-thumb').forEach(t => {
    t.addEventListener('click', () => {
      thumbs.querySelectorAll('.pdp-thumb').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      main.src = p.gallery[+t.dataset.idx];
    });
  });

  // State + render
  let state = { purchaseType: 'sub', cadence: 6, qty: 1 };

  function priceObj() {
    if (state.purchaseType === 'sub') {
      const disc = CADENCE_DISCOUNT[state.cadence];
      const price = p.price * (1 - disc);
      return { price, strike: p.price, save: `Save ${Math.round(disc * 100)}%` };
    }
    return { price: p.price, strike: p.rrp, save: p.rrp ? `Save ${fmt(p.rrp - p.price)}` : null };
  }

  function render() {
    $$('.pdp-ptype').forEach(b => b.classList.toggle('active', b.dataset.ptype === state.purchaseType));
    $('#pdpCadence').classList.toggle('active', state.purchaseType === 'sub');
    $$('.pdp-cad').forEach(b => b.classList.toggle('active', +b.dataset.cad === state.cadence));
    $('#pdpQty').textContent = state.qty;

    const pr = priceObj();
    $('#pdpPrice').textContent = fmt(pr.price);
    const strikeEl = $('#pdpStrike');
    strikeEl.textContent = pr.strike ? fmt(pr.strike) : '';
    strikeEl.style.display = pr.strike ? 'inline' : 'none';
    const saveEl = $('#pdpSave');
    saveEl.textContent = pr.save || '';
    saveEl.style.display = pr.save ? 'inline-block' : 'none';
    $('#pdpPerWash').textContent = `${fmt(pr.price / p.sheets)} per wash`;
    $('#pdpAddTotal').textContent = fmt(pr.price * state.qty);
  }

  $$('.pdp-ptype').forEach(b => b.addEventListener('click', () => { state.purchaseType = b.dataset.ptype; render(); }));
  $$('.pdp-cad').forEach(b => b.addEventListener('click', () => { state.cadence = +b.dataset.cad; render(); }));
  $('#pdpQtyDown').addEventListener('click', () => { if (state.qty > 1) { state.qty--; render(); } });
  $('#pdpQtyUp').addEventListener('click', () => { state.qty++; render(); });
  $('#pdpAdd').addEventListener('click', () => {
    addToCart(p.id, state.purchaseType, state.cadence, state.qty);
    showToast('Added to bag');
    setTimeout(() => window.openCart?.(), 280);
  });

  // Tabs
  $$('.pdp-tab').forEach(t => {
    t.addEventListener('click', () => {
      $$('.pdp-tab').forEach(x => x.classList.remove('active'));
      $$('.pdp-pane').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      $(`#${t.dataset.target}`).classList.add('active');
    });
  });

  // Sticky-bar mobile button
  $('#pdpStickyAdd')?.addEventListener('click', () => $('#pdpAdd').click());

  // Bundle / cross-sell
  const bundleEl = $('#pdpBundle');
  if (bundleEl) {
    const others = PRODUCTS.filter(x => x.id !== p.id);
    bundleEl.innerHTML = others.map(o => {
      const oSub = o.price * (1 - SUB_DISCOUNT);
      return `
        <a class="bundle-card" href="product.html?id=${o.id}">
          <div class="bundle-thumb"><img src="${o.img}" alt="${o.name}"/></div>
          <div class="bundle-info">
            <h4>${o.name}</h4>
            <div class="bundle-sub">${o.sub}</div>
            <div class="bundle-price">${fmt(oSub)} <span class="strike">${fmt(o.rrp || o.price)}</span></div>
          </div>
          <span class="bundle-cta">View →</span>
        </a>`;
    }).join('');
  }

  render();
}

/* -----------------------------------------------------------
   FAQ accordion + filter (homepage)
   ----------------------------------------------------------- */
function initFAQ() {
  $$('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(o => {
        o.classList.remove('open');
        o.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) { item.classList.add('open'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
  $$('.faq-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.faq-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      $$('.faq-item').forEach(item => {
        const matches = filter === 'all' || item.dataset.cat === filter;
        item.setAttribute('data-visible', matches ? 'true' : 'false');
        if (!matches) {
          item.classList.remove('open');
          item.querySelector('.faq-a').style.maxHeight = null;
        }
      });
    });
  });
}

/* -----------------------------------------------------------
   REVIEWS expand
   ----------------------------------------------------------- */
function initReviews() {
  const grid = $('#reviewGrid');
  const toggle = $('#reviewsToggle');
  if (!grid || !toggle) return;
  toggle.addEventListener('click', () => {
    const expanded = grid.classList.toggle('expanded');
    toggle.textContent = expanded ? 'Show fewer' : 'Read all 17 reviews';
  });
}

/* -----------------------------------------------------------
   Email capture
   ----------------------------------------------------------- */
function initEmail() {
  const f = $('#emailForm');
  if (!f) return;
  f.addEventListener('submit', e => {
    e.preventDefault();
    $('#emailCapture').classList.add('success');
  });
}

/* -----------------------------------------------------------
   Toast
   ----------------------------------------------------------- */
let toastTimer;
function showToast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('visible'), 2000);
}

/* -----------------------------------------------------------
   Fade-in on scroll
   ----------------------------------------------------------- */
function initFadeIn() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold: 0, rootMargin: '0px 0px 80px 0px' });

  $$('.section, .pdp-gallery, .pdp-info').forEach(el => {
    // If already in viewport on load, show immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      el.classList.add('fade-in', 'visible');
    } else {
      el.classList.add('fade-in');
      observer.observe(el);
    }
  });
}

/* -----------------------------------------------------------
   PDP sticky-bar visibility (only visible after main CTA scrolls past)
   ----------------------------------------------------------- */
function initStickyBar() {
  const bar = $('#pdpSticky');
  const trigger = $('#pdpAdd');
  if (!bar || !trigger) return;
  const obs = new IntersectionObserver(([entry]) => {
    bar.classList.toggle('visible', !entry.isIntersecting);
  }, { rootMargin: '0px 0px -120px 0px' });
  obs.observe(trigger);
}

/* -----------------------------------------------------------
   Boot
   ----------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initCartDrawer();
  initProductGrid();
  initQuickDrawer();
  initPDP();
  initFAQ();
  initReviews();
  initEmail();
  initFadeIn();
  initStickyBar();
  renderCart();
});
