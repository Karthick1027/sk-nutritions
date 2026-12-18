import { calculateCart, checkoutValid, emailValid, phoneValid, stages } from './commerce.mjs';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const encode = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(value);

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const keys = { cart: 'sk-cart-v1', wish: 'sk-wishlist-v1', coupon: 'sk-coupon-v1' };
let lines = read(keys.cart, []);
let wishes = read(keys.wish, []);
let coupon = read(keys.coupon, '');
let catalog = [];
let settings;

function persist() {
  try {
    localStorage.setItem(keys.cart, JSON.stringify(lines));
    localStorage.setItem(keys.wish, JSON.stringify(wishes));
    localStorage.setItem(keys.coupon, JSON.stringify(coupon));
  } catch {
    toast('Browser storage is unavailable. Changes are kept for this page only.');
  }
  refresh();
}

async function request(path, opts = {}) {
  const response = await fetch(path, opts);
  if (response.headers.get('Content-Type')?.includes('application/json')) {
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong.');
    return data;
  }
  if (!response.ok) throw new Error('Something went wrong. Please try again.');
  return response.text();
}

const submit = (path, data) => request(path, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data)
});

let toastTimer;
function toast(message) {
  const holder = $('#toast');
  holder.textContent = message;
  holder.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => holder.classList.remove('visible'), 3600);
}

function feedback(form, message, error = false) {
  const status = $('.form-status', form);
  status.textContent = message;
  status.classList.toggle('error', error);
}

function cart() {
  return calculateCart(lines, catalog, settings, coupon);
}

function refresh() {
  if (!settings) return;
  const totals = cart();
  wishes = Array.isArray(wishes) ? [...new Set(wishes)].filter(id => catalog.some(product => product.id === id)) : [];
  const count = totals.items.reduce((sum, line) => sum + line.quantity, 0);
  for (const [type, quantity] of [['cart', count], ['wishlist', wishes.length]]) {
    const badge = $(`[data-count="${type}"]`);
    badge.textContent = quantity;
    badge.hidden = !quantity;
    badge.parentElement.setAttribute('aria-label', `${type === 'cart' ? 'Shopping cart' : 'Wishlist'}, ${quantity} ${quantity === 1 ? 'item' : 'items'}`);
  }
  $$('[data-wish]').forEach(button => {
    const saved = wishes.includes(button.dataset.wish);
    const name = catalog.find(product => product.id === button.dataset.wish)?.name ?? 'product';
    button.setAttribute('aria-pressed', String(saved));
    button.setAttribute('aria-label', `${saved ? 'Remove ' + name + ' from wishlist' : 'Save ' + name + ' to wishlist'}`);
  });
  if ($('[data-cart]')) renderCart(totals);
  if ($('[data-wishlist]')) renderWishlist();
  if ($('[data-checkout]')) renderCheckout(totals);
}

const empty = (title, copy) => `<div class="empty-state"><h2>${title}</h2><p>${copy}</p><a class="button primary" href="/shop">Browse products</a></div>`;
const listingLink = item => `<a href="/products/${encode(item.id)}">${encode(item.name)}</a>`;
const thumb = item => `<img src="/assets/${encode(item.image)}.jpg" alt="" loading="lazy" width="68" height="68">`;
const button = (text, attrs, style = 'button secondary') => `<button type="button" class="${style}" ${attrs}>${text}</button>`;

function summary(totals, orderItems = '') {
  return `${orderItems}<div><dt>Subtotal</dt><dd>${money(totals.subtotal)}</dd></div>
    <div><dt>Shipping</dt><dd>${totals.shipping ? money(totals.shipping) : 'Free'}</dd></div>
    <div><dt>Discount</dt><dd>${totals.discount ? '−' + money(totals.discount) : money(0)}</dd></div>
    <div class="total"><dt>Total</dt><dd>${money(totals.total)}</dd></div>`;
}

