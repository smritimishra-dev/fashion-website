import { useParams, useViewTransitionState } from 'react-router';
import { BuyBox } from '../components/BuyBox';
import { ColourShelf } from '../components/ColourShelf';
import { Link } from '../components/Link';
import { PhotoStage } from '../components/PhotoStage';
import { ViewSwitch } from '../components/ViewSwitch';
import { WishlistButton } from '../components/WishlistButton';
import { getPhotoTransition } from '../components/photoSize';
import { type Product, formatPrice, getProduct, getProductPath } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { useProductView } from '../hooks/useProductView';
import { NotFoundPage } from './NotFoundPage';
import styles from './ProductPage.module.css';

/** Only what the catalogue knows about this design. */
function getDetails({ colour, fabric, occasion }: Product) {
  return [
    { label: 'Colour', value: colour },
    { label: 'Material', value: fabric },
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
  const isChanging = useViewTransitionState(getProductPath(product));

  return (
    <>
      <article className={styles.page} data-view={useProductView()}>
        <div className={styles.first}>
          <div className={styles.title}>
            <h1>{product.name}</h1>
            <p className={styles.price}>{formatPrice(product.price)}</p>
          </div>
          <div className={styles.photo}>
            <PhotoStage product={product} transition={isChanging ? getPhotoTransition(product) : undefined} />
          </div>
        </div>
        <div className={styles.buy}>
          <BuyBox product={product} />
        </div>
        <div className={styles.more}>
          <WishlistButton product={product} hasText />
          <Link to="/book" className="text-link">
            Book an appointment
          </Link>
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
        </div>
      </article>
      <ViewSwitch />
      <section className="section" data-reveal aria-labelledby="colours-title">
        <h2 id="colours-title" className={styles.shelfTitle}>
          Try another colour
        </h2>
        <ColourShelf exceptId={product.id} />
      </section>
    </>
  );
}
