import { access, cp, mkdir, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { products } from '../src/catalog.mjs';
import { help } from '../src/config.mjs';
import { renderPage } from '../src/pages.mjs';

const origin = 'http://store.local';
const routes = ['/', '/shop', '/wishlist', '/cart', '/checkout', '/account', '/track-order', '/support',
  ...products.map(item => '/products/' + item.id), ...Object.keys(help).map(id => '/policies/' + id)];
const assetPaths = new Set();
const links = new Set();
for (const route of routes) {
  const { html, status } = renderPage(new URL(route, origin), origin);
  if (status !== 200 || !html.includes('<h1>') && !html.includes('<h1 ')) throw new Error('Invalid page: ' + route);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  if (ids.length !== new Set(ids).size) throw new Error('Duplicate IDs on ' + route);
  for (const [path] of html.matchAll(/\/assets\/[a-z0-9-]+\.(?:jpg|png)/g)) assetPaths.add(path);
  for (const [, path] of html.matchAll(/\shref="(\/(?!\/)[^"]*)"/g)) links.add(path.replaceAll('&amp;', '&'));
}
for (const path of assetPaths) await access('public' + path);
for (const path of links) {
  const target = new URL(path, origin);
  if (target.pathname.startsWith('/assets/') || target.pathname === '/style.css') {
    await access('public' + target.pathname);
    continue;
  }
  const { status, html } = renderPage(target, origin);
  if (status !== 200 || target.hash && !html.includes('id="' + target.hash.slice(1) + '"')) {
    throw new Error('Broken storefront link: ' + path);
  }
}
for (const folder of ['src','public','scripts']) {
  for (const file of (await readdir(folder)).filter(name => name.endsWith('.mjs'))) {
    const result = spawnSync(process.execPath, ['--check', folder + '/' + file], { stdio: 'inherit' });
    if (result.status !== 0) throw new Error('JavaScript syntax check failed for ' + file);
  }
}
if (!process.argv.includes('--check')) {
  await mkdir('dist', { recursive: true });
  for (const entry of ['public','src','package.json']) await cp(entry, 'dist/' + entry, { recursive: true });
  console.log('Production build available in dist/. Run node dist/src/server.mjs.');
}
console.log(`Validated ${routes.length} routes, ${links.size} internal links and ${assetPaths.size} image assets.`);
