import { useViewTransitionState } from 'react-router';
import { type Product, getProductPath } from '../data/products';
import { isSoldOut } from '../data/shopCatalogue';
import { useCatalogue } from '../store/useCatalogue';
import { Link } from './Link';
import { Price } from './Price';
import styles from './ProductGrid.module.css';
import { ProductPhoto } from './ProductPhoto';
import { WishlistButton } from './WishlistButton';
import { getPhotoTransition } from './photoSize';

const COLUMNS = 4;

interface ProductGridProps {
  /** Null while the shop waits for its products. */
  products: readonly Product[] | null;
  /** How many places to keep free until then, so the page does not move much. */
  expectedCount: number;
  /** The grid is the first thing on the page, so its first photos load at once. */
  isFirstOnPage?: boolean;
  /** The heart takes a design out of this grid, and the others close the gap. */
  isWishlist?: boolean;
}

export function ProductGrid({
  products,
  expectedCount,
  isFirstOnPage = false,
  isWishlist = false,
}: ProductGridProps) {
  if (!products) return <EmptyPlaces count={expectedCount} />;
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

function EmptyPlaces({ count }: { count: number }) {
  return (
    <>
      <p className="visually-hidden">Loading the designs</p>
      <ul className={styles.grid} data-short={count < COLUMNS} aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <li key={index}>
            <div className={styles.media} />
            <div className={`${styles.text} ${styles.empty}`} />
          </li>
        ))}
      </ul>
    </>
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
  const catalogue = useCatalogue();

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
        <p>
          <Price product={product} />
        </p>
        {catalogue && isSoldOut(catalogue, product) && <p className={styles.colour}>Sold out</p>}
      </div>
      <div className={styles.wishlist}>
        <WishlistButton product={product} isLeavingGrid={isWishlist} />
      </div>
    </>
  );
}
