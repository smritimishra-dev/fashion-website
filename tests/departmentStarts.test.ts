import { describe, expect, it } from 'vitest';
import { getStartPhotos, hasPictureStart } from '../src/data/departmentStarts';
import type { Department } from '../src/data/departments';
import { PRODUCTS, type Product } from '../src/data/products';

function createProduct(id: string, department: Department): Product {
  const image = `https://example.com/${id}.webp`;
  return { id, name: id, price: 1000, image, description: id, colour: 'Gold', department };
}

const BAGS = ['small-clutch', 'silver-filigree-bag', 'golden-tassel-bag', 'round-potli', 'moonlit-wave-bag'].map((id) =>
  createProduct(id, 'accessories'),
);

function getIds(products: readonly Product[], department: Department): string[] {
  return getStartPhotos(products, department).map(({ product }) => product.id);
}

describe('photos at the start of a department', () => {
  it('uses the three large photos in their order', () => {
    expect(getIds([...PRODUCTS, ...BAGS], 'accessories')).toEqual([
      'golden-tassel-bag',
      'moonlit-wave-bag',
      'silver-filigree-bag',
    ]);
  });

  it('keeps the chosen part of each photo in view', () => {
    const positions = getStartPhotos(BAGS, 'accessories').map(({ position }) => position);
    expect(new Set(positions).size).toBe(3);
  });

  it('fills the place of a missing bag with another accessory', () => {
    const products = [...PRODUCTS, ...BAGS.filter(({ id }) => id !== 'moonlit-wave-bag')];
    expect(getIds(products, 'accessories')).toEqual(['golden-tassel-bag', 'silver-filigree-bag', 'small-clutch']);
    expect(getStartPhotos(products, 'accessories')[2]?.position).toBe('50% 50%');
  });

  it('works with fewer than three accessories', () => {
    expect(getIds(BAGS.slice(0, 1), 'accessories')).toEqual(['small-clutch']);
  });

  it('is empty without accessories', () => {
    expect(getIds(PRODUCTS, 'accessories')).toEqual([]);
  });

  it('is empty for a department without a list of its own', () => {
    expect(getIds([createProduct('gold-ring', 'jewellery')], 'jewellery')).toEqual([]);
  });
});

describe('pages that start with a picture', () => {
  it('is always so on Home', () => {
    expect(hasPictureStart('/', null)).toBe(true);
    expect(hasPictureStart('/', PRODUCTS)).toBe(true);
  });

  it('is so on Accessories only when there are accessories', () => {
    expect(hasPictureStart('/accessories', BAGS)).toBe(true);
    expect(hasPictureStart('/accessories', PRODUCTS)).toBe(false);
    expect(hasPictureStart('/accessories', null)).toBe(false);
  });

  it('accepts the same addresses as the router', () => {
    expect(hasPictureStart('/Accessories/', BAGS)).toBe(true);
    expect(hasPictureStart('/accessories/bags', BAGS)).toBe(false);
  });

  it.each(['/couture', '/jewellery', '/new-in', '/products/golden-tassel-bag'])('is not so on %s', (path) => {
    expect(hasPictureStart(path, [...PRODUCTS, ...BAGS, createProduct('gold-ring', 'jewellery')])).toBe(false);
  });
});
