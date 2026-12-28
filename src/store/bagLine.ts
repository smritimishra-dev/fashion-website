import { ONE_SIZE, type StockSize } from '../data/products';

export const MAX_QUANTITY = 99;
export const DEFAULT_SIZE: StockSize = 'M';

/** One product in one size. Name, price and photo always come from the catalogue. */
export interface BagLine {
  /** Product id. */
  readonly id: string;
  readonly size: StockSize;
  readonly quantity: number;
}

/** For example "size M". */
export function describeSize(size: StockSize): string {
  return size === ONE_SIZE ? 'one size' : `size ${size}`;
}

/** True when both lines are the same product in the same size. */
export function isSameLine(a: BagLine, b: BagLine): boolean {
  return a.id === b.id && a.size === b.size;
}
