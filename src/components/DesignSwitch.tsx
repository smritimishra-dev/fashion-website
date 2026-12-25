import { useLayoutEffect } from 'react';
import { Link } from 'react-router';
import { DESIGNS, saveDesign, useDesign } from '../hooks/useDesign';
import styles from './DesignSwitch.module.css';

/** Temporary: switches between the design directions on every page. */
export function DesignSwitch() {
  const current = useDesign();

  useLayoutEffect(() => {
    saveDesign(current);
    document.documentElement.dataset.design = current;
  }, [current]);

  return (
    <nav className={styles.bar} aria-label="Design preview">
      {DESIGNS.map(({ value, label }) => (
        <Link key={value} to={`?design=${value}`} replace aria-current={value === current ? 'true' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
