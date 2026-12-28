import { useSyncExternalStore } from 'react';
import type { ShopCatalogue } from '../data/shopCatalogue';
import { loadShopCatalogue } from '../data/shopDatabase';
import { createCatalogueStore } from './catalogueStore';

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const publishableKey: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const catalogueStore = createCatalogueStore(
  url && publishableKey ? () => loadShopCatalogue(url, publishableKey) : null,
);

/** The products of the shop. Null for a short time at the start: then a page keeps their place free. */
export function useCatalogue(): ShopCatalogue | null {
  return useSyncExternalStore(catalogueStore.subscribe, catalogueStore.get);
}
