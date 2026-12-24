import { Link } from 'react-router';
import { type Product, formatPrice, getProductPath } from '../data/products';
import styles from './ProductGrid.module.css';
import { ProductPhoto } from './ProductPhoto';
import { WishlistButton } from './WishlistButton';

const PHOTOS_IN_FIRST_VIEW = 4;

interface ProductGridProps {
  products: readonly Product[];
  /** The grid is the first thing on the page, so its first photos load at once. */
  isFirstOnPage?: boolean;
}

export function ProductGrid({ products, isFirstOnPage = false }: ProductGridProps) {
  return (
    <ul className={styles.grid}>
      {products.map((product, index) => (
        <li key={product.id} className={styles.card}>
          <div className={styles.media}>
            <ProductPhoto product={product} isDecorative isPriority={isFirstOnPage && index < PHOTOS_IN_FIRST_VIEW} />
          </div>
          <div className={styles.text}>
            <h3>
              <Link to={getProductPath(product)}>{product.name}</Link>
            </h3>
            <p className={styles.colour}>{product.colour}</p>
            <p className={styles.price}>{formatPrice(product.price)}</p>
          </div>
          <div className={styles.wishlist}>
            <WishlistButton product={product} />
          </div>
        </li>
      ))}
    </ul>
  );
}
