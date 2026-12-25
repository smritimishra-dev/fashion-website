import { useViewTransitionState } from 'react-router';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { ProductPhoto } from '../components/ProductPhoto';
import { WishlistButton } from '../components/WishlistButton';
import { getPhotoSize, getPhotoTransition } from '../components/photoSize';
import { type Product, formatPrice, getCollection, getProductPath } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './SignaturePage.module.css';

const SIGNATURE_PRODUCTS = getCollection('signature');

export function SignaturePage() {
  usePageTitle('Signature');

  return (
    <section className="section">
      <PageIntro title="Signature" text="Four pieces that define the house" />
      <ul className={styles.pieces}>
        {SIGNATURE_PRODUCTS.map((product, index) => (
          <li key={product.id} data-reveal>
            <Piece product={product} isPriority={index === 0} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Piece({ product, isPriority }: { product: Product; isPriority: boolean }) {
  const path = getProductPath(product);
  const isOpening = useViewTransitionState(path);

  return (
    <>
      <Link
        to={path}
        className={styles.photo}
        style={{ ...getPhotoSize(product), ...(isOpening && getPhotoTransition(product)) }}
      >
        <ProductPhoto product={product} isPriority={isPriority} />
      </Link>
      <div className={styles.text}>
        <h2>{product.name}</h2>
        <p className={styles.price}>{formatPrice(product.price)}</p>
        <p>{product.description}</p>
        <div className={styles.actions}>
          <Link to={path} className="button" aria-label={`View design: ${product.name}`}>
            View design
          </Link>
          <WishlistButton product={product} hasText />
        </div>
      </div>
    </>
  );
}
