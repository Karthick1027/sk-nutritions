export const categories = [
  ['whey-protein', 'Whey Protein', 'whey'],
  ['mass-gainers', 'Mass Gainers', 'mass'],
  ['egg-white-protein', 'Egg White Protein', 'egg'],
  ['pre-post-workout', 'Pre/Post Workout', 'pre'],
  ['vitamins-minerals', 'Vitamins & Minerals', 'multi'],
  ['weight-loss', 'Weight Loss', 'active'],
  ['healthy-snacks', 'Healthy Snacks', 'snack'],
  ['fitness-accessories', 'Fitness Accessories', 'shaker']
].map(([id, name, image]) => ({ id, name, image }));

export const brands = [
  { name: 'SK Performance', style: 'performance' },
  { name: 'FORGE Labs', style: 'forge' },
  { name: 'Daily Form', style: 'daily' }
];

const entries = [
  ['signature-whey-isolate', 'Signature Whey Isolate', 0, 0, 'whey', 2499, 3199, 92, '2026-10-01', 'Dark Chocolate|Vanilla', '1 kg|2 kg', 18, 'A powdered whey isolate offered in two flavours and two pack sizes.'],
  ['forge-mass-gainer', 'Forge Mass Gainer', 1, 1, 'mass', 2799, 3499, 84, '2026-09-15', 'Chocolate', '2 kg', 12, 'A chocolate-flavoured mass gainer in a resealable tub.'],
  ['pure-egg-white', 'Pure Egg White Protein', 0, 2, 'egg', 1899, 2299, 73, '2026-11-23', 'Unflavoured', '500 g', 16, 'An unflavoured egg white protein powder in a resealable tub.'],
  ['forge-pre-workout', 'Forge Pre-Workout', 1, 3, 'pre', 1199, 1599, 88, '2026-09-02', 'Berry Rush|Citrus', '250 g', 22, 'A powdered pre-workout available in berry and citrus flavours.'],
  ['daily-multivitamin', 'Daily Multivitamin', 2, 4, 'multi', 649, 849, 65, '2026-10-25', 'Original', '60 capsules', 25, 'A multivitamin in a capsule format.'],
  ['daily-active-blend', 'Daily Active Blend', 2, 5, 'active', 949, 1299, 43, '2026-11-27', 'Orange', '200 g', 0, 'An orange-flavoured powder in the Daily Form range.'],
  ['daily-crunch', 'Dark Cacao Crunch', 2, 6, 'snack', 399, 499, 55, '2026-11-29', 'Dark Cacao', '250 g', 30, 'A cacao-flavoured snack in a resealable pouch.'],
  ['training-shaker', 'Training Shaker', 0, 7, 'shaker', 499, 699, 80, '2026-08-02', 'Smoke Black', '700 ml', 40, 'A translucent training shaker with a screw-on lid.'],
  ['training-day-stack', 'Training Day Stack', 0, -1, 'stack', 3599, 4997, 75, '2026-11-25', 'Chocolate & Berry', '3-piece set', 10, 'A bundle with Signature Whey Isolate, Forge Pre-Workout and a Training Shaker.'],
  ['daily-essentials-kit', 'Daily Essentials Kit', 2, -1, 'essentials', 949, 1348, 48, '2026-12-02', 'Original & Dark Cacao', '2-piece set', 14, 'A bundle with Daily Multivitamin and Dark Cacao Crunch.']
];

export const products = entries.map(([id, name, brand, category, image, price, original, popularity, date, flavours, sizes, stock, description], index) => ({
  id, name, brand: brands[brand].name, category: categories[category]?.id ?? 'bundles', image, price, original,
  popularity, sales: popularity - index * 2, date, stock, description,
  discount: Math.round((original - price) / original * 100), rating: null,
  featured: index < 4 || index === 7, topDeal: index === 0 || index === 3 || index === 4,
  format: ['Powder', 'Powder', 'Powder', 'Powder', 'Capsules', 'Powder', 'Snack', 'Accessory', 'Bundle', 'Bundle'][index],
  variants: flavours.split('|').flatMap(flavour => sizes.split('|').map((size, sizeIndex) => ({
    id: `${flavour.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${size.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    flavour, size, price: price + sizeIndex * 1800, original: original + sizeIndex * 2000
  })))
}));

export const collections = {
  'best-sellers': 'Best Sellers', 'new-arrivals': 'New Arrivals', 'brand-deals': 'Top Brand Deals',
  combos: 'Combo Deals', offers: 'Limited-Time Offers', value: 'Best Value Products'
};

export const sortOptions = {
  popularity: 'Popularity', low: 'Price: Low to High', high: 'Price: High to Low', newest: 'Newest', selling: 'Best Selling'
};

export function filterProducts(params) {
  const query = (params.get('q') ?? '').trim().toLowerCase().split(/\s+/);
  const featured = params.get('collection');
  const sort = params.get('sort') || (featured === 'new-arrivals' ? 'newest' : featured === 'best-sellers' ? 'selling' : 'popularity');
  const matches = products.filter(product => {
    const category = categories.find(item => item.id === product.category)?.name ?? 'Combo Deals Bundles';
    const search = `${product.name} ${product.brand} ${category} ${product.format} ${product.variants.map(item => item.flavour).join(' ')}`.toLowerCase();
    return query.every(word => search.includes(word))
      && (!params.get('category') || product.category === params.get('category'))
      && (!params.get('brand') || product.brand === params.get('brand'))
      && (!params.get('format') || product.format === params.get('format'))
      && (!params.get('max') || product.price <= Number(params.get('max')))
      && (!params.get('stock') || product.stock > 0)
      && (!params.get('rating') || (product.rating != null && product.rating >= Number(params.get('rating'))))
      && (featured !== 'best-sellers' || product.featured)
      && (featured !== 'new-arrivals' || product.date >= '2026-11-01')
      && (featured !== 'brand-deals' || product.topDeal)
      && (featured !== 'combos' || product.category === 'bundles')
      && (featured !== 'offers' || product.discount >= 22)
      && (featured !== 'value' || product.price < 1500);
  });
  const comparisons = {
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    newest: (a, b) => b.date.localeCompare(a.date),
    selling: (a, b) => b.sales - a.sales,
    popularity: (a, b) => b.popularity - a.popularity
  };
  return matches.sort(Object.hasOwn(comparisons, sort) ? comparisons[sort] : comparisons.popularity);
}

export const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(value);
