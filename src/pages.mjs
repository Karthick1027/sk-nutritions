import { brands, categories, collections, filterProducts, money, products, sortOptions } from './catalog.mjs';
import { help, store } from './config.mjs';
import { action, assets, breadcrumb, buttonIcon, card, carousel, carouselControls, categoryName, escape, icon, layout, link, productImage, productUrl, shop } from './ui.mjs';

const gap = 'wrap section';
const bundleImages = { stack: ['stack','whey','pre','shaker'], essentials: ['essentials','multi','snack'] };

function heading(title, eyebrow, extra = '') {
  return `<div class="section-head"><div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2>${title}</h2></div>${extra}</div>`;
}

const benefits = [
  ['truck', 'Free Shipping', `On orders of ${money(store.freeShippingAt)} or more`, '/policies/shipping-policy'],
  ['shield', 'Secure Payments', 'Supported by the payment provider', '/checkout'],
  ['badge', 'Genuine Products', 'Get to know our brand selection', '/#brands'],
  ['headset', 'Customer Support', 'Help with shopping and orders', '/support'],
  ['pin', 'Order Tracking', 'Find your delivery status', '/track-order']
];

const offerTiles = [
  ['brand-deals', 'Top Brand Deals', 'Explore standout picks across our brands.', 'offer-brands'],
  ['combos', 'Combo Deals', 'Bundle your training essentials.', 'stack'],
  ['offers', 'Limited-Time Offers', 'Shop the current markdowns.', 'pre'],
  ['value', 'Best Value Products', 'Discover everyday essentials under ₹1,500.', 'essentials']
];

