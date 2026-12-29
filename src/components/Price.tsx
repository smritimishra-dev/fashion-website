import { getOffer } from '../data/offers';
import { type Product, formatPrice } from '../data/products';
import { useCatalogue } from '../store/useCatalogue';
import styles from './Price.module.css';

/** The price. When it is reduced: the old one, the new one and the percent, also in words for screen readers. */
export function Price({ product }: { product: Product }) {
  const sale = useCatalogue()?.sale ?? null;
  const { price, reduction } = getOffer(product, sale);
  if (!reduction) return formatPrice(price);
  return (
    <span className={styles.price}>
      <span>
        <span className="visually-hidden">Old price </span>
        <s>{formatPrice(reduction.oldPrice)}</s>
      </span>{' '}
      <span className={styles.newPrice}>
        <span className="visually-hidden">New price </span>
        {formatPrice(price)}
      </span>{' '}
      <span className={styles.percent}>{reduction.percent}% off</span>
    </span>
  );
}
