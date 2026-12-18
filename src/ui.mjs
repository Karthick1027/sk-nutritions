import { categories, money } from './catalog.mjs';
import { store } from './config.mjs';

const iconPaths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  heart: '<path d="M20.8 5.8a5.1 5.1 0 0 0-7.2 0L12 7.3l-1.6-1.5a5.1 5.1 0 0 0-7.2 7.2L12 21l8.8-8a5.1 5.1 0 0 0 0-7.2Z"/>',
  user: '<circle cx="12" cy="7" r="3.5"/><path d="M4.5 21v-2a6.2 6.2 0 0 1 6.2-6.2h2.6a6.2 6.2 0 0 1 6.2 6.2v2"/>',
  bag: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  eye: '<path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  truck: '<path d="M1 5h14v12H1zM15 8h4l4 4v5h-8"/><circle cx="6" cy="18" r="2" fill="var(--icon-bg,white)"/><circle cx="19" cy="18" r="2" fill="var(--icon-bg,white)"/>',
  shield: '<path d="M12 22s7-3.5 7-9.5V5l-7-3-7 3v7.5C5 18.5 12 22 12 22Z"/><path d="m9 12 2 2 4-4"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8m-6-5 1.5 1.5L14 8"/>',
  headset: '<path d="M3 14v-3a9 9 0 0 1 18 0v3m0 3a4 4 0 0 1-4 4h-4"/><rect x="3" y="11" width="4" height="6" rx="1"/><rect x="17" y="11" width="4" height="6" rx="1"/>',
  pin: '<path d="M20 10c0 5.5-8 11-8 11S4 15.5 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  facebook: '<path d="M14 21v-8h3l.5-3H14V8c0-1 .5-2 2-2h2V3h-3c-3 0-5 1.8-5 5v2H7v3h3v8"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
  whatsapp: '<path d="M20.8 11.8A8.8 8.8 0 0 1 8 19.6L3 21l1.4-4.8a8.8 8.8 0 1 1 16.4-4.4Z"/><path d="M8 8c0 4 3.5 7 6.5 7l1.5-1.5-2.5-1-1 1c-1.4-.7-2.4-1.8-3-3l1-1L9.5 7 8 8Z"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M5 15h5"/>',
  bank: '<path d="m2 8 10-5 10 5M3 21h18M5 9v9m5-9v9m4-9v9m5-9v9"/>',
  upi: '<path d="m9 4-4 16 9-8-5-8Zm5 0-4 16 9-8-5-8Z"/>',
  cod: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M5 12h1m12 0h1"/>',
  filters: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  zoom: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6m-3-3v6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>'
};

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const icon = name => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] ?? ''}</svg>`;
export const assets = name => `/assets/${name}.jpg`;
export const shop = (key, value) => `/shop?${new URLSearchParams({ [key]: value })}`;
export const productUrl = product => `/products/${product.id}`;
export const categoryName = id => categories.find(item => item.id === id)?.name ?? 'Combo Deals';
export const link = (label, url, style = '') => `<a ${style ? `class="${style}"` : ''} href="${escape(url)}">${escape(label)}</a>`;
export const action = (label, url, style = 'button primary') => `<a class="${style}" href="${escape(url)}">${escape(label)} ${icon('arrow')}</a>`;
export const buttonIcon = (name, label, attributes) => `<button class="icon-button" type="button" aria-label="${escape(label)}" ${attributes}>${icon(name)}</button>`;
export const productImage = (name, alt, css = '', eager = false) => {
  const responsive = !['stack','essentials','hero'].includes(name);
  return `<img class="${css}" src="${assets(name)}" ${responsive ? `srcset="${assets(name + '-small')} 160w, ${assets(name)} 384w" sizes="(max-width: 570px) 45vw, (max-width: 960px) 32vw, 285px"` : ''} alt="${escape(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};

function logo() {
  return `<a href="/" class="wordmark" aria-label="${store.name} home"><b aria-hidden="true">SK</b><span>NUTRITIONS</span></a>`;
}

const nav = [
  ['Home', '/'], ['Shop', '/shop'], ['Categories', '/#categories'],
  ['Best Sellers', shop('collection', 'best-sellers')], ['New Arrivals', shop('collection','new-arrivals')],
  ['Offers', '/#offers'], ['Contact Us', '/support']
];