function renderCart(totals) {
  const container = $('[data-cart]');
  const itemPanel = $('[data-cart-items]', container);
  const sidebar = $('.summary-panel', container);
  sidebar.hidden = !totals.items.length;
  if (!totals.items.length) {
    itemPanel.innerHTML = empty('Your cart is empty', 'Add something from the catalog to get started.');
    return;
  }
  itemPanel.innerHTML = `<h2>Your items</h2><div class="cart-items">${totals.items.map(line => `<article class="cart-item">
    <a href="/products/${line.product.id}" aria-label="${encode(line.product.name)}">${thumb(line.product)}</a>
    <div class="cart-description"><h3>${listingLink(line.product)}</h3><p>${encode(line.variant.flavour)} · ${encode(line.variant.size)}</p><strong>${money(line.variant.price)}</strong></div>
    <div class="cart-actions"><div class="quantity" data-cart-line="${line.key}">
    ${button('−', 'data-step="-1" aria-label="Decrease ' + encode(line.product.name) + ' quantity"', 'icon-button')}
    <input type="number" min="1" max="${line.product.stock}" value="${line.quantity}" data-cart-quantity aria-label="${encode(line.product.name)} quantity">
    ${button('+', 'data-step="1" aria-label="Increase ' + encode(line.product.name) + ' quantity"', 'icon-button')}</div>
    ${button('Remove', `data-remove="${line.key}" aria-label="Remove ${encode(line.product.name)}"`, 'remove-link')}</div><strong class="line-total">${money(line.variant.price * line.quantity)}</strong></article>`).join('')}</div><a class="text-link" href="/shop">Continue Shopping →</a>`;
  $('[data-summary]', sidebar).innerHTML = summary(totals);
  $('.cart-summary-controls', sidebar)?.remove();
  const exampleCoupon = Object.entries(settings.coupons)[0];
  sidebar.insertAdjacentHTML('beforeend', `<div class="cart-summary-controls">
    <form id="coupon-form"><label class="field">Discount code<input name="coupon" value="${encode(coupon)}" placeholder="Enter code" maxlength="32"></label><button class="button secondary" type="submit">Apply</button><p class="form-status" role="status"></p></form>
    ${totals.discount ? button('Remove discount code','data-remove-coupon','remove-link') : ''}
    ${!totals.discount && exampleCoupon ? `<p class="coupon-hint">Try ${encode(exampleCoupon[0])} for ${encode(exampleCoupon[1])}% off.</p>` : ''}
    <a class="button primary" href="/checkout">Proceed to Checkout →</a></div>`);
}

function renderWishlist() {
  $('[data-wishlist]').innerHTML = wishes.length ? `<div class="wishlist-list">${wishes.map(id => {
    const product = catalog.find(item => item.id === id);
    return `<article class="panel wishlist-item"><a href="/products/${product.id}" aria-label="${encode(product.name)}">${thumb(product)}</a>
      <div><p class="product-brand">${encode(product.brand)}</p><h2>${listingLink(product)}</h2><strong>${money(product.price)}</strong></div>
      <div class="wishlist-actions">${button(product.stock ? 'Move to Cart' : 'Out of stock', `data-move="${product.id}" ${product.stock ? '' : 'disabled'}`, 'button primary')}${button('Remove', `data-wish="${product.id}" aria-label="Remove ${encode(product.name)} from wishlist"`, 'remove-link')}</div></article>`;
  }).join('')}</div>` : empty('Your wishlist is empty','Save products with the heart icon to find them here later.');
}

function renderCheckout(totals) {
  const page = $('[data-checkout]');
  const form = $('#checkout-form');
  $('.checkout-empty')?.remove();
  page.hidden = !totals.items.length;
  if (!totals.items.length) {
    page.insertAdjacentHTML('beforebegin', `<div class="checkout-empty">${empty('Your cart is empty','Add products before proceeding to checkout.')}</div>`);
    return;
  }
  $('[data-summary]', page).innerHTML = summary(totals, totals.items.map(({product,variant,quantity}) =>
    `<div class="summary-product"><dt>${listingLink(product)}<small>${encode(variant.flavour)} · ${encode(variant.size)} × ${quantity}</small></dt><dd>${money(variant.price * quantity)}</dd></div>`).join(''));
  $('button[type="submit"]', form).disabled = false;
}

