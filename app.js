const CONFIG = {
  shopName: 'TAR-Matsuri 2.0 Merch Preorder',
  clubAccountName: '[Club Account Name]',
  duitnowQrImage: './images/duitnow-qr-placeholder.svg',
  webhookUrl:
    'https://script.google.com/macros/s/AKfycbw9oR0brtaUVioc0LErlHDa9zX_f37pQYyd3XClS_lHnhdvssgen3Lq21E5XIMiorscrQ/exec',
};

const SHIRT_SIZES = ['S', 'M', 'L', 'XL', '2XL'];
const CART_STORAGE_KEY = 'tar_matsuri_cart_v2';

const SECTIONS = [
  {
    id: 'tshirts',
    title: '👕 T-Shirts',
    price: 40,
    priceLabel: 'RM 40 each',
    colsDesktop: 3,
    aspect: 'media--4x3',
    kind: 'tshirt',
    items: [
      { id: 'shirt-black-v1', name: 'BlackV1', img: './images/blackv1.jpg', subtitle: 'Black • Front & Back' },
      { id: 'shirt-black-v2', name: 'BlackV2', img: './images/blackv2.jpg', subtitle: 'Black • Front & Back' },
      { id: 'shirt-black-v3', name: 'BlackV3', img: './images/blackv3.jpg', subtitle: 'Black • Front & Back' },
      { id: 'shirt-white-v1', name: 'WhiteV1', img: './images/whitev1.jpg', subtitle: 'White • Front & Back' },
      { id: 'shirt-white-v2', name: 'WhiteV2', img: './images/whitev2.jpg', subtitle: 'White • Front & Back' },
      { id: 'shirt-white-v3', name: 'WhiteV3', img: './images/whitev3.jpg', subtitle: 'White • Front & Back' },
    ],
  },
  {
    id: 'badges',
    title: '✨ Badges',
    price: 8,
    priceLabel: 'RM 8 each',
    colsDesktop: 4,
    aspect: 'media--4x3',
    kind: 'standard',
    items: [
      { id: 'badge-haru-chibi', name: 'Haru Badge Chibi', img: './images/haru-badge-v1.jpg' },
      { id: 'badge-natsu-chibi', name: 'Natsu Badge Chibi', img: './images/natsu-badge-v1.jpg' },
      { id: 'badge-aki-chibi', name: 'Aki Badge Chibi', img: './images/aki-badge-v1.jpg' },
      { id: 'badge-fuyu-chibi', name: 'Fuyu Badge Chibi', img: './images/fuyu-badge-v1.jpg' },
      { id: 'badge-haru', name: 'Haru Badge', img: './images/haru-badge-v2.jpg' },
      { id: 'badge-natsu', name: 'Natsu Badge', img: './images/natsu-badge-v2.jpg' },
      { id: 'badge-aki', name: 'Aki Badge', img: './images/aki-badge-v2.jpg' },
      { id: 'badge-fuyu', name: 'Fuyu Badge', img: './images/fuyu-badge-v2.jpg' },
    ],
  },
  {
    id: 'keychains',
    title: '🔑 Keychains',
    price: 8,
    priceLabel: 'RM 8 each',
    colsDesktop: 4,
    aspect: 'media--4x5',
    kind: 'standard',
    items: [
      { id: 'kc-haru-chibi', name: 'Haru Chibi Keychain', img: './images/haru-chibi-keychain.jpg' },
      { id: 'kc-natsu-chibi', name: 'Natsu Chibi Keychain', img: './images/natsu-chibi-keychain.jpg' },
      { id: 'kc-aki-chibi', name: 'Aki Chibi Keychain', img: './images/aki-chibi-keychain.jpg' },
      { id: 'kc-fuyu-chibi', name: 'Fuyu Chibi Keychain', img: './images/fuyu-chibi-keychain.jpg' },
      { id: 'kc-haru-square', name: 'Haru Square Keychain', img: './images/haru-square-keychain.jpg' },
      { id: 'kc-natsu-square', name: 'Natsu Square Keychain', img: './images/natsu-square-keychain.jpg' },
      { id: 'kc-aki-square', name: 'Aki Square Keychain', img: './images/aki-square-keychain.jpg' },
      { id: 'kc-fuyu-square', name: 'Fuyu Square Keychain', img: './images/fuyu-square-keychain.jpg' },
    ],
  },
  {
    id: 'standees',
    title: '🌟 Acrylic Standees',
    price: 18,
    priceLabel: 'RM 18 each',
    colsDesktop: 4,
    aspect: 'media--4x5',
    kind: 'standard',
    items: [
      { id: 'standee-haru', name: 'Haru Standee', img: './images/haru-standee.jpg' },
      { id: 'standee-natsu', name: 'Natsu Standee', img: './images/natsu-standee.jpg' },
      { id: 'standee-aki', name: 'Aki Standee', img: './images/aki-standee.jpg' },
      { id: 'standee-fuyu', name: 'Fuyu Standee', img: './images/fuyu-standee.jpg' },
    ],
  },
  {
    id: 'totebags',
    title: '🛍️ Tote Bags',
    price: 30,
    priceLabel: 'RM 30 each',
    colsDesktop: 3,
    aspect: 'media--1x1',
    kind: 'tote',
    items: [
      {
        id: 'tote-v1',
        name: 'Tote Bag V1',
        img: './images/tote-bag-v1.jpg',
        backImg: './images/tote-bag-back.jpg',
        subtitle: 'Tap photo to zoom • Flip for back',
      },
      {
        id: 'tote-v2',
        name: 'Tote Bag V2',
        img: './images/tote-bag-v2.jpg',
        backImg: './images/tote-bag-back.jpg',
        subtitle: 'Tap photo to zoom • Flip for back',
      },
      {
        id: 'tote-back-preview',
        name: 'Back Design (Same for V1 & V2)',
        img: './images/tote-bag-back.jpg',
        previewOnly: true,
        subtitle: 'Shared back print for both V1 & V2',
      },
    ],
  },
];