function header(url) {
  const current = path => url.pathname + url.search === path ? 'aria-current="page"' : '';
  return `<a class="skip" href="#main">Skip to content</a>
  <div class="announcement"><div class="wrap"><span>${icon('truck')} Free shipping from ${money(store.freeShippingAt)}</span><a href="/#offers">Explore current offers ${icon('right')}</a></div></div>
  <header class="header">
    <div class="wrap masthead">
      ${buttonIcon('menu', 'Open menu', 'data-open="menu-dialog"')}
      ${logo()}
      <nav class="navigation" aria-label="Main navigation">${nav.map(([label, path]) => label === 'Categories'
        ? `<details class="mega"><summary>${label} ${icon('down')}</summary><div class="mega-panel"><a class="mega-all" href="${path}">Browse all categories ${icon('arrow')}</a><div>${categories.map(item => `<a href="${shop('category', item.id)}">${productImage(item.image, '', 'mega-image')}${item.name}</a>`).join('')}</div></div></details>`
        : `<a href="${escape(path)}" ${current(path)}>${label}</a>`).join('')}</nav>
      <div class="header-actions">
        ${buttonIcon('search', 'Search products', 'data-open="search-dialog"')}
        <a class="icon-button" href="/wishlist" aria-label="Wishlist">${icon('heart')}<span data-count="wishlist" hidden>0</span></a>
        <a class="icon-button account-icon" href="/account" aria-label="My account">${icon('user')}</a>
        <a class="icon-button" href="/cart" aria-label="Shopping cart">${icon('bag')}<span data-count="cart" hidden>0</span></a>
      </div>
    </div>
  </header>
  <dialog id="menu-dialog" class="drawer" aria-labelledby="menu-label"><div class="dialog-head"><h2 id="menu-label">Menu</h2>${buttonIcon('close','Close menu','data-close')}</div>
    <nav class="mobile-links" aria-label="Mobile navigation">${nav.map(([label, path]) => link(label, path)).join('')}${link('My Account','/account')}${link('Track Order','/track-order')}</nav></dialog>`;
}

const footerGroups = [
  ['Shop', [['All Products', '/shop'], ['Best Sellers', shop('collection','best-sellers')], ['New Arrivals', shop('collection','new-arrivals')], ['Top Brand Deals', shop('collection','brand-deals')], ['Combo Deals', shop('collection','combos')], ['Categories', '/#categories'], ['My Account','/account'], ['Wishlist','/wishlist'], ['Shopping Cart','/cart']]],
  ['Customer Support', [['Contact Us','/support#contact'], ['Track Order','/track-order'], ['FAQs','/support#faqs'], ['Shipping Information','/policies/shipping-policy'], ['Returns & Refunds','/policies/return-policy'], ['Customer Support','/support']]],
  ['Policies', [['Privacy Policy','/policies/privacy-policy'], ['Terms & Conditions','/policies/terms-and-conditions'], ['Refund and Cancellation Policy','/policies/refund-and-cancellation-policy'], ['Shipping Policy','/policies/shipping-policy'], ['Return Policy','/policies/return-policy']]]
];

export function footer() {
  return `<footer class="site-footer">
    <section class="newsletter" aria-labelledby="newsletter-heading"><div class="wrap newsletter-inner">
      <div class="newsletter-copy"><span class="mail-mark">${icon('mail')}</span><div><h2 id="newsletter-heading">Stay Updated with the Latest Offers</h2><p>Subscribe to receive exclusive deals, new arrivals and special offers.</p></div></div>
      <form action="/api/newsletter" method="post" id="newsletter"><div class="newsletter-field"><label class="sr-only" for="newsletter-email">Email address</label><input type="email" name="email" id="newsletter-email" autocomplete="email" placeholder="Enter your email address" required maxlength="254"><button type="submit" class="button primary">Subscribe ${icon('arrow')}</button></div><p class="form-status" role="status"></p></form>
    </div></section>
    <div class="wrap footer-main">
      <div class="footer-brand">${logo()}<p>${store.introduction}</p><p>${store.story}</p>
        ${store.contactEmail ? link(store.contactEmail, 'mailto:' + store.contactEmail, 'footer-contact') : ''}
        ${store.contactPhone ? link(store.contactPhone, 'tel:' + store.contactPhone, 'footer-contact') : ''}
        <div class="socials" aria-label="Social channels">${store.socials.map(([name, symbol, url]) => `<a href="${escape(url || '/support#social-channels')}" aria-label="${escape(name + (url ? '' : ' information'))}" title="${name}">${icon(symbol)}</a>`).join('')}</div>
      </div>
      ${footerGroups.map(([label, links]) => `<section class="footer-links"><h2>${label}</h2><ul>${links.map(([name, href]) => `<li>${link(name, href)}</li>`).join('')}</ul></section>`).join('')}
    </div>
    <div class="wrap footer-bottom"><p>&copy; ${new Date().getFullYear()} ${store.name}. All rights reserved.</p>
      <div class="payment-icons" aria-label="${store.checkoutEndpoint ? 'Payment methods' : 'Demo payment methods'}">${store.paymentMethods.map(([name, label]) => `<span title="${label}" aria-label="${label}" role="img">${icon(name)}${name === 'upi' ? 'UPI' : ''}</span>`).join('')}</div>
    </div>
  </footer>`;
}