function addProduct(id, source, navigate = false) {
  if (!settings) return false;
  const product = catalog.find(item => item.id === id);
  if (!product?.stock) return false;
  const box = source.closest('[data-buy-box]') || (source.hasAttribute('data-mobile-add') ? $('.product-detail [data-buy-box]') : null);
  const variant = box ? currentVariant(product, box) : product.variants[0];
  const quantity = box ? Number($('[data-quantity]', box).value) : 1;
  if (!variant || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > product.stock) {
    toast('Choose an available variant and a valid quantity.');
    return false;
  }
  const totals = cart();
  const existing = totals.items.filter(line => line.product.id === product.id).reduce((sum,line) => sum + line.quantity,0);
  if (quantity + existing > product.stock) {
    toast(`Only ${product.stock} available. You already have ${existing} in your cart.`);
    return false;
  }
  lines = [...compact(totals.items), { id, variant: variant.id, quantity }];
  persist();
  if (navigate) location.assign('/checkout');
  else toast(`${product.name} added to your cart.`);
  return true;
}

const compact = items => items.map(line => ({ id: line.product.id, variant: line.variant.id, quantity: line.quantity }));
const currentVariant = (product, box) => product.variants.find(item => item.flavour === $('[data-flavour]',box).value && item.size === $('[data-size]',box).value);

for (const strip of $$('.product-carousel, .brand-strip')) {
  const controls = $$('[data-scroll]').filter(button => button.dataset.scroll === strip.id);
  const sync = () => {
    for (const control of controls) {
      control.disabled = Number(control.dataset.direction) < 0
        ? strip.scrollLeft <= 1
        : strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
    }
  };
  strip.addEventListener('scroll', sync, { passive: true });
  new ResizeObserver(sync).observe(strip);
  sync();
}

function changeQuantity(key, quantity, source) {
  const totals = cart();
  const row = totals.items.find(line => line.key === key);
  if (!row) return;
  const other = totals.items.filter(line => line.product.id === row.product.id && line.key !== key).reduce((sum,line) => sum + line.quantity,0);
  const validQuantity = Math.max(1, Math.min(row.product.stock - other, Number.isSafeInteger(quantity) ? quantity : row.quantity));
  if (validQuantity !== quantity) toast(`Choose a quantity from 1 to ${row.product.stock - other}.`);
  lines = compact(totals.items.map(line => line.key === key ? { ...line, quantity: validQuantity } : line));
  const focus = source?.dataset.step ? `[data-step="${source.dataset.step}"]` : '[data-cart-quantity]';
  const refocus = source && document.activeElement === source;
  persist();
  if (refocus) $(focus, $(`[data-cart-line="${CSS.escape(key)}"]`))?.focus();
}

function openDialog(dialog) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  if (dialog.id === 'search-dialog') $('#search-input').focus();
}

$$('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!$('dialog[open]')) document.documentElement.classList.remove('modal-active');
  });
});

async function quickView(id) {
  const dialog = $('#quick-dialog');
  const content = $('[data-quick-content]', dialog);
  content.textContent = 'Loading product…';
  openDialog(dialog);
  document.documentElement.classList.add('modal-active');
  try {
    content.innerHTML = await request('/api/quick/' + encodeURIComponent(id));
    refresh();
  } catch (error) {
    content.textContent = error.message;
  }
}

