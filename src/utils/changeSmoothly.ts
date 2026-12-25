import { flushSync } from 'react-dom';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';

/** Elements with a view-transition-name glide to their new place. Without browser support the change is instant. */
export function changeSmoothly(change: () => void): void {
  if (!document.startViewTransition || prefersReducedMotion()) {
    change();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(change));
  // A second quick change ends the first movement. That is fine, both changes are made.
  transition.ready.catch(() => undefined);
}
