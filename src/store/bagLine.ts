import type { Size } from '../data/products';

export const MAX_QUANTITY = 99;
export const DEFAULT_SIZE: Size = 'M';

/** One product in one size. Name, price and photo always come from the catalogue. */
export interface BagLine {
  /** Product id. */
  readonly id: string;
  readonly size: Size;
  readonly quantity: number;
}

/** True when both lines are the same product in the same size. */
export function isSameLine(a: BagLine, b: BagLine): boolean {
  return a.id === b.id && a.size === b.size;
}
