// Which pages start with a full-screen picture, and the photos of the departments that have one.
import { DEPARTMENTS, type Department } from './departments';
import { type Product, getDepartmentProducts, pickProducts } from './products';

export interface StartPhoto {
  readonly product: Product;
  /** The part of the photo that stays in view, as in CSS: the first value for a phone, the second for a wide screen. */
  readonly position: string;
}

const MIDDLE = '50% 50%';

/**
 * Large photos that stay sharp on a full screen. When one is not in the shop, another design takes its place.
 * A department that is not in this list opens with its title and the designs.
 */
const START_PHOTOS: Readonly<Partial<Record<Department, readonly { productId: string; position: string }[]>>> = {
  accessories: [
    { productId: 'golden-tassel-bag', position: '47% 36%' },
    { productId: 'moonlit-wave-bag', position: '51% 45%' },
    { productId: 'silver-filigree-bag', position: '53% 62%' },
  ],
};

/** Empty when the department has no start or no designs. */
export function getStartPhotos(products: readonly Product[], department: Department): StartPhoto[] {
  const wanted = START_PHOTOS[department] ?? [];
  const ids = wanted.map(({ productId }) => productId);
  return pickProducts(getDepartmentProducts(products, department), ids, ids.length).map((product) => ({
    product,
    position: wanted.find(({ productId }) => productId === product.id)?.position ?? MIDDLE,
  }));
}

/** For the header, which is clear on such a page. "products" is null while the shop waits for them. */
export function hasPictureStart(pathname: string, products: readonly Product[] | null): boolean {
  if (pathname === '/') return true;
  // The router also accepts other capitals and a "/" at the end.
  const path = pathname.toLowerCase().replace(/\/$/, '');
  const department = DEPARTMENTS.find((name) => path === `/${name}`);
  return Boolean(department && products && getStartPhotos(products, department).length > 0);
}
