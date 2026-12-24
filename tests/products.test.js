const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const catalog = require('../products.js');

const ROOT = path.join(__dirname, '..');
const { PRODUCTS } = catalog;

test('the catalogue has the 20 explore products and the 4 signature pieces', () => {
  assert.equal(catalog.getCollection('explore').length, 20);
  assert.equal(catalog.getCollection('signature').length, 4);
  assert.equal(PRODUCTS.length, 24);
});

test('every id is unique and safe to use in a link', () => {
  assert.equal(new Set(PRODUCTS.map(product => product.id)).size, PRODUCTS.length);
  PRODUCTS.forEach(product => assert.match(product.id, /^[a-z0-9-]+$/));
});

test('every product has a name, description, colour and a positive whole price', () => {
  PRODUCTS.forEach(product => {
    ['name', 'description', 'colour'].forEach(field => assert.ok(product[field]?.trim(), `${product.id}: ${field}`));
    assert.ok(Number.isInteger(product.price) && product.price > 0, `${product.id}: price`);
  });
});

test('every photo exists with exactly the same spelling', () => {
  // Reading the folder also catches wrong capitals, which Windows would accept.
  const files = fs.readdirSync(path.join(ROOT, 'assets'));
  PRODUCTS.forEach(product => {
    const [folder, file] = product.image.split('/');
    assert.equal(folder, 'assets', product.id);
    assert.ok(files.includes(file), `${product.id}: ${product.image}`);
  });
});

test('no two products show the same photo, even under another file name', () => {
  const owners = new Map();
  PRODUCTS.forEach(product => {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, product.image))).digest('hex');
    assert.equal(owners.get(hash), undefined, `${product.id} has the photo of ${owners.get(hash)}`);
    owners.set(hash, product.id);
  });
});

test('New In shows real catalogue products', () => {
  const newIn = catalog.getCollection('new-in');
  assert.ok(newIn.length > 0);
  newIn.forEach(product => assert.equal(catalog.getProduct(product.id), product));
});

test('an unknown id or collection is not guessed', () => {
  [null, undefined, '', 'no-such-product', '__proto__'].forEach(id => assert.equal(catalog.getProduct(id), null));
  assert.throws(() => catalog.getCollection('no-such-collection'));
});

test('catalogue entries cannot be changed by a page', () => {
  assert.ok(Object.isFrozen(PRODUCTS));
  PRODUCTS.forEach(product => assert.ok(Object.isFrozen(product)));
});

test('related products never include the product itself', () => {
  PRODUCTS.forEach(product => {
    const related = catalog.getRelated(product.id, 4);
    assert.equal(new Set(related).size, 4);
    assert.ok(!related.includes(product));
  });
});

test('product links carry only the id', () => {
  assert.equal(catalog.getProductUrl(catalog.getProduct('jacket-lehenga')), 'product.html?id=jacket-lehenga');
});

test('prices use the Indian format', () => {
  assert.equal(catalog.formatPrice(9500), '₹9,500');
  assert.equal(catalog.formatPrice(45000), '₹45,000');
  assert.equal(catalog.formatPrice(250000), '₹2,50,000');
});
