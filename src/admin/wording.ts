import type { Stock } from '../data/catalogue';
import type { FailureReason } from './source';

export const FAILURE_TEXTS: Readonly<Record<FailureReason, string>> = {
  'wrong-login': 'The email or the password is not right.',
  'signed-out': 'You are logged out. Log in again in a new tab, then try again here.',
  'not-allowed': 'This account may not do that. Nothing was changed.',
  'id-taken': 'Another product with this name was added just now. Please save again.',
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
