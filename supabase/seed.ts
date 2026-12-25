import { makeSampleQuantities } from '../src/admin/sample/sampleStock';
import { getSizes } from '../src/data/catalogue';
import { type Product, getDepartment } from '../src/data/products';

function quote(text: string | undefined): string {
  return text === undefined ? 'null' : `'${text.replaceAll("'", "''")}'`;
}

function makeProductRow(product: Product): string {
  const values = [
    quote(product.id),
    quote(product.name),
    quote(getDepartment(product)),
    quote(product.type),
    product.price,
    quote(product.image),
    quote(product.description),
    quote(product.colour),
    quote(product.fabric),
    quote(product.occasion),
    Boolean(product.newIn),
    Boolean(product.signature),
  ];
  return `  (${values.join(', ')})`;
}

function makeStockRows(product: Product, index: number): string[] {
  const department = getDepartment(product);
  const quantities = makeSampleQuantities(department, index);
  return getSizes(department).map(
    (size) => `  (${quote(product.id)}, ${quote(size)}, ${quantities[size]}, true)`,
  );
}

/**
 * Writes the text of seed.sql. After a change of the catalogue, update the file with
 * "npx vitest run tests/adminDatabase.test.ts -u".
 */
export function makeSeed(products: readonly Product[]): string {
  return `-- Made from src/data/products.ts by seed.ts. Do not edit it by hand.
-- Running it again adds what is missing and never overwrites a change.

insert into public.products
  (id, name, department, type, price, image, description, colour, fabric, occasion, new_in, signature)
values
${products.map(makeProductRow).join(',\n')}
on conflict (id) do nothing;

-- SAMPLE DATA: these numbers are invented. They are not a real count.
insert into public.stock (product_id, size, quantity, is_sample)
values
${products.flatMap(makeStockRows).join(',\n')}
on conflict (product_id, size) do nothing;
`;
}
