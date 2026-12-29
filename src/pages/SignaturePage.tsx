import { useViewTransitionState } from 'react-router';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { Price } from '../components/Price';
import { ProductPhoto } from '../components/ProductPhoto';
import { WishlistButton } from '../components/WishlistButton';
import { getPhotoSize, getPhotoTransition } from '../components/photoSize';
import { type Product, getCollection, getProductPath, getSignatureText } from '../data/products';
import { isSoldOut } from '../data/shopCatalogue';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import styles from './SignaturePage.module.css';

const WAITING_PLACES = [1, 2];

export function SignaturePage() {
  usePageTitle('Signature');
  const catalogue = useCatalogue();
  const products = catalogue && getCollection(catalogue.products, 'signature');

  return (
    <section className="section">
      <PageIntro title="Signature" text={products ? getSignatureText(products.length) : ''} />
      <ul className={styles.pieces}>
        {products
          ? products.map((product, index) => (
              <li key={product.id} data-reveal>
                <Piece product={product} isPriority={index === 0} />
              </li>
            ))
          : WAITING_PLACES.map((place) => (
              <li key={place}>
                <div className={styles.photo} style={getPhotoSize()} />
              </li>
            ))}
      </ul>
    </section>
  );
}

function Piece({ product, isPriority }: { product: Product; isPriority: boolean }) {
  const path = getProductPath(product);
  const isOpening = useViewTransitionState(path);
  const catalogue = useCatalogue();

  return (
    <>
      <Link
        to={path}
        className={styles.photo}
        style={{ ...getPhotoSize(product), ...(isOpening && getPhotoTransition(product)) }}
      >
        <ProductPhoto product={product} isPriority={isPriority} />
      </Link>
      <div className={styles.text}>
        <h2>{product.name}</h2>
        <p className={styles.price}>
          <Price product={product} />
          {catalogue && isSoldOut(catalogue, product) && ', sold out'}
        </p>
        <p>{product.description}</p>
        <div className={styles.actions}>
          <Link to={path} className="button" aria-label={`View design: ${product.name}`}>
            View design
          </Link>
          <WishlistButton product={product} hasText />
        </div>
      </div>
    </>
  );
}