function home() {
  return `<section class="hero wrap" aria-labelledby="hero-title"><div class="hero-inner">
    <img class="hero-photo" src="${assets('hero')}" srcset="${assets('hero-small')} 768w, ${assets('hero')} 1440w" sizes="(max-width: 680px) 100vw, 65vw" alt="SK whey isolate, pre-workout and shaker on a red studio set" fetchpriority="high" decoding="async">
    <div class="hero-copy"><p class="eyebrow"><span></span> Sports nutrition &amp; training gear</p><h1 id="hero-title">Fuel your<br>fitness journey<span>.</span></h1><p>Premium sports nutrition and training essentials for every step of your routine.</p>
      <div class="hero-actions">${action('Shop Now', '/shop')}${link('Explore Collections','/#categories','button ghost')}</div>
    </div>
    <a href="${productUrl(products[0])}" class="hero-feature">${icon('diagonal')} Featured<br><strong>Signature Whey Isolate</strong></a>
  </div></section>
  <section class="benefits"><div class="wrap benefits-grid">${benefits.map(([name,title,description,href]) => `<a href="${href}">${icon(name)}<div><strong>${title}</strong><span>${description}</span></div></a>`).join('')}</div></section>
  <section class="${gap} category-section" id="categories">${heading('Shop by category','Find your essentials',action('Shop all','/shop','text-link'))}
    <div class="category-grid">${categories.map(category => `<a href="${shop('category',category.id)}" class="category-item"><span>${productImage(category.image,'')}</span><strong>${category.name}</strong></a>`).join('')}</div>
  </section>
  <section class="featured-section"><div class="${gap}" id="best-sellers">${heading('Best sellers','',`<div class="heading-controls">${action('View all products','/shop','text-link')}${carouselControls('bestseller-products')}</div>`)}
    ${carousel(filterProducts(new URLSearchParams({ collection: 'best-sellers' })),'bestseller-products')}</div></section>
  <section class="${gap}" id="offers">${heading('Shop the offers','',action('Explore offers',shop('collection','offers'),'text-link'))}
    <div class="offer-grid">${offerTiles.map(([id, name, copy, image]) => `<article class="offer-card offer-${id}"><img src="${assets(image)}" alt="" loading="lazy" decoding="async"><div><h3>${name}</h3><p>${copy}</p>${action('Shop deals',shop('collection',id),'text-link')}</div></article>`).join('')}</div>
  </section>
  <section class="${gap} trending-section">${heading('Trending products','',action('Shop new arrivals',shop('collection','new-arrivals'),'text-link'))}
    <div class="product-grid">${[products[2],products[6],products[4],products[7]].map(card).join('')}</div></section>
  <section class="bundle-section"><div class="${gap}">${heading('Combo deals','',action('Shop all combos',shop('collection','combos'),'text-link'))}
    <div class="bundle-grid">${products.filter(product => product.category === 'bundles').map(product => `<article class="bundle-card">
      <a href="${productUrl(product)}">${productImage(product.image,product.name)}</a><div><span class="pill">Save ${money(product.original - product.price)}</span><h3>${link(product.name, productUrl(product))}</h3><p>${product.description}</p>
      <p class="price"><strong>${money(product.price)}</strong> <del>${money(product.original)}</del></p><button type="button" class="button primary" data-add="${product.id}">${icon('bag')} Add to Cart</button></div>
    </article>`).join('')}</div></div></section>
  <section class="${gap} brand-section" id="brands">${heading('Shop by brand','',carouselControls('brand-strip'))}
    <div class="brand-strip" id="brand-strip" tabindex="0" aria-label="Scrollable brands">${brands.map(brand => `<a class="brand-${brand.style}" href="${shop('brand',brand.name)}">${escape(brand.name)}</a>`).join('')}</div></section>
  <section class="${gap} reviews">${heading('Customer reviews','Demo testimonials')}
    <div class="review-grid">${[
      ['Aanya M.', 'Signature Whey Isolate', 'Finding my flavour and pack size was straightforward. I liked seeing the full price before adding it to the cart.', 5],
      ['Rohan K.', 'Training Day Stack', 'The bundle made it easy to see what was included and compare it with buying each item on its own.', 5],
      ['Meera P.', 'Training Shaker', 'It was easy to save the shaker, come back later and move it from my wishlist to my cart.', 4]
    ].map(([name, product, quote, rating]) => `<figure><div class="stars" aria-label="${rating} out of 5 stars">${icon('star').repeat(rating)}</div><blockquote>${quote}</blockquote><figcaption><strong>${name}</strong><span>${product}</span></figcaption></figure>`).join('')}</div></section>`;
}

const options = (items, selected) => items.map(([value, label]) => `<option value="${escape(value)}" ${selected === value ? 'selected' : ''}>${escape(label)}</option>`).join('');
const fieldSelect = (label,name,values,params) => `<label class="field">${label}<select name="${name}">${options(values,params.get(name) ?? '')}</select></label>`;
const assortment = (label, values) => [['', label], ...values];
const empty = (title, message, href = '/shop', label = 'Browse products', glyph = 'bag') => `<div class="empty-state">${icon(glyph)}<h2>${title}</h2><p>${message}</p>${action(label,href)}</div>`;

