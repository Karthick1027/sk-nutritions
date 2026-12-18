import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { filterProducts, products } from '../src/catalog.mjs';
import { calculateCart, checkoutValid } from '../public/commerce.mjs';

test('catalog intersects filters and orders results', () => {
  const filtered = filterProducts(new URLSearchParams({ q: 'forge', format: 'Powder', stock: '1', sort: 'high' }));
  assert.deepEqual(filtered.map(item => item.id), ['forge-mass-gainer', 'forge-pre-workout']);
  assert.equal(filterProducts(new URLSearchParams({ category: 'weight-loss', stock: '1' })).length, 0);
  assert.equal(filterProducts(new URLSearchParams({ q: 'daily form snack' }))[0].id, 'daily-crunch');
  const newest = filterProducts(new URLSearchParams({ sort: 'newest' }));
  assert.equal(newest[0].id,'daily-essentials-kit');
});

test('cart prevents unavailable items and aggregate overstock', () => {
  const [first] = products;
  const line = (id, variant, quantity) => ({ id, variant, quantity });
  const settings = { coupons: { TRAIN10: 10 }, freeShippingAt: 1499, shippingFee: 99 };
  const cart = calculateCart([
    line(first.id,first.variants[0].id,12),
    line(first.id,first.variants[1].id,10),
    line(first.id,first.variants[2].id,-1),
    line('daily-active-blend',products[5].variants[0].id,1)
  ],products,settings,' train10 ');
  assert.deepEqual(cart.items.map(item => item.quantity), [12,6]);
  assert.equal(cart.shipping,0);
  assert.equal(cart.total,cart.subtotal - Math.round(cart.subtotal / 10));
  assert.equal(calculateCart([line(products[7].id,products[7].variants[0].id,1)],products,settings,'toString').shipping,99);
  assert.equal(calculateCart(null,products,settings).total,0);
});

test('checkout validates delivery fields and payment choice', () => {
  const details = { name:'Demo User', phone:'9876543210', email:'demo@example.com', address:'12 Demo Lane', city:'Pune', state:'Maharashtra', pin:'411001', method:'upi' };
  assert.equal(checkoutValid(details,[['upi','UPI']]),true);
  assert.equal(checkoutValid({ ...details, pin:'023456' },[['upi','UPI']]),false);
  assert.equal(checkoutValid({ ...details, method:'cod' },[['upi','UPI']]),false);
});

test('HTTP pages, real newsletter persistence and demo endpoints', async () => {
  const directory = await mkdtemp(join(process.cwd(), '.newsletter-test-'));
  process.env.NEWSLETTER_DIRECTORY = directory;
  process.env.CHECKOUT_ENDPOINT = '';
  process.env.TRACKING_ENDPOINT = '';
  const { server } = await import('../src/server.mjs');
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (path,data) => fetch(origin + path,{ method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(data) });
  try {
    const home = await fetch(origin);
    assert.equal(home.status,200);
    assert.match(await home.text(), /Stay Updated with the Latest Offers/);
    assert.equal((await fetch(origin + '/products/does-not-exist')).status,404);
    assert.equal((await fetch(origin + '/assets/hero.jpg')).status,200);
    assert.equal((await post('/api/newsletter',{ email:'invalid' })).status,400);
    const responses = await Promise.all([
      post('/api/newsletter',{ email:'Reader@example.com ' }),
      post('/api/newsletter',{ email:'reader@example.com' })
    ]);
    assert.deepEqual(responses.map(response => response.status),[200,200]);
    const messages = await Promise.all(responses.map(response => response.json()));
    assert.equal(messages.filter(item => /already subscribed/.test(item.message)).length,1);
    const files = await readdir(directory);
    assert.equal(files.length,1);
    const receipt = JSON.parse(await readFile(join(directory,files[0]),'utf8'));
    assert.equal(receipt.email,'reader@example.com');
    assert.equal((await post('/api/checkout',{})).status,503);
    assert.equal((await post('/api/tracking',{})).status,503);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(directory,{ recursive:true, force:true });
  }
});
