import { SIZES } from '../../data/products';
import type { Quantities } from '../../data/catalogue';

/** Invented numbers from 0 to 5, always the same for the same place in the catalogue. */
export function makeSampleQuantities(productIndex: number): Quantities {
  return Object.fromEntries(
    SIZES.map((size, sizeIndex) => [size, (productIndex * 7 + sizeIndex * 3) % 6]),
  ) as Quantities;
}
