import { useId } from 'react';
import styles from './BrandSymbol.module.css';

interface BrandSymbolProps {
  /** The line draws itself once. */
  isDrawing: boolean;
}

/** H and R in one line. Decoration only: the name of the shop is always written next to it. */
export function BrandSymbol({ isDrawing }: BrandSymbolProps) {
  // The symbol can be on the page twice.
  const lineId = useId();

  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
      {isDrawing && (
        // A wider line that uncovers the symbol, from the H to the leg of the R.
        <mask id={lineId} className={styles.line} maskUnits="userSpaceOnUse" width="48" height="48">
          <g fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="1">
            <path pathLength="1" d="M5.75 4v40" />
            <path pathLength="1" d="M5.75 24.25H28a9.25 9.25 0 0 0 0-18.5H16.75V44" />
            <path pathLength="1" d="M27 23l16 23" />
          </g>
        </mask>
      )}
      <path
        mask={isDrawing ? `url(#${lineId})` : undefined}
        d="M4 4h3.5v18.5H15V4h13a10.25 10.25 0 0 1 2.3 20.25L43 44h-4.2L26.4 26H18.5v18H15V26H7.5v18H4zM18.5 7.5v15H28a7.5 7.5 0 0 0 0-15z"
      />
    </svg>
  );
}
