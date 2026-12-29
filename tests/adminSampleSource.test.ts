import { expect, test } from 'vitest';
import { createSampleSource } from '../src/admin/sample/sampleSource';
import { SourceError } from '../src/admin/source';
import { PRODUCTS } from '../src/data/products';

const COUNT = { S: 1, M: 1, L: 1, XL: 1, XXL: 1 };
const SALE = { name: 'Festive Sale', percent: 20, departments: ['couture'] as const, startsAt: null, endsAt: null };

async function openAs(email: string, mode: string | null = null) {
  const source = createSampleSource(mode, 0);
  await source.signIn(email, 'sample');
  return source;
}

test('a wrong login is refused', async () => {
  const source = createSampleSource(null, 0);
  await expect(source.signIn('admin@example.com', 'wrong')).rejects.toEqual(new SourceError('wrong-login'));
  expect(await source.getSession()).toBeNull();
});

test('without a login or without admin rights nothing can be read or changed', async () => {
  const loggedOut = await openAs('admin@example.com');
  await loggedOut.signOut();
  const visitor = await openAs('visitor@example.com');

  for (const [source, reason] of [[loggedOut, 'signed-out'], [visitor, 'not-allowed']] as const) {
    const { id, ...details } = { ...(await (await openAs('admin@example.com')).listProducts())[0]! };
    const attempts = [
      source.listProducts(),
      source.getProduct(id),
      source.addProduct({ ...details, id: 'new-product' }),
      source.saveProduct(id, details),
      source.saveStock(id, COUNT),
      source.setHidden(id, true),
      source.deleteProduct(id),
      source.getSale(),
      source.saveSale(SALE),
      source.endSale(),
      source.uploadPhoto(id, new File(['x'], 'x.png', { type: 'image/png' })),
    ];
    for (const result of await Promise.allSettled(attempts)) {
      expect(result).toMatchObject({ status: 'rejected', reason: { reason } });
    }
  }
});

test('an admin adds, hides and counts a product', async () => {
  const source = await openAs('admin@example.com');
  const { id: firstId, stock: _, ...details } = (await source.listProducts())[0]!;

  await source.addProduct({ ...details, id: 'new-product' });
  expect(await source.getProduct('new-product')).toMatchObject({ stock: null });
  await expect(source.addProduct({ ...details, id: firstId })).rejects.toEqual(new SourceError('id-taken'));

  await source.saveProduct('new-product', { ...details, hidden: true });
  await source.saveStock('new-product', COUNT);
  expect(await source.getProduct('new-product')).toMatchObject({
    hidden: true,
    stock: { quantities: COUNT, isSample: false },
  });
  expect(await source.listProducts()).toHaveLength(PRODUCTS.length + 1);
});

test('only a removed product can be deleted for good', async () => {
  const source = await openAs('admin@example.com');
  const { id } = (await source.listProducts())[0]!;
  await expect(source.deleteProduct(id)).rejects.toEqual(new SourceError('not-hidden'));
  await source.setHidden(id, true);
  expect(await source.getProduct(id)).toMatchObject({ hidden: true });
  await source.setHidden(id, false);
  await expect(source.deleteProduct(id)).rejects.toEqual(new SourceError('not-hidden'));

  await source.setHidden(id, true);
  await source.deleteProduct(id);
  expect(await source.getProduct(id)).toBeNull();
  expect(await source.listProducts()).toHaveLength(PRODUCTS.length - 1);
  await expect(source.deleteProduct(id)).rejects.toEqual(new SourceError('not-hidden'));
});

test('an admin starts, changes and ends the sale', async () => {
  const source = await openAs('admin@example.com');
  expect(await source.getSale()).toBeNull();
  await source.saveSale(SALE);
  const started = await source.getSale();
  expect(started).toMatchObject({ name: 'Festive Sale', percent: 20 });
  expect(Math.abs(Number(started?.startsAt) - Date.now())).toBeLessThan(5000);

  await source.saveSale({ ...started!, percent: 30 });
  expect(await source.getSale()).toEqual({ ...started, percent: 30 });
  await source.endSale();
  expect(await source.getSale()).toBeNull();
});

test('sizes that do not fit the department are refused', async () => {
  const source = await openAs('admin@example.com');
  const { id: coutureId, stock: _, ...first } = (await source.listProducts())[0]!;
  const details = { ...first, type: null };
  const wrongSizes = new SourceError('wrong-sizes');
  await expect(source.saveStock(coutureId, { 'One size': 1 })).rejects.toEqual(wrongSizes);
  await expect(source.saveProduct(coutureId, { ...details, department: 'jewellery' })).rejects.toEqual(wrongSizes);

  // Without stock every department is possible, with one size only the two that share it.
  await source.addProduct({ ...details, id: 'necklace' });
  await source.saveProduct('necklace', { ...details, department: 'jewellery' });
  await expect(source.saveStock('necklace', COUNT)).rejects.toEqual(wrongSizes);
  await source.saveStock('necklace', { 'One size': 3 });
  await source.saveProduct('necklace', { ...details, department: 'accessories' });
  await expect(source.saveProduct('necklace', details)).rejects.toEqual(wrongSizes);
  expect(await source.getProduct('necklace')).toMatchObject({
    department: 'accessories',
    stock: { quantities: { 'One size': 3 } },
  });
});

test('only couture can have a type', async () => {
  const source = await openAs('admin@example.com');
  const { stock: _, ...details } = (await source.listProducts())[0]!;
  expect(details.type).toBe('anarkalis');
  const necklace = { ...details, id: 'necklace', department: 'jewellery' as const };
  await expect(source.addProduct(necklace)).rejects.toEqual(new SourceError('unavailable'));
  await source.addProduct({ ...necklace, type: null });
  await expect(source.saveProduct('necklace', necklace)).rejects.toEqual(new SourceError('unavailable'));
});

test('the first stock numbers are marked as samples', async () => {
  const products = await (await openAs('admin@example.com')).listProducts();
  expect(products.every((product) => product.stock?.isSample)).toBe(true);
});
