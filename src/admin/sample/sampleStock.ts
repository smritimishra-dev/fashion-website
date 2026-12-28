import type { Quantities } from '../../data/catalogue';
import type { Department } from '../../data/departments';
import { getSizes } from '../../data/products';

/** Invented numbers from 0 to 5, always the same for the same place in the catalogue. */
export function makeSampleQuantities(department: Department, productIndex: number): Quantities {
  return Object.fromEntries(
    getSizes(department).map((size, sizeIndex) => [size, (productIndex * 7 + sizeIndex * 3) % 6]),
  );
}
