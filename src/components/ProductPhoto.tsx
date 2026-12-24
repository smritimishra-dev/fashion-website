import { useState } from 'react';
import type { Product } from '../data/products';
import styles from './ProductPhoto.module.css';

interface ProductPhotoProps {
  product: Product;
  /** A repeated photo that adds no information for screen readers. */
  isDecorative?: boolean;
  /** Load at once, for photos that are visible when the page opens. */
  isPriority?: boolean;
}

/** Fills its parent, and shows a message in its place when the photo cannot load. */
export function ProductPhoto({ product, isDecorative = false, isPriority = false }: ProductPhotoProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (failedImage === product.image) {
    return <div className={styles.missing}>{!isDecorative && 'Photo not available'}</div>;
  }
  return (
    <img
      className={styles.photo}
      src={product.image}
      alt={isDecorative ? '' : `${product.name}, ${product.colour}`}
      loading={isPriority ? 'eager' : 'lazy'}
      onError={() => setFailedImage(product.image)}
    />
  );
}