document.addEventListener('click', event => {
  const control = event.target.closest('button,[data-open],.mobile-links a');
  const mega = $('.mega[open]');
  if (mega && !mega.contains(event.target)) mega.open = false;
  if (!control) return;
  if (control.matches('.mobile-links a')) control.closest('dialog')?.close();
  if (control.hasAttribute('data-close')) control.closest('dialog')?.close();
  if (control.dataset.open) {
    openDialog(document.getElementById(control.dataset.open));
    if ($('dialog[open]')) document.documentElement.classList.add('modal-active');
  }
  if (control.dataset.scroll) {
    const strip = document.getElementById(control.dataset.scroll);
    if (!strip) return;
    const step = (strip.firstElementChild?.getBoundingClientRect().width ?? strip.clientWidth) + (parseFloat(getComputedStyle(strip).columnGap) || 0);
    strip.scrollBy({ left: step * Number(control.dataset.direction) });
  }
  if (control.dataset.quick) quickView(control.dataset.quick);
  if (control.dataset.add) addProduct(control.dataset.add, control, control.hasAttribute('data-buy-now'));
  if (control.dataset.move && addProduct(control.dataset.move, control)) {
    wishes = wishes.filter(item => item !== control.dataset.move);
    persist();
  }
  if (control.dataset.wish && settings) {
    const id = control.dataset.wish;
    const saved = wishes.includes(id);
    wishes = saved ? wishes.filter(item => item !== id) : [...wishes,id];
    persist();
    toast(saved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
  }
  if (control.dataset.remove && settings) {
    lines = compact(cart().items.filter(line => line.key !== control.dataset.remove));
    persist();
    toast('Item removed from your cart.');
  }
  if (control.hasAttribute('data-remove-coupon')) {
    coupon = '';
    persist();
    toast('Discount code removed.');
  }
  if (control.dataset.step) {
    const quantity = $('input', control.parentElement);
    if (!quantity) return;
    const next = Number(quantity.value) + Number(control.dataset.step);
    const row = control.closest('[data-cart-line]');
    if (row) {
      if (next < 1) return;
      changeQuantity(row.dataset.cartLine, next, control);
    } else quantity.value = String(Math.max(1, Math.min(Number(quantity.max), next)));
  }
  if (control.dataset.gallery) {
    const image = $('[data-main-image]');
    const zoom = $('[data-zoom-image]');
    const path = '/assets/' + control.dataset.gallery + '.jpg';
    image.src = path;
    zoom.src = path;
    image.classList.toggle('crop', control.dataset.crop === 'true');
    $$('.thumbnails button').forEach(button => button.setAttribute('aria-pressed', String(control === button)));
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const mega = $('.mega[open]');
    if (mega) {
      mega.open = false;
      $('summary',mega).focus();
    }
  }
});

document.addEventListener('change', event => {
  const field = event.target;
  if (field.id === 'sort') field.form.requestSubmit();
  if (field.hasAttribute('data-cart-quantity')) changeQuantity(field.closest('[data-cart-line]').dataset.cartLine, Number(field.value), field);
  if ((field.hasAttribute('data-flavour') || field.hasAttribute('data-size')) && settings) {
    const box = field.closest('[data-buy-box]');
    const product = catalog.find(item => item.id === box.dataset.buyBox);
    const variant = product && currentVariant(product,box);
    if (!variant) return;
    $('[data-price]',box).textContent = money(variant.price);
    $('[data-original]',box).textContent = money(variant.original);
    $('[data-discount]',box).textContent = Math.round((variant.original - variant.price) / variant.original * 100) + '% off';
    const sticky = $('[data-mobile-price]');
    if (sticky && !box.closest('dialog')) sticky.textContent = money(variant.price);
  }
});

const search = $('#search-input');
let searchTimer;
let searchRequest;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  const query = search.value.trim();
  const results = $('.search-results');
  results.replaceChildren();
  $('.search-popular').hidden = Boolean(query);
  if (!query) return;
  searchTimer = setTimeout(async () => {
    searchRequest = new AbortController();
    try {
      const { matches } = await request('/api/search?q=' + encodeURIComponent(query), { signal: searchRequest.signal });
      if (search.value.trim() !== query) return;
      results.innerHTML = matches.length ? `<ul>${matches.map(item => `<li><a href="/products/${item.id}">${thumb(item)}<span><strong>${encode(item.name)}</strong><small>${encode(item.brand)}</small></span><b>${money(item.price)}</b></a></li>`).join('')}</ul><a class="text-link" href="/shop?q=${encodeURIComponent(query)}">View all results →</a>` : '<p>No products found. Try a different product, brand or category.</p>';
    } catch (error) {
      if (error.name !== 'AbortError') results.textContent = 'Suggestions are unavailable. Submit your search to browse matching products.';
    }
  }, 150);
});

