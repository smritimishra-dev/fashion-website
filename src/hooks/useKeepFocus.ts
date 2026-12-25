import { useEffect, useRef } from 'react';

/**
 * When a list gets shorter, the button that was pressed can disappear and the
 * keyboard focus with it. This moves the focus to the page content instead.
 */
export function useKeepFocus(itemCount: number): void {
  const previousCount = useRef(itemCount);

  useEffect(() => {
    const isShorter = itemCount < previousCount.current;
    previousCount.current = itemCount;
    if (isShorter && document.activeElement === document.body) {
      // Without scrolling, so the rest of the list stays where the visitor sees it.
      document.querySelector('main')?.focus({ preventScroll: true });
    }
  }, [itemCount]);
}