// State
const state = {
  activeCategory: 'all',
  selectedSizeByShirt: {},
  toteFaceById: {},
  cart: loadCart(), // { [cartKey]: { key, name, unitPrice, qty } }
  lightbox: {
    open: false,
    sectionId: null,
    index: 0,
    face: 'front',
    touchStartX: 0,
  },
  receipt: null, // { fileName, mimeType, base64, previewUrl }
};

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // ignore storage quota issues
  }
}

function getCartEntries() {
  return Object.values(state.cart).filter((item) => item && item.qty > 0);
}

function getCartTotals() {
  let totalQty = 0;
  let totalRm = 0;
  for (const item of getCartEntries()) {
    totalQty += item.qty;
    totalRm += item.qty * item.unitPrice;
  }
  return { totalQty, totalRm };
}

function setCartItem(key, name, unitPrice, qty) {
  if (qty <= 0) {
    delete state.cart[key];
  } else {
    state.cart[key] = { key, name, unitPrice, qty };
  }
  saveCart();
  syncUI();
}

function addCartItem(key, name, unitPrice, delta = 1) {
  const existing = state.cart[key]?.qty || 0;
  setCartItem(key, name, unitPrice, existing + delta);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCatalog() {
  const catalogEl = document.getElementById('catalog');
  const sectionsToRender =
    state.activeCategory === 'all'
      ? SECTIONS
      : SECTIONS.filter((s) => s.id === state.activeCategory);

  catalogEl.innerHTML = sectionsToRender
    .map((section) => {
      const gridClass = section.colsDesktop === 3 ? 'grid--cols-3' : 'grid--cols-4';
      const cardsHtml = section.items
        .map((item, idx) => renderCard(section, item, idx))
        .join('');
      return `
        <section class="catalog-section" id="sec-${section.id}">
          <div class="section-header">
            <h2>${section.title}</h2>
            <span class="section-price">${section.priceLabel}</span>
          </div>
          <div class="product-grid ${gridClass}">
            ${cardsHtml}
          </div>
        </section>
      `;
    })
    .join('');
}

function renderCard(section, item, idx) {
  const isToteBackFace = item.backImg && state.toteFaceById[item.id] === 'back';
  const displayedImg = isToteBackFace ? item.backImg : item.img;
  const priceText = item.previewOnly ? 'Reference' : `RM ${section.price}`;

  let controlsHtml = '';
  if (item.previewOnly) {
    controlsHtml = `<div class="preview-note">Tap photo to inspect back print &amp; dimensions</div>`;
  } else if (section.kind === 'tshirt') {
    const selectedSize = state.selectedSizeByShirt[item.id] || 'M';
    const sizePills = SHIRT_SIZES.map(
      (sz) =>
        `<button type="button" class="size-pill ${sz === selectedSize ? 'active' : ''}" data-action="select-size" data-item-id="${item.id}" data-size="${sz}">${sz}</button>`
    ).join('');

    const inCartParts = SHIRT_SIZES.map((sz) => {
      const q = state.cart[`${item.id}__${sz}`]?.qty || 0;
      return q > 0 ? `${q}×${sz}` : null;
    }).filter(Boolean);

    controlsHtml = `
      <div class="size-pills">${sizePills}</div>
      ${
        inCartParts.length > 0
          ? `<div class="in-cart-summary">In cart: ${inCartParts.join(', ')}</div>`
          : ''
      }
      <div class="card-actions">
        <button type="button" class="btn-add" data-action="add-shirt" data-section-id="${section.id}" data-item-id="${item.id}">
          + Add (${selectedSize})
        </button>
      </div>
    `;
  } else {
    const faceToggleHtml = item.backImg
      ? `
        <div class="face-toggle">
          <button type="button" class="face-btn ${!isToteBackFace ? 'active' : ''}" data-action="set-face" data-item-id="${item.id}" data-face="front">Front</button>
          <button type="button" class="face-btn ${isToteBackFace ? 'active' : ''}" data-action="set-face" data-item-id="${item.id}" data-face="back">Back</button>
        </div>
      `
      : '';
    const qty = state.cart[item.id]?.qty || 0;
    const stepperHtml =
      qty === 0
        ? `<button type="button" class="btn-add" data-action="step" data-section-id="${section.id}" data-item-id="${item.id}" data-delta="1">+ Add</button>`
        : `
          <div class="stepper">
            <button type="button" class="stepper-btn" data-action="step" data-section-id="${section.id}" data-item-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span class="stepper-val">${qty}</span>
            <button type="button" class="stepper-btn plus" data-action="step" data-section-id="${section.id}" data-item-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
          </div>
        `;
    controlsHtml = `${faceToggleHtml}<div class="card-actions">${stepperHtml}</div>`;
  }

  return `
    <article class="product-card" data-item-id="${item.id}">
      <button
        type="button"
        class="media-btn ${section.aspect}"
        data-action="zoom"
        data-section-id="${section.id}"
        data-index="${idx}"
        aria-label="Zoom ${escapeHtml(item.name)}"
      >
        <img src="${displayedImg}" alt="${escapeHtml(item.name)}" loading="lazy" />
        <span class="zoom-chip" aria-hidden="true">🔍</span>
      </button>
      <div class="card-body">
        <div class="card-title-row">
          <h3 class="card-title">${escapeHtml(item.name)}</h3>
          <span class="card-price">${priceText}</span>
        </div>
        ${controlsHtml}
      </div>
    </article>
  `;
}

function syncCartBarAndHeader() {
  const { totalQty, totalRm } = getCartTotals();
  document.getElementById('header-cart-count').textContent = String(totalQty);

  const bar = document.getElementById('cart-bar');
  if (totalQty > 0) {
    bar.hidden = false;
    document.getElementById('cart-bar-count').textContent =
      totalQty === 1 ? '1 item' : `${totalQty} items`;
    document.getElementById('cart-bar-total').textContent = `RM ${totalRm}`;
  } else {
    bar.hidden = true;
  }
}

function syncCheckoutView() {
  const entries = getCartEntries();
  const { totalRm } = getCartTotals();
  const listEl = document.getElementById('checkout-items');

  if (entries.length === 0) {
    listEl.innerHTML = '<div class="checkout-item"><span>Your cart is empty.</span></div>';
  } else {
    listEl.innerHTML = entries
      .map(
        (entry) => `
          <div class="checkout-item">
            <div class="checkout-item-info">
              <strong>${escapeHtml(entry.name)}</strong>
              <span>RM ${entry.unitPrice} × ${entry.qty} = <b>RM ${entry.qty * entry.unitPrice}</b></span>
            </div>
            <div class="checkout-item-controls">
              <div class="mini-stepper">
                <button type="button" data-checkout-step="${escapeHtml(entry.key)}" data-delta="-1" aria-label="Decrease">−</button>
                <span>${entry.qty}</span>
                <button type="button" data-checkout-step="${escapeHtml(entry.key)}" data-delta="1" aria-label="Increase">+</button>
              </div>
              <button type="button" class="link-danger" data-checkout-remove="${escapeHtml(entry.key)}" aria-label="Remove">✕</button>
            </div>
          </div>
        `
      )
      .join('');
  }

  document.getElementById('checkout-total-rm').textContent = `RM ${totalRm}`;
  document.getElementById('payment-total-rm').textContent = `RM ${totalRm}`;
  const submitBtn = document.getElementById('submit-order-btn');
  if (!submitBtn.disabled) {
    submitBtn.textContent = `Place Preorder • RM ${totalRm}`;
  }
}

function syncUI() {
  renderCatalog();
  syncCartBarAndHeader();
  if (!document.getElementById('checkout-modal').hidden) {
    syncCheckoutView();
  }
}

// Lightbox
function openLightbox(sectionId, index) {
  const section = SECTIONS.find((s) => s.id === sectionId);
  if (!section) return;
  const item = section.items[index];
  if (!item) return;

  state.lightbox.open = true;
  state.lightbox.sectionId = sectionId;
  state.lightbox.index = index;
  state.lightbox.face = item.backImg && state.toteFaceById[item.id] === 'back' ? 'back' : 'front';

  renderLightbox();
  document.getElementById('lightbox').hidden = false;
  document.body.classList.add('modal-open');
}

function closeLightbox() {
  state.lightbox.open = false;
  document.getElementById('lightbox').hidden = true;
  if (document.getElementById('checkout-modal').hidden) {
    document.body.classList.remove('modal-open');
  }
}

function stepLightbox(dir) {
  const section = SECTIONS.find((s) => s.id === state.lightbox.sectionId);
  if (!section) return;
  const len = section.items.length;
  state.lightbox.index = (state.lightbox.index + dir + len) % len;
  const nextItem = section.items[state.lightbox.index];
  state.lightbox.face =
    nextItem.backImg && state.toteFaceById[nextItem.id] === 'back' ? 'back' : 'front';
  renderLightbox();
}

function renderLightbox() {
  const section = SECTIONS.find((s) => s.id === state.lightbox.sectionId);
  if (!section) return;
  const item = section.items[state.lightbox.index];
  const isBack = Boolean(item.backImg && state.lightbox.face === 'back');

  const imgEl = document.getElementById('lightbox-img');
  imgEl.classList.remove('zoomed');
  imgEl.src = isBack ? item.backImg : item.img;
  imgEl.alt = item.name;

  document.getElementById('lightbox-counter').textContent = `${state.lightbox.index + 1} / ${section.items.length}`;
  document.getElementById('lightbox-title').textContent = isBack ? `${item.name} — Back` : item.name;
  document.getElementById('lightbox-subtitle').textContent =
    item.subtitle || 'Tap photo to zoom in • Use arrows to browse';
  document.getElementById('lightbox-price').textContent = item.previewOnly
    ? 'Reference'
    : `RM ${section.price}`;

  const flipBtn = document.getElementById('lightbox-flip-btn');
  if (item.backImg) {
    flipBtn.hidden = false;
    flipBtn.textContent = isBack ? 'Show Front' : 'Show Back';
  } else {
    flipBtn.hidden = true;
  }
}

// Checkout Modal
function openCheckout() {
  const { totalQty } = getCartTotals();
  if (totalQty === 0) {
    alert('Please add at least 1 merch item to your cart first.');
    return;
  }
  document.getElementById('checkout-form-view').hidden = false;
  document.getElementById('checkout-success-view').hidden = true;
  document.getElementById('checkout-error').hidden = true;
  syncCheckoutView();
  document.getElementById('checkout-modal').hidden = false;
  document.body.classList.add('modal-open');
}

function closeCheckout() {
  document.getElementById('checkout-modal').hidden = true;
  if (!state.lightbox.open) {
    document.body.classList.remove('modal-open');
  }
}

// Receipt Processing
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function compressReceiptImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1400;
        const largest = Math.max(img.width, img.height);
        const scale = largest > maxDim ? maxDim / largest : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64 = dataUrl.split(',')[1];
        const jpgName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
        URL.revokeObjectURL(objectUrl);
        resolve({
          fileName: jpgName,
          mimeType: 'image/jpeg',
          base64,
          previewUrl: dataUrl,
        });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode receipt image.'));
    };
    img.src = objectUrl;
  });
}

