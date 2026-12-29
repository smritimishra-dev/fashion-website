import type { CatalogueProduct } from '../data/catalogue';
import { getOffer } from '../data/offers';
import { formatPrice } from '../data/products';
import styles from './admin.module.css';

/** The price, or the old and the new one with the percent. */
export function PriceText({ product }: { product: CatalogueProduct }) {
  const { price, reduction } = getOffer(product, null);
  if (!reduction) return formatPrice(price);
  return (
    <>
      <span className="visually-hidden">old price </span>
      <s>{formatPrice(reduction.oldPrice)}</s> <span className="visually-hidden">new price </span>
      <strong className={styles.newPrice}>{formatPrice(price)}</strong> ({reduction.percent}% off)
    </>
  );
}
