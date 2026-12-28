import { isProductId } from '../data/products';
import { createSavedValue } from './savedValue';

export interface WishlistItem {
  /** Product id. Name, price and photo always come from the catalogue. */
  readonly id: string;
}

/** Keeps every id that can be one, because the shop may not know all products at this moment. */
export function parseWishlist(saved: unknown): readonly WishlistItem[] {
  if (!Array.isArray(saved)) return [];
  const ids = saved.map((item): unknown => item?.id).filter(isProductId);
  return [...new Set(ids)].map((id) => ({ id }));
}

export function toggleItem(items: readonly WishlistItem[], id: string): WishlistItem[] {
  const others = items.filter((item) => item.id !== id);
  return others.length < items.length ? others : [...items, { id }];
}

export const wishlist = createSavedValue('hof_wishlist_v1', parseWishlist);