async function handleReceiptSelected(file) {
  const errorEl = document.getElementById('checkout-error');
  errorEl.hidden = true;

  if (!file) {
    clearReceipt();
    return;
  }

  try {
    if (file.type && file.type.startsWith('image/')) {
      state.receipt = await compressReceiptImage(file);
    } else if (
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    ) {
      if (file.size > 8 * 1024 * 1024) {
        throw new Error('PDF receipt must be under 8 MB.');
      }
      const dataUrl = await readFileAsDataUrl(file);
      state.receipt = {
        fileName: file.name,
        mimeType: 'application/pdf',
        base64: dataUrl.split(',')[1],
        previewUrl: null,
      };
    } else {
      throw new Error('Please upload an image (PNG/JPG/WebP) or PDF receipt.');
    }

    const previewBox = document.getElementById('receipt-preview');
    const thumb = document.getElementById('receipt-thumb');
    if (state.receipt.previewUrl) {
      thumb.src = state.receipt.previewUrl;
      thumb.hidden = false;
    } else {
      thumb.hidden = true;
    }
    document.getElementById('receipt-filename').textContent = state.receipt.fileName;
    document.getElementById('receipt-status').textContent = 'Ready to upload';
    document.getElementById('upload-prompt').textContent = '✓ Receipt attached (tap to replace)';
    previewBox.hidden = false;
  } catch (err) {
    clearReceipt();
    errorEl.textContent = err.message || 'Could not process receipt file.';
    errorEl.hidden = false;
  }
}

