// Discounts and the sale. This is the only place that works out a reduced price,
// so the shop, the bag and the admin pages can never disagree.
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department, readDepartment } from './departments';

/** The database has the same limits and the last word. */
export const SMALLEST_PERCENT = 1;
export const LARGEST_PERCENT = 90;

/** There is only one sale at a time. */
export interface Sale {
  readonly name: string;
  readonly percent: number;
  readonly departments: readonly Department[];
  /** Milliseconds, as Date.now() counts them. */
  readonly startsAt: number;
  /** The first moment without the sale. Null when it runs until somebody ends it. */
  readonly endsAt: number | null;
}

/** What the rule needs to know about a product. */
export interface Discountable {
  /** Whole rupees, without any discount. */
  readonly price: number;
  readonly department?: Department;
  /** The product's own discount in percent. */
  readonly discount?: number | null;
}

export interface Offer {
  /** What a customer pays. */
  readonly price: number;
  /** Null when the price is not reduced. */
  readonly reduction: { readonly oldPrice: number; readonly percent: number; readonly isFromSale: boolean } | null;
}

export function isPercent(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= SMALLEST_PERCENT && Number(value) <= LARGEST_PERCENT;
}

/** Rounds to whole rupees, and half a rupee up. A price never becomes zero. */
function reducePrice(price: number, percent: number): number {
  return Math.max(1, Math.round((price * (100 - percent)) / 100));
}

export function isInSale({ department = 'couture' }: Pick<Discountable, 'department'>, sale: Sale): boolean {
  return sale.departments.includes(department);
}

/**
 * The bigger of the two counts, the product's own discount or the sale. They never add up.
 * "sale" is one that is running now, or null.
 */
export function getOffer(product: Discountable, sale: Sale | null): Offer {
  const ownPercent = product.discount ?? 0;
  const salePercent = sale && isInSale(product, sale) ? sale.percent : 0;
  const percent = Math.max(ownPercent, salePercent);
  const price = percent > 0 ? reducePrice(product.price, percent) : product.price;
  // A very small price can stay the same after rounding. Then there is nothing to announce.
  if (price >= product.price) return { price: product.price, reduction: null };
  return { price, reduction: { oldPrice: product.price, percent, isFromSale: salePercent > ownPercent } };
}

export function getReducedProducts<Item extends Discountable>(products: readonly Item[], sale: Sale | null): Item[] {
  return products.filter((product) => getOffer(product, sale).reduction);
}

/** The sale when the shop has something in it. A line that leads to an empty page helps nobody. */
export function getSaleToAnnounce(products: readonly Discountable[], sale: Sale | null): Sale | null {
  return sale && products.some((product) => isInSale(product, sale)) ? sale : null;
}

export type SaleState = 'planned' | 'running' | 'ended';

/** The first moment of the sale belongs to it, the moment of its end does not. The database counts the same way. */
export function getSaleState(sale: Sale, now: number): SaleState {
  if (sale.endsAt !== null && now >= sale.endsAt) return 'ended';
  return now >= sale.startsAt ? 'running' : 'planned';
}

export function getRunningSale(sale: Sale | null, now: number): Sale | null {
  return sale && getSaleState(sale, now) === 'running' ? sale : null;
}

/** Follows "20% off": "everything", or for example "Couture and Accessories". */
export function describeSaleScope(sale: Pick<Sale, 'departments'>): string {
  const names = DEPARTMENTS.filter((department) => sale.departments.includes(department)).map(
    (department) => DEPARTMENT_NAMES[department],
  );
  return names.length === DEPARTMENTS.length ? 'everything' : names.join(' and ');
}

/** A row of the "sale" table. */
export interface SaleRow {
  readonly name: string;
  readonly percent: number;
  readonly departments: readonly Department[];
  readonly starts_at: string;
  readonly ends_at: string | null;
}

/** Null when something is missing or makes no sense: then the normal prices are shown. */
export function readSaleRow(value: unknown): Sale | null {
  if (typeof value !== 'object' || value === null) return null;
  const row = value as Readonly<Record<string, unknown>>;
  const name = typeof row.name === 'string' ? row.name.trim() : '';
  const { percent } = row;
  const rowDepartments: readonly unknown[] = Array.isArray(row.departments) ? row.departments : [];
  const departments = DEPARTMENTS.filter((department) => rowDepartments.some((item) => readDepartment(item) === department));
  const startsAt = readTime(row.starts_at);
  const endsAt = row.ends_at === null ? null : readTime(row.ends_at);
  if (!name || !isPercent(percent) || departments.length === 0 || Number.isNaN(startsAt) || Number.isNaN(endsAt)) {
    return null;
  }
  return { name, percent, departments, startsAt, endsAt };
}

function readTime(value: unknown): number {
  return typeof value === 'string' ? Date.parse(value) : Number.NaN;
}
