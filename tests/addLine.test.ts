import { expect, test } from 'vitest';
import { addLine } from '../src/store/addLine';
import type { BagLine } from '../src/store/bagLine';

const suitM: BagLine = { id: 'palazzo-suit', size: 'M', quantity: 1 };
const suitL: BagLine = { id: 'palazzo-suit', size: 'L', quantity: 1 };
const sareeM: BagLine = { id: 'bridal-sarees', size: 'M', quantity: 2 };

test('a product goes into an empty bag', () => {
  expect(addLine([], suitM)).toEqual([suitM]);
});

test('the same product in the same size becomes one line', () => {
  expect(addLine([suitM], { ...suitM, quantity: 2 })).toEqual([{ ...suitM, quantity: 3 }]);
});

test('another size becomes a new line', () => {
  expect(addLine([suitM], suitL)).toEqual([suitM, suitL]);
});

test('other lines and their order stay the same', () => {
  expect(addLine([suitM, sareeM, suitL], sareeM)).toEqual([suitM, { ...sareeM, quantity: 4 }, suitL]);
});

test('a line stops at 99 pieces', () => {
  expect(addLine([{ ...suitM, quantity: 98 }], { ...suitM, quantity: 5 })).toEqual([{ ...suitM, quantity: 99 }]);
});

test('the old bag is not changed', () => {
  const oldLine = { ...suitM };
  const oldBag = [oldLine];
  addLine(oldBag, suitM);
  expect(oldBag).toEqual([suitM]);
  expect(oldLine.quantity).toBe(1);
});
