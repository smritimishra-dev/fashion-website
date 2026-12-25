import { usePrefersReducedMotion } from './usePrefersReducedMotion';

// Not every browser has this, and TypeScript does not know it.
function prefersLessData(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(connection?.saveData);
}

/** True when the visitor accepts motion and data use. */
export function useCanAutoplay(): boolean {
  return !usePrefersReducedMotion() && !prefersLessData();
}