function listing(params) {
  const collection = params.get('collection') ?? '';
  const title = Object.hasOwn(collections, collection) ? collections[collection] : categories.find(category => category.id === params.get('category'))?.name ?? 'Shop all products';
  const matches = filterProducts(params);
  const page = Math.max(1, Math.floor(Number(params.get('page')) || 1));
  const shown = matches.slice(0, page * 8);
  const next = new URLSearchParams(params);
  next.set('page', page + 1);
  const sort = params.get('sort') ?? (collection === 'new-arrivals' ? 'newest' : collection === 'best-sellers' ? 'selling' : 'popularity');
  const filters = `<form class="filters-form" action="/shop" method="get">
    ${Object.hasOwn(collections, collection) ? `<input type="hidden" name="collection" value="${escape(collection)}">` : ''}
    <input type="hidden" name="sort" value="${escape(sort)}">
    <label class="field">Search products<input type="search" name="q" maxlength="100" value="${escape(params.get('q'))}" placeholder="Name, brand or category"></label>
    ${fieldSelect('Categories','category',assortment('All categories',[...categories.map(item => [item.id,item.name]),['bundles','Combo Deals']]),params)}
    ${fieldSelect('Price range','max',assortment('Any price', [500,1000,1500,2500,3500].map(value => [String(value), `Up to ${money(value)}`])),params)}
    ${fieldSelect('Brand','brand',assortment('All brands',brands.map(brand => [brand.name,brand.name])),params)}
    ${fieldSelect('Product type','format',assortment('All product types',[...new Set(products.map(product => product.format))].map(type => [type,type])),params)}
    ${fieldSelect('Availability','stock',[['','All products'],['1','In stock']],params)}
    ${products.some(product => product.rating != null) ? fieldSelect('Ratings','rating',assortment('All ratings',[['4','4 stars and up'],['3','3 stars and up']]),params) : ''}
    <button type="submit" class="button primary">Apply filters</button>
    ${link('Clear all filters','/shop','text-link')}</form>`;
  return { title, description: 'Browse the SK Nutritions catalog by category, brand, price and availability.', body: `<div class="wrap inner-page">
    ${breadcrumb([[title]])}<div class="page-heading"><h1>${title}</h1></div>
    <div class="listing-layout"><aside class="filter-sidebar" aria-label="Product filters"><h2>Filters</h2>${filters}</aside>
      <div class="listing-main"><div class="listing-toolbar">
        <span>${matches.length} ${matches.length === 1 ? 'product' : 'products'}${params.get('q') ? ` for “${escape(params.get('q').slice(0,100))}”` : ''}</span>
        <div><button type="button" class="button filter-trigger" data-open="filter-dialog">${icon('filters')} Filters</button>
          <form id="sort-form" action="/shop" method="get">${[...params].filter(([key]) => !['sort','page'].includes(key)).map(([key,value]) => `<input type="hidden" name="${escape(key)}" value="${escape(value)}">`).join('')}<label class="sr-only" for="sort">Sort products</label><select id="sort" name="sort">${options(Object.entries(sortOptions),sort)}</select><noscript><button type="submit">Sort</button></noscript></form></div></div>
        ${shown.length ? `<div class="product-grid listing-grid">${shown.map(card).join('')}</div>` : empty('No products found','Try a different search or clear your filters.','/shop','Clear filters','search')}
        ${shown.length < matches.length ? `<div class="load-more">${action('Load more products','/shop?' + next,'button secondary')}</div>` : ''}
      </div>
    </div>
    <dialog id="filter-dialog" class="drawer" aria-labelledby="filter-label"><div class="dialog-head"><h2 id="filter-label">Filters</h2>${buttonIcon('close','Close filters','data-close')}</div>${filters}</dialog>
  </div>` };
}

