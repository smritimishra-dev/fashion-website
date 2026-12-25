import { Link } from 'react-router';
import { BuyBox } from '../components/BuyBox';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { getPhotoShape } from '../components/photoShape';
import { type Product, formatPrice, getRelatedProducts } from '../data/products';
import styles from './ProductPageA.module.css';
import { getDetails } from './productText';

export function ProductPageA({ product }: { product: Product }) {
  return (
    <>
      <article className={styles.page}>
        <div className={styles.photo} style={{ aspectRatio: getPhotoShape(product) }}>
          <ProductPhoto product={product} isPriority />
        </div>
        <div className={styles.info}>
          <h1>{product.name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <p className={styles.description}>{product.description}</p>
          <BuyBox product={product} />
          <dl className={styles.details}>
            {getDetails(product).map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Not sure about the fit?{' '}
            <Link to="/book" className="text-link">
              Book an appointment
            </Link>
          </p>
        </div>
      </article>
      <section className="section" aria-labelledby="related-title">
        <h2 id="related-title" className={styles.relatedTitle}>
          You may also like
        </h2>
        <ProductGrid products={getRelatedProducts(product.id, 4)} />
      </section>
    </>
  );
}
