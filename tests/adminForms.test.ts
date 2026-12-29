import { expect, test } from 'vitest';
import {
  type ProductValues,
  checkLogin,
  checkProduct,
  checkStock,
  makeProductId,
  readPrice,
  readProductDetails,
  readQuantities,
  readWholeNumber,
} from '../src/admin/forms';
import { MAX_PHOTO_BYTES, checkPhoto, makePhotoPath } from '../src/admin/photos';
import { describeStock } from '../src/admin/wording';
import { SIZES } from '../src/data/products';

const VALUES: ProductValues = {
  department: 'couture',
  type: '',
  photo: '',
  name: 'Silk Saree',
  price: '₹45,000',
  discount: '',
  description: 'Red silk',
  colour: 'Red',
  fabric: '',
  occasion: '',
  newIn: 'on',
  signature: '',
  shown: 'on',
};
const WITH_PHOTO = { hasPhoto: true, problem: undefined };
const WITHOUT_PHOTO = { hasPhoto: false, problem: undefined };

test('the login needs an email and a password', () => {
  expect(Object.keys(checkLogin({ email: 'admin', password: '' }))).toEqual(['email', 'password']);
  expect(checkLogin({ email: 'admin@example.com', password: 'x' })).toEqual({});
});

test('whole numbers can be typed with commas and the rupee sign', () => {
  expect(readWholeNumber('₹1,45,000')).toBe(145000);
  for (const text of ['', '12.5', '-3', '1e3', 'ten']) expect(readWholeNumber(text), text).toBeNull();
});

test('a product needs a name, price, description and colour', () => {
  expect(checkProduct(VALUES, WITH_PHOTO)).toEqual({});
  const empty = { ...VALUES, name: '', price: '0', description: '', colour: '' };
  expect(Object.keys(checkProduct(empty, WITH_PHOTO))).toEqual(['name', 'price', 'description', 'colour']);
});

test('the type is optional and only for couture', () => {
  const lehenga = { ...VALUES, type: 'lehengas' };
  expect(checkProduct(lehenga, WITH_PHOTO)).toEqual({});
  expect(readProductDetails(lehenga, null).type).toBe('lehengas');
  expect(readProductDetails(VALUES, null).type).toBeNull();
  expect(readProductDetails({ ...lehenga, department: 'jewellery' }, null).type).toBeNull();
});

test('only a hidden product can be saved without a photo', () => {
  expect(checkProduct(VALUES, WITHOUT_PHOTO)).toHaveProperty('photo');
  expect(checkProduct({ ...VALUES, shown: '' }, WITHOUT_PHOTO)).toEqual({});
});

test('ticked boxes and typed prices become product details', () => {
  expect(readProductDetails(VALUES, null)).toMatchObject({
    price: 45000,
    newIn: true,
    signature: false,
    hidden: false,
  });
  expect(readProductDetails({ ...VALUES, shown: '' }, null).hidden).toBe(true);
});

test('a discount is optional, and a whole number from 1 to 90', () => {
  const type = (discount: string) => ({ ...VALUES, discount });
  expect(readProductDetails(type(''), null).discount).toBeNull();
  for (const [text, discount] of [['1', 1], ['20', 20], ['20%', 20], ['20 %', 20], ['90', 90]] as const) {
    expect(checkProduct(type(text), WITH_PHOTO), text).toEqual({});
    expect(readProductDetails(type(text), null).discount).toBe(discount);
  }
  for (const text of ['0', '91', '100', '12.5', '-5', 'half', '%', '20%%']) {
    expect(Object.keys(checkProduct(type(text), WITH_PHOTO)), text).toEqual(['discount']);
  }
});

test('a price stays within what the shop can use', () => {
  expect(readPrice('10000000')).toBe(10_000_000);
  for (const text of ['0', '10000001', '', 'free']) expect(readPrice(text), text).toBeNull();
});

test('a new id is safe in a link and never taken', () => {
  expect(makeProductId('  Royal Lehenga & Choli! ', [])).toBe('royal-lehenga-choli');
  expect(makeProductId('Café Gown', [])).toBe('cafe-gown');
  expect(makeProductId('साड़ी', [])).toBe('product');
  expect(makeProductId('Saree', ['saree', 'saree-2'])).toBe('saree-3');
});

test('every size needs a number, and 0 is a number', () => {
  const values = { S: '0', M: '', L: '2.5', XL: '10000', XXL: '3' };
  expect(Object.keys(checkStock(SIZES, values))).toEqual(['M', 'L', 'XL']);
  const counted = { S: '0', M: '1', L: '2', XL: '3', XXL: '4' };
  expect(readQuantities(SIZES, counted)).toEqual({ S: 0, M: 1, L: 2, XL: 3, XXL: 4 });
});

test('one size needs only one number', () => {
  expect(checkStock(['One size'], { 'One size': '' })).toHaveProperty('One size');
  expect(checkStock(['One size'], { 'One size': '0' })).toEqual({});
  expect(readQuantities(['One size'], { 'One size': '12' })).toEqual({ 'One size': 12 });
});

test('a product needs one of the three departments', () => {
  for (const department of ['', 'shoes']) {
    expect(checkProduct({ ...VALUES, department }, WITH_PHOTO), department).toHaveProperty('department');
  }
  const jewellery = { ...VALUES, department: 'jewellery' };
  expect(checkProduct(jewellery, WITH_PHOTO)).toEqual({});
  expect(readProductDetails(jewellery, null).department).toBe('jewellery');
});

test('photos of another type or over the limit are refused', () => {
  expect(checkPhoto({ type: 'image/jpeg', size: MAX_PHOTO_BYTES })).toBeUndefined();
  expect(checkPhoto({ type: 'image/jpeg', size: MAX_PHOTO_BYTES + 1 })).toBeDefined();
  for (const type of ['image/svg+xml', 'image/gif', 'text/html', '']) {
    expect(checkPhoto({ type, size: 1 }), type).toBeDefined();
  }
  expect(makePhotoPath('silk-saree', { type: 'image/png' })).toMatch(/^silk-saree\/[0-9a-f-]{36}\.png$/);
});

test('stock is described in words, and samples are called samples', () => {
  const quantities = { S: 0, M: 1, L: 2, XL: 0, XXL: 4 };
  const none = { S: 0, M: 0, L: 0, XL: 0, XXL: 0 };
  expect(describeStock(null).total).toBe('Not counted yet');
  expect(describeStock({ quantities, isSample: false })).toEqual({ total: '7 pieces', soldOut: 'Sold out: S, XL' });
  expect(describeStock({ quantities, isSample: true }).total).toBe('7 sample pieces');
  expect(describeStock({ quantities: none, isSample: false })).toEqual({ total: 'Sold out', soldOut: '' });
  expect(describeStock({ quantities: { 'One size': 1 }, isSample: false })).toEqual({ total: '1 piece', soldOut: '' });
});