export function buyBox(product, quick = false) {
  const flavours = [...new Set(product.variants.map(variant => variant.flavour))];
  const sizes = [...new Set(product.variants.map(variant => variant.size))];
  const first = product.variants[0];
  return `<div class="buy-box" data-buy-box="${product.id}">
    <p class="product-brand">${escape(product.brand)}</p><${quick ? 'h3' : 'h1'}>${escape(product.name)}</${quick ? 'h3' : 'h1'}>
    ${product.rating != null ? `<p class="rating">${icon('star')} ${product.rating}</p>` : ''}
    <p class="price"><strong data-price>${money(first.price)}</strong><del data-original>${money(first.original)}</del><span data-discount class="pill">${product.discount}% off</span></p>
    <p>${escape(product.description)}</p>
    <div class="variant-fields">
    <label class="field">Flavour<select data-flavour>${options(flavours.map(value => [value,value]),first.flavour)}</select></label>
    <label class="field">Size<select data-size>${options(sizes.map(value => [value,value]),first.size)}</select></label>
    </div>
    ${product.stock ? '<p class="stock in-stock">In stock</p>' : '<p class="stock">Out of stock</p>'}
    <div class="quantity-row"><label class="sr-only" for="${quick ? 'quick-' : ''}quantity-input">Quantity</label><div class="quantity">
      ${buttonIcon('minus','Decrease quantity','data-step="-1"')}<input id="${quick ? 'quick-' : ''}quantity-input" type="number" inputmode="numeric" data-quantity value="1" min="1" max="${Math.max(1,product.stock)}" aria-label="Quantity">${buttonIcon('plus','Increase quantity','data-step="1"')}</div>
      ${buttonIcon('heart','Save ' + product.name + ' to wishlist',`data-wish="${product.id}" aria-pressed="false"`)}</div>
    <div class="buy-actions"><button type="button" class="button primary" data-add="${product.id}" ${product.stock ? '' : 'disabled'}>${icon('bag')} Add to Cart</button>
      ${quick ? action('Product details', productUrl(product),'button secondary') : `<button type="button" class="button secondary" data-add="${product.id}" data-buy-now ${product.stock ? '' : 'disabled'}>Buy Now ${icon('arrow')}</button>`}</div>
  </div>`;
}

function detail(product) {
  const images = bundleImages[product.image] ?? [product.image];
  const related = products.filter(item => item.id !== product.id).sort((a,b) => Number(b.category === product.category) - Number(a.category === product.category) || Number(b.brand === product.brand) - Number(a.brand === product.brand)).slice(0,4);
  return { title: product.name, description: product.description, image: product.image, body: `<div class="wrap inner-page product-page">${breadcrumb([['Shop','/shop'],[categoryName(product.category),shop('category',product.category)],[product.name]])}
    <div class="product-detail"><div class="gallery">
      <button type="button" class="gallery-main" data-open="zoom-dialog" aria-label="Zoom product image"><img src="${assets(product.image)}" alt="${escape(product.name)}" data-main-image fetchpriority="high" decoding="async">${icon('zoom')}</button>
      <div class="thumbnails">${(images.length === 1 ? [product.image, product.image] : images).map((image,index) => `<button class="${images.length === 1 && index === 1 ? 'thumb-close' : ''}" type="button" data-gallery="${image}" data-crop="${images.length === 1 && index === 1}" aria-label="${images.length === 1 && index === 1 ? 'Close-up' : 'Product photo ' + (index + 1)}" aria-pressed="${index === 0}">${productImage(image,'')}</button>`).join('')}</div>
    </div>${buyBox(product)}</div>
    <section class="product-details" aria-labelledby="product-info-title"><h2 id="product-info-title">Product information</h2>
      <details open><summary>Description &amp; features</summary><p>${escape(product.description)}</p><p>Product type: ${product.format} · Brand: ${escape(product.brand)}</p></details>
      ${[['Nutrition and ingredients', product.nutrition],['Suggested usage', product.usage]].map(([label,text]) => text ? `<details><summary>${label}</summary><p>${escape(text)}</p></details>` : '').join('')}
      <details><summary>Shipping details</summary><p>Standard shipping is free from ${money(store.freeShippingAt)}. ${link('Read the shipping policy','/policies/shipping-policy','inline-link')}.</p></details>
      <details><summary>Customer reviews</summary><p>There are no verified reviews for this product yet.</p></details>
    </section>
    <section class="section related">${heading('You may also like','')}<div class="product-grid">${related.map(card).join('')}</div></section>
    <dialog id="zoom-dialog" aria-label="Product image zoom">${buttonIcon('close','Close zoom','data-close')}<img src="${assets(product.image)}" alt="${escape(product.name)}" data-zoom-image loading="lazy"></dialog>
    ${product.stock ? `<div class="mobile-buy"><strong data-mobile-price>${money(product.price)}</strong><button type="button" data-add="${product.id}" data-mobile-add class="button primary">${icon('bag')} Add to Cart</button></div>` : ''}
  </div>` };
}

