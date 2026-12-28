import { getProductPath, isProductId } from './products';

// Addresses of the earlier HTML site, so old links and bookmarks keep working.
const LEGACY_PATHS: Readonly<Record<string, string>> = {
  '/index.html': '/',
  '/explore.html': '/explore',
  '/new_in.html': '/new-in',
  '/signature_designs.html': '/signature',
  '/bag.html': '/bag',
  '/wishlist.html': '/wishlist',
  '/account.html': '/account',
  '/book_now.html': '/book',
  '/contact.html': '/contact',
  '/about_us.html': '/about',
  '/sustainability.html': '/sustainability',
  '/couture_process.html': '/couture-process',
  '/career.html': '/careers',
  '/shipping.html': '/shipping',
  '/FAQ.html': '/faq',
  '/stockist.html': '/stockists',
  '/privacy.html': '/privacy',
  '/fees_pay.html': '/payments',
  '/terms.html': '/terms',
};

/** The new path for an old address, or null when it is not an old address. */
export function getPathForLegacyUrl(pathname: string, search: string): string | null {
  if (pathname === '/product.html') {
    // The product page knows whether there is such a design.
    const id = new URLSearchParams(search).get('id');
    return isProductId(id) ? getProductPath({ id }) : '/explore';
  }
  return Object.hasOwn(LEGACY_PATHS, pathname) ? (LEGACY_PATHS[pathname] ?? null) : null;
}
