import { Link } from 'react-router';
import { PageIntro } from '../components/PageIntro';
import { ProductPhoto } from '../components/ProductPhoto';
import { WishlistButton } from '../components/WishlistButton';
import { getPhotoShape } from '../components/photoShape';
import { type Product, formatPrice, getCollection, getProductPath } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './SignaturePage.module.css';

const PHOTO_HEIGHT = 750;

const SIGNATURE_PRODUCTS = getCollection('signature');

/** The whole photo, at most as high as PHOTO_HEIGHT. */
function getPhotoSize(product: Product) {
  const shape = getPhotoShape(product);
  return { aspectRatio: shape, maxWidth: PHOTO_HEIGHT * shape };
}

export function SignaturePage() {
  usePageTitle('Signature Designs');

  return (
    <section className="section">
      <PageIntro title="Signature Designs" text="Four pieces that define the house" />
      <ul className={styles.pieces}>
        {SIGNATURE_PRODUCTS.map((product, index) => (
          <li key={product.id}>
            <Link to={getProductPath(product)} className={styles.photo} style={getPhotoSize(product)}>
              <ProductPhoto product={product} isPriority={index === 0} />
            </Link>
            <div className={styles.text}>
              <h2>{product.name}</h2>
              <p className={styles.price}>{formatPrice(product.price)}</p>
              <p>{product.description}</p>
              <div className={styles.actions}>
                <Link to={getProductPath(product)} className="button" aria-label={`View design: ${product.name}`}>
                  View design
                </Link>
                <WishlistButton product={product} hasText />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
