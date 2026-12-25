import type { Product } from '../data/products';

const PORTRAIT = 2 / 3;

// Photos that lose half of the garment in a portrait frame.
const WIDE_PHOTOS: Readonly<Record<string, number>> = {
  '/assets/sig-22.jpg': 1,
  '/assets/sig-24.jpg': 4 / 3,
};

/** Width divided by height, so the space for a photo is there before it loads. */
export function getPhotoShape(product: Product): number {
  return WIDE_PHOTOS[product.image] ?? PORTRAIT;
}