const formField = (label, name, settings = '', type = 'text') => `<label class="field">${label}<input name="${name}" type="${type}" required ${settings}></label>`;
const informationPage = (title, content) => `<div class="wrap inner-page">${breadcrumb([[title]])}<div class="page-heading"><h1>${title}</h1></div>${content}</div>`;
const cartSummary = () => `<aside class="summary-panel"><h2>Order summary</h2><dl data-summary></dl></aside>`;

function checkout() {
  const enabled = Boolean(store.checkoutEndpoint);
  return informationPage('Checkout', `<div class="notice">${icon(enabled ? 'shield' : 'bolt')} <p>${enabled ? 'Continue to the payment provider to complete your purchase.' : '<strong>Demo checkout.</strong> You can preview checkout validation. No order or payment will be created.'}</p></div>
    <div class="transaction-layout" data-checkout><form id="checkout-form" method="post" action="/api/checkout" class="panel checkout-form" data-live="${enabled}">
      <h2>Contact and delivery</h2><div class="fields-grid">
      ${formField('Full name','name','autocomplete="name" maxlength="100" minlength="2"')}
      ${formField('Mobile number','phone','autocomplete="tel-national" pattern="[6-9][0-9]{9}" inputmode="numeric" maxlength="10" title="Enter a 10-digit Indian mobile number"','tel')}
      ${formField('Email address','email','autocomplete="email" maxlength="254"','email')}
      ${formField('Address','address','autocomplete="street-address" maxlength="200" minlength="5"')}
      ${formField('City','city','autocomplete="address-level2" maxlength="80"')}
      ${formField('State','state','autocomplete="address-level1" maxlength="80"')}
      ${formField('PIN code','pin','autocomplete="postal-code" pattern="[1-9][0-9]{5}" inputmode="numeric" maxlength="6" title="Enter a six-digit Indian PIN code"')}
      </div>
      <fieldset><legend>Payment method</legend>${store.paymentMethods.map(([method,label],index) => `<label class="radio"><input type="radio" name="method" value="${method}" ${index === 0 ? 'checked' : ''} required>${icon(method)} ${label}</label>`).join('')}</fieldset>
      <button type="submit" class="button primary" disabled>${enabled ? 'Continue to payment' : 'Validate demo checkout'} ${icon('arrow')}</button>
      <p class="form-status" role="status"></p></form>${cartSummary()}</div>`);
}

function tracking() {
  const enabled = Boolean(store.trackingEndpoint);
  return informationPage('Track your order', `<form class="panel narrow" id="tracking-form" method="post" action="/api/tracking" data-live="${enabled}">
    <p>Enter your order ID and the email address or phone number used at checkout.</p>
    ${enabled ? '' : '<p class="notice"><strong>Demo tracking.</strong> Try SK-DEMO-1001 with demo@example.com to see an example.</p>'}
    ${formField('Order ID','id','maxlength="80" autocomplete="off"')}
    ${formField('Registered email or mobile number','contact','maxlength="254"')}
    <button type="submit" class="button primary">Track order ${icon('arrow')}</button>
    <p class="form-status" role="status"></p><ol class="tracking-stages" hidden></ol>
  </form>`);
}

