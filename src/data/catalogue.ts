// The catalogue as the database keeps it: products that can be hidden, and their stock.
import { type Product, SIZES, type Size } from './products';

/** Pieces of each size. */
export type Quantities = Readonly<Record<Size, number>>;

export interface Stock {
  readonly quantities: Quantities;
  /** True for invented numbers that nobody has counted. */
  readonly isSample: boolean;
}

/** What an admin can change. */
export interface ProductDetails {
  readonly name: string;
  /** Whole rupees. */
  readonly price: number;
  /** Only a hidden product can be without a photo. */
  readonly image: string | null;
  readonly description: string;
  readonly colour: string;
  /** Empty when it is not known. */
  readonly fabric: string;
  /** Empty when it is not known. */
  readonly occasion: string;
  readonly newIn: boolean;
  readonly signature: boolean;
  readonly hidden: boolean;
}

export interface NewProduct extends ProductDetails {
  /** Used in links and in saved bags. It never changes. */
  readonly id: string;
}

export interface CatalogueProduct extends NewProduct {
  /** Null until somebody has counted. */
  readonly stock: Stock | null;
}

/** A row of the "stock" table. */
export interface StockRow {
  readonly size: string;
  readonly quantity: number;
  readonly is_sample: boolean;
}

/** The columns of the "products" table that an admin can change. */
export interface ProductDetailsRow {
  readonly name: string;
  readonly price: number;
  readonly image: string | null;
  readonly description: string;
  readonly colour: string;
  readonly fabric: string | null;
  readonly occasion: string | null;
  readonly new_in: boolean;
  readonly signature: boolean;
  readonly hidden: boolean;
}

/** A row of the "products" table together with its stock. */
export interface ProductRow extends ProductDetailsRow {
  readonly id: string;
  readonly stock: readonly StockRow[];
}

export function toDetailsRow(details: ProductDetails): ProductDetailsRow {
  return {
    name: details.name,
    price: details.price,
    image: details.image,
    description: details.description,
    colour: details.colour,
    fabric: details.fabric || null,
    occasion: details.occasion || null,
    new_in: details.newIn,
    signature: details.signature,
    hidden: details.hidden,
  };
}

/** A count with a missing size is not a count, so it is never shown as zero. */
function readStock(rows: readonly StockRow[]): Stock | null {
  const quantities: Partial<Record<Size, number>> = {};
  for (const size of SIZES) {
    const row = rows.find((other) => other.size === size);
    if (!row) return null;
    quantities[size] = row.quantity;
  }
  return { quantities: quantities as Quantities, isSample: rows.some((row) => row.is_sample) };
}

export function readProductRow(row: ProductRow): CatalogueProduct {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    image: row.image,
    description: row.description,
    colour: row.colour,
    fabric: row.fabric ?? '',
    occasion: row.occasion ?? '',
    newIn: row.new_in,
    signature: row.signature,
    hidden: row.hidden,
    stock: readStock(row.stock),
  };
}

/** A product of the built-in catalogue in the shape of the database. */
export function fromBuiltIn(product: Product, stock: Stock | null): CatalogueProduct {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    description: product.description,
    colour: product.colour,
    fabric: product.fabric ?? '',
    occasion: product.occasion ?? '',
    newIn: Boolean(product.newIn),
    signature: Boolean(product.signature),
    hidden: false,
    stock,
  };
}
