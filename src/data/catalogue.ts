// The catalogue as the database keeps it: products that can be hidden, and their stock.
import { DEPARTMENTS, type Department } from './departments';
import { COUTURE_TYPES, type CoutureType, type Product, SIZES, type Size, getDepartment } from './products';

export const ONE_SIZE = 'One size';
export type StockSize = Size | typeof ONE_SIZE;

const ONLY_ONE_SIZE: readonly StockSize[] = [ONE_SIZE];

/** The sizes in which the products of a department are counted. */
export function getSizes(department: Department): readonly StockSize[] {
  return department === 'couture' ? SIZES : ONLY_ONE_SIZE;
}

/** Counted stock has to fit, so a product with stock can only move to a department with the same sizes. */
export function getPossibleDepartments(product: CatalogueProduct): readonly Department[] {
  if (!product.stock) return DEPARTMENTS;
  return DEPARTMENTS.filter((department) => getSizes(department) === getSizes(product.department));
}

/** Null when the text is not a department. */
export function readDepartment(text: string | null): Department | null {
  return DEPARTMENTS.find((department) => department === text) ?? null;
}

/** Null when the text is not a type of couture. */
export function readCoutureType(text: string | null): CoutureType | null {
  return COUTURE_TYPES.find((type) => type === text) ?? null;
}

/** Pieces of each size that the department has. */
export type Quantities = Readonly<Partial<Record<StockSize, number>>>;

export interface Stock {
  readonly quantities: Quantities;
  /** True for invented numbers that nobody has counted. */
  readonly isSample: boolean;
}

/** What an admin can change. */
export interface ProductDetails {
  readonly name: string;
  readonly department: Department;
  /** Only for couture, and null when it is not known. */
  readonly type: CoutureType | null;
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
  readonly department: Department;
  readonly type: CoutureType | null;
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
    department: details.department,
    type: details.type,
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
function readStock(department: Department, rows: readonly StockRow[]): Stock | null {
  const quantities: Partial<Record<StockSize, number>> = {};
  for (const size of getSizes(department)) {
    const row = rows.find((other) => other.size === size);
    if (!row) return null;
    quantities[size] = row.quantity;
  }
  return { quantities, isSample: rows.some((row) => row.is_sample) };
}

export function readProductRow(row: ProductRow): CatalogueProduct {
  return {
    id: row.id,
    name: row.name,
    department: row.department,
    type: row.type,
    price: row.price,
    image: row.image,
    description: row.description,
    colour: row.colour,
    fabric: row.fabric ?? '',
    occasion: row.occasion ?? '',
    newIn: row.new_in,
    signature: row.signature,
    hidden: row.hidden,
    stock: readStock(row.department, row.stock),
  };
}

/** A product of the built-in catalogue in the shape of the database. */
export function fromBuiltIn(product: Product, stock: Stock | null): CatalogueProduct {
  return {
    id: product.id,
    name: product.name,
    department: getDepartment(product),
    type: product.type ?? null,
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
