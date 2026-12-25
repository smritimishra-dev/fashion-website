import { Link } from 'react-router';
import { BuyBox } from '../components/BuyBox';
import { ColourShelf } from '../components/ColourShelf';
import { ProductPhoto } from '../components/ProductPhoto';
import { getPhotoShape } from '../components/photoShape';
import { type Product, formatPrice } from '../data/products';
import styles from './ProductPageB.module.css';
import { getDetails } from './productText';

export function ProductPageB({ product }: { product: Product }) {
  return (
    <>
      <article className={`section ${styles.page}`}>
        <h1>{product.name}</h1>
        <div className={styles.photo} style={{ aspectRatio: getPhotoShape(product) }}>
          <ProductPhoto product={product} isPriority />
        </div>
        <div className={styles.buy}>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <BuyBox product={product} />
        </div>
        <div className={styles.about}>
          <p>{product.description}</p>
          <dl>
            {getDetails(product).map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Not sure about the fit?
            <br />
            <Link to="/book" className="text-link">
              Book an appointment
            </Link>
          </p>
        </div>
      </article>
      <section className="section" aria-labelledby="colours-title">
        <h2 id="colours-title" className={styles.shelfTitle}>
          Try another colour
        </h2>
        <ColourShelf exceptId={product.id} />
      </section>
    </>
  );
}
