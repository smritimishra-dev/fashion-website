import { useEffect, useState } from 'react';
import { useNavigationType } from 'react-router';
import { isNewArrival } from '../utils/arrival';
import { prefersReducedMotion } from './usePrefersReducedMotion';

/** The symbol covers the page, then it opens. A visitor who does not want to wait skips it. */
export type OpeningPhase = 'covered' | 'opening' | 'skipped' | 'done';

const TIME_MS = { covered: 1100, opening: 700, skipped: 200 } as const;

let hasGoneThroughHistory = false;
window.addEventListener('popstate', () => {
  hasGoneThroughHistory = true;
});

function getLoadType(): string | undefined {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return navigation?.type;
}

/** Plays once, when the component appears. Timers and not animation events lead through it, so it always ends. */
export function useOpening(): OpeningPhase {
  const navigationType = useNavigationType();
  const [phase, setPhase] = useState<OpeningPhase>(() => {
    const arrival = { navigationType, hasGoneThroughHistory, loadType: getLoadType(), scrollY: window.scrollY };
    return isNewArrival(arrival) && !prefersReducedMotion() ? 'covered' : 'done';
  });

  useEffect(() => {
    if (phase === 'done') return;
    const timer = setTimeout(() => setPhase(phase === 'covered' ? 'opening' : 'done'), TIME_MS[phase]);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'covered' && phase !== 'opening') return;
    const skip = () => setPhase('skipped');
    // Not for the key that opened the link and is still held down.
    const skipByKey = (event: KeyboardEvent) => !event.repeat && skip();
    // A new page is moved to its top. That is not a scroll of the visitor.
    const skipByScroll = () => window.scrollY > 0 && skip();
    // While it opens, a click already belongs to the page.
    if (phase === 'covered') window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skipByKey);
    window.addEventListener('scroll', skipByScroll, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skipByKey);
      window.removeEventListener('scroll', skipByScroll);
    };
  }, [phase]);

  return phase;
}
