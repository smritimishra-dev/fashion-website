import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { PRODUCT_VIEWS, saveProductView, useProductView } from '../hooks/useProductView';
import styles from './ViewSwitch.module.css';

/** Temporary: shows the three arrangements of the product page. */
export function ViewSwitch() {
  const current = useProductView();
  const [, setSearchParams] = useSearchParams();

  useEffect(() => saveProductView(current), [current]);

  return (
    <div role="group" className={styles.switch} aria-label="Page view preview">
      {PRODUCT_VIEWS.map((view) => (
        <button
          key={view}
          type="button"
          aria-label={`View ${view}`}
          aria-pressed={view === current}
          onClick={() => setSearchParams({ view }, { replace: true, viewTransition: true })}
        >
          {view}
        </button>
      ))}
    </div>
  );
}
