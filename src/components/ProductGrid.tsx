import { useViewTransitionState } from 'react-router';
import { type Product, formatPrice, getProductPath } from '../data/products';
import { Link } from './Link';
import styles from './ProductGrid.module.css';
import { ProductPhoto } from './ProductPhoto';
import { WishlistButton } from './WishlistButton';
import { getPhotoTransition } from './photoSize';

const COLUMNS = 4;

interface ProductGridProps {
  products: readonly Product[];
  /** The grid is the first thing on the page, so its first photos load at once. */
  isFirstOnPage?: boolean;
  /** The heart takes a design out of this grid, and the others close the gap. */
  isWishlist?: boolean;
}

export function ProductGrid({ products, isFirstOnPage = false, isWishlist = false }: ProductGridProps) {
  return (
    <ul className={styles.grid} data-short={products.length < COLUMNS}>
      {products.map((product, index) => (
        <li
          key={product.id}
          className={styles.card}
          style={isWishlist ? { viewTransitionName: `card-${product.id}` } : undefined}
          data-reveal
        >
          <Card
            product={product}
            isPriority={isFirstOnPage && index < COLUMNS}
            isWishlist={isWishlist}
          />
        </li>
      ))}
    </ul>
  );
}

interface CardProps {
  product: Product;
  isPriority: boolean;
  isWishlist: boolean;
}

function Card({ product, isPriority, isWishlist }: CardProps) {
  const path = getProductPath(product);
  const isOpening = useViewTransitionState(path);

  return (
    <>
      <div className={styles.media} style={isOpening ? getPhotoTransition(product) : undefined}>
        <ProductPhoto product={product} isDecorative isPriority={isPriority} />
      </div>
      <div className={styles.text}>
        <h3>
          <Link to={path}>{product.name}</Link>
        </h3>
        <p className={styles.colour}>{product.colour}</p>
        <p>{formatPrice(product.price)}</p>
      </div>
      <div className={styles.wishlist}>
        <WishlistButton product={product} isLeavingGrid={isWishlist} />
      </div>
    </>
  );
}
