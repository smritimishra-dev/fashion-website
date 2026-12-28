import { type Product, SIZES, type Size, type StockSize } from '../data/products';
import { type ShopCatalogue, chooseSize, isSizeSoldOut } from '../data/shopCatalogue';
import { DEFAULT_SIZE } from './bagLine';
import { createSavedValue } from './savedValue';

/** Null when nothing is saved, or when it is not a size of the shop. */
export function parseYourSize(saved: unknown): Size | null {
  return SIZES.find((size) => size === saved) ?? null;
}

/** Only the size itself. Height, weight and measurements are never saved. */
export const yourSize = createSavedValue('hof_size_v1', parseYourSize);

/**
 * The size that is selected on the product page: chosen there, else the saved one, else a usual one.
 * When the saved size is sold out, the visitor has to choose. Otherwise a wrong size could go into the bag.
 */
export function getSelectedSize(
  catalogue: ShopCatalogue,
  product: Product,
  chosen: StockSize | null,
  saved: Size | null,
): StockSize | null {
  if (!chosen && saved && isSizeSoldOut(catalogue, product, saved)) return null;
  return chooseSize(catalogue, product, chosen ?? saved ?? DEFAULT_SIZE);
}
