import { useParams, useViewTransitionState } from 'react-router';
import { BuyBox } from '../components/BuyBox';
import { ColourShelf } from '../components/ColourShelf';
import { Link } from '../components/Link';
import { PhotoStage } from '../components/PhotoStage';
import { Price } from '../components/Price';
import { WishlistButton } from '../components/WishlistButton';
import { getPhotoTransition } from '../components/photoSize';
import { type Product, getProduct, getProductPath } from '../data/products';
import type { ShopCatalogue } from '../data/shopCatalogue';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import { MessagePage } from './MessagePage';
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
  const { productId } = useParams();
  const catalogue = useCatalogue();
  if (!catalogue) return <WaitingPage />;

  const product = getProduct(catalogue.products, productId);
  if (!product) {
    return (
      <MessagePage
        title="Design not available"
        text={
          catalogue.isComplete
            ? 'This design is not in the shop at the moment, or the link is incomplete.'
            : 'This design cannot be shown right now. Please try again later.'
        }
      />
    );
  }
  // The key gives every product its own size and quantity choice.
  return <ProductDetails key={product.id} product={product} catalogue={catalogue} />;
}

/** Only the surface of the photo, until the shop knows its products. */
function WaitingPage() {
  return (
    <div className={styles.page}>
      <p className="visually-hidden">Loading the design</p>
      <div className={styles.first}>
        <div className={`${styles.photo} ${styles.waiting}`} />
      </div>
    </div>
  );
}

function ProductDetails({ product, catalogue }: { product: Product; catalogue: ShopCatalogue }) {
  usePageTitle(product.name);
  const isChanging = useViewTransitionState(getProductPath(product));

  return (
    <>
      <article className={styles.page}>
        <div className={styles.first}>
          <div className={styles.title}>
            <h1>{product.name}</h1>
            <p className={styles.price}>
              <Price product={product} />
            </p>
          </div>
          <div className={styles.photo}>
            <PhotoStage product={product} transition={isChanging ? getPhotoTransition(product) : undefined} />
          </div>
        </div>
        <div className={styles.buy}>
          <BuyBox product={product} catalogue={catalogue} />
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
      <section className="section" data-reveal aria-labelledby="colours-title">
        <h2 id="colours-title" className={styles.shelfTitle}>
          Try another colour
        </h2>
        <ColourShelf products={catalogue.products} exceptId={product.id} />
      </section>
    </>
  );
}