function account(tab) {
  const tabs = { login: 'Login', registration: 'Registration', profile: 'Profile', orders: 'Order history', addresses: 'Saved addresses' };
  const selected = Object.hasOwn(tabs,tab) ? tab : 'login';
  return informationPage('My account', `<nav class="account-tabs" aria-label="Account pages">${Object.entries(tabs).map(([key,label]) => `<a class="chip" href="/account?view=${key}" ${key === selected ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="panel narrow"><h2>${tabs[selected]}</h2>
    ${store.accountUrl ? `<p>Continue to the secure account portal to manage your details and orders.</p>${action('Open account portal',store.accountUrl)}`
      : '<p>Account services are unavailable in this portfolio demo. A connected merchant account provider enables sign-in, registration, saved addresses and order history.</p>'}</div>`);
}

function support() {
  return informationPage('Customer support', `<div class="support-grid"><section class="panel" id="contact"><h2>Contact us</h2>
    ${store.contactEmail ? `<p>${link(store.contactEmail,'mailto:' + store.contactEmail,'inline-link')}</p>` : ''}
    ${store.contactPhone ? `<p>${link(store.contactPhone,'tel:' + store.contactPhone,'inline-link')}</p>` : ''}
    ${!store.contactEmail && !store.contactPhone ? '<p>Direct customer support is unavailable in this portfolio demo. Browse the FAQs or try the order tracking preview.</p>' : ''}
    ${action('Track an order','/track-order','button secondary')}</section>
    <section class="panel" id="social-channels"><h2>Social channels</h2>
    ${store.socials.some(([, , url]) => url) ? `<div class="channel-links">${store.socials.filter(([, , url]) => url).map(([label,,url]) => link(label,url,'chip')).join('')}</div>` : '<p>Official Instagram, Facebook, YouTube and WhatsApp channels are pending configuration.</p>'}</section>
    <section class="panel" id="faqs"><h2>FAQs</h2>
    <details open><summary>How much does standard shipping cost?</summary><p>Orders from ${money(store.freeShippingAt)} qualify for free shipping. A ${money(store.shippingFee)} fee applies below that threshold. ${link('Shipping policy','/policies/shipping-policy','inline-link')}</p></details>
    <details><summary>Can I place an order in the demo?</summary><p>You can build a cart and preview checkout. The page identifies demo mode whenever a payment integration is unavailable.</p></details>
    <details><summary>Where do I check a return or refund?</summary><p>Read the ${link('return policy','/policies/return-policy','inline-link')} and the ${link('refund and cancellation policy','/policies/refund-and-cancellation-policy','inline-link')}.</p></details></section>
  </div>`);
}

export function renderPage(url, origin = '') {
  const path = url.pathname;
  let page;
  if (path === '/') page = { body: home() };
  if (path === '/shop') page = listing(url.searchParams);
  if (path.startsWith('/products/')) {
    const product = products.find(item => path === productUrl(item));
    if (product) page = detail(product);
  }
  if (path === '/cart') page = { title: 'Shopping cart', body: informationPage('Shopping cart',
    `<div class="transaction-layout" data-cart><section class="panel" data-cart-items><p>Loading your cart…</p></section>${cartSummary()}</div><noscript><p>Enable JavaScript to use your cart.</p></noscript>`) };
  if (path === '/wishlist') page = { title: 'Wishlist', body: informationPage('Wishlist',
    '<section data-wishlist><p>Loading your wishlist…</p></section><noscript><p>Enable JavaScript to use your wishlist.</p></noscript>') };
  if (path === '/checkout') page = { title: 'Checkout', body: checkout() };
  if (path === '/track-order') page = { title: 'Track order', body: tracking() };
  if (path === '/account') page = { title: 'My account', body: account(url.searchParams.get('view')) };
  if (path === '/support') page = { title: 'Customer support', body: support() };
  if (path.startsWith('/policies/')) {
    const id = path.slice('/policies/'.length);
    if (Object.hasOwn(help,id)) {
      const { title, paragraphs } = help[id];
      page = { title, body: informationPage(title,`<article class="panel narrow prose">${paragraphs.map(paragraph => `<p>${escape(paragraph)}</p>`).join('')}${link('Contact customer support','/support','inline-link')}</article>`) };
    }
  }
  const status = page ? 200 : 404;
  page ??= { title: 'Page not found', notFound: true, body: informationPage('Page not found',empty('This page is unavailable','Browse the catalog or head back to the homepage.','/','Go to homepage','search')) };
  return { status, html: layout({ ...page, url, origin }) };
}
