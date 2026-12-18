# SK Nutritions

A server-rendered e-commerce portfolio demo by SK TECH DIGITAL. Runs on Node.js 22 or newer with no package installation.

```sh
node src/server.mjs
node scripts/build.mjs --check
node --test scripts/store.test.mjs
node scripts/build.mjs
node dist/src/server.mjs
```

The default local address is http://127.0.0.1:3000. Set `HOST`, `PORT` and `SITE_ORIGIN` for deployment. Node also supports `node --env-file=.env src/server.mjs` if you keep your environment settings in an untracked file.

## Catalog and store configuration

- Edit products, categories, variants and brands in [src/catalog.mjs](src/catalog.mjs).
- Edit store information, coupons, shipping thresholds and demo policies in [src/config.mjs](src/config.mjs).
- Set `STORE_EMAIL`, `STORE_PHONE`, `STORE_INSTAGRAM`, `STORE_FACEBOOK`, `STORE_YOUTUBE` and `STORE_WHATSAPP` to publish real contact details. Social icons lead to the support page until their URLs are configured.
- Newsletter subscriptions are recorded server-side in `NEWSLETTER_DIRECTORY` (default `.data/newsletter`). Configure a persistent, private filesystem there on deployment. Each address has one JSON record containing the email and subscription timestamp. The form collects subscriptions. Campaign delivery and managing opt-outs belong to the mailing provider you connect or the merchant handling that list.

## Merchant services

- Set `ACCOUNT_URL` to a merchant-hosted authentication and account portal.
- Set `CHECKOUT_ENDPOINT` to your merchant’s server-to-server payment adapter. The adapter receives a JSON POST with customer details, payment method, INR totals and verified cart lines. It returns `{"redirect":"https://..."}` for a hosted payment flow such as Razorpay. Order creation, payment confirmation and webhook handling belong to that adapter. Set `STORE_COD=true` only when the adapter supports it.
- Set `TRACKING_ENDPOINT` to a merchant server that accepts a JSON POST with `id` and `contact`. It must verify both fields before returning `{"stage":"Shipped"}` or another supported stage. Return HTTP 404 for unmatched orders.
- `COMMERCE_ADAPTER_TOKEN` is an optional server-only bearer token for payment and tracking adapters.
- The demo uses fictional catalog data and labelled testimonials. Replace both with merchant-approved data when connecting a live store. The checkout preview and demo tracking create no payments or orders.

## Photography

The original photography in [public/assets](public/assets) was made with built-in ImageGen and exported as responsive JPEGs. The hero prompt called for matte black SK Whey Isolate, Pre Workout and shaker packaging on a powder-dusted pedestal with crimson studio lighting. The catalog prompt called for a four-by-two sheet of fictional SK, FORGE and Daily Form products on warm-grey backgrounds, with full package silhouettes and no nutrition claims. Bundle and offer images use crops and compositions from those two images.
