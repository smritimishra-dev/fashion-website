import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { getPhotoShape } from '../components/photoShape';
import { PRODUCTS, type Product, formatPrice, getCollection, getProduct, getProductPath } from '../data/products';
import styles from './HomePageA.module.css';

function pick(...ids: string[]): Product[] {
  return ids.map(getProduct).filter((product) => product !== null);
}

const [LEFT, RIGHT] = pick('floral-lehenga-lavender', 'anarkali-kurti');
const NEW_IN = pick('golden-tissue-anarkali', 'floral-lehenga-red', 'plazzo-anarkali', 'lehenga-suit');
const LOWEST_PRICE = Math.min(...PRODUCTS.map((product) => product.price));

export function HomePageA() {
  return (
    <>
      {/* Opens like an invitation card: two photos as the doors, the message between them. */}
      <section className={styles.invitation} aria-labelledby="home-title">
        <div className={styles.message}>
          <h1 id="home-title">For the wedding, and every evening around it</h1>
          <p>Lehengas, sarees and anarkalis from {formatPrice(LOWEST_PRICE)}</p>
          <Link to="/explore" className="button button-light">
            See all designs
          </Link>
        </div>
        {[LEFT, RIGHT].map(
          (product) =>
            product && (
              <Link key={product.id} to={getProductPath(product)} className={styles.door}>
                <ProductPhoto product={product} isPriority />
              </Link>
            ),
        )}
      </section>

      <section className="section" aria-labelledby="new-title">
        <div className={styles.title}>
          <h2 id="new-title">New in</h2>
        </div>
        <ProductGrid products={NEW_IN} />
        <p className={styles.more}>
          <Link to="/new-in" className="text-link">
            See everything new
          </Link>
        </p>
      </section>

      <section className={styles.signature} aria-labelledby="signature-title">
        <div className="section">
          <div className={styles.title}>
            <h2 id="signature-title">Signature designs</h2>
            <p>Four pieces that define the house</p>
          </div>
          <ul className={styles.row}>
            {getCollection('signature').map((product) => (
              <li key={product.id} style={{ '--shape': getPhotoShape(product) } as CSSProperties}>
                <Link to={getProductPath(product)}>
                  <div className={styles.photo}>
                    <ProductPhoto product={product} isDecorative />
                  </div>
                  <h3>{product.name}</h3>
                  <p>{formatPrice(product.price)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`section ${styles.visit}`} aria-labelledby="visit-title">
        <h2 id="visit-title">Want it made for you?</h2>
        <p>Book an hour for a custom design, alterations, styling or a bridal consultation.</p>
        <Link to="/book" className="button">
          Book an appointment
        </Link>
      </section>
    </>
  );
}
