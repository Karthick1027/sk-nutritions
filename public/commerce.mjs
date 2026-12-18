export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const emailValid = email => typeof email === 'string' && email.length <= 254 && emailPattern.test(email);
export const phoneValid = phone => /^[6-9]\d{9}$/.test(phone);
export const stages = ['Order Placed','Processing','Shipped','Out for Delivery','Delivered'];

export function calculateCart(lines, catalog, settings, coupon = '') {
  const valid = new Map();
  for (const line of Array.isArray(lines) ? lines : []) {
    const product = catalog.find(item => item.id === line?.id);
    const variant = product?.variants.find(item => item.id === line?.variant);
    if (!variant || !product.stock || !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
    const key = product.id + ':' + variant.id;
    const existing = valid.get(key);
    const totalForProduct = [...valid.values()].filter(item => item.product.id === product.id).reduce((total, item) => total + item.quantity, 0);
    const quantity = Math.min(line.quantity, product.stock - totalForProduct);
    if (quantity > 0) valid.set(key, { key, product, variant, quantity: (existing?.quantity ?? 0) + quantity });
  }
  const items = [...valid.values()];
  const subtotal = items.reduce((total, item) => total + item.variant.price * item.quantity, 0);
  const code = typeof coupon === 'string' ? coupon.trim().toUpperCase() : '';
  const discount = Object.hasOwn(settings.coupons, code) ? Math.round(subtotal * settings.coupons[code] / 100) : 0;
  const shipping = subtotal && subtotal < settings.freeShippingAt ? settings.shippingFee : 0;
  return { items, subtotal, discount, shipping, total: subtotal - discount + shipping };
}

export function checkoutValid(details, paymentMethods) {
  const bounded = (value, min, max) => typeof value === 'string' && value.trim().length >= min && value.length <= max;
  return bounded(details.name, 2, 100) && bounded(details.address, 5, 200) && bounded(details.city, 1, 80)
    && bounded(details.state, 1, 80) && emailValid(details.email) && phoneValid(details.phone)
    && /^[1-9]\d{5}$/.test(details.pin) && paymentMethods.some(([id]) => id === details.method);
}
