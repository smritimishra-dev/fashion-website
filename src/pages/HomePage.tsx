import { Link } from 'react-router';
import { ColourShelf } from '../components/ColourShelf';
import { HomeFilm } from '../components/HomeFilm';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { formatPrice, getCollection, getProduct, getProductPath } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './HomePage.module.css';

const NEW_IN = ['arka-cape', 'lehenga-suit', 'sharara-salwar'].map(getProduct).filter((product) => product !== null);

export function HomePage() {
  usePageTitle();

  return (
    <>
      {/* The headline leads from the film to the shelf right below it. */}
      <section className={styles.start} aria-labelledby="home-title">
        <div className={styles.message}>
          <h1 id="home-title">Start with the colour</h1>
          <Link to="/explore" className="button">
            See all designs
          </Link>
        </div>
        <div className={styles.film}>
          <HomeFilm />
        </div>
      </section>

      <section className={`section ${styles.shelf}`} aria-label="Designs by colour">
        <ColourShelf isFirstOnPage />
      </section>

      <section className="section" aria-labelledby="new-title">
        <div className={styles.heading}>
          <h2 id="new-title">New in</h2>
          <Link to="/new-in" className="text-link">
            See everything new
          </Link>
        </div>
        <div className={styles.three}>
          <ProductGrid products={NEW_IN} />
        </div>
      </section>

      <section className={styles.signature} aria-labelledby="signature-title">
        <div className="section">
          <h2 id="signature-title">Four pieces that define the house</h2>
          <ul className={styles.names}>
            {getCollection('signature').map((product) => (
              <li key={product.id}>
                <Link to={getProductPath(product)}>
                  <div className={styles.photo}>
                    <ProductPhoto product={product} isDecorative />
                  </div>
                  <div>
                    <h3>{product.name}</h3>
                    <p>{formatPrice(product.price)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.visit} aria-labelledby="visit-title">
        <div className="section">
          <h2 id="visit-title">Want it made for you?</h2>
          <p>Book an hour for a custom design, alterations, styling or a bridal consultation.</p>
          <Link to="/book" className="button button-light">
            Book an appointment
          </Link>
        </div>
      </section>
    </>
  );
}
