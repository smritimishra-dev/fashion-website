import type { CSSProperties } from 'react';
import type { Product } from '../data/products';

const MAX_HEIGHT = 840;
const PORTRAIT = 2 / 3;

// Photos that lose half of the garment in a portrait frame. Width divided by height.
const WIDE_PHOTOS: Readonly<Record<string, number>> = {
  '/assets/sig-22.jpg': 1,
  '/assets/sig-24.jpg': 4 / 3,
};

/** The frame for a large photo. Its space is there before the photo loads. */
export function getPhotoSize(product: Product) {
  const shape = WIDE_PHOTOS[product.image] ?? PORTRAIT;
  return { aspectRatio: shape, maxWidth: MAX_HEIGHT * shape };
}

/** The same name on two pages: the photo in the grid grows into the photo of the product page. */
export function getPhotoTransition(product: Product): CSSProperties {
  return { viewTransitionName: `photo-${product.id}`, viewTransitionClass: 'photo' };
}
