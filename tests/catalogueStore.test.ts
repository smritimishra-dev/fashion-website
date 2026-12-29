import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { Sale } from '../src/data/offers';
import { PRODUCTS } from '../src/data/products';
import type { ShopCatalogue } from '../src/data/shopCatalogue';
import {
  FRESH_FOR_MS,
  LONGEST_WAIT_MS,
  NOT_READING_YET_MS,
  SHORTEST_PAUSE_MS,
  createCatalogueStore,
} from '../src/store/catalogueStore';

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
  store.openPage();
  expect(store.get()).toBe(builtIn);

  await vi.advanceTimersByTimeAsync(5000);
  expect(store.get()).toBe(builtIn);
  expect(listener).toHaveBeenCalledTimes(1);
  store.openPage();
  expect(store.get()).toBe(FROM_DATABASE);
});

test('the bag takes a late answer at once', async () => {
  const { store } = open(5000);
  await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS);
  const end = store.showAnswersAtOnce();
  await vi.advanceTimersByTimeAsync(5000);
  expect(store.get()).toBe(FROM_DATABASE);
  end();

  const other = open(5000);
  await vi.advanceTimersByTimeAsync(LONGEST_WAIT_MS);
  other.store.showAnswersAtOnce()();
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

describe('asking again', () => {
  const makeAnswer = (price: number, sale: Sale | null = null): ShopCatalogue => ({
    ...FROM_DATABASE,
    products: [{ ...PRODUCTS[0]!, price }],
    sale,
  });
  const makeSale = (endsAt: number | null): Sale => ({
    name: 'Festive Sale',
    percent: 20,
    departments: ['couture'],
    startsAt: Date.now() - 1000,
    endsAt,
  });

  /** A database whose answer and speed can change between two requests. */
  async function openShop(first: ShopCatalogue) {
    const database = { answer: first as ShopCatalogue | Error, answerMs: 100 };
    const load = vi.fn(async () => {
      const { answer, answerMs } = database;
      await new Promise((resolve) => setTimeout(resolve, answerMs));
      if (answer instanceof Error) throw answer;
      return answer;
    });
    const store = createCatalogueStore(load);
    store.subscribe(() => undefined);
    await vi.advanceTimersByTimeAsync(100);
    return { store, load, database, getPrice: () => store.get()?.products[0]?.price };
  }

  test('a new page asks again only when the answer is older than a minute', async () => {
    const { store, load } = await openShop(makeAnswer(100));
    await vi.advanceTimersByTimeAsync(FRESH_FOR_MS - 200);
    store.openPage();
    expect(load).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(200);
    store.openPage();
    store.openPage();
    expect(load).toHaveBeenCalledTimes(2);
  });

  test('coming back to the tab asks again, and two events ask once', async () => {
    const { store, load } = await openShop(makeAnswer(100));
    await vi.advanceTimersByTimeAsync(SHORTEST_PAUSE_MS);
    store.comeBack();
    store.comeBack();
    expect(load).toHaveBeenCalledTimes(2);
  });

  test('a quick answer is shown before anybody reads, a slow one waits for the next page', async () => {
    const { store, database, getPrice } = await openShop(makeAnswer(100));
    database.answer = makeAnswer(200);
    await vi.advanceTimersByTimeAsync(FRESH_FOR_MS);
    store.openPage();
    expect(getPrice()).toBe(100);
    await vi.advanceTimersByTimeAsync(100);
    expect(getPrice()).toBe(200);

    Object.assign(database, { answer: makeAnswer(300), answerMs: NOT_READING_YET_MS });
    await vi.advanceTimersByTimeAsync(FRESH_FOR_MS);
    store.openPage();
    await vi.advanceTimersByTimeAsync(FRESH_FOR_MS / 2);
    expect(getPrice()).toBe(200);
    store.openPage();
    expect(getPrice()).toBe(300);
  });

  test('without a new page nothing is asked and nothing changes', async () => {
    const { load, getPrice, database } = await openShop(makeAnswer(100));
    database.answer = makeAnswer(200);
    await vi.advanceTimersByTimeAsync(10 * FRESH_FOR_MS);
    expect(getPrice()).toBe(100);
    expect(load).toHaveBeenCalledTimes(1);
  });

  test('when the database does not answer, the last answer stays', async () => {
    const { store, database, getPrice, load } = await openShop(makeAnswer(100));
    database.answer = new Error('paused');
    await vi.advanceTimersByTimeAsync(FRESH_FOR_MS);
    store.openPage();
    await vi.advanceTimersByTimeAsync(100);
    expect(getPrice()).toBe(100);
    expect(store.get()?.isComplete).toBe(true);
    // Not with every page, but again after a minute.
    store.openPage();
    expect(load).toHaveBeenCalledTimes(2);
  });

  test('a slow old answer does not replace a newer one', async () => {
    const { store, database, getPrice } = await openShop(makeAnswer(100));
    Object.assign(database, { answer: makeAnswer(200), answerMs: 30_000 });
    await vi.advanceTimersByTimeAsync(SHORTEST_PAUSE_MS);
    store.comeBack();
    Object.assign(database, { answer: makeAnswer(300), answerMs: 100 });
    await vi.advanceTimersByTimeAsync(SHORTEST_PAUSE_MS);
    store.comeBack();
    await vi.advanceTimersByTimeAsync(40_000);
    store.openPage();
    expect(getPrice()).toBe(300);
  });

  test('the first answer is shown although the visitor left and came back before it', async () => {
    const answers = [100, 20_000].map((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    const store = createCatalogueStore(async () => {
      await answers.shift();
      return FROM_DATABASE;
    });
    store.subscribe(() => undefined);
    vi.setSystemTime(Date.now() + SHORTEST_PAUSE_MS);
    store.comeBack();
    await vi.advanceTimersByTimeAsync(100);
    expect(store.get()).toEqual(FROM_DATABASE);
  });

  test('a sale that is over goes with the next page, also when the database is silent', async () => {
    const { store, database } = await openShop(makeAnswer(100, makeSale(Date.now() + 30_000)));
    database.answer = new Error('paused');
    await vi.advanceTimersByTimeAsync(29_000);
    store.openPage();
    expect(store.get()?.sale).not.toBeNull();
    await vi.advanceTimersByTimeAsync(2000);
    // Somebody is still reading.
    expect(store.get()?.sale).not.toBeNull();
    store.openPage();
    expect(store.get()?.sale).toBeNull();
  });

  test('a sale that is over goes when the visitor comes back', async () => {
    const { store, database } = await openShop(makeAnswer(100, makeSale(Date.now() + 30_000)));
    database.answer = new Error('paused');
    await vi.advanceTimersByTimeAsync(31_000);
    store.comeBack();
    expect(store.get()?.sale).toBeNull();
  });

  test('in the bag a sale ends at its time', async () => {
    const { store } = await openShop(makeAnswer(100, makeSale(Date.now() + 30_000)));
    const end = store.showAnswersAtOnce();
    await vi.advanceTimersByTimeAsync(28_000);
    expect(store.get()?.sale).not.toBeNull();
    await vi.advanceTimersByTimeAsync(3000);
    expect(store.get()?.sale).toBeNull();
    end();
    expect(vi.getTimerCount()).toBe(0);
  });

  test('a sale from the database counts when the clock of the visitor is a little behind', async () => {
    const sale = { ...makeSale(null), startsAt: Date.now() + 3000 };
    const { store } = await openShop(makeAnswer(100, sale));
    store.openPage();
    expect(store.get()?.sale).toEqual(sale);
  });
});
