import { getProduct } from '../data/products';
import { createSavedList } from './savedList';

export interface WishlistItem {
  /** Product id. Name, price and photo always come from the catalogue. */
  readonly id: string;
}

export function parseWishlist(saved: unknown): WishlistItem[] {
  if (!Array.isArray(saved)) return [];
  const ids = saved.map((item) => getProduct(item?.id)?.id).filter((id) => id !== undefined);
  return [...new Set(ids)].map((id) => ({ id }));
}

export function toggleItem(items: readonly WishlistItem[], id: string): WishlistItem[] {
  const others = items.filter((item) => item.id !== id);
  return others.length < items.length ? others : [...items, { id }];
}

export const wishlist = createSavedList('hof_wishlist_v1', parseWishlist);
