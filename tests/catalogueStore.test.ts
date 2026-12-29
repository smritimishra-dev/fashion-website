import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PRODUCTS } from '../src/data/products';
import type { ShopCatalogue } from '../src/data/shopCatalogue';
import { LONGEST_WAIT_MS, createCatalogueStore } from '../src/store/catalogueStore';

const FROM_DATABASE: ShopCatalogue = {
  products: PRODUCTS.slice(0, 1),
  soldOut: new Set(),
  sale: null,
  isComplete: true,
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

/** A database that answers after some time, or fails with an error. */
function open(answerMs: number, answer: ShopCatalogue | Error = FROM_DATABASE) {
  const load = vi.fn(async () => {
    await new Promise((resolve) => setTimeout(resolve, answerMs));
    if (answer instanceof Error) throw answer;
    return answer;
  });
  const store = createCatalogueStore(load);
  const listener = vi.fn();
  store.subscribe(listener);
  return { store, listener, load };
}

test('the first view waits for the database and then changes only once', async () => {
  const { store, listener, load } = open(300);
  store.subscribe(() => undefined);
  expect(store.get()).toBeNull();
  await vi.advanceTimersByTimeAsync(300);
  expect(store.get()).toBe(FROM_DATABASE);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(store.get()).toBe(FROM_DATABASE);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(load).toHaveBeenCalledTimes(1);
});

test('nobody is asked before the shop is open', () => {
  const load = vi.fn(async () => FROM_DATABASE);
  createCatalogueStore(load);
  expect(load).not.toHaveBeenCalled();
});

test('a failure shows the built-in products at once', async () => {
  const { store } = open(50, new Error('paused'));
  await vi.advanceTimersByTimeAsync(50);
  expect(store.get()).toMatchObject({ products: PRODUCTS, isComplete: false });
});

test('a late answer changes nothing until the visitor opens another page', async () => {
  const { store, listener } = open(5000);
  await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS - 1);
  expect(store.get()).toBeNull();
  await vi.advanceTimersByTimeAsync(1);
  const builtIn = store.get();
  expect(builtIn).toMatchObject({ products: PRODUCTS, isComplete: false });
  store.showLateAnswer();
  expect(store.get()).toBe(builtIn);

  await vi.advanceTimersByTimeAsync(5000);
  expect(store.get()).toBe(builtIn);
  expect(listener).toHaveBeenCalledTimes(1);
  store.showLateAnswer();
  expect(store.get()).toBe(FROM_DATABASE);
});

test('the bag takes a late answer at once', async () => {
  const { store } = open(5000);
  await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS);
  const end = store.showLateAnswerAtOnce();
  await vi.advanceTimersByTimeAsync(5000);
  expect(store.get()).toBe(FROM_DATABASE);
  end();

  const other = open(5000);
  await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS);
  other.store.showLateAnswerAtOnce()();
  await vi.advanceTimersByTimeAsync(5000);
  expect(other.store.get()?.isComplete).toBe(false);
});

test('a late failure keeps the built-in products', async () => {
  const { store, listener } = open(5000, new Error('no connection'));
  await vi.advanceTimersByTimeAsync(10_000);
  expect(store.get()?.products).toBe(PRODUCTS);
  expect(listener).toHaveBeenCalledTimes(1);
});

test('without a connected database the built-in products are there at once', () => {
  expect(createCatalogueStore(null).get()).toMatchObject({ products: PRODUCTS, isComplete: true });
});
