import { describe, expect, test } from 'vitest';
import { type SaleValues, checkSale, readSale } from '../src/admin/forms';
import { describeNewPrice, describeSale } from '../src/admin/wording';
import { fromBuiltIn } from '../src/data/catalogue';
import { formatIndianTime, readIndianInput, toIndianInput } from '../src/data/indianTime';
import { type Sale, describeSaleScope } from '../src/data/offers';
import { PRODUCTS } from '../src/data/products';

const NOW = Date.parse('2026-12-29T10:00:00+05:30');
const DAY = 24 * 60 * 60 * 1000;
/** Newer browsers and Node put a narrow space before AM and PM. */
const plain = (text: string) => text.replaceAll('\u202f', ' ');

describe('Indian time', () => {
  test('a typed time is Indian time, in every time zone', () => {
    expect(readIndianInput('2027-01-01T00:00')).toBe(Date.parse('2026-12-31T18:30:00Z'));
    expect(toIndianInput(Date.parse('2026-12-31T18:30:00Z'))).toBe('2027-01-01T00:00');
    expect(plain(formatIndianTime(Date.parse('2026-12-31T18:30:00Z')))).toBe('1 January 2027, 12:00 AM');
    expect(plain(formatIndianTime(Date.parse('2026-12-31T18:29:59Z')))).toBe('31 December 2026, 11:59 PM');
  });

  test('a time without a real day is refused', () => {
    expect(readIndianInput('2028-02-29T10:00')).not.toBeNull();
    for (const text of ['', '2027-02-29T10:00', '2027-02-31T10:00', '2027-13-01T10:00', '2027-01-01', '2027-01-01T25:00', 'soon']) {
      expect(readIndianInput(text), text).toBeNull();
    }
  });
});

const VALUES: SaleValues = {
  name: 'Festive Sale',
  percent: '20',
  couture: 'on',
  jewellery: '',
  accessories: 'on',
  startsAt: '',
  endsAt: '',
};

describe('the form of the sale', () => {
  test('without dates it starts now and has no end', () => {
    expect(checkSale(VALUES, NOW)).toEqual({});
    expect(readSale(VALUES)).toEqual({
      name: 'Festive Sale',
      percent: 20,
      departments: ['couture', 'accessories'],
      startsAt: null,
      endsAt: null,
    });
  });

  test('it needs a name, a percent and a department', () => {
    const empty = { ...VALUES, name: '', percent: '', couture: '', accessories: '' };
    expect(Object.keys(checkSale(empty, NOW))).toEqual(['name', 'percent', 'couture']);
    for (const percent of ['0', '91', '12.5', 'half']) {
      expect(checkSale({ ...VALUES, percent }, NOW), percent).toHaveProperty('percent');
    }
    expect(checkSale({ ...VALUES, name: 'x'.repeat(40) }, NOW)).toEqual({});
    expect(checkSale({ ...VALUES, name: 'x'.repeat(41) }, NOW)).toHaveProperty('name');
  });

  test('the end is after the start and not over', () => {
    const check = (startsAt: string, endsAt: string) => Object.keys(checkSale({ ...VALUES, startsAt, endsAt }, NOW));
    expect(check('', '2026-12-29T10:01')).toEqual([]);
    expect(check('', '2026-12-29T10:00')).toEqual(['endsAt']);
    expect(check('2027-01-01T10:00', '2027-01-01T10:01')).toEqual([]);
    expect(check('2027-01-01T10:00', '2027-01-01T10:00')).toEqual(['endsAt']);
    // A running sale keeps its start in the past.
    expect(check('2026-12-01T10:00', '')).toEqual([]);
  });

  test('half a date is not taken for an empty one', () => {
    expect(Object.keys(checkSale(VALUES, NOW, { startsAt: false, endsAt: true }))).toEqual(['endsAt']);
    expect(Object.keys(checkSale(VALUES, NOW, { startsAt: true, endsAt: false }))).toEqual(['startsAt']);
    expect(checkSale({ ...VALUES, endsAt: 'tomorrow' }, NOW)).toHaveProperty('endsAt');
  });
});

describe('the sentence about the sale', () => {
  const products = PRODUCTS.slice(0, 3).map((product) => fromBuiltIn(product, null));
  const sale: Sale = {
    name: 'Festive Sale',
    percent: 20,
    departments: ['couture', 'jewellery', 'accessories'],
    startsAt: NOW - DAY,
    endsAt: NOW + DAY,
  };
  const describeNow = (changes: Partial<Sale>, list = products) => plain(describeSale({ ...sale, ...changes }, list, NOW));

  test('says what runs, for how many products and until when', () => {
    expect(describeSale(null, products, NOW)).toBe('No sale is running. The shop shows its normal prices.');
    expect(describeNow({})).toBe('Festive Sale is running now: 20% off 3 products, until 30 December 2026, 10:00 AM.');
    expect(describeNow({ departments: ['couture'], endsAt: null })).toBe(
      'Festive Sale is running now: 20% off 3 products in Couture, until you end it.',
    );
  });

  test('says when a sale has not started or is over', () => {
    expect(describeNow({ startsAt: NOW + DAY, endsAt: null })).toBe(
      'Festive Sale starts on 30 December 2026, 10:00 AM: 20% off 3 products, until you end it.',
    );
    expect(describeNow({ endsAt: NOW })).toBe(
      'Festive Sale ended on 29 December 2026, 10:00 AM. The shop shows its normal prices again.',
    );
  });

  test('leaves out hidden products and mentions a bigger discount', () => {
    const [first, second, third] = products as [(typeof products)[0], (typeof products)[0], (typeof products)[0]];
    const list = [{ ...first, hidden: true }, { ...second, discount: 30 }, { ...third, discount: 10 }];
    expect(describeNow({}, list)).toContain('20% off 2 products,');
    expect(describeNow({}, list)).toMatch(/1 product keeps its own bigger discount\.$/);
  });

  test('says when there is nothing in the sale', () => {
    expect(describeNow({ departments: ['jewellery'] })).toContain('20% off 0 products in Jewellery');
    expect(describeNow({ departments: ['jewellery'] })).toContain('does not mention it');
  });
});

test('the departments of a sale in words', () => {
  expect(describeSaleScope({ departments: ['accessories', 'couture'] })).toBe('Couture and Accessories');
  expect(describeSaleScope({ departments: ['accessories', 'couture', 'jewellery'] })).toBe('everything');
});

test('the product form shows the new price, and when a sale is bigger', () => {
  const sale: Sale = { name: 'Festive Sale', percent: 30, departments: ['couture'], startsAt: NOW, endsAt: null };
  expect(describeNewPrice({ price: 45000, discount: 20 }, null)).toEqual({ newPrice: 'New price: ₹36,000', saleNote: '' });
  expect(describeNewPrice({ price: 45000, discount: 40 }, sale).saleNote).toBe('');
  expect(describeNewPrice({ price: 45000, discount: 20 }, sale).saleNote).toBe(
    'Festive Sale is bigger with 30% off, so it counts now: ₹31,500',
  );
  expect(describeNewPrice({ price: 45000, discount: null }, sale)).toMatchObject({ newPrice: 'No discount' });
});
