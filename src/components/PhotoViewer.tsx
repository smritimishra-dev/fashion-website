import { type MouseEvent, type RefObject, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { Product } from '../data/products';
import { Icon } from './Icon';
import type { PhotoPixels } from './PhotoStage';
import styles from './PhotoViewer.module.css';

/** Below this the larger photo would show hardly more than the whole one. */
const SMALLEST_USEFUL_ZOOM = 1.15;
/** The room for the buttons above and below the photo. The style file uses the same value. */
const BARS_PX = 112;

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

interface PhotoViewerProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  product: Product;
  pixels: PhotoPixels;
}

/** The photo over the whole window. Zoom shows every pixel of the file, never more, so it stays sharp. */
export function PhotoViewer({ dialogRef, product, pixels }: PhotoViewerProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const fittingWidth = useSyncExternalStore(subscribeToResize, () =>
    Math.min(window.innerWidth, ((window.innerHeight - BARS_PX) * pixels.width) / pixels.height),
  );
  const canZoom = pixels.width / fittingWidth >= SMALLEST_USEFUL_ZOOM;
  const isLarge = isZoomed && canZoom;

  /** Keeps the chosen point of the photo in the middle. The zoom button uses the middle of the photo. */
  function toggleZoom(x = 0.5, y = 0.5) {
    flushSync(() => setIsZoomed(!isLarge));
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = x * scroller.scrollWidth - scroller.clientWidth / 2;
    scroller.scrollTop = y * scroller.scrollHeight - scroller.clientHeight / 2;
  }

  function zoomAtPointer(event: MouseEvent<HTMLImageElement>) {
    if (!canZoom) return;
    const box = event.currentTarget.getBoundingClientRect();
    toggleZoom((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.viewer}
      aria-label={`Photo: ${product.name}`}
      onClose={() => setIsZoomed(false)}
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Close photo"
        onClick={() => dialogRef.current?.close()}
      >
        <Icon name="close" />
      </button>
      {/* In the tab order only while there is something to move with the arrow keys. */}
      <div
        ref={scrollerRef}
        className={styles.scroller}
        role={isLarge ? 'region' : undefined}
        aria-label={isLarge ? 'Enlarged photo, move it with the arrow keys' : undefined}
        tabIndex={isLarge ? 0 : undefined}
      >
        <img
          src={product.image}
          alt={`${product.name}, ${product.colour}`}
          width={isLarge ? pixels.width : Math.min(fittingWidth, pixels.width)}
          style={{ aspectRatio: pixels.width / pixels.height }}
          data-zoom={canZoom ? (isLarge ? 'out' : 'in') : undefined}
          onClick={zoomAtPointer}
        />
      </div>
      <div className={styles.bar}>
        {canZoom ? (
          <button type="button" className="text-link" onClick={() => toggleZoom()}>
            {isLarge ? 'Show whole photo' : 'Zoom in'}
          </button>
        ) : (
          <p>This photo is already shown in full size. It is too small to zoom in.</p>
        )}
      </div>
    </dialog>
  );
}
