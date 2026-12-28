import { SIZES, type Size } from '../data/products';
import { createSavedValue } from './savedValue';

/** Null when nothing is saved, or when it is not a size of the shop. */
export function parseYourSize(saved: unknown): Size | null {
  return SIZES.find((size) => size === saved) ?? null;
}

/** Only the size itself. Height, weight and measurements are never saved. */
export const yourSize = createSavedValue('hof_size_v1', parseYourSize);
