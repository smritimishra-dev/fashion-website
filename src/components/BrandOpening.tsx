import type { OpeningPhase } from '../hooks/useOpening';
import styles from './BrandOpening.module.css';
import { BrandSymbol } from './BrandSymbol';

/** The symbol draws itself on a black page, then grows and gives way to the page. Decoration only. */
export function BrandOpening({ phase }: { phase: OpeningPhase }) {
  if (phase === 'done') return null;
  return (
    <div className={styles.layer} data-phase={phase} aria-hidden="true">
      <BrandSymbol isDrawing />
    </div>
  );
}
