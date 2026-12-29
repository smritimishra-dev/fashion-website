import type { CatalogueProduct, Stock } from '../data/catalogue';
import { DEPARTMENTS } from '../data/departments';
import { formatIndianTime } from '../data/indianTime';
import { type Discountable, type Sale, describeSaleScope, getOffer, getSaleState, isInSale } from '../data/offers';
import { formatPrice } from '../data/products';
import type { FailureReason } from './source';

export const FAILURE_TEXTS: Readonly<Record<FailureReason, string>> = {
  'wrong-login': 'The email or the password is not right.',
  'signed-out': 'You are logged out. Log in again in a new tab, then try again here.',
  'not-allowed': 'This account may not do that. Nothing was changed.',
  'id-taken': 'Another product with this name was added just now. Please save again.',
  'not-hidden': 'Nothing was deleted: the product is in the shop again, or it is already gone. Reload the page.',
  'wrong-sizes': 'The sizes do not fit the department of this product. Nothing was changed. Reload the page.',
  unavailable: 'The database did not answer. Check the connection and try again.',
};

/** For example "12 pieces" and "Sold out: S, XL". */
export function describeStock(stock: Stock | null): { total: string; soldOut: string } {
  if (!stock) return { total: 'Not counted yet', soldOut: '' };
  const counts = Object.entries(stock.quantities);
  const total = counts.reduce((sum, [, quantity]) => sum + quantity, 0);
  const kind = stock.isSample ? 'sample ' : '';
  if (total === 0) return { total: stock.isSample ? 'Sold out (sample)' : 'Sold out', soldOut: '' };
  const soldOutSizes = counts.filter(([, quantity]) => quantity === 0).map(([size]) => size);
  return {
    total: `${total} ${kind}${total === 1 ? 'piece' : 'pieces'}`,
    soldOut: soldOutSizes.length > 0 ? `Sold out: ${soldOutSizes.join(', ')}` : '',
  };
}

/** What customers pay with the discount in the form, and what a bigger sale makes of it. "sale" runs now, or is null. */
export function describeNewPrice(product: Discountable, sale: Sale | null): { newPrice: string; saleNote: string } {
  const own = getOffer(product, null);
  const now = getOffer(product, sale);
  return {
    newPrice: product.discount ? `New price: ${formatPrice(own.price)}` : 'No discount',
    saleNote:
      sale && now.reduction?.isFromSale
        ? `${sale.name} is bigger with ${sale.percent}% off, so it counts now: ${formatPrice(now.price)}`
        : '',
  };
}

function countProducts(count: number): string {
  return count === 1 ? '1 product' : `${count} products`;
}

/** The first sentence says everything about the sale, the second one only what may surprise. */
export function describeSale(sale: Sale | null, products: readonly CatalogueProduct[], now: number): string {
  if (!sale) return 'No sale is running. The shop shows its normal prices.';
  const { name, percent, startsAt, endsAt } = sale;
  const state = getSaleState(sale, now);
  if (state === 'ended') {
    return `${name} ended on ${formatIndianTime(endsAt ?? now)}. The shop shows its normal prices again.`;
  }

  const covered = products.filter((product) => !product.hidden && isInSale(product, sale));
  const isEverything = sale.departments.length === DEPARTMENTS.length;
  const what = `${percent}% off ${countProducts(covered.length)}${isEverything ? '' : ` in ${describeSaleScope(sale)}`}`;
  const start = state === 'running' ? 'is running now' : `starts on ${formatIndianTime(startsAt)}`;
  const end = endsAt === null ? 'until you end it' : `until ${formatIndianTime(endsAt)}`;
  const sentence = `${name} ${start}: ${what}, ${end}.`;

  if (covered.length === 0) return `${sentence} The shop does not mention it while there is nothing in it.`;
  const withMore = covered.filter((product) => (product.discount ?? 0) > percent).length;
  if (withMore === 0) return sentence;
  return `${sentence} ${countProducts(withMore)} ${withMore === 1 ? 'keeps its' : 'keep their'} own bigger discount.`;
}