const searchDialog = `<dialog id="search-dialog" class="search-dialog" aria-labelledby="search-label"><div class="dialog-head"><h2 id="search-label">Search the store</h2>${buttonIcon('close','Close search','data-close')}</div>
  <form action="/shop" method="get" class="search-form"><label class="sr-only" for="search-input">Search products</label>${icon('search')}<input id="search-input" type="search" name="q" placeholder="Product, category or brand" autocomplete="off" maxlength="100"><button type="submit" class="button primary">Search</button></form>
  <div class="search-results" aria-live="polite"></div><div class="search-popular"><p>Popular categories</p>${categories.slice(0,4).map(item => link(item.name,shop('category',item.id),'chip')).join('')}</div></dialog>`;

export function layout({ url, title, description, body, image = 'hero', notFound = false, origin = '' }) {
  const pageTitle = title ? `${title} | ${store.name}` : `${store.name} | Sports Nutrition & Training Essentials`;
  const summary = description || 'Shop whey protein, workout essentials, daily nutrition and fitness accessories at SK Nutritions.';
  return `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title><meta name="description" content="${escape(summary)}">
<meta property="og:type" content="${url.pathname.startsWith('/products/') ? 'product' : 'website'}"><meta property="og:title" content="${escape(pageTitle)}"><meta property="og:description" content="${escape(summary)}"><meta property="og:image" content="${escape(origin + assets(image))}">${origin ? `<meta property="og:url" content="${escape(origin + url.pathname)}"><link rel="canonical" href="${escape(origin + url.pathname)}">` : ''}
${notFound ? '<meta name="robots" content="noindex">' : ''}<meta name="theme-color" content="#171717">
<link rel="icon" href="/assets/icon.png" type="image/png"><link rel="stylesheet" href="/style.css"><script src="/app.mjs" type="module"></script></head>
<body>${header(url)}<main id="main" tabindex="-1">${body}</main>${footer()}${searchDialog}
<dialog id="quick-dialog" aria-labelledby="quick-label"><div class="dialog-head"><h2 id="quick-label">Quick view</h2>${buttonIcon('close','Close quick view','data-close')}</div><div data-quick-content></div></dialog>
<div id="toast" class="toast" role="status"></div></body></html>`;
}

export function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a>${items.map(([label, path]) => `${icon('right')}${path ? link(label,path) : `<span aria-current="page">${escape(label)}</span>`}`).join('')}</nav>`;
}

export function card(product) {
  const first = product.variants[0];
  return `<article class="product-card">
    <div class="product-media"><a href="${productUrl(product)}" aria-label="${escape(product.name)}">${productImage(product.image, product.name)}</a>
      ${product.discount > 0 ? `<span class="discount">${product.discount}% off</span>` : ''}
      <div class="product-tools">${buttonIcon('heart', 'Save ' + product.name + ' to wishlist', `data-wish="${product.id}" aria-pressed="false"`)}${buttonIcon('eye', 'Quick view ' + product.name, `data-quick="${product.id}"`)}</div>
    </div>
    <div class="product-info"><p class="product-brand">${escape(product.brand)}</p><h3>${link(product.name,productUrl(product))}</h3>
      <p class="product-variant">${escape(first.flavour)} · ${escape(first.size)}</p>
      ${product.rating != null ? `<p class="rating">${icon('star')} ${product.rating}</p>` : ''}
      <p class="price"><strong>${money(first.price)}</strong> <del>${money(first.original)}</del></p>
      <button type="button" class="button add-item" data-add="${product.id}" ${product.stock ? '' : 'disabled'}>${icon('bag')} ${product.stock ? 'Add to Cart' : 'Out of stock'}</button>
    </div></article>`;
}

export function carousel(products, id) {
  return `<div class="carousel-shell"><div class="product-grid product-carousel" id="${id}" tabindex="0" aria-label="Scrollable products">${products.map(card).join('')}</div></div>`;
}

export function carouselControls(id) {
  return `<div class="carousel-controls">${buttonIcon('left','Previous products',`data-scroll="${id}" data-direction="-1" aria-controls="${id}"`)}${buttonIcon('right','Next products',`data-scroll="${id}" data-direction="1" aria-controls="${id}"`)}</div>`;
}
