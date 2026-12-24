import { useCallback, useSyncExternalStore } from 'react';
import type { SavedValue } from './savedValue';

export function useSavedValue<Value>(saved: SavedValue<Value>): Value {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const unsubscribe = saved.subscribe(onChange);
      // Another tab changed the value, or the Back button brought back an old page.
      window.addEventListener('storage', onChange);
      window.addEventListener('pageshow', onChange);
      return () => {
        unsubscribe();
        window.removeEventListener('storage', onChange);
        window.removeEventListener('pageshow', onChange);
      };
    },
    [saved],
  );
  return useSyncExternalStore(subscribe, saved.get);
}
