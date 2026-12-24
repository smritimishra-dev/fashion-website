// The bag and wishlist pages still run on public/store.js until they move to React.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'vitest';

// These browser scripts are not modules, so they get a stand-in for "module".
function loadScript(file) {
  const module = { exports: {} };
  new Function('module', readFileSync(new URL(`../public/${file}`, import.meta.url), 'utf8'))(module);
  return module.exports;
}

const catalog = loadScript('products.js');
const { createStore, BAG_KEY, WISHLIST_KEY } = loadScript('store.js');

// A stand-in for localStorage.
function setup(saved = {}) {
  const data = new Map(Object.entries(saved));
  const storage = {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, value)
  };
  return { data, store: createStore(catalog, () => storage) };
}

function summary(store) {
  return store.getBag().map(line => [line.product.id, line.size, line.quantity]);
}

test('an empty shop has an empty bag and wishlist', () => {
  const { store } = setup();
  assert.deepEqual(store.getBag(), []);
  assert.deepEqual(store.getWishlist(), []);
  assert.equal(store.getBagCount(), 0);
  assert.equal(store.getBagTotal(), 0);
});

test('adding keeps size and quantity, and joins equal lines', () => {
  const { store } = setup();
  assert.equal(store.addToBag('jacket-lehenga', 'L', 2), true);
  assert.equal(store.addToBag('jacket-lehenga', 'L'), true);
  assert.equal(store.addToBag('jacket-lehenga'), true);
  assert.deepEqual(summary(store), [['jacket-lehenga', 'L', 3], ['jacket-lehenga', 'M', 1]]);
});

test('count and total follow the catalogue prices', () => {
  const { store } = setup();
  store.addToBag('jacket-lehenga', 'M', 2);
  store.addToBag('sharara-salwar', 'S', 1);
  assert.equal(store.getBagCount(), 3);
  assert.equal(store.getBagTotal(), 97000);
  assert.deepEqual(store.getBag().map(line => line.lineTotal), [90000, 7000]);
});

test('quantity can change, and only the chosen size is removed', () => {
  const { store } = setup();
  store.addToBag('anarkali-kurti', 'S', 1);
  store.addToBag('anarkali-kurti', 'M', 1);
  assert.equal(store.setBagQuantity('anarkali-kurti', 'S', 4), true);
  assert.deepEqual(summary(store), [['anarkali-kurti', 'S', 4], ['anarkali-kurti', 'M', 1]]);
  assert.equal(store.setBagQuantity('anarkali-kurti', 'S', 0), true);
  assert.equal(store.removeFromBag('anarkali-kurti', 'M'), true);
  assert.deepEqual(summary(store), []);
  assert.equal(store.removeFromBag('anarkali-kurti', 'M'), false);
});

test('unknown products, sizes and bad quantities are refused', () => {
  const { store } = setup();
  assert.equal(store.addToBag('no-such-product'), false);
  assert.equal(store.addToBag('anarkali-kurti', 'XXXL'), false);
  [0, -1, NaN, 'many'].forEach(quantity => assert.equal(store.addToBag('anarkali-kurti', 'M', quantity), false));
  assert.equal(store.toggleWishlist('no-such-product'), false);
  assert.equal(store.getBagCount(), 0);
});

test('the wishlist toggles on and off', () => {
  const { store } = setup();
  assert.equal(store.toggleWishlist('royal-lehenga'), true);
  assert.equal(store.isInWishlist('royal-lehenga'), true);
  assert.deepEqual(store.getWishlist().map(product => product.id), ['royal-lehenga']);
  assert.equal(store.toggleWishlist('royal-lehenga'), true);
  assert.equal(store.isInWishlist('royal-lehenga'), false);
  assert.deepEqual(store.getWishlist(), []);
});

test('damaged storage reads as empty and can be used again', () => {
  ['{broken', '', 'null', '42', '"text"', '{"id":"anarkali-kurti"}', '[null, 5, "x", {}]'].forEach(value => {
    const { store } = setup({ [BAG_KEY]: value, [WISHLIST_KEY]: value });
    assert.deepEqual(store.getBag(), [], value);
    assert.deepEqual(store.getWishlist(), [], value);
    assert.equal(store.addToBag('anarkali-kurti'), true);
    assert.equal(store.toggleWishlist('anarkali-kurti'), true);
    assert.equal(store.getBagCount(), 1);
    assert.equal(store.getWishlist().length, 1);
  });
});

test('bags saved by the earlier version still open, with catalogue prices', () => {
  const old = { id: 'jacket-lehenga', name: 'Changed name', price: 1, img: 'assets/explore-2.jpg', desc: '' };
  const { store } = setup({
    [BAG_KEY]: JSON.stringify([
      { ...old, size: 'XL', quantity: 2 },
      { ...old, id: 'prod-1700000000000', size: 'M', quantity: 1 }
    ]),
    [WISHLIST_KEY]: JSON.stringify([old, old])
  });
  const [line, ...others] = store.getBag();
  assert.equal(others.length, 0);
  assert.equal(line.product.name, 'Jacket Lehenga Set');
  assert.equal(line.product.image, 'assets/explore 2.jpg');
  assert.equal(line.size, 'XL');
  assert.equal(line.lineTotal, 90000);
  assert.equal(store.getWishlist().length, 1);
});

test('saved quantities are kept between 1 and the maximum', () => {
  const { store } = setup({
    [BAG_KEY]: JSON.stringify([
      { id: 'anarkali-kurti', size: 'M', quantity: 1e9 },
      { id: 'lehenga-choli', size: 'M', quantity: -3 },
      { id: 'bridal-sarees', size: 'huge', quantity: '2' }
    ])
  });
  assert.deepEqual(summary(store), [['anarkali-kurti', 'M', store.MAX_QUANTITY], ['bridal-sarees', 'M', 2]]);
});

test('only ids, sizes and quantities are saved', () => {
  const { store, data } = setup();
  store.addToBag('anarkali-kurti', 'M', 2);
  store.toggleWishlist('anarkali-kurti');
  assert.deepEqual(JSON.parse(data.get(BAG_KEY)), [{ id: 'anarkali-kurti', size: 'M', quantity: 2 }]);
  assert.deepEqual(JSON.parse(data.get(WISHLIST_KEY)), [{ id: 'anarkali-kurti' }]);
});

test('listeners hear changes until they unsubscribe', () => {
  const { store } = setup();
  let calls = 0;
  const unsubscribe = store.subscribe(() => { calls += 1; });
  store.addToBag('anarkali-kurti');
  store.toggleWishlist('anarkali-kurti');
  unsubscribe();
  store.addToBag('anarkali-kurti');
  assert.equal(calls, 2);
});

test('blocked storage reports a failed save instead of throwing', () => {
  const store = createStore(catalog, () => { throw new Error('storage is blocked'); });
  assert.deepEqual(store.getBag(), []);
  assert.equal(store.addToBag('anarkali-kurti'), false);
  assert.equal(store.toggleWishlist('anarkali-kurti'), false);
});
