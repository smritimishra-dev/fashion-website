import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { getPathForLegacyUrl } from '../src/data/legacyPaths';
import {
  COUTURE_TYPES,
  PRODUCTS,
  formatPrice,
  getCollection,
  getDepartmentProducts,
  getProduct,
  getProductPath,
  getProductsOfType,
  getRelatedProducts,
  searchProducts,
} from '../src/data/products';

const PUBLIC_FOLDER = new URL('../public', import.meta.url);

test('the catalogue has 24 products, 4 of them signature pieces', () => {
  expect(getCollection('signature')).toHaveLength(4);
  expect(PRODUCTS).toHaveLength(24);
});

test('every id is unique and safe to use in a link', () => {
  expect(new Set(PRODUCTS.map((product) => product.id)).size).toBe(PRODUCTS.length);
  for (const product of PRODUCTS) expect(product.id).toMatch(/^[a-z0-9-]+$/);
});

test('every product has a name, description, colour and a positive whole price', () => {
  for (const product of PRODUCTS) {
    for (const text of [product.name, product.description, product.colour]) {
      expect(text.trim(), product.id).not.toBe('');
    }
    expect(Number.isInteger(product.price) && product.price > 0, product.id).toBe(true);
  }
});

test('every photo exists with exactly the same spelling', () => {
  // Reading the folder also catches wrong capitals, which Windows would accept.
  const files = readdirSync(new URL(`${PUBLIC_FOLDER}/assets`)).map((file) => `/assets/${file}`);
  for (const product of PRODUCTS) expect(files).toContain(product.image);
});

test('no two products show the same photo, even under another file name', () => {
  const hashes = PRODUCTS.map((product) =>
    createHash('sha256').update(readFileSync(new URL(PUBLIC_FOLDER + product.image))).digest('hex'),
  );
  expect(new Set(hashes).size).toBe(PRODUCTS.length);
});

test('New In shows a part of the catalogue', () => {
  const newIn = getCollection('new-in');
  expect(newIn.length).toBeGreaterThan(0);
  expect(newIn.length).toBeLessThan(PRODUCTS.length);
});

test('a product without a department belongs to couture', () => {
  const withoutDepartment = PRODUCTS.filter((product) => !product.department);
  expect(withoutDepartment.length).toBeGreaterThan(0);
  expect(getDepartmentProducts('couture')).toEqual(expect.arrayContaining(withoutDepartment));
});

test('every couture type shows at least one design, and only couture', () => {
  for (const type of COUTURE_TYPES) {
    const products = getProductsOfType(type);
    expect(products.length, type).toBeGreaterThan(0);
    for (const product of products) expect(product.department ?? 'couture', product.id).toBe('couture');
  }
});

test('search finds designs by name, colour, fabric, type and department', () => {
  const findIds = (query: string) => searchProducts(query).map((product) => product.id);
  expect(findIds('sarees')).toEqual(['bridal-sarees', 'designer-saree']);
  expect(findIds('  LAVENDER lehenga ')).toEqual(['floral-lehenga-lavender']);
  expect(findIds('chiffon')).toEqual(['flow-light-blue']);
  expect(findIds('gowns')).toEqual(['anarkali-gown', 'golden-tissue-anarkali']);
  expect(findIds('couture')).toHaveLength(PRODUCTS.length);
});

test('search shows nothing for an empty text or a word that no design has', () => {
  for (const query of ['', '  ', '%', 'necklace', 'red necklace']) expect(searchProducts(query), query).toEqual([]);
});

test('an unknown id is not guessed', () => {
  for (const id of [null, undefined, '', 'no-such-product', '__proto__']) {
    expect(getProduct(id)).toBeNull();
  }
});

test('related products are different and never include the product itself', () => {
  for (const product of PRODUCTS) {
    const related = getRelatedProducts(product.id, 4);
    expect(new Set(related).size).toBe(4);
    expect(related).not.toContain(product);
  }
});

test('prices use the Indian format', () => {
  expect(formatPrice(9500)).toBe('₹9,500');
  expect(formatPrice(45000)).toBe('₹45,000');
  expect(formatPrice(250000)).toBe('₹2,50,000');
});

test('links of the earlier HTML site lead to the new pages', () => {
  const lehenga = PRODUCTS.find((product) => product.id === 'jacket-lehenga')!;
  expect(getPathForLegacyUrl('/product.html', '?id=jacket-lehenga&price=1')).toBe(getProductPath(lehenga));
  expect(getPathForLegacyUrl('/product.html', '?id=unknown')).toBe('/explore');
  expect(getPathForLegacyUrl('/new_in.html', '')).toBe('/new-in');
  expect(getPathForLegacyUrl('/book_now.html', '')).toBe('/book');
  expect(getPathForLegacyUrl('/explore', '')).toBeNull();
  expect(getPathForLegacyUrl('/constructor', '')).toBeNull();
});
