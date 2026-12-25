// These tests compare the SQL files with the app. They do not run the SQL.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '../src/admin/photos';
import { ONE_SIZE, fromBuiltIn, getSizes, readProductRow, toDetailsRow } from '../src/data/catalogue';
import { DEPARTMENTS } from '../src/data/departments';
import { COUTURE_TYPES, PRODUCTS, SIZES } from '../src/data/products';
import { makeSeed } from '../supabase/seed';

const readSql = (name: string) =>
  readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const catalogueSql = readSql('migrations/20261225000100_catalogue.sql');
const photosSql = readSql('migrations/20261225000200_product_photos.sql');

test('seed.sql has the current catalogue', async () => {
  await expect(makeSeed(PRODUCTS)).toMatchFileSnapshot('../supabase/seed.sql');
});

test('the checks for the live project expect the right numbers', () => {
  const countRules = (sql: string) => sql.match(/^create policy/gm)?.length;
  expect(readSql('checks/1_catalogue.sql')).toContain(`schemaname = 'public'), '${countRules(catalogueSql)}')`);
  expect(readSql('checks/2_product_photos.sql')).toContain(`product photos'), '${countRules(photosSql)}')`);
  expect(readSql('checks/2_product_photos.sql')).toContain(`'${MAX_PHOTO_BYTES}'`);

  const seedCheck = readSql('checks/3_seed.sql');
  const products = PRODUCTS.map((product) => fromBuiltIn(product, null));
  const stockRows = products.flatMap((product) => getSizes(product.department));
  expect(seedCheck).toContain(`from public.products), '${products.length}')`);
  expect(seedCheck).toContain(`where type is null), '${products.filter((product) => !product.type).length}')`);
  expect(seedCheck).toContain(`where is_sample), '${stockRows.length}')`);
});

test('every table has row level security', () => {
  const tables = [...catalogueSql.matchAll(/create table (public\.\w+)/g)].map((match) => match[1]);
  expect(tables).toEqual(['public.products', 'public.stock', 'public.admins']);
  for (const table of tables) expect(catalogueSql).toContain(`alter table ${table} enable row level security;`);
});

const quoteAll = (texts: readonly string[]) => texts.map((text) => `'${text}'`).join(', ');

test('the database and the app have the same departments, types, sizes and photo limits', () => {
  expect(catalogueSql).toContain(`department in (${quoteAll(DEPARTMENTS)})`);
  expect(catalogueSql).toContain(`type in (${quoteAll(COUTURE_TYPES)})`);
  expect(catalogueSql).toContain("check (type is null or department = 'couture')");
  expect(catalogueSql).toContain(`size in (${quoteAll([...SIZES, ONE_SIZE])})`);
  expect(photosSql).toContain(`${MAX_PHOTO_BYTES}, array[${quoteAll(PHOTO_TYPES)}]`);
});

test('the database ties the sizes of the stock to the department', () => {
  expect(catalogueSql).toContain("case when department = 'couture' then 'S to XXL' else 'One size' end");
  expect(catalogueSql).toContain("case when size = 'One size' then 'One size' else 'S to XXL' end");
  expect(catalogueSql).toContain('foreign key (product_id, sizing) references public.products (id, sizing)');
  expect(DEPARTMENTS.filter((department) => getSizes(department).includes(ONE_SIZE))).toEqual([
    'jewellery',
    'accessories',
  ]);
});

test('visitors learn yes or no about a size, never the number', () => {
  const [, availability = ''] = catalogueSql.split('create function public.get_availability()');
  expect(availability).toContain('returns table (product_id text, size text, is_available boolean)');
  expect(availability).toContain('where not product.hidden and not stock.is_sample;');
  // Row access is not enough: anon must not get any right on the table itself.
  expect(catalogueSql).not.toMatch(/on public\.stock to [^;]*anon/);
});

const ROW = {
  id: 'silk-saree',
  name: 'Silk Saree',
  department: 'couture' as const,
  type: 'sarees' as const,
  price: 45000,
  image: null,
  description: 'Red silk',
  colour: 'Red',
  fabric: 'Silk',
  occasion: null,
  new_in: true,
  signature: false,
  hidden: true,
};
const STOCK_ROWS = SIZES.map((size, index) => ({ size, quantity: index, is_sample: false }));

test('a row becomes a product and the same row again', () => {
  const product = readProductRow({ ...ROW, stock: STOCK_ROWS });
  expect(product).toMatchObject({ occasion: '', newIn: true, hidden: true });
  expect(product.stock).toEqual({ quantities: { S: 0, M: 1, L: 2, XL: 3, XXL: 4 }, isSample: false });
  expect({ id: product.id, ...toDetailsRow(product) }).toEqual(ROW);
});

test('an incomplete count is not shown as sold out', () => {
  expect(readProductRow({ ...ROW, stock: [] }).stock).toBeNull();
  expect(readProductRow({ ...ROW, stock: STOCK_ROWS.slice(1) }).stock).toBeNull();
});

test('admins may write every column that the app sends', () => {
  const columns = Object.keys(toDetailsRow(readProductRow({ ...ROW, stock: [] }))).sort();
  const readGrant = (command: string) =>
    new RegExp(`grant ${command}\\s+\\(([^)]+)\\)\\s+on public\\.products`).exec(catalogueSql)?.[1]?.split(', ').sort();
  expect(readGrant('update')).toEqual(columns);
  expect(readGrant('insert')).toEqual([...columns, 'id'].sort());
});

test('jewellery and accessories have one number', () => {
  const stock = [{ size: ONE_SIZE, quantity: 2, is_sample: false }];
  for (const department of ['jewellery', 'accessories'] as const) {
    expect(readProductRow({ ...ROW, department, stock }).stock?.quantities).toEqual({ 'One size': 2 });
  }
  expect(readProductRow({ ...ROW, stock }).stock).toBeNull();
});
