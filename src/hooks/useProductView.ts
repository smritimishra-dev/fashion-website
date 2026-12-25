import { useSearchParams } from 'react-router';

// Temporary: only for choosing the arrangement of the product page.
export const PRODUCT_VIEWS = ['1', '2', '3'] as const;
export type ProductView = (typeof PRODUCT_VIEWS)[number];

const STORAGE_KEY = 'product-view-preview';

function toView(value: string | null): ProductView | undefined {
  return PRODUCT_VIEWS.find((view) => view === value);
}

function getSavedView(): ProductView | undefined {
  try {
    return toView(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function saveProductView(view: ProductView): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, view);
  } catch {
    // The browser blocks storage. The switch then works only through the address.
  }
}

/** The address decides, then the last choice in this tab. */
export function useProductView(): ProductView {
  const [searchParams] = useSearchParams();
  return toView(searchParams.get('view')) ?? getSavedView() ?? '1';
}
