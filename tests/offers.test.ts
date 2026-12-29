import { describe, expect, test } from 'vitest';
import {
  LARGEST_PERCENT,
  type Sale,
  getOffer,
  getReducedProducts,
  getRunningSale,
  getSaleState,
  getSaleToAnnounce,
  isPercent,
  readSaleRow,
} from '../src/data/offers';

const START = Date.parse('2026-12-31T18:30:00Z');
const END = Date.parse('2027-01-05T18:30:00Z');
const SALE: Sale = { name: 'Festive Sale', percent: 20, departments: ['couture'], startsAt: START, endsAt: END };
const LEHENGA = { price: 45000 };

describe('the price rule', () => {
  test('without a discount and without a sale the price stays', () => {
    expect(getOffer(LEHENGA, null)).toEqual({ price: 45000, reduction: null });
    expect(getOffer({ ...LEHENGA, discount: null }, null)).toEqual({ price: 45000, reduction: null });
  });

  test('a discount or a sale reduces the price and keeps the old one', () => {
    const own = { oldPrice: 45000, percent: 20, isFromSale: false };
    expect(getOffer({ ...LEHENGA, discount: 20 }, null)).toEqual({ price: 36000, reduction: own });
    expect(getOffer(LEHENGA, SALE)).toEqual({ price: 36000, reduction: { ...own, isFromSale: true } });
  });

  test('the bigger one counts, and they never add up', () => {
    const own = (discount: number) => getOffer({ ...LEHENGA, discount }, SALE);
    expect(own(30)).toMatchObject({ price: 31500, reduction: { percent: 30, isFromSale: false } });
    expect(own(10)).toMatchObject({ price: 36000, reduction: { percent: 20, isFromSale: true } });
    expect(own(20)).toMatchObject({ price: 36000, reduction: { percent: 20, isFromSale: false } });
  });

  test('a sale only counts in its departments, and no department means couture', () => {
    expect(getOffer({ ...LEHENGA, department: 'accessories' }, SALE).reduction).toBeNull();
    expect(getOffer({ ...LEHENGA, department: 'accessories', discount: 5 }, SALE).price).toBe(42750);
    expect(getOffer({ ...LEHENGA, department: 'couture' }, SALE).price).toBe(36000);
  });

  test.each([
    [999, 10, 899], // 899.1
    [995, 10, 896], // 895.5
    [150, 33, 101], // 100.5
    [50, 1, 50], // 49.5 rounds back to the old price
    [1, 90, 1], // never free
    [4, 90, 1], // 0.4
    [10_000_000, 90, 1_000_000],
  ])('%i rupees with %i%% off are %i', (price, discount, expected) => {
    expect(getOffer({ price, discount }, null).price).toBe(expected);
  });

  test('a price that stays the same after rounding is not called reduced', () => {
    expect(getOffer({ price: 50, discount: 1 }, null).reduction).toBeNull();
    expect(getOffer({ price: 1, discount: 90 }, SALE).reduction).toBeNull();
  });

  test('every result is a whole price between 1 and the old one', () => {
    for (let price = 1; price < 2000; price += 7) {
      for (let discount = 1; discount <= LARGEST_PERCENT; discount += 1) {
        const offer = getOffer({ price, discount }, null);
        expect(Number.isInteger(offer.price) && offer.price >= 1 && offer.price <= price).toBe(true);
      }
    }
  });
});

test('the sale page has every reduced piece and nothing else', () => {
  const products = [
    { id: 'lehenga', price: 45000 },
    { id: 'bag', price: 4000, department: 'accessories' as const },
    { id: 'reduced-bag', price: 4000, department: 'accessories' as const, discount: 10 },
  ];
  const getIds = (sale: Sale | null) => getReducedProducts(products, sale).map(({ id }) => id);
  expect(getIds(null)).toEqual(['reduced-bag']);
  expect(getIds(SALE)).toEqual(['lehenga', 'reduced-bag']);
});

test('a sale without any product is not announced', () => {
  expect(getSaleToAnnounce([LEHENGA], SALE)).toBe(SALE);
  expect(getSaleToAnnounce([{ ...LEHENGA, department: 'jewellery' }], SALE)).toBeNull();
  expect(getSaleToAnnounce([LEHENGA], null)).toBeNull();
});

test('only whole numbers from 1 to 90 are a percent', () => {
  expect([1, 20, 90].every(isPercent)).toBe(true);
  for (const value of [0, 91, -5, 12.5, '20', null, undefined, Number.NaN]) expect(isPercent(value), String(value)).toBe(false);
});

describe('the time of a sale', () => {
  test('it runs from its first moment until just before its end', () => {
    expect(getSaleState(SALE, START - 1)).toBe('planned');
    expect(getSaleState(SALE, START)).toBe('running');
    expect(getSaleState(SALE, END - 1)).toBe('running');
    expect(getSaleState(SALE, END)).toBe('ended');
  });

  test('without an end it runs on', () => {
    expect(getSaleState({ ...SALE, endsAt: null }, END * 2)).toBe('running');
  });

  test('only a running sale counts', () => {
    expect(getRunningSale(SALE, START)).toBe(SALE);
    expect(getRunningSale(SALE, START - 1)).toBeNull();
    expect(getRunningSale(SALE, END)).toBeNull();
    expect(getRunningSale(null, START)).toBeNull();
  });
});

describe('the sale in the database', () => {
  const ROW = {
    name: 'Festive Sale',
    percent: 20,
    departments: ['couture'],
    starts_at: '2027-01-01T00:00:00+05:30',
    ends_at: '2027-01-05T18:30:00.000000+00:00',
  };

  test('a row becomes a sale, whatever time zone the database uses', () => {
    expect(readSaleRow(ROW)).toEqual(SALE);
    expect(readSaleRow({ ...ROW, ends_at: null })).toEqual({ ...SALE, endsAt: null });
  });

  test('departments that the shop does not know are left out', () => {
    expect(readSaleRow({ ...ROW, departments: ['shoes', 'accessories', 'couture', 'couture'] })?.departments).toEqual([
      'couture',
      'accessories',
    ]);
  });

  test.each([
    ['name', ' '],
    ['name', null],
    ['percent', 0],
    ['percent', 100],
    ['percent', '20'],
    ['percent', 12.5],
    ['departments', []],
    ['departments', ['shoes']],
    ['departments', 'couture'],
    ['starts_at', null],
    ['starts_at', 'soon'],
    ['ends_at', 'later'],
    ['ends_at', 5],
    ['ends_at', undefined],
  ])('a row with a broken %s (%s) is no sale', (field, value) => {
    expect(readSaleRow({ ...ROW, [field]: value })).toBeNull();
  });

  test('something else than a row is no sale', () => {
    for (const value of [null, undefined, 5, 'sale', []]) expect(readSaleRow(value)).toBeNull();
  });
});
