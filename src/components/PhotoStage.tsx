import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';
import type { Product } from '../data/products';
import styles from './PhotoStage.module.css';
import { PhotoViewer } from './PhotoViewer';
import { ProductPhoto } from './ProductPhoto';

export interface PhotoPixels {
  width: number;
  height: number;
}

/** Files with a black line at the lower edge: how much of the height is not shown. */
const HIDDEN_AT_BOTTOM_PX: Readonly<Record<string, number>> = { '/assets/explore 5.jpg': 10 };

const PORTRAIT: PhotoPixels = { width: 736, height: 1104 };

interface PhotoStageProps {
  product: Product;
  /** For the movement from the grid to this page. */
  transition: CSSProperties | undefined;
}

/** Fills its parent with a quiet surface and shows the whole photo on it. A click opens the photo large. */
export function PhotoStage({ product, transition }: PhotoStageProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pixels, setPixels] = useState<PhotoPixels | null>(null);
  const { width, height } = pixels ?? PORTRAIT;

  // The frame gets the shape of the photo, so nothing of the outfit is cut off. A photo from the grid is already loaded here.
  useLayoutEffect(() => {
    const image = buttonRef.current?.querySelector('img');
    if (!image) return;
    const readSize = () => {
      const hidden = HIDDEN_AT_BOTTOM_PX[product.image] ?? 0;
      if (image.naturalWidth > 0) setPixels({ width: image.naturalWidth, height: image.naturalHeight - hidden });
    };
    if (image.complete) readSize();
    image.addEventListener('load', readSize);
    return () => image.removeEventListener('load', readSize);
  }, [product.image]);

  return (
    <div className={styles.stage}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.frame}
        style={{ '--shape': width / height, '--pixels': `${width}px`, ...transition } as CSSProperties}
        aria-label={`Open the photo large: ${product.name}, ${product.colour}`}
        aria-haspopup="dialog"
        disabled={!pixels}
        onClick={() => dialogRef.current?.showModal()}
      >
        <ProductPhoto product={product} isPriority />
      </button>
      {pixels && <PhotoViewer dialogRef={dialogRef} product={product} pixels={pixels} />}
    </div>
  );
}
