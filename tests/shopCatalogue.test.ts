// Invented answers of the database: what the shop makes of them.
import { afterEach, expect, test, vi } from 'vitest';
import { PRODUCTS, type Product, getDepartmentProducts, getProduct, searchProducts } from '../src/data/products';
import {
  type ShopCatalogue,
  chooseSize,
  getBuiltInCatalogue,
  getShownItems,
  isSizeSoldOut,
  isSoldOut,
  readShopCatalogue,
} from '../src/data/shopCatalogue';
import { loadShopCatalogue } from '../src/data/shopDatabase';
import { countPieces, parseBag, priceLines } from '../src/store/bag';
import { parseWishlist } from '../src/store/wishlist';
import { getSelectedSize } from '../src/store/yourSize';

const PHOTOS = 'https://example.test/photos';
const SAREE = {
  id: 'silk-saree',
  name: 'Silk Saree',
  department: 'couture',
  type: 'sarees',
  price: 45000,
  image: '/assets/explore 1.jpg',
  description: 'Red silk',
  colour: 'Red',
  fabric: null,
  occasion: 'Bridal',
  new_in: true,
  signature: false,
};
const NECKLACE = { ...SAREE, id: 'necklace', department: 'jewellery', type: null, price: 2500 };

const read = (rows: unknown, sizes: unknown = [], sales: unknown = []) =>
  readShopCatalogue(rows, sizes, sales, PHOTOS);
const SALE = {
  name: 'Festive Sale',
  percent: 20,
  departments: ['couture'],
  starts_at: '2026-12-01T00:00:00+00:00',
  ends_at: null,
};
const answer = (product_id: string, size: string, is_available: unknown) => ({ product_id, size, is_available });