document.addEventListener('submit', async event => {
  const form = event.target;
  const formId = form.getAttribute('id');
  if (!['newsletter','coupon-form','checkout-form','tracking-form'].includes(formId)) return;
  event.preventDefault();
  const data = Object.fromEntries([...new FormData(form)].map(([key,value]) => [key, value.trim()]));
  if (formId === 'coupon-form') {
    const code = data.coupon.toUpperCase();
    if (!Object.hasOwn(settings.coupons,code)) {
      feedback(form,'Enter a valid discount code.',true);
      return;
    }
    coupon = code;
    persist();
    feedback($('#coupon-form'),'Discount applied.');
    return;
  }
  const submitButton = $('button[type="submit"]',form);
  submitButton.disabled = true;
  feedback(form,'');
  try {
    if (formId === 'newsletter') {
      if (!emailValid(data.email)) throw new Error('Enter a valid email address.');
      const result = await submit('/api/newsletter',data);
      form.reset();
      feedback(form,result.message);
    }
    if (formId === 'checkout-form') {
      if (!settings || !checkoutValid(data,settings.paymentMethods)) throw new Error('Check your contact, delivery and payment details.');
      if (form.dataset.live === 'false') feedback(form,'Your details passed validation. No order or payment was created.');
      else {
        const { redirect } = await submit('/api/checkout',{ details: data, lines: compact(cart().items), coupon });
        location.assign(redirect);
      }
    }
    if (formId === 'tracking-form') {
      const tracker = $('.tracking-stages',form);
      tracker.hidden = true;
      if (!data.id || (!emailValid(data.contact) && !phoneValid(data.contact))) throw new Error('Enter an order ID and a valid email or mobile number.');
      const demo = form.dataset.live === 'false';
      const demoMatch = data.id.toUpperCase() === 'SK-DEMO-1001' && data.contact.toLowerCase() === 'demo@example.com';
      if (demo && !demoMatch) throw new Error('Try the sample order and email shown above.');
      const stage = demo ? 'Shipped' : (await submit('/api/tracking',data)).stage;
      tracker.innerHTML = stages.map((label,index) => `<li class="${index <= stages.indexOf(stage) ? 'stage-complete' : ''}" ${label === stage ? 'aria-current="step"' : ''}>${label}</li>`).join('');
      tracker.hidden = false;
      feedback(form,`${demo ? 'Demo order' : 'Order'} status: ${stage}.`);
    }
  } catch (error) {
    feedback(form,error.message || 'Please try again later.',true);
  } finally {
    submitButton.disabled = false;
  }
});

window.addEventListener('storage', event => {
  if (!Object.values(keys).includes(event.key)) return;
  lines = read(keys.cart, []);
  wishes = read(keys.wish, []);
  coupon = read(keys.coupon, '');
  refresh();
});

try {
  ({ products: catalog, settings } = await request('/api/catalog'));
  refresh();
} catch {
  $$('[data-cart] [data-cart-items], [data-wishlist]').forEach(node => {
    node.textContent = 'Your shopping data could not be loaded. Refresh the page to try again.';
  });
  $$('[data-add], [data-wish]').forEach(node => { node.disabled = true; });
}
