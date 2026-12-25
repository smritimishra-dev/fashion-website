import { Link, useParams } from 'react-router';
import { BuyBox } from '../components/BuyBox';
import { ColourShelf } from '../components/ColourShelf';
import { ProductPhoto } from '../components/ProductPhoto';
import { getPhotoShape } from '../components/photoShape';
import { type Product, formatPrice, getProduct } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { NotFoundPage } from './NotFoundPage';
import styles from './ProductPage.module.css';

/** Only what the catalogue knows about this design. */
function getDetails({ colour, fabric, occasion }: Product) {
  return [
    { label: 'Colour', value: colour },
    { label: 'Fabric', value: fabric },
    { label: 'Occasion', value: occasion },
  ].filter((detail) => detail.value);
}

export function ProductPage() {
  // The address gives only the id. Everything shown comes from the catalogue.
  const product = getProduct(useParams().productId);
  // The key gives every product its own size and quantity choice.
  return product ? <ProductDetails key={product.id} product={product} /> : <NotFoundPage />;
}

function ProductDetails({ product }: { product: Product }) {
  usePageTitle(product.name);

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
