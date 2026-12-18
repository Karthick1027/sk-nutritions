import { createServer } from 'node:http';
import { mkdir, writeFile, link, unlink, readFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { store } from './config.mjs';
import { filterProducts, products } from './catalog.mjs';
import { renderPage, buyBox } from './pages.mjs';
import { escape, productImage } from './ui.mjs';
import { calculateCart, checkoutValid, emailValid, phoneValid, stages } from '../public/commerce.mjs';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));
const siteOrigin = process.env.SITE_ORIGIN || '';
const port = Number(process.env.PORT || 3000);
const types = { '.css': 'text/css', '.mjs': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const publicSettings = {
  shippingFee: store.shippingFee, freeShippingAt: store.freeShippingAt, coupons: store.coupons, paymentMethods: store.paymentMethods
};

function respond(response, status, data, type = 'text/html', cache = 'no-store') {
  response.writeHead(status, {
    'Content-Type': type + (type.startsWith('image/') || type.startsWith('font/') ? '' : '; charset=utf-8'),
    'Cache-Control': cache,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
  });
  response.end(data);
}

const json = (response, status, data) => respond(response, status, JSON.stringify(data), 'application/json');

async function requestBody(request) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > 16000) throw Object.assign(new Error('Submission is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString();
  if (request.headers['content-type']?.startsWith('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(raw));
  try {
    const body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    return body;
  } catch {
    throw Object.assign(new Error('Invalid submission.'), { status: 400 });
  }
}

async function subscribe(email) {
  const folder = resolve(store.newsletterDirectory);
  const digest = createHash('sha256').update(email).digest('hex');
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const pending = join(folder, randomUUID() + '.tmp');
  try {
    await writeFile(pending, JSON.stringify({ email, subscribedAt: new Date().toISOString() }) + '\n', { flag: 'wx', mode: 0o600 });
    try {
      await link(pending, join(folder, digest + '.json'));
      return 'You’re subscribed. Thanks for joining the list.';
    } catch (error) {
      if (error.code === 'EEXIST') return 'This email address is already subscribed.';
      throw error;
    }
  } finally {
    await unlink(pending).catch(() => {});
  }
}

async function adapter(endpoint, input) {
  const result = await fetch(endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json', ...(store.adapterToken ? { Authorization: 'Bearer ' + store.adapterToken } : {}) },
    body: JSON.stringify(input)
  });
  if (result.status === 404) return null;
  if (!result.ok) throw new Error('Merchant integration error');
  return result.json();
}

async function post(request, response, url) {
  const origin = request.headers.origin;
  const validOrigin = origin && (origin === siteOrigin || ['http://','https://'].some(protocol => origin === protocol + request.headers.host));
  if (origin && !validOrigin) return json(response, 403, { message: 'This submission must come from the store.' });
  if (url.pathname === '/api/newsletter') {
    const form = await requestBody(request);
    const email = typeof form.email === 'string' ? form.email.trim().toLowerCase() : '';
    let status = 200;
    let message;
    if (!emailValid(email)) {
      status = 400;
      message = 'Enter a valid email address.';
    } else {
      try {
        message = await subscribe(email);
      } catch {
        status = 503;
        message = 'Subscription is temporarily unavailable. Please try again later.';
      }
    }
    if (request.headers.accept?.includes('text/html')) {
      return respond(response, status, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Newsletter | SK Nutritions</title><link rel="stylesheet" href="/style.css"></head><body><main class="wrap section"><h1>Newsletter</h1><p>${escape(message)}</p><a class="button primary" href="/">Return to the store</a></main></body></html>`);
    }
    return json(response, status, { message });
  }
  if (url.pathname === '/api/checkout') {
    if (!store.checkoutEndpoint) return json(response, 503, { message: 'Checkout is in demo mode.' });
    const { details, lines, coupon } = await requestBody(request);
    if (!details || !checkoutValid(details, store.paymentMethods)) return json(response, 400, { message: 'Check your delivery and payment details.' });
    const cart = calculateCart(lines, products, publicSettings, coupon);
    const expectedCount = Array.isArray(lines) ? lines.reduce((total, line) => total + (Number.isSafeInteger(line?.quantity) ? line.quantity : 0), 0) : 0;
    if (!cart.items.length || cart.items.reduce((total, line) => total + line.quantity, 0) !== expectedCount) return json(response, 400, { message: 'Review your cart before proceeding.' });
    const payment = await adapter(store.checkoutEndpoint, {
      details, currency: 'INR', subtotal: cart.subtotal, discount: cart.discount, shipping: cart.shipping, total: cart.total,
      lines: cart.items.map(({ product, variant, quantity }) => ({ id: product.id, variant: variant.id, quantity, price: variant.price }))
    });
    const redirect = typeof payment?.redirect === 'string' ? new URL(payment.redirect) : null;
    if (redirect?.protocol !== 'https:' || redirect.username || redirect.password) throw new Error('Invalid payment redirect');
    return json(response, 200, { redirect: redirect.href });
  }
  if (url.pathname === '/api/tracking') {
    if (!store.trackingEndpoint) return json(response, 503, { message: 'Order tracking is in demo mode.' });
    const { id, contact } = await requestBody(request);
    if (typeof id !== 'string' || !id.trim() || id.length > 80 || typeof contact !== 'string' || (!emailValid(contact) && !phoneValid(contact))) {
      return json(response, 400, { message: 'Enter an order ID and a valid registered email or mobile number.' });
    }
    const result = await adapter(store.trackingEndpoint, { id, contact });
    if (!result) return json(response, 404, { message: 'No matching order was found.' });
    if (!stages.includes(result.stage)) throw new Error('Unknown tracking stage');
    return json(response, 200, { stage: result.stage });
  }
  return json(response, 404, { message: 'This page is unavailable.' });
}

export const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://store.local');
  if (url.pathname !== '/' && url.pathname.endsWith('/') && request.method === 'GET') {
    response.writeHead(308, { Location: url.pathname.replace(/\/+$/, '') + url.search });
    return response.end();
  }
  try {
    if (request.method === 'POST') return await post(request, response, url);
    if (!['GET','HEAD'].includes(request.method)) return json(response, 405, { message: 'Method unavailable.' });
    if (request.method === 'HEAD') {
      const end = response.end.bind(response);
      response.end = () => end();
    }
    if (/^\/(?:assets\/[a-z0-9-]+\.(?:jpg|png|woff2)|style\.css|app\.mjs|commerce\.mjs)$/.test(url.pathname)) {
      const data = await readFile(join(publicDirectory,url.pathname.slice(1)));
      return respond(response, 200, data, types[extname(url.pathname)], 'public, max-age=86400');
    }
    if (url.pathname === '/api/catalog') return json(response, 200, { products, settings: publicSettings });
    if (url.pathname === '/api/search') {
      const query = (url.searchParams.get('q') ?? '').trim().slice(0,100);
      const matches = query ? filterProducts(new URLSearchParams({ q: query })).slice(0,6) : [];
      return json(response, 200, { matches });
    }
    if (url.pathname.startsWith('/api/quick/')) {
      const match = products.find(product => product.id === url.pathname.slice('/api/quick/'.length));
      if (!match) return json(response, 404, { message: 'Product unavailable.' });
      return respond(response, 200, `<div class="quick-grid">${productImage(match.image,match.name)}${buyBox(match,true)}</div>`);
    }
    const { status, html } = renderPage(url, siteOrigin || 'http://' + (request.headers.host || 'localhost:' + port));
    return respond(response, status, html);
  } catch (error) {
    if (error.code === 'ENOENT') return respond(response, 404, 'Asset not found.', 'text/plain');
    if (error.status) return json(response, error.status, { message: error.message });
    if (url.pathname.startsWith('/api/')) return json(response, 503, { message: 'The service is temporarily unavailable.' });
    console.error(error);
    return respond(response, 500, 'The storefront is temporarily unavailable.', 'text/plain');
  }
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(port, process.env.HOST || '127.0.0.1', () => console.log(`SK Nutritions listening on port ${server.address().port}`));
}