function clearReceipt() {
  state.receipt = null;
  document.getElementById('receipt-input').value = '';
  document.getElementById('receipt-preview').hidden = true;
  document.getElementById('receipt-thumb').hidden = true;
  document.getElementById('upload-prompt').textContent = '📎 Tap to choose screenshot or PDF';
}

function generateOrderId() {
  const ts = Date.now().toString(36).toUpperCase().slice(-4);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `TM2-${ts}${rand}`;
}

async function handleSubmitOrder(event) {
  event.preventDefault();
  const errorEl = document.getElementById('checkout-error');
  errorEl.hidden = true;

  const entries = getCartEntries();
  if (entries.length === 0) {
    errorEl.textContent = 'Your cart is empty. Add at least 1 item.';
    errorEl.hidden = false;
    return;
  }

  const fullName = document.getElementById('buyer-name').value.trim();
  const rawStudentId = document.getElementById('buyer-student-id').value.trim();
  const studentId = rawStudentId || '-';
  const phoneNumber = document.getElementById('buyer-phone').value.trim();

  if (!fullName) {
    errorEl.textContent = 'Please enter your Full Name.';
    errorEl.hidden = false;
    document.getElementById('buyer-name').focus();
    return;
  }
  if (!phoneNumber || phoneNumber.replace(/\D/g, '').length < 8) {
    errorEl.textContent = 'Please enter a valid Phone / WhatsApp Number.';
    errorEl.hidden = false;
    document.getElementById('buyer-phone').focus();
    return;
  }
  if (!state.receipt || !state.receipt.base64) {
    errorEl.textContent = 'Please upload your DuitNow payment receipt screenshot or PDF.';
    errorEl.hidden = false;
    return;
  }

  const { totalRm } = getCartTotals();
  const orderId = generateOrderId();
  const itemsPayload = entries.map((e) => ({
    name: e.name,
    qty: e.qty,
    unitPrice: e.unitPrice,
    lineTotal: e.qty * e.unitPrice,
  }));

  const submitBtn = document.getElementById('submit-order-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting preorder...';

  try {
    const res = await fetch(CONFIG.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify({
        source: 'shop_app',
        orderId,
        createdAt: new Date().toISOString(),
        fullName,
        phoneNumber,
        studentId,
        items: itemsPayload,
        totalRm,
        receipt: {
          fileName: state.receipt.fileName,
          mimeType: state.receipt.mimeType,
          base64: state.receipt.base64,
        },
      }),
    });

    const text = await res.text();
    let result;
    try {
      result = JSON.parse(text);
    } catch {
      throw new Error('Unexpected response from order server. Please try again.');
    }

    if (!res.ok || !result.ok) {
      throw new Error(result.error || 'Could not record your preorder. Please try again.');
    }

    // Show Order Confirmed inside the modal
    const summaryHtml = `
      <div><strong>Order ID:</strong> ${escapeHtml(orderId)}</div>
      <div><strong>Name:</strong> ${escapeHtml(fullName)}</div>
      <div><strong>Student ID:</strong> ${escapeHtml(studentId)}</div>
      <div><strong>Phone:</strong> ${escapeHtml(phoneNumber)}</div>
      <div><strong>Total Paid:</strong> RM ${totalRm}</div>
      <div><strong>Items:</strong><br/>${itemsPayload
        .map((i) => `• ${i.qty}× ${escapeHtml(i.name)} (RM ${i.lineTotal})`)
        .join('<br/>')}</div>
    `;
    document.getElementById('success-summary').innerHTML = summaryHtml;
    document.getElementById('checkout-form-view').hidden = true;
    document.getElementById('checkout-success-view').hidden = false;

    state.cart = {};
    saveCart();
    clearReceipt();
    document.getElementById('checkout-form').reset();
    syncUI();
  } catch (err) {
    errorEl.textContent = err.message || 'Submission failed. Please check your connection and retry.';
    errorEl.hidden = false;
  } finally {
    submitBtn.disabled = false;
    const latest = getCartTotals();
    submitBtn.textContent = `Place Preorder • RM ${latest.totalRm}`;
  }
}

