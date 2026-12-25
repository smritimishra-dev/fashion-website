import { useEffect, useState } from 'react';
import { HomeFilm } from '../components/HomeFilm';
import { Link } from '../components/Link';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { COUTURE_TYPE_NAMES, type CoutureType, getCouturePath, getProduct } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './HomePage.module.css';

/** Every type shows the photo of one of its own designs. */
const TYPE_PHOTOS: readonly { type: CoutureType; productId: string }[] = [
  { type: 'lehengas', productId: 'floral-lehenga-lavender' },
  { type: 'sarees', productId: 'bridal-sarees' },
  { type: 'anarkalis', productId: 'anarkali-kurti' },
  { type: 'suits', productId: 'lehenga-suit' },
];

const NEW_IN = ['arka-cape', 'golden-tissue-anarkali', 'plazzo-anarkali', 'floral-lehenga-red']
  .map(getProduct)
  .filter((product) => product !== null);

const SIGNATURE_PRODUCT = getProduct('royal-lehenga');

// The title appears once in a visit, not every time the visitor comes back to Home.
let hasOpened = false;

export function HomePage() {
  usePageTitle();
  const [isOpening] = useState(!hasOpened);
  useEffect(() => {
    hasOpened = true;
  }, []);

  return (
    <>
      <section className={styles.start} aria-labelledby="home-title">
        <HomeFilm />
        <div className={styles.message} data-opening={isOpening}>
          <h1 id="home-title">Dressed for the celebration</h1>
          <Link to="/couture" className="button button-light">
            View couture
          </Link>
        </div>
      </section>

      <nav className={styles.types} aria-label="Couture by type">
        {TYPE_PHOTOS.map(({ type, productId }) => {
          const product = getProduct(productId);
          return (
            <Link key={type} to={getCouturePath(type)} data-reveal>
              {product && <ProductPhoto product={product} isDecorative />}
              <span>{COUTURE_TYPE_NAMES[type]}</span>
            </Link>
          );
        })}
      </nav>

      <section className="section" aria-labelledby="new-title">
        <div className={styles.heading} data-reveal>
          <h2 id="new-title">New In</h2>
          <Link to="/new-in" className="text-link">
            See everything new
          </Link>
        </div>
        <ProductGrid products={NEW_IN} />
      </section>

      <section className={styles.signature} aria-labelledby="signature-title">
        <div className={styles.photo} data-reveal>
          {SIGNATURE_PRODUCT && <ProductPhoto product={SIGNATURE_PRODUCT} />}
        </div>
        <div className={styles.text} data-reveal>
          <h2 id="signature-title">Signature</h2>
          <p>Four pieces that define the house.</p>
          <Link to="/signature" className="button">
            View the pieces
          </Link>
        </div>
      </section>

      <section className={`section ${styles.text}`} data-reveal aria-labelledby="visit-title">
        <h2 id="visit-title">By appointment</h2>
        <p>An hour for a custom design, alterations, styling or a bridal consultation.</p>
        <Link to="/book" className="button">
          Book an appointment
        </Link>
      </section>
    </>
  );
}
