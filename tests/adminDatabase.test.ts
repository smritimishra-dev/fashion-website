// These tests compare the SQL files with the app. They do not run the SQL.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '../src/admin/photos';
import { fromBuiltIn, readProductRow, toDetailsRow } from '../src/data/catalogue';
import { DEPARTMENTS } from '../src/data/departments';
import { LARGEST_PERCENT, SMALLEST_PERCENT } from '../src/data/offers';
import { COUTURE_TYPES, ONE_SIZE, PRODUCTS, SIZES, getSizes } from '../src/data/products';
import { makeSeed } from '../supabase/seed';

const readSql = (name: string) =>
  readFileSync(new URL(`../supabase/${name}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const catalogueSql = readSql('migrations/20261225000100_catalogue.sql');
const photosSql = readSql('migrations/20261225000200_product_photos.sql');
const offersSql = readSql('migrations/20261229000100_discount_sale_delete.sql');

test('seed.sql has the current catalogue', async () => {
  await expect(makeSeed(PRODUCTS)).toMatchFileSnapshot('../supabase/seed.sql');
});

test('the checks for the live project expect the right numbers', () => {
  const countRules = (sql: string) => sql.match(/^create policy/gm)?.length;
  expect(readSql('checks/1_catalogue.sql')).toContain(`schemaname = 'public'), '${countRules(catalogueSql)}')`);
  expect(readSql('checks/2_product_photos.sql')).toContain(`product photos'), '${countRules(photosSql)}')`);
  expect(readSql('checks/2_product_photos.sql')).toContain(`'${MAX_PHOTO_BYTES}'`);
  const allRules = Number(countRules(catalogueSql)) + Number(countRules(offersSql));
  expect(readSql('checks/5_discount_sale_delete.sql')).toContain(`schemaname = 'public'), '${allRules}')`);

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
  expect(offersSql.match(/create table public\.\w+/g)).toEqual(['create table public.sale']);
  expect(offersSql).toContain('alter table public.sale enable row level security;');
});

const withoutComments = (sql: string) => sql.replaceAll(/^--.*\n/gm, '').trim();

test('the file for discounts and the sale works completely or not at all', () => {
  const sql = withoutComments(offersSql);
  expect(sql.startsWith('begin;')).toBe(true);
  expect(sql.endsWith('commit;')).toBe(true);
  expect(sql.match(/\b(begin|commit|rollback);/g)).toEqual(['begin;', 'commit;']);
});

test('the database and the app have the same limits for discounts and the sale', () => {
  const limits = `between ${SMALLEST_PERCENT} and ${LARGEST_PERCENT})`;
  expect(offersSql).toContain(`check (discount_percent ${limits}`);
  expect(offersSql).toContain(`check (percent ${limits}`);
  expect(offersSql).toContain(`departments <@ array[${quoteAll(DEPARTMENTS)}]`);
});

test('visitors read only a sale that is running now, and only admins write', () => {
  const rules = [...offersSql.matchAll(/^create policy "([^"]+)"[^;]+;/gm)].map(([rule]) => rule);
  const isRunning = 'starts_at <= now() and (ends_at is null or ends_at > now())';
  const [forVisitors, ...others] = rules;
  expect(forVisitors).toContain(`for select to anon\n  using (${isRunning});`);
  expect(others.length).toBeGreaterThan(0);
  for (const rule of others) {
    expect(rule).toContain('to authenticated');
    expect(rule).toContain('(select private.is_admin())');
  }
  expect(offersSql).not.toMatch(/^grant (?!select)[^;]* to [^;]*anon/gm);
});

test('the sale is saved with the names that the database knows', () => {
  const [, names = ''] = /create function public\.save_sale\(([^)]+)\)/.exec(offersSql) ?? [];
  const source = readFileSync(new URL('../src/admin/supabaseSource.ts', import.meta.url), 'utf8');
  const parameters = [...names.matchAll(/(sale_\w+) /g)].map(([, name]) => name);
  expect(parameters).toEqual([...source.matchAll(/(sale_\w+): /g)].map(([, name]) => name));
});

test('only a hidden product can be deleted, and its stock goes with it', () => {
  expect(offersSql).toContain('for delete to authenticated\n  using (hidden and (select private.is_admin()));');
  const rule = 'foreign key (product_id, sizing) references public.products (id, sizing)';
  expect(offersSql).toContain(`${rule}\n    on delete cascade;`);
  expect(offersSql).not.toMatch(/grant delete on public\.stock/);
});

test('the way back in the README removes everything that the file adds', () => {
  const [, afterTitle = ''] = readSql('README.md').split('### Undoing it');
  const undo = /```sql\n([^`]+)```/.exec(afterTitle)?.[1] ?? '';
  expect(undo.trim().startsWith('begin;') && undo.trim().endsWith('commit;')).toBe(true);
  expect(undo).toContain('drop function public.save_sale(text, integer, text[], timestamptz, timestamptz);');
  expect(undo).toContain('drop table public.sale;');
  expect(undo).toContain('drop policy "Admins delete hidden products" on public.products;');
  expect(undo).toContain('revoke delete on public.products from authenticated;');
  expect(undo).toContain('drop column discount_percent;');
  // The rule for sizes comes back exactly as it was.
  const oldRule = /constraint size_fits_department foreign key [^\n]+/.exec(catalogueSql)?.[0];
  expect(undo).toContain(`add ${oldRule};`);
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
  discount_percent: 20,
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
  expect(product).toMatchObject({ discount: 20, occasion: '', newIn: true, hidden: true });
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
    [catalogueSql, offersSql]
      .flatMap((sql) => new RegExp(`grant ${command}\\s+\\(([^)]+)\\)\\s+on public\\.products`).exec(sql)?.[1]?.split(', ') ?? [])
      .sort();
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