// Event Delegation & Init
function init() {
  document.getElementById('club-account-name').textContent = CONFIG.clubAccountName;
  document.getElementById('duitnow-qr-img').src = CONFIG.duitnowQrImage;

  syncUI();

  // Category tabs
  document.getElementById('category-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.cat-tab');
    if (!tab) return;
    state.activeCategory = tab.dataset.cat;
    document.querySelectorAll('.cat-tab').forEach((el) => {
      el.classList.toggle('active', el === tab);
    });
    renderCatalog();
  });

  // Catalog clicks
  document.getElementById('catalog').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action } = btn.dataset;

    if (action === 'zoom') {
      openLightbox(btn.dataset.sectionId, Number(btn.dataset.index));
      return;
    }

    if (action === 'select-size') {
      state.selectedSizeByShirt[btn.dataset.itemId] = btn.dataset.size;
      renderCatalog();
      return;
    }

    if (action === 'add-shirt') {
      const section = SECTIONS.find((s) => s.id === btn.dataset.sectionId);
      const item = section?.items.find((i) => i.id === btn.dataset.itemId);
      if (!section || !item) return;
      const size = state.selectedSizeByShirt[item.id] || 'M';
      addCartItem(`${item.id}__${size}`, `${item.name} (${size})`, section.price, 1);
      return;
    }

    if (action === 'set-face') {
      state.toteFaceById[btn.dataset.itemId] = btn.dataset.face;
      renderCatalog();
      return;
    }

    if (action === 'step') {
      const section = SECTIONS.find((s) => s.id === btn.dataset.sectionId);
      const item = section?.items.find((i) => i.id === btn.dataset.itemId);
      if (!section || !item) return;
      addCartItem(item.id, item.name, section.price, Number(btn.dataset.delta));
    }
  });

  // Lightbox controls
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.querySelector('[data-close-lightbox]').addEventListener('click', closeLightbox);
  document.getElementById('lightbox-prev').addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightbox-next').addEventListener('click', () => stepLightbox(1));
  document.getElementById('lightbox-flip-btn').addEventListener('click', () => {
    state.lightbox.face = state.lightbox.face === 'front' ? 'back' : 'front';
    renderLightbox();
  });
  document.getElementById('lightbox-img').addEventListener('click', (e) => {
    e.currentTarget.classList.toggle('zoomed');
  });

  const stage = document.getElementById('lightbox-stage');
  stage.addEventListener(
    'touchstart',
    (e) => {
      state.lightbox.touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - state.lightbox.touchStartX;
      if (Math.abs(dx) > 45) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (state.lightbox.open) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    } else if (!document.getElementById('checkout-modal').hidden && e.key === 'Escape') {
      closeCheckout();
    }
  });

  // Header & Sticky Cart Bar
  document.getElementById('header-cart-btn').addEventListener('click', openCheckout);
  document.getElementById('cart-bar-checkout').addEventListener('click', openCheckout);
  document.getElementById('checkout-close').addEventListener('click', closeCheckout);
  document.querySelector('[data-close-checkout]').addEventListener('click', closeCheckout);
  document.getElementById('order-more-btn').addEventListener('click', closeCheckout);

  document.getElementById('clear-cart-btn').addEventListener('click', () => {
    state.cart = {};
    saveCart();
    syncUI();
  });

  document.getElementById('checkout-items').addEventListener('click', (e) => {
    const stepBtn = e.target.closest('[data-checkout-step]');
    if (stepBtn) {
      const key = stepBtn.dataset.checkoutStep;
      const entry = state.cart[key];
      if (entry) {
        addCartItem(key, entry.name, entry.unitPrice, Number(stepBtn.dataset.delta));
      }
      return;
    }
    const rmBtn = e.target.closest('[data-checkout-remove]');
    if (rmBtn) {
      const key = rmBtn.dataset.checkoutRemove;
      if (state.cart[key]) {
        setCartItem(key, state.cart[key].name, state.cart[key].unitPrice, 0);
      }
    }
  });

  document.getElementById('receipt-input').addEventListener('change', (e) => {
    handleReceiptSelected(e.target.files?.[0]);
  });
  document.getElementById('remove-receipt-btn').addEventListener('click', clearReceipt);
  document.getElementById('checkout-form').addEventListener('submit', handleSubmitOrder);
}

init();
