export const store = {
  name: 'SK Nutritions',
  introduction: 'Sports nutrition, everyday essentials and training gear in one place.',
  story: 'An SK TECH DIGITAL portfolio store designed around the way people shop for their training routine.',
  contactEmail: process.env.STORE_EMAIL || '',
  contactPhone: process.env.STORE_PHONE || '',
  socials: [
    ['Instagram', 'instagram', process.env.STORE_INSTAGRAM],
    ['Facebook', 'facebook', process.env.STORE_FACEBOOK],
    ['YouTube', 'youtube', process.env.STORE_YOUTUBE],
    ['WhatsApp', 'whatsapp', process.env.STORE_WHATSAPP]
  ],
  paymentMethods: [['upi', 'UPI'], ['card', 'Credit / debit card'], ['bank', 'Net banking'], ...(process.env.STORE_COD === 'true' ? [['cod', 'Cash on delivery']] : [])],
  accountUrl: process.env.ACCOUNT_URL || '',
  checkoutEndpoint: process.env.CHECKOUT_ENDPOINT || '',
  trackingEndpoint: process.env.TRACKING_ENDPOINT || '',
  adapterToken: process.env.COMMERCE_ADAPTER_TOKEN || '',
  newsletterDirectory: process.env.NEWSLETTER_DIRECTORY || '.data/newsletter',
  freeShippingAt: 1499,
  shippingFee: 99,
  coupons: { TRAIN10: 10 }
};

export const help = {
  'shipping-policy': { title: 'Shipping Policy', paragraphs: ['The demo cart shows free standard shipping on orders of ₹1,499 or more. A ₹99 standard shipping fee applies below that amount.', 'The portfolio store does not dispatch products in demo mode. Delivery estimates will be provided by the connected merchant at checkout.'] },
  'return-policy': { title: 'Return Policy', paragraphs: ['The demo store has no fulfilled purchases to return. For a purchase from a connected merchant, contact the merchant with your order ID and wait for return instructions before sending anything back.'] },
  'refund-and-cancellation-policy': { title: 'Refund and Cancellation Policy', paragraphs: ['Demo checkout does not take payments or create orders. For a live order, use the merchant’s order confirmation and contact channels to request a cancellation or refund.'] },
  'privacy-policy': { title: 'Privacy Policy', paragraphs: ['The storefront stores cart and wishlist preferences in your browser. If you subscribe, the server retains the email address you submit for the store’s newsletter list.', 'Demo checkout details stay in the page. If a checkout or tracking service is connected, the form sends the details required by that service. Contact the store for questions about newsletter data.'] },
  'terms-and-conditions': { title: 'Terms & Conditions', paragraphs: ['SK Nutritions is a portfolio storefront by SK TECH DIGITAL. Product names, visual packaging, prices and stock are demonstration catalog data.', 'A connected merchant may provide its own payment and fulfilment terms. Review those terms separately before making a purchase.'] }
};