function find(catalogue: ShopCatalogue, id: string): Product {
  const product = getProduct(catalogue.products, id);
  if (!product) throw new Error(`${id} is missing`);
  return product;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test('a row of the database becomes a product of the shop', () => {
  expect(read([SAREE]).products).toEqual([
    {
      id: 'silk-saree',
      name: 'Silk Saree',
      department: 'couture',
      type: 'sarees',
      price: 45000,
      image: '/assets/explore 1.jpg',
      description: 'Red silk',
      colour: 'Red',
      occasion: 'Bridal',
      newIn: true,
      signature: false,
    },
  ]);
});

test.each([
  ['price', 0],
  ['price', -1],
  ['price', 99.5],
  ['price', '45000'],
  ['price', null],
  ['name', ' '],
  ['name', 5],
  ['description', null],
  ['colour', ''],
  ['id', 'Not An Id'],
  ['id', '../admin'],
  ['department', 'shoes'],
  ['image', null],
  ['image', 'javascript:alert(1)'],
  ['image', 'https://other.example/photo.jpg'],
  ['image', '//other.example/photo.jpg'],
  ['image', '/assets/../admin'],
  ['image', 'silk-saree/photo.svg'],
])('a row with a broken %s (%s) is left out, and the others stay', (field, value) => {
  const { products } = read([{ ...SAREE, id: 'broken', [field]: value }, null, 5, SAREE]);
  expect(products.map((product) => product.id)).toEqual(['silk-saree']);
});

test('a photo from the storage gets its full address', () => {
  const [product] = read([{ ...SAREE, image: 'silk-saree/0a-1b.webp' }]).products;
  expect(product?.image).toBe(`${PHOTOS}/silk-saree/0a-1b.webp`);
});

test('an unknown type does not hide the product', () => {
  expect(read([{ ...SAREE, type: 'gowns' }]).products[0]).not.toHaveProperty('type');
  expect(read([{ ...NECKLACE, type: 'sarees' }]).products[0]).not.toHaveProperty('type');
});

test('an answer that is no list, or has only broken rows, is no answer', () => {
  for (const rows of [null, {}, 'text', [{}]]) expect(() => read(rows)).toThrow();
  expect(() => read([SAREE], { message: 'error' })).toThrow();
  // Nothing in the shop is also an answer.
  expect(read([])).toMatchObject({ products: [], isComplete: true });
});

test('a product that the database leaves out is nowhere, also when it is built in', () => {
  const catalogue = read([SAREE]);
  const hidden = PRODUCTS[0]!;
  expect(getProduct(catalogue.products, hidden.id)).toBeNull();
  expect(getDepartmentProducts(catalogue.products, 'couture')).toHaveLength(1);
  expect(searchProducts(catalogue.products, hidden.name)).toEqual([]);
  const saved = [{ id: hidden.id, size: 'M', quantity: 1 }];
  expect(getShownItems(catalogue, parseBag(saved))).toEqual([]);
  expect(getShownItems(catalogue, parseWishlist(saved))).toEqual([]);
  expect(priceLines(catalogue, parseBag(saved))).toEqual([]);
});

test('the bag uses the price of the database', () => {
  const [product] = PRODUCTS;
  const lines = parseBag([{ id: product!.id, size: 'M', quantity: 2, price: 1 }]);
  const changed = read([{ ...SAREE, id: product!.id, price: 12345 }]);
  expect(priceLines(changed, lines)[0]).toMatchObject({ total: 24690, product: { price: 12345 } });
});

test('a discount of the database is used, and a broken one leaves the normal price', () => {
  expect(read([{ ...SAREE, discount_percent: 20 }]).products[0]).toMatchObject({ price: 45000, discount: 20 });
  for (const discount_percent of [null, 0, 91, 12.5, '20', undefined]) {
    const [product] = read([{ ...SAREE, discount_percent }]).products;
    expect(product, String(discount_percent)).toMatchObject({ id: 'silk-saree', price: 45000 });
    expect(product, String(discount_percent)).not.toHaveProperty('discount');
  }
});

test('the sale of the database is used, and a broken one leaves the normal prices', () => {
  expect(read([SAREE], [], [SALE]).sale).toMatchObject({ name: 'Festive Sale', percent: 20 });
  for (const sales of [[], [null], [{ ...SALE, percent: 200 }], [{}]]) {
    expect(read([SAREE], [], sales)).toMatchObject({ sale: null, products: [{ price: 45000 }] });
  }
});

test('the bag adds up the reduced prices, and each piece is rounded by itself', () => {
  const rows = [{ ...SAREE, price: 995, discount_percent: 10 }, { ...SAREE, id: 'gown', price: 10000 }, NECKLACE];
  const lines = parseBag([
    { id: 'silk-saree', size: 'M', quantity: 3 },
    { id: 'gown', size: 'M', quantity: 2 },
    { id: 'necklace', size: 'One size', quantity: 1 },
  ]);
  const totals = (sales: unknown) => priceLines(read(rows, [], sales), lines).map((line) => line.total);
  expect(totals([])).toEqual([896 * 3, 20000, 2500]);
  // The sale is bigger than the 10% of the first one, and jewellery is not part of it.
  expect(totals([SALE])).toEqual([796 * 3, 16000, 2500]);
});

test('without an answer nothing is taken out of the bag or the wishlist', () => {
  const saved = [{ id: 'necklace', size: 'One size', quantity: 2 }];
  for (const catalogue of [null, getBuiltInCatalogue(false)]) {
    expect(countPieces(getShownItems(catalogue, parseBag(saved)))).toBe(2);
    expect(getShownItems(catalogue, parseWishlist(saved))).toHaveLength(1);
  }
  // And it is there again with the next answer.
  expect(priceLines(read([NECKLACE]), parseBag(saved))).toHaveLength(1);
});

test('only a clear false is sold out', () => {
  const catalogue = read(
    [SAREE],
    [answer('silk-saree', 'S', false), answer('silk-saree', 'M', true), answer('silk-saree', 'L', null), null],
  );
  const saree = find(catalogue, 'silk-saree');
  const soldOut = (['S', 'M', 'L', 'XL', 'XXL'] as const).filter((size) => isSizeSoldOut(catalogue, saree, size));
  expect(soldOut).toEqual(['S']);
  expect(isSoldOut(catalogue, saree)).toBe(false);
});

test('a size that is sold out cannot be chosen', () => {
  const allSizes = ['S', 'M', 'L', 'XL', 'XXL'];
  const some = read([SAREE], [answer('silk-saree', 'M', false), answer('silk-saree', 'S', false)]);
  expect(chooseSize(some, find(some, 'silk-saree'), 'M')).toBe('L');
  expect(chooseSize(some, find(some, 'silk-saree'), 'XL')).toBe('XL');
  const none = read([SAREE], allSizes.map((size) => answer('silk-saree', size, false)));
  expect(chooseSize(none, find(none, 'silk-saree'), 'M')).toBeNull();
  expect(isSoldOut(none, find(none, 'silk-saree'))).toBe(true);
});

test('the product page starts with the saved size, or with M', () => {
  const catalogue = read([SAREE]);
  const saree = find(catalogue, 'silk-saree');
  expect(getSelectedSize(catalogue, saree, null, 'XL')).toBe('XL');
  expect(getSelectedSize(catalogue, saree, null, null)).toBe('M');
  expect(getSelectedSize(catalogue, saree, 'S', 'XL')).toBe('S');
});

test('no size is selected when the saved one is sold out, until the visitor chooses', () => {
  const catalogue = read([SAREE], [answer('silk-saree', 'M', false)]);
  const saree = find(catalogue, 'silk-saree');
  expect(getSelectedSize(catalogue, saree, null, 'M')).toBeNull();
  expect(isSoldOut(catalogue, saree)).toBe(false);
  expect(getSelectedSize(catalogue, saree, 'L', 'M')).toBe('L');
  // Another saved size, or none, works as before.
  expect(getSelectedSize(catalogue, saree, null, 'XL')).toBe('XL');
  expect(getSelectedSize(catalogue, saree, null, null)).toBe('S');
});

test('no size is selected when all are sold out, with or without a saved one', () => {
  const catalogue = read([SAREE], ['S', 'M', 'L', 'XL', 'XXL'].map((size) => answer('silk-saree', size, false)));
  const saree = find(catalogue, 'silk-saree');
  expect(isSoldOut(catalogue, saree)).toBe(true);
  expect(getSelectedSize(catalogue, saree, null, 'M')).toBeNull();
  expect(getSelectedSize(catalogue, saree, null, null)).toBeNull();
});

test('a saved size does not change a piece in one size', () => {
  const catalogue = read([NECKLACE]);
  expect(getSelectedSize(catalogue, find(catalogue, 'necklace'), null, 'L')).toBe('One size');
});

test('jewellery has one size, which can be sold out', () => {
  const normal = read([NECKLACE]);
  expect(chooseSize(normal, find(normal, 'necklace'), 'M')).toBe('One size');
  const soldOut = read([NECKLACE], [answer('necklace', 'One size', false)]);
  expect(chooseSize(soldOut, find(soldOut, 'necklace'), 'M')).toBeNull();
  expect(isSoldOut(soldOut, find(soldOut, 'necklace'))).toBe(true);
});

test('a bag line says that it is sold out and does not count in the total', () => {
  const catalogue = read([SAREE, NECKLACE], [answer('silk-saree', 'S', false)]);
  const lines = parseBag([
    { id: 'silk-saree', size: 'S', quantity: 1 },
    { id: 'silk-saree', size: 'M', quantity: 1 },
    { id: 'necklace', size: 'One size', quantity: 2 },
  ]);
  const priced = priceLines(catalogue, lines);
  expect(priced.map((line) => line.isSoldOut)).toEqual([true, false, false]);
  expect(priced.map((line) => line.total)).toEqual([0, 45000, 5000]);
});

test('a saved size that no longer fits the product is shown as one that does', () => {
  const catalogue = read([SAREE, NECKLACE]);
  const lines = parseBag([
    { id: 'necklace', size: 'L', quantity: 1 },
    { id: 'silk-saree', size: 'One size', quantity: 1 },
  ]);
  const priced = priceLines(catalogue, lines);
  expect(priced.map((line) => line.shownSize)).toEqual(['One size', 'M']);
  // The saved size stays, because changing and removing a line needs it.
  expect(priced.map((line) => line.size)).toEqual(['L', 'One size']);
});

test('the request uses only the publishable key and needs no answer about the stock or the sale', async () => {
  const requests: [address: string, headers: unknown][] = [];
  vi.stubGlobal('fetch', async (address: string, init: RequestInit) => {
    requests.push([address, init.headers]);
    return address.includes('products?') ? Response.json([SAREE]) : new Response('', { status: 500 });
  });
  const catalogue = await loadShopCatalogue('https://example.test', 'sb_publishable_invented');
  expect(catalogue).toMatchObject({ products: [{ id: 'silk-saree' }], isComplete: true });
  expect(catalogue.soldOut.size).toBe(0);
  expect(catalogue.sale).toBeNull();
  expect(requests).toHaveLength(3);
  for (const [, headers] of requests) expect(headers).toEqual({ apikey: 'sb_publishable_invented' });
});

test('a refusal of the database is an error, not an empty shop', async () => {
  vi.stubGlobal('fetch', async () => Response.json([], { status: 540 }));
  await expect(loadShopCatalogue('https://example.test', 'x')).rejects.toThrow('540');
});
