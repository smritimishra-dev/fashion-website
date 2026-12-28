import { expect, test, vi } from 'vitest';
import { getBuiltInCatalogue } from '../src/data/shopCatalogue';
import { changeQuantity, countPieces, parseBag, priceLines, removeLine } from '../src/store/bag';
import { type BagLine, MAX_QUANTITY } from '../src/store/bagLine';
import { createSavedValue } from '../src/store/savedValue';
import { parseWishlist, toggleItem } from '../src/store/wishlist';

const small: BagLine = { id: 'anarkali-kurti', size: 'S', quantity: 1 };
const medium: BagLine = { id: 'anarkali-kurti', size: 'M', quantity: 1 };
const DAMAGED = ['{broken', '', 'null', '42', '"text"', '{"id":"anarkali-kurti"}', '[null, 5, "x", {}]'];

function createFakeStorage(text: string | null = null) {
  const storage = {
    text,
    getItem: () => storage.text,
    setItem: (_key: string, value: string) => {
      storage.text = value;
    },
  };
  return storage;
}

test('count and prices follow the catalogue', () => {
  const lines: BagLine[] = [
    { id: 'jacket-lehenga', size: 'M', quantity: 2 },
    { id: 'sharara-salwar', size: 'S', quantity: 1 },
  ];
  expect(countPieces(lines)).toBe(3);
  expect(priceLines(getBuiltInCatalogue(true), lines).map((line) => line.total)).toEqual([90000, 7000]);
});

test('only the chosen size changes or goes away', () => {
  expect(changeQuantity([small, medium], { ...small, quantity: 4 })).toEqual([{ ...small, quantity: 4 }, medium]);
  expect(removeLine([small, medium], medium)).toEqual([small]);
});

test('a saved bag keeps every possible product and repairs sizes and quantities', () => {
  const saved = [
    { id: 'anarkali-kurti', size: 'M', quantity: 1e9 },
    { id: 'lehenga-choli', size: 'M', quantity: -3 },
    { id: 'necklace', size: 'One size', quantity: 1 },
    { id: '../admin', size: 'M', quantity: 1 },
    { id: 'bridal-sarees', size: 'huge', quantity: '2', price: 1, name: 'Changed name' },
  ];
  expect(parseBag(saved)).toEqual([
    { id: 'anarkali-kurti', size: 'M', quantity: MAX_QUANTITY },
    { id: 'necklace', size: 'One size', quantity: 1 },
    { id: 'bridal-sarees', size: 'M', quantity: 2 },
  ]);
});

test('the wishlist toggles on and off and holds a product once', () => {
  const added = toggleItem([], 'royal-lehenga');
  expect(added).toEqual([{ id: 'royal-lehenga' }]);
  expect(toggleItem(added, 'royal-lehenga')).toEqual([]);
  expect(parseWishlist([...added, ...added, { id: 5 }, { id: 'No Id' }])).toEqual(added);
  expect(parseWishlist([{ id: 'added-later' }])).toEqual([{ id: 'added-later' }]);
});

test.each(DAMAGED)('damaged storage reads as empty: %s', (text) => {
  expect(createSavedValue('key', parseBag, () => createFakeStorage(text)).get()).toEqual([]);
  expect(createSavedValue('key', parseWishlist, () => createFakeStorage(text)).get()).toEqual([]);
});

test('a saved list can be read again and tells its listeners', () => {
  const storage = createFakeStorage();
  const list = createSavedValue('key', parseBag, () => storage);
  const listener = vi.fn();
  const unsubscribe = list.subscribe(listener);
  expect(list.save([small])).toBe(true);
  unsubscribe();
  list.save([small, medium]);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(createSavedValue('key', parseBag, () => storage).get()).toEqual([small, medium]);
});

test('reading twice gives the same array, so React does not render forever', () => {
  const list = createSavedValue('key', parseBag, () => createFakeStorage(JSON.stringify([small])));
  expect(list.get()).toBe(list.get());
});

test('blocked storage reports a failed save instead of an error', () => {
  const list = createSavedValue('key', parseBag, () => {
    throw new Error('storage is blocked');
  });
  expect(list.get()).toEqual([]);
  expect(list.save([small])).toBe(false);
});
