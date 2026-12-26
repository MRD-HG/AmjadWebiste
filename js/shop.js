// Amjad Shop - product cards, quick view, favourites, cart and order message.
// Products come from the cards in #shop-products (static HTML or the CMS connector).
(function () {
  'use strict';

  const KEYS = { cart: 'amjad_shop_cart', favourites: 'amjad_shop_favourites', support: 'amjad_shop_support' };
  const SUPPORT_AMOUNTS = [20, 50, 100];
  const MAX_QTY = 99;
  const SORT_FROM = 4; // sorting two or three products is noise

  const COPY = {
    ar: {
      trustLabel: 'مزايا المتجر', trustConfirm: 'تأكيد شخصي لكل طلب', searchLabel: 'ابحث في المتجر', filterLabel: 'تصفية المنتجات',
      sortLabel: 'ترتيب المنتجات', sortDefault: 'الترتيب المقترح', sortPriceAsc: 'السعر: من الأقل', sortPriceDesc: 'السعر: من الأعلى', sortName: 'الاسم',
      all: 'الكل', favourites: 'المفضلة', noResults: 'لا توجد منتجات مطابقة.', showAll: 'عرض كل المنتجات', seePrograms: 'اكتشف البرامج التي تدعمها',
      count: n => `عدد المنتجات المعروضة: ${n}`, quickView: 'نظرة سريعة', close: 'إغلاق', illustration: 'صورة توضيحية',
      add: 'أضف إلى السلة', chooseSize: 'اختر المقاس', added: 'أضيف إلى السلة', priceOnOrder: 'السعر يُؤكَّد عند الطلب',
      color: 'اللون', size: 'المقاس', qty: 'الكمية', oneSize: 'مقاس واحد', sizeRequired: 'اختر المقاس أولاً.',
      favAdd: 'أضف إلى المفضلة', favRemove: 'أزل من المفضلة', share: 'مشاركة', linkCopied: 'نُسخ رابط المنتج', copyFailed: 'تعذر النسخ. انسخ النص يدوياً.',
      stepCart: 'السلة', stepDetails: 'بياناتك', stepSend: 'الإرسال', cartTitle: 'سلة الطلب', cartEmpty: 'سلتك فارغة. اختر منتجاً لتبدأ طلبك.',
      viewCart: 'عرض السلة', remove: 'حذف', removed: 'حُذف المنتج', undo: 'تراجع', less: 'إنقاص الكمية', more: 'زيادة الكمية', suggest: 'أكمل طلبك',
      supportTitle: 'أضف دعماً للبرامج (اختياري)', supportNone: 'بدون', supportOther: 'مبلغ آخر', supportCustom: 'مبلغ آخر بالدرهم',
      products: 'المنتجات', support: 'دعم البرامج', total: 'المجموع', plusUnpriced: 'دون المنتجات التي يُؤكَّد سعرها عند الطلب', next: 'متابعة الطلب',
      detailsTitle: 'بيانات الطلب', name: 'الاسم الكامل', city: 'المدينة', phone: 'الهاتف (اختياري، لتسريع التأكيد)', deliveryTitle: 'كيف تفضّل الاستلام؟',
      deliveryHome: 'توصيل إلى مدينتي', deliveryPickup: 'استلام من الجمعية', deliveryNote: 'تؤكد لك الجمعية الطريقة والتكلفة قبل أي دفع.', address: 'العنوان (اختياري)', note: 'ملاحظة (اختياري)',
      review: 'مراجعة الطلب', backCart: 'العودة إلى السلة', sendTitle: 'طلبك جاهز للإرسال', sendNote: 'لم يُرسل الطلب بعد. اختر طريقة لإرساله إلى الجمعية.', reference: 'مرجع الطلب',
      sendWhatsapp: 'إرسال عبر واتساب', sendEmail: 'إرسال عبر البريد', copyOrder: 'نسخ نص الطلب', orderCopied: 'نُسخ نص الطلب', sendTo: 'البريد الرسمي:', editOrder: 'تعديل الطلب', orderDone: 'أرسلته، أفرغ السلة', cleared: 'شكراً لدعمك. أُفرغت السلة.',
      items: n => (n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n <= 10 ? `${n} منتجات` : `${n} منتجاً`),
      subject: 'طلب من متجر جمعية أمجاد', kinds: { tshirt: 'تيشرتات', cap: 'قبعات', bag: 'حقائب', mug: 'أكواب', book: 'كتب', product: 'منتجات أخرى' }
    },
    en: {
      trustLabel: 'Shop benefits', trustConfirm: 'Every order confirmed personally', searchLabel: 'Search the shop', filterLabel: 'Filter products',
      sortLabel: 'Sort products', sortDefault: 'Suggested order', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortName: 'Name',
      all: 'All', favourites: 'Favourites', noResults: 'No matching products.', showAll: 'Show all products', seePrograms: 'See the programs you support',
      count: n => `Products shown: ${n}`, quickView: 'Quick view', close: 'Close', illustration: 'Illustration',
      add: 'Add to cart', chooseSize: 'Choose size', added: 'Added to cart', priceOnOrder: 'Price confirmed when you order',
      color: 'Color', size: 'Size', qty: 'Quantity', oneSize: 'One size', sizeRequired: 'Choose a size first.',
      favAdd: 'Add to favourites', favRemove: 'Remove from favourites', share: 'Share', linkCopied: 'Product link copied', copyFailed: 'Copy failed. Please copy the text by hand.',
      stepCart: 'Cart', stepDetails: 'Details', stepSend: 'Send', cartTitle: 'Your cart', cartEmpty: 'Your cart is empty. Choose a product to start.',
      viewCart: 'View cart', remove: 'Remove', removed: 'Product removed', undo: 'Undo', less: 'Decrease quantity', more: 'Increase quantity', suggest: 'Complete your order',
      supportTitle: 'Add support for our programs (optional)', supportNone: 'None', supportOther: 'Other', supportCustom: 'Other amount in dirhams',
      products: 'Products', support: 'Program support', total: 'Total', plusUnpriced: 'Excludes products priced when you order', next: 'Continue',
      detailsTitle: 'Order details', name: 'Full name', city: 'City', phone: 'Phone (optional, speeds up confirmation)', deliveryTitle: 'How would you like to receive it?',
      deliveryHome: 'Delivery to my city', deliveryPickup: 'Pick up from the association', deliveryNote: 'The association confirms the method and cost before any payment.', address: 'Address (optional)', note: 'Note (optional)',
      review: 'Review order', backCart: 'Back to cart', sendTitle: 'Your order is ready to send', sendNote: 'It has not been sent yet. Choose how to send it to the association.', reference: 'Order reference',
      sendWhatsapp: 'Send by WhatsApp', sendEmail: 'Send by email', copyOrder: 'Copy order text', orderCopied: 'Order text copied', sendTo: 'Official email:', editOrder: 'Edit order', orderDone: 'I sent it, empty the cart', cleared: 'Thank you for your support. The cart is empty.',
      items: n => `${n} ${n === 1 ? 'item' : 'items'}`,
      subject: 'Amjad shop order request', kinds: { tshirt: 'T-shirts', cap: 'Caps', bag: 'Bags', mug: 'Mugs', book: 'Books', product: 'Other products' }
    },
    fr: {
      trustLabel: 'Avantages de la boutique', trustConfirm: 'Chaque commande confirmée en personne', searchLabel: 'Rechercher dans la boutique', filterLabel: 'Filtrer les produits',
      sortLabel: 'Trier les produits', sortDefault: 'Ordre suggéré', sortPriceAsc: 'Prix croissant', sortPriceDesc: 'Prix décroissant', sortName: 'Nom',
      all: 'Tous', favourites: 'Favoris', noResults: 'Aucun produit correspondant.', showAll: 'Afficher tous les produits', seePrograms: 'Découvrir les programmes soutenus',
      count: n => `Produits affichés : ${n}`, quickView: 'Aperçu rapide', close: 'Fermer', illustration: 'Illustration',
      add: 'Ajouter au panier', chooseSize: 'Choisir la taille', added: 'Ajouté au panier', priceOnOrder: 'Prix confirmé à la commande',
      color: 'Couleur', size: 'Taille', qty: 'Quantité', oneSize: 'Taille unique', sizeRequired: 'Choisissez d’abord une taille.',
      favAdd: 'Ajouter aux favoris', favRemove: 'Retirer des favoris', share: 'Partager', linkCopied: 'Lien du produit copié', copyFailed: 'Copie impossible. Copiez le texte à la main.',
      stepCart: 'Panier', stepDetails: 'Vos infos', stepSend: 'Envoi', cartTitle: 'Votre panier', cartEmpty: 'Votre panier est vide. Choisissez un produit pour commencer.',
      viewCart: 'Voir le panier', remove: 'Retirer', removed: 'Produit retiré', undo: 'Annuler', less: 'Diminuer la quantité', more: 'Augmenter la quantité', suggest: 'Complétez votre commande',
      supportTitle: 'Ajouter un soutien aux programmes (facultatif)', supportNone: 'Aucun', supportOther: 'Autre', supportCustom: 'Autre montant en dirhams',
      products: 'Produits', support: 'Soutien aux programmes', total: 'Total', plusUnpriced: 'Hors produits dont le prix est confirmé à la commande', next: 'Continuer',
      detailsTitle: 'Informations de commande', name: 'Nom complet', city: 'Ville', phone: 'Téléphone (facultatif, accélère la confirmation)', deliveryTitle: 'Comment souhaitez-vous le recevoir ?',
      deliveryHome: 'Livraison dans ma ville', deliveryPickup: 'Retrait à l’association', deliveryNote: 'L’association confirme le mode et le coût avant tout paiement.', address: 'Adresse (facultatif)', note: 'Note (facultatif)',
      review: 'Vérifier la commande', backCart: 'Retour au panier', sendTitle: 'Votre commande est prête', sendNote: 'Elle n’est pas encore envoyée. Choisissez comment l’envoyer à l’association.', reference: 'Référence',
      sendWhatsapp: 'Envoyer par WhatsApp', sendEmail: 'Envoyer par e-mail', copyOrder: 'Copier le texte', orderCopied: 'Texte de la commande copié', sendTo: 'E-mail officiel :', editOrder: 'Modifier', orderDone: 'Envoyée, vider le panier', cleared: 'Merci pour votre soutien. Le panier est vide.',
      items: n => `${n} ${n === 1 ? 'article' : 'articles'}`,
      subject: 'Demande de commande — Boutique Amjad', kinds: { tshirt: 'T-shirts', cap: 'Casquettes', bag: 'Sacs', mug: 'Mugs', book: 'Livres', product: 'Autres produits' }
    }
  };

  // name (any language, lower case) -> palette entry
  const COLORS = [
    { hex: '#23282b', dark: true, ar: 'أسود', en: 'Black', fr: 'Noir' }, { hex: '#fbfbf8', ar: 'أبيض', en: 'White', fr: 'Blanc' },
    { hex: '#0d7658', dark: true, ar: 'أخضر', en: 'Green', fr: 'Vert' }, { hex: '#b3261e', dark: true, ar: 'أحمر', en: 'Red', fr: 'Rouge' },
    { hex: '#2563a8', dark: true, ar: 'أزرق', en: 'Blue', fr: 'Bleu' }, { hex: '#1d2f52', dark: true, ar: 'كحلي', en: 'Navy', fr: 'Bleu marine' },
    { hex: '#b9bfc0', ar: 'رمادي', en: 'Grey', fr: 'Gris', alias: 'gray' }, { hex: '#e9dcc3', ar: 'بيج', en: 'Beige', fr: 'Beige' },
    { hex: '#861f47', dark: true, ar: 'عنابي', en: 'Burgundy', fr: 'Bordeaux' }, { hex: '#d8b060', ar: 'ذهبي', en: 'Gold', fr: 'Doré' }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const list = value => String(value || '').split(',').map(v => v.trim()).filter(Boolean);

  function lang() {
    const value = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
    return COPY[value] ? value : 'ar';
  }
  const t = key => COPY[lang()][key] ?? COPY.ar[key] ?? key;

  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    });
    node.append(...children.filter(Boolean));
    return node;
  }
  const icon = name => el('i', { class: name, 'aria-hidden': 'true' });

  // Browser storage can be unavailable (private mode); the shop still works for the visit.
  function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* keep in memory */ } }

  /* ---------------------------------------------------------------- State */
  const catalog = new Map();
  const savedCart = load(KEYS.cart, []);
  let cart = (Array.isArray(savedCart) ? savedCart : [])
    .filter(line => line && typeof line.code === 'string')
    .map(line => ({ code: line.code, size: String(line.size || 'OneSize'), color: String(line.color || ''), qty: clampQty(line.qty) }));
  const savedFavourites = load(KEYS.favourites, []);
  let favourites = new Set((Array.isArray(savedFavourites) ? savedFavourites : []).map(String));
  let support = clampSupport(load(KEYS.support, 0));
  let supportOther = support > 0 && !SUPPORT_AMOUNTS.includes(support);
  let filter = 'all';
  let view = null; // open quick view: { code, color, size, qty }
  let order = null; // prepared order: { ref, message }
  let hashHandled = false;

  function clampQty(value) { return Math.min(MAX_QTY, Math.max(1, Number.parseInt(value, 10) || 1)); }
  function clampSupport(value) { return Math.min(100000, Math.max(0, Math.round(Number(value) || 0))); }

  /* ------------------------------------------------------------- Products */
  function readCatalog() {
    catalog.clear();
    $$('#shop-products .product-card-v2').forEach(card => {
      const code = String(card.dataset.product || card.dataset.cmsId || '').trim();
      if (!code || card.hidden || card.dataset.available === 'false') return;
      const sizes = list(card.dataset.sizes);
      const colors = list(card.dataset.colors);
      catalog.set(code, {
        code, card, id: card.dataset.cmsId || code, kind: card.dataset.kind || 'product',
        title: $('h3', card)?.textContent.trim() || code, desc: $('.product-body > p:not(.product-price)', card)?.textContent.trim() || '',
        price: Number(card.dataset.price) || 0, currency: card.dataset.currency || 'MAD',
        sizes: sizes.length ? sizes : ['OneSize'], colors, image: $('.product-media', card)?.style.backgroundImage || ''
      });
    });
  }
  const hasSizes = product => product.sizes.length > 1;
  const sizeLabel = size => (size === 'OneSize' ? t('oneSize') : size);
  function colorInfo(name) {
    const key = String(name).toLowerCase();
    return COLORS.find(c => [c.ar, c.en, c.fr, c.alias].some(v => v && v.toLowerCase() === key));
  }
  const colorLabel = name => colorInfo(name)?.[lang()] || name;
  function money(amount, currency = 'MAD') {
    return new Intl.NumberFormat({ ar: 'ar-MA', en: 'en-MA', fr: 'fr-MA' }[lang()], { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
  }
  const priceLabel = product => (product.price > 0 ? money(product.price, product.currency) : t('priceOnOrder'));

  // Drawn picture, used until the admin adds a real photo for the product.
  const SHAPES = {
    tshirt: { emblem: [90, 74, 60], body: '<path class="art-fill" d="M84 26c10 17 62 17 72 0l32 13 34 46-30 21-14-15v104q-58 10-116 0V91l-14 15-30-21 34-46z"/><path class="art-line" d="M84 26c10 17 62 17 72 0M78 32c12 22 72 22 84 0M62 91V70M178 91V70M70 184q50 8 100 0"/>' },
    cap: { emblem: [94, 62, 52], body: '<path class="art-fill" d="M50 138C46 74 82 40 120 40s74 34 70 98z"/><path class="art-line" d="M120 40c-26 12-38 44-38 92M120 40c26 12 38 44 38 92"/><circle class="art-fill art-edge" cx="120" cy="39" r="6"/><path class="art-fill art-edge" d="M44 136c30-22 122-22 152 0 18 18 12 40-6 36-38-18-102-18-140 0-18 4-24-18-6-36z"/><path class="art-line" d="M42 150c36-20 120-20 156 0"/>' },
    bag: { emblem: [86, 106, 68], body: '<path class="art-strap" d="M84 86V62c0-48 72-48 72 0v24"/><path class="art-fill" d="M56 80h128l10 122H46z"/><path class="art-line" d="M55 94h130"/>' },
    product: { emblem: [90, 108, 60], body: '<path class="art-fill" d="M56 92h128v104H56z"/><path class="art-fill art-edge" d="M46 66h148v28H46z"/><path class="art-line" d="M120 66c-50-6-44-46-18-36 12 5 16 22 18 36 2-14 6-31 18-36 26-10 32 30-18 36"/>' }
  };
  function picture(product, color, label) {
    if (product.image) {
      const photo = el('div', { class: 'shop-photo', role: 'img', 'aria-label': product.title });
      photo.style.backgroundImage = product.image;
      return photo;
    }
    const shape = SHAPES[product.kind] || SHAPES.product;
    const tone = colorInfo(color) || COLORS[1];
    const [x, y, size] = shape.emblem;
    const figure = el('div', { class: 'shop-art', role: 'img', 'aria-label': `${product.title}${color ? ' — ' + colorLabel(color) : ''}` });
    figure.style.setProperty('--item', tone.hex);
    figure.dataset.dark = tone.dark ? 'true' : 'false';
    // Only constants go into this markup, never CMS text.
    figure.innerHTML = `<svg viewBox="0 0 240 216" aria-hidden="true" focusable="false">${shape.body}<image href="images/shop/${tone.dark ? 'emblem-white' : 'emblem'}.png" x="${x}" y="${y}" width="${size}" height="${size}"/></svg>`;
    if (label) figure.append(el('small', { class: 'shop-art__note', text: t('illustration') }));
    return figure;
  }

  function swatches(product, selected, onPick) {
    return product.colors.map(color => {
      const info = colorInfo(color);
      const button = el('button', { type: 'button', class: info ? 'shop-swatch' : 'shop-pill', 'aria-pressed': String(color === selected), 'data-color': color, title: colorLabel(color), 'aria-label': colorLabel(color), onclick: () => onPick(color) });
      if (info) button.style.setProperty('--swatch', info.hex); else button.textContent = color;
      return button;
    });
  }
  function stepper(value, onChange) {
    return el('div', { class: 'shop-qty' },
      el('button', { type: 'button', 'data-step': '-1', 'aria-label': t('less'), disabled: value <= 1, onclick: () => onChange(clampQty(value - 1)) }, '−'),
      el('output', { text: String(value) }),
      el('button', { type: 'button', 'data-step': '1', 'aria-label': t('more'), disabled: value >= MAX_QTY, onclick: () => onChange(clampQty(value + 1)) }, '+'));
  }
  function favouriteButton(button, product) {
    const on = favourites.has(product.id);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', `${on ? t('favRemove') : t('favAdd')}: ${product.title}`);
    button.replaceChildren(icon(on ? 'fas fa-heart' : 'far fa-heart'));
  }
  function toggleFavourite(product) {
    if (favourites.has(product.id)) favourites.delete(product.id); else favourites.add(product.id);
    save(KEYS.favourites, [...favourites]);
    if (filter === 'fav' && !favourites.size) filter = 'all';
    renderCards(); renderChips(); applyFilter(); if (view) renderQuickView();
  }

  function renderCards() {
    catalog.forEach(product => {
      const { card } = product;
      const media = $('.product-media', card); const body = $('.product-body', card); const button = $('.select-product', card);
      if (!media || !body || !button) return;
      const color = product.colors.includes(card.dataset.color) ? card.dataset.color : product.colors[0] || '';
      card.dataset.color = color;

      $$('.shop-art, .shop-photo, .product-look, .product-fav', media).forEach(node => node.remove());
      const heart = el('button', { type: 'button', class: 'product-fav', onclick: () => toggleFavourite(product) });
      favouriteButton(heart, product);
      if (!product.image) media.prepend(picture(product, color, true));
      media.append(el('button', { type: 'button', class: 'product-look', 'aria-label': `${t('quickView')}: ${product.title}`, onclick: () => openQuickView(product.code) }, el('span', { text: t('quickView') })), heart);
      const badge = $('.product-badge', media); if (badge) badge.hidden = !badge.textContent.trim();

      $('.product-options', card)?.remove();
      const options = el('div', { class: 'product-options' },
        el('div', { class: 'shop-swatches' }, ...swatches(product, color, value => { card.dataset.color = value; renderCards(); $(`.product-options [data-color="${CSS.escape(value)}"]`, card)?.focus(); })),
        el('span', { class: 'product-sizes', text: product.sizes.map(sizeLabel).join(' · ') }));
      let price = $('.product-price', card);
      if (!price) { price = el('p', { class: 'product-price' }); body.insertBefore(price, button); }
      price.textContent = priceLabel(product); price.classList.toggle('is-pending', product.price <= 0);
      body.insertBefore(options, price);

      button.className = 'select-product shop-btn';
      button.textContent = hasSizes(product) ? t('chooseSize') : t('add');
      button.onclick = () => (hasSizes(product) ? openQuickView(product.code) : addToCart(product, product.sizes[0], card.dataset.color, 1));
    });
  }

  /* ------------------------------------------------------ Filter and sort */
  function renderChips() {
    const host = $('#shop-chips'); if (!host) return;
    const kinds = [...new Set([...catalog.values()].map(p => p.kind))];
    if (filter !== 'all' && filter !== 'fav' && !kinds.includes(filter)) filter = 'all';
    const chip = (value, label, count, iconName) => el('button', { type: 'button', class: 'shop-chip', 'data-filter': value, 'aria-pressed': String(filter === value), onclick: () => { filter = value; renderChips(); applyFilter(); $(`[data-filter="${CSS.escape(value)}"]`, host)?.focus(); } }, iconName && icon(iconName), label, el('span', { text: String(count) }));
    const count = kind => [...catalog.values()].filter(p => p.kind === kind).length;
    const liked = [...catalog.values()].filter(p => favourites.has(p.id)).length;
    host.replaceChildren(chip('all', t('all'), catalog.size), ...kinds.map(kind => chip(kind, t('kinds')[kind] || kind, count(kind))), chip('fav', t('favourites'), liked, 'fas fa-heart'));
    $('#shop-sort-wrap').hidden = catalog.size < SORT_FROM;
  }
  function applyFilter() {
    const query = ($('#shop-search')?.value || '').trim().toLowerCase();
    let shown = 0;
    catalog.forEach(product => {
      const match = (filter === 'all' || filter === product.kind || (filter === 'fav' && favourites.has(product.id))) && (!query || `${product.title} ${product.desc}`.toLowerCase().includes(query));
      product.card.classList.toggle('is-filtered', !match); if (match) shown += 1;
    });
    $('#shop-empty').hidden = shown > 0; $('#shop-count').textContent = t('count')(shown);
  }
  function applySort() {
    const mode = $('#shop-sort').value; const products = [...catalog.values()];
    const priceOf = p => (p.price > 0 ? p.price : null);
    const byPrice = sign => (a, b) => (priceOf(a) === null ? 1 : priceOf(b) === null ? -1 : sign * (a.price - b.price)); // unpriced last
    const sorted = mode === 'name' ? products.sort((a, b) => a.title.localeCompare(b.title, lang())) : mode === 'price-asc' ? products.sort(byPrice(1)) : mode === 'price-desc' ? products.sort(byPrice(-1)) : products;
    sorted.forEach((product, index) => { product.card.style.order = mode === 'default' ? '' : String(index); });
  }

  /* ----------------------------------------------------------- Quick view */
  function openQuickView(code) {
    const product = catalog.get(code); const dialog = $('#shop-qv'); if (!product || !dialog) return;
    view = { code, color: product.card.dataset.color || product.colors[0] || '', size: hasSizes(product) ? '' : product.sizes[0], qty: 1 };
    $('#qv-size-error').textContent = '';
    renderQuickView();
    if (!dialog.open) dialog.showModal();
    $('#qv-title').focus();
  }
  function renderQuickView() {
    const product = view && catalog.get(view.code); if (!product) return;
    $('#qv-media').replaceChildren(picture(product, view.color, true));
    $('#qv-title').textContent = product.title; $('#qv-desc').textContent = product.desc;
    $('#qv-price').textContent = priceLabel(product); $('#qv-price').classList.toggle('is-pending', product.price <= 0);
    $('#qv-color-name').textContent = colorLabel(view.color); $('#qv-colors').parentElement.hidden = !product.colors.length;
    $('#qv-colors').replaceChildren(...swatches(product, view.color, color => { view.color = color; product.card.dataset.color = color; renderQuickView(); renderCards(); $(`#qv-colors [data-color="${CSS.escape(color)}"]`)?.focus(); }));
    $('#qv-size-wrap').hidden = !hasSizes(product);
    $('#qv-sizes').replaceChildren(...product.sizes.map(size => el('button', { type: 'button', class: 'shop-pill', 'data-size': size, 'aria-pressed': String(size === view.size), text: sizeLabel(size), onclick: () => { view.size = size; $('#qv-size-error').textContent = ''; renderQuickView(); $(`#qv-sizes [data-size="${CSS.escape(size)}"]`)?.focus(); } })));
    $('#qv-qty').replaceChildren(stepper(view.qty, qty => { const step = qty > view.qty ? '1' : '-1'; view.qty = qty; renderQuickView(); $(`#qv-qty [data-step="${step}"]`)?.focus(); }));
    const fav = $('#qv-fav'); favouriteButton(fav, product); fav.append(el('span', { text: favourites.has(product.id) ? t('favRemove') : t('favAdd') }));
  }
  async function copyText(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); } catch (_) { toast(t('copyFailed')); }
  }
  async function shareProduct() {
    const product = view && catalog.get(view.code); if (!product) return;
    const url = `${location.origin}${location.pathname}#product-${encodeURIComponent(product.id)}`;
    if (navigator.share) { try { await navigator.share({ title: product.title, url }); } catch (_) { /* visitor closed the share sheet */ } return; }
    copyText(url, t('linkCopied'));
  }
  function openFromHash() {
    if (hashHandled || !location.hash.startsWith('#product-')) return;
    let id = ''; try { id = decodeURIComponent(location.hash.slice(9)); } catch (_) { return; }
    const product = [...catalog.values()].find(p => p.id === id); if (!product) return;
    hashHandled = true; openQuickView(product.code);
  }

  /* ----------------------------------------------------------------- Cart */
  // Lines of products that are not in the catalogue right now stay stored but are not shown.
  const lines = () => cart.filter(line => catalog.has(line.code));
  const sameLine = (a, b) => a.code === b.code && a.size === b.size && a.color === b.color;
  function cartChanged() { save(KEYS.cart, cart); order = null; if ($('#shop-cart').dataset.step === 'send') goToStep('cart', false); renderCart(); }

  function addToCart(product, size, color, qty) {
    const line = { code: product.code, size, color, qty }; const existing = cart.find(item => sameLine(item, line));
    if (existing) existing.qty = clampQty(existing.qty + qty); else cart.push(line);
    cartChanged(); goToStep('cart', false);
    toast(`${t('added')}: ${product.title}`);
  }
  function removeLine(line) {
    const index = cart.indexOf(line); if (index < 0) return;
    cart.splice(index, 1); cartChanged(); $('#shop-cart-title').focus({ preventScroll: true });
    toast(t('removed'), { label: t('undo'), run: () => { cart.splice(index, 0, line); cartChanged(); } });
  }
  function totals() {
    const sums = new Map(); let unpriced = false;
    lines().forEach(line => { const p = catalog.get(line.code); if (p.price > 0) sums.set(p.currency, (sums.get(p.currency) || 0) + p.price * line.qty); else unpriced = true; });
    const products = [...sums].map(([currency, sum]) => money(sum, currency)).join(' + ');
    if (support) sums.set('MAD', (sums.get('MAD') || 0) + support);
    return { products, unpriced, total: [...sums].map(([currency, sum]) => money(sum, currency)).join(' + ') };
  }

  function renderCart() {
    const items = lines(); const count = items.reduce((sum, line) => sum + line.qty, 0);
    $('#cart-empty').hidden = count > 0; $('#cart-filled').hidden = count === 0;
    $('#cart-count').hidden = count === 0; $('#cart-count').textContent = String(count);
    $('#shop-bar').hidden = count === 0; $('#shop-bar-text').textContent = t('items')(count);
    document.body.classList.toggle('has-shop-bar', count > 0);

    $('#cart-lines').replaceChildren(...items.map((line, position) => {
      const product = catalog.get(line.code);
      const meta = [line.color && colorLabel(line.color), sizeLabel(line.size)].filter(Boolean).join(' · ');
      return el('li', { class: 'cart-line' },
        el('div', { class: 'cart-line__pic' }, picture(product, line.color)),
        el('div', { class: 'cart-line__info' }, el('strong', { text: product.title }), el('span', { text: meta }), product.price > 0 && el('b', { text: money(product.price * line.qty, product.currency) })),
        el('div', { class: 'cart-line__side' },
          stepper(line.qty, qty => { const step = qty > line.qty ? '1' : '-1'; line.qty = qty; cartChanged(); $$('.cart-line')[position]?.querySelector(`[data-step="${step}"]`)?.focus(); }),
          el('button', { type: 'button', class: 'cart-line__remove', 'aria-label': `${t('remove')}: ${product.title}`, text: t('remove'), onclick: () => removeLine(line) })));
    }));

    const other = count ? [...catalog.values()].find(p => !items.some(line => line.code === p.code)) : null;
    $('#cart-suggest').replaceChildren(...(other ? [el('div', { class: 'cart-suggest' },
      el('div', { class: 'cart-line__pic' }, picture(other, other.card.dataset.color)),
      el('div', { class: 'cart-line__info' }, el('span', { text: t('suggest') }), el('strong', { text: other.title })),
      el('button', { type: 'button', class: 'shop-pill', text: hasSizes(other) ? t('chooseSize') : t('add'), onclick: () => (hasSizes(other) ? openQuickView(other.code) : addToCart(other, other.sizes[0], other.card.dataset.color, 1)) }))] : []));
    renderSupport(); renderTotal();
  }
  function setSupport(value, isOther) { support = clampSupport(value); supportOther = isOther; save(KEYS.support, support); order = null; renderTotal(); }
  function renderSupport() {
    const pill = (label, active, pick) => el('button', { type: 'button', class: 'shop-pill', 'aria-pressed': String(active), text: label, onclick: event => { const index = [...event.currentTarget.parentElement.children].indexOf(event.currentTarget); pick(); renderSupport(); if (supportOther) $('#shop-support').focus(); else $('#support-pills').children[index]?.focus(); } });
    $('#support-pills').replaceChildren(
      pill(t('supportNone'), !support && !supportOther, () => setSupport(0, false)),
      ...SUPPORT_AMOUNTS.map(amount => pill(money(amount), support === amount && !supportOther, () => setSupport(amount, false))),
      pill(t('supportOther'), supportOther, () => setSupport(support, true)));
    const input = $('#shop-support'); input.hidden = !supportOther; if (supportOther && document.activeElement !== input) input.value = support || '';
  }
  function renderTotal() {
    const sum = totals(); const row = (label, value, strong) => el('div', { class: strong ? 'is-total' : '' }, el('dt', { text: label }), el('dd', { text: value }));
    const rows = [];
    if (support) rows.push(row(t('products'), sum.products || t('priceOnOrder')), row(t('support'), money(support)));
    if (sum.products) rows.push(row(t('total'), sum.total, true)); else if (!support) rows.push(row(t('products'), t('priceOnOrder'), true));
    if (sum.unpriced && sum.products) rows.push(el('div', { class: 'cart-total__note' }, el('dt', { class: 'sr-only', text: t('note') }), el('dd', { text: t('plusUnpriced') })));
    $('#cart-total').replaceChildren(...rows);
  }

  /* ---------------------------------------------------------------- Steps */
  function goToStep(step, focus = true) {
    if (step !== 'cart' && !lines().length) step = 'cart';
    const panel = $('#shop-cart'); panel.dataset.step = step; const orderOfSteps = ['cart', 'details', 'send'];
    $$('[data-step-panel]', panel).forEach(node => { node.hidden = node.dataset.stepPanel !== step; });
    $$('[data-step-mark]', panel).forEach(node => {
      const state = orderOfSteps.indexOf(node.dataset.stepMark) - orderOfSteps.indexOf(step);
      node.className = state < 0 ? 'is-done' : state === 0 ? 'is-current' : '';
      if (state === 0) node.setAttribute('aria-current', 'step'); else node.removeAttribute('aria-current');
    });
    if (focus) { showCart(); $(`[data-step-panel="${step}"] h2`, panel)?.focus({ preventScroll: true }); }
  }
  function showCart() {
    $('#shop-cart').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------------------------------------------------------------- Order */
  // The message is always in Arabic because the association reads it.
  function buildMessage(form, ref) {
    const field = name => String(form.elements.namedItem(name)?.value || '').trim();
    const arColor = name => colorInfo(name)?.ar || name; const amount = (value, currency) => `${Math.round(value * 100) / 100} ${currency === 'MAD' ? 'درهم' : currency}`;
    const text = ['السلام عليكم،', 'أريد طلب منتجات من متجر جمعية أمجاد.', `مرجع الطلب: ${ref}`, ''];
    const sums = new Map(); let unpriced = false;
    lines().forEach((line, index) => {
      const p = catalog.get(line.code);
      text.push(`${index + 1}. ${p.title} (${p.code})`, `   ${[line.color && `اللون: ${arColor(line.color)}`, `المقاس: ${line.size === 'OneSize' ? COPY.ar.oneSize : line.size}`, `الكمية: ${line.qty}`].filter(Boolean).join(' - ')}`);
      if (p.price > 0) { text.push(`   السعر: ${amount(p.price * line.qty, p.currency)}`); sums.set(p.currency, (sums.get(p.currency) || 0) + p.price * line.qty); } else { text.push('   السعر: يُؤكَّد من الجمعية'); unpriced = true; }
    });
    text.push('');
    if (support) { text.push(`دعم إضافي للبرامج: ${amount(support, 'MAD')}`); sums.set('MAD', (sums.get('MAD') || 0) + support); }
    if (sums.size) text.push(`المجموع: ${[...sums].map(([currency, sum]) => amount(sum, currency)).join(' + ')}${unpriced ? ' (دون المنتجات غير المسعّرة)' : ''}`);
    const pickup = field('method') === 'pickup';
    text.push('', `الاسم: ${field('name')}`, `المدينة: ${field('city')}`);
    if (field('phone')) text.push(`الهاتف: ${field('phone')}`);
    text.push(`طريقة الاستلام المفضلة: ${pickup ? 'استلام من الجمعية' : 'توصيل'}`);
    if (!pickup && field('delivery')) text.push(`العنوان: ${field('delivery')}`);
    if (field('note')) text.push(`ملاحظة: ${field('note')}`);
    return text.join('\n');
  }
  function newReference() {
    const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; const bytes = crypto.getRandomValues(new Uint8Array(5));
    return `AMJ-${Array.from(bytes, byte => letters[byte % letters.length]).join('')}`;
  }
  // 0612345678, +212612345678 and 00212612345678 all become 212612345678.
  function whatsappNumber() {
    const digits = String(document.documentElement.dataset.whatsapp || '').replace(/\D/g, '').replace(/^00/, '');
    return digits.replace(/^0(?=\d{9}$)/, '212');
  }
  function renderOrder() {
    if (!order) return;
    const email = window.getAmjadContactEmail?.() || 'contact@associationamjad.ma'; const number = whatsappNumber();
    $('#order-ref').textContent = order.ref; $('#order-message').textContent = order.message; $('#order-email').textContent = email;
    $('#order-email-link').href = `mailto:${email}?subject=${encodeURIComponent(`${t('subject')} ${order.ref}`)}&body=${encodeURIComponent(order.message.replace(/\n/g, '\r\n'))}`;
    const link = $('#order-whatsapp-link'); link.hidden = !number;
    if (number) link.href = `https://wa.me/${number}?text=${encodeURIComponent(order.message)}`; else link.removeAttribute('href');
    $('#order-email-link').classList.toggle('shop-btn--ghost', Boolean(number));
  }

  /* ---------------------------------------------------------------- Toast */
  let toastTimer = 0;
  function toast(message, action) {
    const node = $('#shop-toast'); clearTimeout(toastTimer);
    const button = action && el('button', { type: 'button', text: action.label, onclick: () => { node.classList.remove('is-open'); action.run(); } });
    node.replaceChildren(el('span', { text: message }), ...(button ? [button] : []));
    node.classList.add('is-open'); toastTimer = setTimeout(() => node.classList.remove('is-open'), action ? 6000 : 3000);
  }

  /* ----------------------------------------------------------------- Init */
  function renderCopy() {
    $$('[data-shop-copy]').forEach(node => { node.textContent = t(node.dataset.shopCopy); });
    $$('[data-shop-label]').forEach(node => node.setAttribute('aria-label', t(node.dataset.shopLabel)));
  }
  function refresh() {
    readCatalog(); renderCopy(); renderCards(); renderChips(); applySort(); applyFilter(); renderCart(); renderOrder(); if (view) renderQuickView(); openFromHash();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = $('#amjad-shop-form'); const dialog = $('#shop-qv'); if (!form || !dialog) return;
    refresh(); goToStep('cart', false);

    $('#shop-search').addEventListener('input', applyFilter);
    $('#shop-sort').addEventListener('change', applySort);
    $('#shop-reset').addEventListener('click', () => { filter = 'all'; $('#shop-search').value = ''; renderChips(); applyFilter(); $('#shop-search').focus(); });

    $('#qv-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { view = null; });
    $('#qv-fav').addEventListener('click', () => { const product = view && catalog.get(view.code); if (product) toggleFavourite(product); });
    $('#qv-share').addEventListener('click', shareProduct);
    $('#qv-add').addEventListener('click', () => {
      const product = view && catalog.get(view.code); if (!product) return;
      if (!view.size) { $('#qv-size-error').textContent = t('sizeRequired'); $('#qv-sizes button')?.focus(); return; }
      const { size, color, qty } = view; dialog.close(); addToCart(product, size, color, qty);
    });

    $('#shop-support').addEventListener('input', event => setSupport(event.target.value, true));
    $('#cart-next').addEventListener('click', () => goToStep('details'));
    $('#shop-bar').addEventListener('click', showCart);
    $$('[data-go-step]').forEach(button => button.addEventListener('click', () => goToStep(button.dataset.goStep)));
    form.addEventListener('change', event => { if (event.target.name === 'method') $('#address-field').hidden = event.target.value === 'pickup'; });
    form.addEventListener('submit', event => {
      event.preventDefault(); if (!form.reportValidity() || !lines().length) return;
      const ref = order?.ref || newReference(); order = { ref, message: buildMessage(form, ref) }; renderOrder(); goToStep('send');
    });
    $('#order-copy').addEventListener('click', () => { if (order) copyText(order.message, t('orderCopied')); });
    $('#order-done').addEventListener('click', () => { cart = []; support = 0; supportOther = false; save(KEYS.support, 0); cartChanged(); form.reset(); $('#address-field').hidden = false; goToStep('cart'); toast(t('cleared')); });

    // The mobile bar is only useful while the cart itself is off screen.
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => document.body.classList.toggle('shop-cart-visible', entries[0].isIntersecting), { threshold: 0 }).observe($('#shop-cart'));
  });
  document.addEventListener('amjad:productsrendered', () => { if ($('#shop-qv')) refresh(); });
  document.addEventListener('amjad:languagechange', () => { if ($('#shop-qv')) refresh(); });
}());
