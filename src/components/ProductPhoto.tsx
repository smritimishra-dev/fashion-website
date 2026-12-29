import { useState } from 'react';
import type { Product } from '../data/products';
import styles from './ProductPhoto.module.css';

/** Hides only a photo that is really still loading, so one from the cache is there at once. */
export function markWhileLoading(image: HTMLImageElement | null) {
  if (image && !image.complete) image.dataset.loading = 'true';
}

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
      ref={markWhileLoading}
      className={styles.photo}
      src={product.image}
      alt={isDecorative ? '' : `${product.name}, ${product.colour}`}
      loading={isPriority ? 'eager' : 'lazy'}
      onLoad={(event) => delete event.currentTarget.dataset.loading}
      onError={() => setFailedImage(product.image)}
    />
  );
}
