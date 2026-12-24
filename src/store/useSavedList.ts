import { useCallback, useSyncExternalStore } from 'react';
import type { SavedList } from './savedList';

export function useSavedList<Item>(list: SavedList<Item>): readonly Item[] {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const unsubscribe = list.subscribe(onChange);
      // Another tab changed the list, or the Back button brought back an old page.
      window.addEventListener('storage', onChange);
      window.addEventListener('pageshow', onChange);
      return () => {
        unsubscribe();
        window.removeEventListener('storage', onChange);
        window.removeEventListener('pageshow', onChange);
      };
    },
    [list],
  );
  return useSyncExternalStore(subscribe, list.get);
}
