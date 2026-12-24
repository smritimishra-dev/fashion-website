// A list that is kept in the browser's localStorage. A backend can replace this file
// later, while the bag and wishlist rules stay the same.

export interface SavedList<Item> {
  /** Returns the same array until the saved text changes, as React needs. */
  get(): readonly Item[];
  /** Returns false when the browser could not save, for example when storage is blocked. */
  save(items: readonly Item[]): boolean;
  subscribe(listener: () => void): () => void;
}

function parseJson(text: string | null): unknown {
  try {
    return JSON.parse(text ?? 'null');
  } catch {
    return null;
  }
}

/** "parse" gets whatever was saved, even damaged data, and keeps only valid items. */
export function createSavedList<Item>(
  key: string,
  parse: (saved: unknown) => Item[],
  // A function, because reading localStorage can itself fail.
  getStorage: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage,
): SavedList<Item> {
  const listeners = new Set<() => void>();
  let lastText: string | null = null;
  let lastItems = parse(null);

  function readText(): string | null {
    try {
      return getStorage().getItem(key);
    } catch {
      return null;
    }
  }

  return {
    get() {
      const text = readText();
      if (text !== lastText) {
        lastText = text;
        lastItems = parse(parseJson(text));
      }
      return lastItems;
    },
    save(items) {
      try {
        getStorage().setItem(key, JSON.stringify(items));
      } catch {
        return false;
      }
      listeners.forEach((listener) => listener());
      return true;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
