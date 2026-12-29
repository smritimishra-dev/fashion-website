import { useRef } from 'react';
import { DEPARTMENT_NAMES, type Department } from '../data/departments';
import type { StartPhoto } from '../data/departmentStarts';
import { type Product, countDesigns } from '../data/products';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import styles from './DepartmentStart.module.css';
import { MovingPhotos } from './MovingPhotos';
import { PictureStart } from './PictureStart';
import { ProductGrid } from './ProductGrid';

interface DepartmentStartProps {
  department: Department;
  photos: readonly StartPhoto[];
  products: readonly Product[];
}

/** A department that opens with moving photos, and all its designs below them. */
export function DepartmentStart({ department, photos, products }: DepartmentStartProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  function showDesigns() {
    const heading = headingRef.current;
    heading?.closest('section')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // The next Tab leads to the first design.
    heading?.focus({ preventScroll: true });
  }

  return (
    <>
      <PictureStart
        title={DEPARTMENT_NAMES[department]}
        picture={<MovingPhotos photos={photos} />}
        isOpening={false}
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
