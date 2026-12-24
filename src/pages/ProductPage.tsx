import { useParams } from 'react-router';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { type Product, SIZES, formatPrice, getProduct, getRelatedProducts } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { NotFoundPage } from './NotFoundPage';
import styles from './ProductPage.module.css';

function getCollectionLabel(product: Product): string {
  if (product.signature) return 'Signature Designs';
  return product.newIn ? 'New In' : 'Explore Designs';
}

export function ProductPage() {
  // The address gives only the id. Everything shown comes from the catalogue.
  const product = getProduct(useParams().productId);
  return product ? <ProductDetails product={product} /> : <NotFoundPage />;
}

function ProductDetails({ product }: { product: Product }) {
  usePageTitle(product.name);

  const details = [
    { label: 'Colour', value: product.colour },
    { label: 'Fabric', value: product.fabric },
    { label: 'Occasion', value: product.occasion },
    { label: 'Sizes', value: SIZES.join(', ') },
  ].filter((detail) => detail.value);

  return (
    <div className={styles.page}>
      <article className={styles.frame}>
        <div className={styles.photo}>
          <ProductPhoto product={product} isPriority />
        </div>
        <div className={styles.card}>
          <div className={styles.info}>
            <p className={styles.collection}>{getCollectionLabel(product)}</p>
            <h1>{product.name}</h1>
            <p className={styles.price}>{formatPrice(product.price)}</p>
            <p>{product.description}</p>
            <dl className={styles.details}>
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <a href="/book_now.html" className={styles.action}>
            Book an Appointment
          </a>
        </div>
      </article>
      <section className="section">
        <h2 className={styles.relatedTitle}>You May Also Like</h2>
        <ProductGrid products={getRelatedProducts(product.id, 4)} />
      </section>
    </div>
  );
}
