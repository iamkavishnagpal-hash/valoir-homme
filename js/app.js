/**
 * VALOIR // HOMME — Master Application State & Interaction Architecture
 * Luxury Menswear Gen Z E-Commerce & Editorial System
 */

(function() {
  'use strict';

  // --- 1. PRODUCT CATALOG DATABASE ---
  const ASSETS = window.VALOIR_ASSETS || {};

  const PRODUCTS = [
    {
      id: 'val-01',
      title: "L'Architecte Sculpted Greatcoat",
      category: 'outerwear',
      priceUSD: 4850,
      edition: 'Edition of 18',
      scarcity: 'Only 3 left',
      fabric: '720 GSM Japanese Melton Wool • Silk Cupro Lining • Silver Clasp',
      image: ASSETS.hero || 'assets/hero_model.jpg',
      sizes: ['I', 'II', 'III', 'IV'],
      details: 'Conceived in Tokyo, cut and assembled in Paris. Wide architectural shoulders, dropped gorge lapels, and hand-finished brushed sterling silver hook closures. Engineered with an internal horsehair canvas chest piece that molds to the masculine silhouette over decades.'
    },
    {
      id: 'val-02',
      title: 'Monolith Wrap Kimono Blazer',
      category: 'tailoring',
      priceUSD: 2950,
      edition: 'Edition of 24',
      scarcity: 'Only 5 left',
      fabric: 'Charcoal Slate Wool Crepe • Brushed Titanium Fastener • Raw Cuffs',
      image: ASSETS.kimono || 'assets/product_kimono.jpg',
      sizes: ['I', 'II', 'III'],
      details: 'A synthesis of traditional Kyoto garment architecture and brutalist Parisian tailoring. Features an asymmetric wrap front fastened by a single laser-etched titanium clasp. Breathable open-weave slate crepe wool.'
    },
    {
      id: 'val-03',
      title: "L'Ombre Sculpted Leather Trench",
      category: 'outerwear',
      priceUSD: 6400,
      edition: 'Edition of 12',
      scarcity: 'Only 2 left',
      fabric: 'Full-Grain Midnight Italian Calfskin • Solid Silver 925 Rings',
      image: ASSETS.trench || 'assets/product_trench.jpg',
      sizes: ['II', 'III', 'IV'],
      details: 'Hand-dyed in small vats in Tuscany using organic vegetable tannins. Heavy yet fluid drape with an oversized storm flap and hand-buffed silver harness D-rings. Lined with Japanese cupro silk.'
    },
    {
      id: 'val-04',
      title: 'Aether Technical Silk-Twill Bomber',
      category: 'outerwear',
      priceUSD: 2250,
      edition: 'Edition of 30',
      scarcity: 'Only 7 left',
      fabric: 'Molten Titanium Technical Silk-Twill • Chunky Riri Hardware',
      image: ASSETS.bomber || 'assets/product_bomber.jpg',
      sizes: ['I', 'II', 'III', 'IV'],
      details: 'Water-repellent ultra-dense technical silk sourced from Lake Como. Features articulated curved sleeve darts creating a permanent sculpted posture. Finished with chunky custom palladium-plated zippers.'
    },
    {
      id: 'val-05',
      title: 'Vapour Architectural Selvedge Trouser',
      category: 'pants',
      priceUSD: 1450,
      edition: 'Edition of 40',
      scarcity: 'Only 9 left',
      fabric: '15.5oz Okayama Shuttle-Loomed Raw Indigo-Black Selvedge',
      image: ASSETS.denim || 'assets/product_denim.jpg',
      sizes: ['I', 'II', 'III', 'IV'],
      details: 'Loomed slowly on vintage Toyoda G3 shuttle looms in Kojima, Japan. Deep indigo sulfur dip with architectural forward-curving side seams that stack dramatically over combat boots.'
    },
    {
      id: 'val-06',
      title: 'Nocturne Sterling Harness Sculpture',
      category: 'accessories',
      priceUSD: 3200,
      edition: 'Edition of 15',
      scarcity: 'Only 4 left',
      fabric: 'Hand-Forged 925 Solid Sterling Silver (340g) • Obsidian Inlay',
      image: ASSETS.jewelry || 'assets/product_jewelry.jpg',
      sizes: ['UNIVERSAL'],
      details: 'Individually forged and hand-hallmarked by our silversmiths in Arezzo, Italy. Each geometric link is milled from solid billet silver and hand-patinated to achieve an obsidian dark-luster finish.'
    }
  ];

  // --- 2. MULTI-CURRENCY CONVERSION SYSTEM ---
  const CURRENCY_RATES = {
    USD: { symbol: '$', rate: 1.0 },
    EUR: { symbol: '€', rate: 0.92 },
    GBP: { symbol: '£', rate: 0.79 },
    JPY: { symbol: '¥', rate: 154.5 },
    INR: { symbol: '₹', rate: 86.2 }
  };

  let currentCurrency = 'USD';

  function formatPrice(priceUSD) {
    const config = CURRENCY_RATES[currentCurrency] || CURRENCY_RATES.USD;
    const converted = Math.round(priceUSD * config.rate);
    return `${config.symbol}${converted.toLocaleString()}`;
  }

  // --- 3. SHOPPING CART STATE ---
  let cart = [];

  function addToCart(productId, selectedSize) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const size = selectedSize || product.sizes[0];
    const existingIndex = cart.findIndex(item => item.id === productId && item.size === size);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        priceUSD: product.priceUSD,
        image: getProductImage(product),
        edition: product.edition,
        size: size,
        quantity: 1
      });
    }

    if (window.luxuryAudio) {
      window.luxuryAudio.playLuxuryChime();
    }

    updateCartUI();
    showToast(`Added to Bespoke Trunk: ${product.title} (Size ${size})`);
    openCartDrawer();
  }

  function removeFromCart(index) {
    if (cart[index]) {
      const removed = cart.splice(index, 1);
      if (window.luxuryAudio) {
        window.luxuryAudio.playHapticClick(800);
      }
      updateCartUI();
      showToast(`Removed from Trunk`);
    }
  }

  function updateCartUI() {
    const badge = document.getElementById('cart-badge-count');
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (badge) badge.textContent = totalCount;

    const cartBody = document.getElementById('cart-items-container');
    const emptyState = document.getElementById('cart-empty-state');
    const footerSubtotal = document.getElementById('cart-subtotal-val');
    const footerTotal = document.getElementById('cart-total-val');
    const perksText = document.getElementById('cart-perks-text');

    if (!cartBody) return;

    if (cart.length === 0) {
      cartBody.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      if (footerSubtotal) footerSubtotal.textContent = formatPrice(0);
      if (footerTotal) footerTotal.textContent = formatPrice(0);
      if (perksText) perksText.textContent = 'Complimentary Armored Courier on orders over $3,000';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    let subtotalUSD = 0;
    cartBody.innerHTML = cart.map((item, idx) => {
      const itemTotal = item.priceUSD * item.quantity;
      subtotalUSD += itemTotal;
      return `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.title}" class="cart-item-img">
          <div class="cart-item-info">
            <span class="cart-item-title">${item.title}</span>
            <span class="cart-item-meta">Size: ${item.size} • Qty: ${item.quantity}</span>
            <span class="cart-item-meta">${item.edition}</span>
            <span class="cart-item-price">${formatPrice(itemTotal)}</span>
          </div>
          <button class="cart-item-remove" data-remove-index="${idx}" aria-label="Remove item">✕</button>
        </div>
      `;
    }).join('');

    if (footerSubtotal) footerSubtotal.textContent = formatPrice(subtotalUSD);
    if (footerTotal) footerTotal.textContent = formatPrice(subtotalUSD);

    if (perksText) {
      if (subtotalUSD >= 3000) {
        perksText.innerHTML = '✦ VIP UNLOCKED: Complimentary Monogrammed Cedar Trunk & Armored Courier';
      } else {
        const remaining = 3000 - subtotalUSD;
        perksText.textContent = `Add ${formatPrice(remaining)} more to unlock Bespoke Monogrammed Cedar Trunk`;
      }
    }

    // Attach remove handlers
    cartBody.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(btn.getAttribute('data-remove-index'), 10);
        removeFromCart(idx);
      });
    });
  }

  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (drawer && backdrop) {
      drawer.classList.add('open');
      backdrop.classList.add('open');
    }
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (drawer && backdrop) {
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
    }
  }

  // --- 4. TOAST NOTIFICATIONS ---
  function showToast(message) {
    let toast = document.getElementById('luxury-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'luxury-toast';
      toast.className = 'luxury-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span>✦</span><span>${message}</span>`;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }

  // Dynamic image resolver ensuring base64 assets never fail
  function getProductImage(product) {
    const A = window.VALOIR_ASSETS || {};
    if (product.id === 'val-01') return A.hero || product.image;
    if (product.id === 'val-02') return A.kimono || product.image;
    if (product.id === 'val-03') return A.trench || product.image;
    if (product.id === 'val-04') return A.bomber || product.image;
    if (product.id === 'val-05') return A.denim || product.image;
    if (product.id === 'val-06') return A.jewelry || product.image;
    return product.image;
  }

  // --- 5. RENDER CATALOG CARDS WITH FABRIC LOUPE ---
  function renderProductsGrid(filter = 'all') {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const filtered = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === filter);

    grid.innerHTML = filtered.map(product => {
      const imgSrc = getProductImage(product);
      return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-media-container" data-img-src="${imgSrc}">
          <img src="${imgSrc}" alt="${product.title}" class="product-img" loading="lazy">
          <div class="zoom-loupe"></div>
          <div class="product-badges">
            <span class="product-badge badge-scarcity">${product.scarcity}</span>
            <span class="product-badge badge-edition">${product.edition}</span>
          </div>
          <button class="quick-view-overlay-btn" data-quickview-id="${product.id}">
            Inspect Craftsmanship
          </button>
        </div>
        <div class="product-info">
          <div class="product-header-row">
            <h3 class="product-title">${product.title}</h3>
            <span class="product-price" data-usd="${product.priceUSD}">${formatPrice(product.priceUSD)}</span>
          </div>

          <p class="product-fabric-spec">${product.fabric}</p>

          <div class="size-selection-row">
            <span class="size-label">Select Fit:</span>
            <div class="size-pills" data-product="${product.id}">
              ${product.sizes.map((s, idx) => `
                <button class="size-pill ${idx === 0 ? 'active' : ''}" data-size="${s}">${s}</button>
              `).join('')}
            </div>
          </div>

          <button class="product-card-btn" data-add-cart="${product.id}">
            <span>Acquire Piece</span>
            <span>—</span>
            <span class="btn-price-preview">${formatPrice(product.priceUSD)}</span>
          </button>
        </div>
      </article>
    `;
    }).join('');

    attachProductEvents();
  }

  function attachProductEvents() {
    // Size pill selection
    document.querySelectorAll('.size-pills').forEach(container => {
      const pills = container.querySelectorAll('.size-pill');
      pills.forEach(pill => {
        pill.addEventListener('click', () => {
          pills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1400);
        });
      });
    });

    // Add to Bag buttons
    document.querySelectorAll('[data-add-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-add-cart');
        const card = btn.closest('.product-card');
        const activePill = card.querySelector('.size-pill.active');
        const size = activePill ? activePill.getAttribute('data-size') : 'I';
        addToCart(id, size);
      });
    });

    // Quick View buttons
    document.querySelectorAll('[data-quickview-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-quickview-id');
        openQuickViewModal(id);
      });
    });

    // Dynamic Fabric Zoom Loupe
    document.querySelectorAll('.product-media-container').forEach(container => {
      const img = container.querySelector('.product-img');
      const loupe = container.querySelector('.zoom-loupe');
      if (!img || !loupe) return;

      const imgSrc = img.getAttribute('src');
      loupe.style.backgroundImage = `url('${imgSrc}')`;

      const moveLoupe = (e) => {
        const rect = container.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

        if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
          loupe.style.display = 'none';
          return;
        }

        loupe.style.display = 'block';
        loupe.style.left = `${x - 65}px`;
        loupe.style.top = `${y - 65}px`;

        const bgX = (x / rect.width) * 100;
        const bgY = (y / rect.height) * 100;
        loupe.style.backgroundPosition = `${bgX}% ${bgY}%`;
        loupe.style.backgroundSize = `${rect.width * 2.4}px ${rect.height * 2.4}px`;
      };

      container.addEventListener('mousemove', moveLoupe);
      container.addEventListener('mouseleave', () => {
        loupe.style.display = 'none';
      });
    });
  }

  // --- 6. QUICK VIEW CRAFTSMANSHIP MODAL ---
  function openQuickViewModal(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    let modal = document.getElementById('quick-view-modal');
    if (!modal) return;

    document.getElementById('modal-product-img').src = getProductImage(product);
    document.getElementById('modal-product-title').textContent = product.title;
    document.getElementById('modal-product-price').textContent = formatPrice(product.priceUSD);
    document.getElementById('modal-product-edition').textContent = product.edition;
    document.getElementById('modal-product-fabric').textContent = product.fabric;
    document.getElementById('modal-product-details').textContent = product.details;

    const modalAddBtn = document.getElementById('modal-add-cart-btn');
    modalAddBtn.onclick = () => {
      addToCart(product.id, product.sizes[0]);
      closeModal();
    };

    modal.classList.add('open');
    if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1000);
  }

  function closeModal() {
    const modal = document.getElementById('quick-view-modal');
    if (modal) modal.classList.remove('open');
    const conciergeModal = document.getElementById('concierge-modal');
    if (conciergeModal) conciergeModal.classList.remove('open');
  }

  // --- 7. CONCIERGE VIP APPOINTMENT MODAL ---
  function openConciergeModal() {
    const modal = document.getElementById('concierge-modal');
    if (modal) {
      modal.classList.add('open');
      if (window.luxuryAudio) window.luxuryAudio.playHapticClick(900);
    }
  }

  // --- 8. REAL-TIME FILM GRAIN OVERLAY ---
  function initFilmGrain() {
    const canvas = document.getElementById('grain-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const grainData = ctx.createImageData(width, height);
    const buffer32 = new Uint32Array(grainData.data.buffer);

    function loop() {
      const len = buffer32.length;
      for (let i = 0; i < len; i++) {
        if (Math.random() < 0.08) {
          // Subtle monochromatic grain noise
          const val = (Math.random() * 255) | 0;
          buffer32[i] = (255 << 24) | (val << 16) | (val << 8) | val;
        } else {
          buffer32[i] = 0;
        }
      }
      ctx.putImageData(grainData, 0, 0);
      requestAnimationFrame(loop);
    }
    loop();
  }

  // --- 9. FLUID MAGNETIC CURSOR ---
  function initMagneticCursor() {
    const dot = document.querySelector('.custom-cursor');
    const follower = document.querySelector('.custom-cursor-follower');
    if (!dot || !follower) return;

    let mouseX = -100, mouseY = -100;
    let followerX = -100, followerY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    });

    function renderCursor() {
      followerX += (mouseX - followerX) * 0.15;
      followerY += (mouseY - followerY) * 0.15;
      follower.style.left = `${followerX}px`;
      follower.style.top = `${followerY}px`;
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    const hoverTargets = 'a, button, select, input, .material-card, .product-card, .size-pill';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        document.body.classList.add('cursor-hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        document.body.classList.remove('cursor-hover');
      }
    });
  }

  // --- 10. ATELIER 3D CONTROLS WIRING ---
  function initAtelierControls() {
    let atelier = null;
    try {
      if (typeof GarmentAtelier !== 'undefined') {
        atelier = new GarmentAtelier('three-canvas-container');
      }
    } catch (e) {
      console.warn('3D Garment Atelier initialisation failed:', e);
    }

    // Material cards
    const matCards = document.querySelectorAll('.material-card');
    matCards.forEach(card => {
      card.addEventListener('click', () => {
        matCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        const matKey = card.getAttribute('data-mat');
        if (atelier) atelier.setMaterial(matKey);
        if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1600);

        // Update Atelier panel details
        const atelierPrice = document.getElementById('atelier-item-price');
        const prices = { obsidian: 4850, cashmere: 5200, titanium: 5900, dune: 6400 };
        if (atelierPrice && prices[matKey]) {
          atelierPrice.textContent = formatPrice(prices[matKey]);
        }
      });
    });

    // Wireframe toggle
    const wireframeBtn = document.getElementById('btn-toggle-wireframe');
    if (wireframeBtn) {
      wireframeBtn.addEventListener('click', () => {
        if (atelier) {
          const isWire = atelier.toggleWireframe();
          wireframeBtn.textContent = isWire ? 'WIREFRAME: ON' : 'WIREFRAME: OFF';
          wireframeBtn.style.borderColor = isWire ? 'var(--accent-gold)' : 'var(--border-hairline)';
          if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1800);
        }
      });
    }

    // Lighting preset pills
    const lightingPills = document.querySelectorAll('.lighting-pill');
    lightingPills.forEach(pill => {
      pill.addEventListener('click', () => {
        lightingPills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const preset = pill.getAttribute('data-preset');
        if (atelier) atelier.setLightingPreset(preset);
        if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1100);
      });
    });

    // Reset View button
    const resetBtn = document.getElementById('btn-reset-view');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (atelier) atelier.resetView();
        if (window.luxuryAudio) window.luxuryAudio.playHapticClick(900);
      });
    }

    // Auto rotate toggle
    const autoSpinBtn = document.getElementById('btn-toggle-autospin');
    if (autoSpinBtn) {
      autoSpinBtn.addEventListener('click', () => {
        if (atelier) {
          atelier.autoRotate = !atelier.autoRotate;
          autoSpinBtn.textContent = atelier.autoRotate ? 'AUTO-SPIN: ON' : 'AUTO-SPIN: OFF';
          if (window.luxuryAudio) window.luxuryAudio.playHapticClick(900);
        }
      });
    }

    // "Acquire 3D Custom Prototype" button
    const acquire3DBtn = document.getElementById('btn-acquire-3d-piece');
    if (acquire3DBtn) {
      acquire3DBtn.addEventListener('click', () => {
        addToCart('val-01', 'I');
      });
    }
  }

  // --- 11. INITIALIZATION ON DOM READY ---
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialise visual effects & hydrate assets
    initFilmGrain();
    initMagneticCursor();

    if (ASSETS.hero) {
      const heroEl = document.querySelector('.hero-master-img');
      if (heroEl) heroEl.src = ASSETS.hero;
    }
    if (ASSETS.trench) {
      const trenchEl = document.querySelector('.mosaic-item.tall img');
      if (trenchEl) trenchEl.src = ASSETS.trench;
    }
    if (ASSETS.kimono) {
      const el = document.querySelectorAll('.mosaic-item.standard img')[0];
      if (el) el.src = ASSETS.kimono;
    }
    if (ASSETS.bomber) {
      const el = document.querySelectorAll('.mosaic-item.standard img')[1];
      if (el) el.src = ASSETS.bomber;
    }
    if (ASSETS.jewelry) {
      const el = document.querySelectorAll('.mosaic-item.standard img')[2];
      if (el) el.src = ASSETS.jewelry;
    }

    // 2. Render catalog
    renderProductsGrid('all');

    // 3. Category Filter Tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const category = tab.getAttribute('data-category');
        renderProductsGrid(category);
        if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1200);
      });
    });

    // 4. Multi-Currency Selector
    const currencySelect = document.getElementById('currency-select');
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        renderProductsGrid();
        updateCartUI();
        const heroPrice = document.getElementById('hero-main-price');
        if (heroPrice) heroPrice.textContent = formatPrice(4850);
        if (window.luxuryAudio) window.luxuryAudio.playHapticClick(1500);
      });
    }

    // 5. Sound / Ambient Runway Audio Toggle
    const soundBtn = document.getElementById('btn-toggle-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        if (window.luxuryAudio) {
          const isPlaying = window.luxuryAudio.toggleSoundtrack();
          const soundLabel = document.getElementById('sound-state-label');
          if (isPlaying) {
            soundBtn.classList.add('audio-playing');
            if (soundLabel) soundLabel.textContent = 'SOUND: ON [432Hz]';
            showToast('Runway Atmospheric Soundtrack Active');
          } else {
            soundBtn.classList.remove('audio-playing');
            if (soundLabel) soundLabel.textContent = 'SOUND: OFF';
            showToast('Soundtrack Muted');
          }
        }
      });
    }

    // 6. Cart Drawer Toggles
    const cartToggleBtn = document.getElementById('btn-open-cart');
    const cartCloseBtn = document.getElementById('btn-close-cart');
    const cartBackdrop = document.getElementById('cart-backdrop');
    if (cartToggleBtn) cartToggleBtn.addEventListener('click', openCartDrawer);
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCartDrawer);
    if (cartBackdrop) cartBackdrop.addEventListener('click', closeCartDrawer);

    // 7. Modals close
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    });

    // 8. Concierge booking triggers
    document.querySelectorAll('[data-open-concierge]').forEach(btn => {
      btn.addEventListener('click', openConciergeModal);
    });

    const conciergeForm = document.getElementById('concierge-form');
    if (conciergeForm) {
      conciergeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Private Appointment Confirmed. Our Haute Concierge will contact you within 2 hours.');
        closeModal();
      });
    }

    // 9. Checkout action
    const checkoutBtn = document.getElementById('btn-cart-checkout');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
          showToast('Your trunk is empty. Select a couture piece first.');
          return;
        }
        showToast('Initiating Encrypted Bespoke Checkout via Concierge Escrow...');
      });
    }

    // 10. Hero "Explore Atelier" and "Acquire Edition"
    const heroAcquireBtn = document.getElementById('hero-acquire-btn');
    if (heroAcquireBtn) {
      heroAcquireBtn.addEventListener('click', () => {
        addToCart('val-01', 'II');
      });
    }

    // 11. Initialise 3D Atelier
    initAtelierControls();
  });

})();