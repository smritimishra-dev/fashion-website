import { type RefObject, useLayoutEffect, useRef } from 'react';
import { useNavigationType } from 'react-router';
import { prefersReducedMotion } from './usePrefersReducedMotion';

const MAX_STEPS = 3;

function isFirstVisit(): boolean {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return navigation?.type === 'navigate';
}

/**
 * Elements with data-reveal below the first screen appear softly, once, when they come into view.
 * What arrives later on the same page, when "isReady" becomes true, is included.
 * Only this script hides them, so without it, after Back and in print everything is simply there.
 */
export function useScrollReveal(rootRef: RefObject<HTMLElement | null>, pathname: string, isReady: boolean): void {
  const navigationType = useNavigationType();
  const firstPathname = useRef(pathname);
  const lastPathname = useRef<string | null>(null);

  useLayoutEffect(() => {
    const isFirstPage = firstPathname.current === pathname;
    firstPathname.current = '';
    const isReturning = navigationType === 'POP' && !(isFirstPage && isFirstVisit());
    if (isReturning || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

    // On the same page, what the visitor has already seen stays as it is.
    const selector = lastPathname.current === pathname ? '[data-reveal="true"]' : '[data-reveal]';
    lastPathname.current = pathname;

    // The large margin at the top includes everything that a fast scroll jumped over.
    const observer = new IntersectionObserver(showVisible, { rootMargin: '100000px 0px -8% 0px' });
    const waiting = [...(rootRef.current?.querySelectorAll<HTMLElement>(selector) ?? [])].filter(
      (element) => element.getBoundingClientRect().top + window.scrollY >= window.innerHeight,
    );
    for (const element of waiting) {
      element.dataset.reveal = 'waiting';
      observer.observe(element);
    }

    function showVisible(entries: IntersectionObserverEntry[]) {
      const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement);
      // Neighbours follow each other.
      visible.forEach((element, index) => {
        element.style.setProperty('--step', String(Math.min(index, MAX_STEPS)));
        element.dataset.reveal = 'shown';
        observer.unobserve(element);
      });
    }

    return () => {
      observer.disconnect();
      firstPathname.current = isFirstPage ? pathname : '';
      for (const element of waiting) {
        if (element.dataset.reveal === 'waiting') element.dataset.reveal = 'true';
      }
    };
    // Only a new page starts this again, not a new search in the address.
  }, [pathname, rootRef, isReady]);
}
