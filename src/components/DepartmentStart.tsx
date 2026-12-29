import { useRef, useState } from 'react';
import { DEPARTMENT_NAMES, type Department } from '../data/departments';
import type { StartPhoto } from '../data/departmentStarts';
import { type Product, countDesigns } from '../data/products';
import { useOpening } from '../hooks/useOpening';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { BrandOpening } from './BrandOpening';
import styles from './DepartmentStart.module.css';
import { MovingPhotos } from './MovingPhotos';
import { PictureStart } from './PictureStart';
import { ProductGrid } from './ProductGrid';

interface DepartmentStartProps {
  department: Department;
  photos: readonly StartPhoto[];
  products: readonly Product[];
}

/** A department that opens with the symbol and moving photos, and all its designs below them. */
export function DepartmentStart({ department, photos, products }: DepartmentStartProps) {
  const phase = useOpening();
  const [hasOpening] = useState(phase !== 'done');
  const isCovered = phase === 'covered';
  const headingRef = useRef<HTMLHeadingElement>(null);

  function showDesigns() {
    const heading = headingRef.current;
    // The next Tab leads to the first design. First the focus, because it would stop a smooth scroll.
    heading?.focus({ preventScroll: true });
    heading?.closest('section')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  return (
    <>
      <BrandOpening phase={phase} />
      <PictureStart
        title={DEPARTMENT_NAMES[department]}
        picture={<MovingPhotos photos={photos} isCovered={isCovered} />}
        isCovered={isCovered}
        isOpening={hasOpening && !isCovered}
      >
        <button type="button" className="button button-light" onClick={showDesigns}>
          Explore the designs
        </button>
      </PictureStart>
      <section className={`section ${styles.designs}`} aria-labelledby="designs-title">
        <div className={styles.heading} data-reveal>
          <h2 ref={headingRef} id="designs-title" tabIndex={-1}>
            Explore
          </h2>
          <p>{countDesigns(products.length)}</p>
        </div>
        <ProductGrid products={products} expectedCount={0} />
      </section>
    </>
  );
}
