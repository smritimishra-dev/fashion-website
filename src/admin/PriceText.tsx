import type { CatalogueProduct } from '../data/catalogue';
import { type Sale, getOffer } from '../data/offers';
import { formatPrice } from '../data/products';
import styles from './admin.module.css';

interface PriceTextProps {
  product: CatalogueProduct;
  /** The sale that is running now. */
  sale: Sale | null;
}

/** The price, or the old and the new one with the percent. */
export function PriceText({ product, sale }: PriceTextProps) {
  const { price, reduction } = getOffer(product, sale);
  if (!reduction) return formatPrice(price);
  return (
    <>
      <span className="visually-hidden">old price </span>
      <s>{formatPrice(reduction.oldPrice)}</s> <span className="visually-hidden">new price </span>
      <strong className={styles.newPrice}>{formatPrice(price)}</strong> ({reduction.percent}% off
      {reduction.isFromSale && ' in the sale'})
    </>
  );
}
