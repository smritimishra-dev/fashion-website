import { useEffect, useRef } from 'react';
import { focusMain } from '../utils/focusMain';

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
      focusMain();
    }
  }, [itemCount]);
}
