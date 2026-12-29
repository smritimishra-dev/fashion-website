// What the shop pages show: the products and what is sold out. Nothing from the database is used unchecked.
import { readDepartment } from './departments';
import { type Sale, isPercent, readSaleRow } from './offers';
import {
  PRODUCTS,
  type Product,
  type StockSize,
  getDepartment,
  getSizes,
  isProductId,
  readCoutureType,
} from './products';

export interface ShopCatalogue {
  readonly products: readonly Product[];
  /** Counted, and no piece left. Everything else is shown as normal. */
  readonly soldOut: ReadonlySet<string>;
  /** The sale that was running when the database answered. */
  readonly sale: Sale | null;
  /** False when the database gave no answer. Then a product that is missing here can still exist. */
  readonly isComplete: boolean;
}

/** When no database is connected, there is nothing else that could be missing. */
export function getBuiltInCatalogue(isComplete: boolean): ShopCatalogue {
  return { products: PRODUCTS, soldOut: new Set(), sale: null, isComplete };
}

// Reading the answers of the database

type Row = Readonly<Record<string, unknown>>;

function readRows(answer: unknown): readonly Row[] {
  if (!Array.isArray(answer)) throw new Error('The database did not send a list');
  return answer.filter((row) => typeof row === 'object' && row !== null);
}

function readText(value: unknown): string | null {
  return (typeof value === 'string' && value.trim()) || null;
}

/** The address of a photo in the shop or in the storage of the database. Null for anything else. */
function readPhoto(value: unknown, photoFolder: string): string | null {
  if (typeof value !== 'string') return null;
  if (/^\/assets\/[^/\\?#]+$/.test(value)) return value;
  return /^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/.test(value) ? `${photoFolder}/${value}` : null;
}

/** Null when something is missing that every product needs. */
function readProduct(row: Row, photoFolder: string): Product | null {
  const { id, price } = row;
  const name = readText(row.name);
  const image = readPhoto(row.image, photoFolder);
  const description = readText(row.description);
  const colour = readText(row.colour);
  const department = readDepartment(row.department);
  if (!isProductId(id) || !name || !image || !description || !colour || !department) return null;
  if (typeof price !== 'number' || !Number.isSafeInteger(price) || price <= 0) return null;

  const fabric = readText(row.fabric);
  const occasion = readText(row.occasion);
  const type = department === 'couture' ? readCoutureType(row.type) : null;
  return {
    id,
    name,
    price,
    // A discount that makes no sense is left out, and the product keeps its normal price.
    ...(isPercent(row.discount_percent) && { discount: row.discount_percent }),
    image,
    description,
    colour,
    department,
    ...(fabric && { fabric }),
    ...(occasion && { occasion }),
    ...(type && { type }),
    newIn: row.new_in === true,
    signature: row.signature === true,
  };
}

function getSizeKey(productId: string, size: string): string {
  return `${productId}/${size}`;
}

/** Leaves out broken rows. Fails when no row can be used, because then the answer itself is wrong. */
export function readShopCatalogue(
  productRows: unknown,
  sizeRows: unknown,
  saleRows: unknown,
  photoFolder: string,
): ShopCatalogue {
  const rows = readRows(productRows);
  const products = rows.flatMap((row) => readProduct(row, photoFolder) ?? []);
  if (rows.length > 0 && products.length === 0) throw new Error('The database sent no usable product');

  // Only a clear "false" means sold out.
  const soldOutRows = readRows(sizeRows).filter((row) => row.is_available === false);
  return {
    products,
    soldOut: new Set(soldOutRows.map((row) => getSizeKey(String(row.product_id), String(row.size)))),
    sale: readSaleRow(readRows(saleRows)[0]),
    isComplete: true,
  };
}

// Sold out

export function isSizeSoldOut(catalogue: ShopCatalogue, product: Product, size: StockSize): boolean {
  return catalogue.soldOut.has(getSizeKey(product.id, size));
}

/** True when no size is left. */
export function isSoldOut(catalogue: ShopCatalogue, product: Product): boolean {
  return getSizes(getDepartment(product)).every((size) => isSizeSoldOut(catalogue, product, size));
}

/** The wanted size, or another one when that is sold out. Null when no size is left. */
export function chooseSize(catalogue: ShopCatalogue, product: Product, wanted: StockSize): StockSize | null {
  const available = getSizes(getDepartment(product)).filter((size) => !isSizeSoldOut(catalogue, product, size));
  return available.find((size) => size === wanted) ?? available[0] ?? null;
}

// Bag and wishlist

/** Without the products that are no longer in the shop. While that is not certain, nothing is left out. */
export function getShownItems<Item extends { readonly id: string }>(
  catalogue: ShopCatalogue | null,
  items: readonly Item[],
): readonly Item[] {
  if (!catalogue?.isComplete) return items;
  return items.filter((item) => catalogue.products.some((product) => product.id === item.id));
}

/** For saved designs that only the database knows, while it does not answer. */
export function describeMissing(count: number): string {
  return count === 1
    ? '1 saved piece cannot be shown right now. It stays saved.'
    : `${count} saved pieces cannot be shown right now. They stay saved.`;
}
