// A value that is kept in the browser's localStorage. A backend can replace this file
// later, while the rules of the bag, wishlist and forms stay the same.

export interface SavedValue<Value> {
  /** Returns the same object until the saved text changes, as React needs. */
  get(): Value;
  /** Returns false when the browser could not save, for example when storage is blocked. */
  save(value: Value): boolean;
  subscribe(listener: () => void): () => void;
}

function parseJson(text: string | null): unknown {
  try {
    return JSON.parse(text ?? 'null');
  } catch {
    return null;
  }
}

/** "parse" gets whatever was saved, even damaged data, and keeps only what is valid. */
export function createSavedValue<Value>(
  key: string,
  parse: (saved: unknown) => Value,
  // A function, because reading localStorage can itself fail.
  getStorage: () => Pick<Storage, 'getItem' | 'setItem'> = () => localStorage,
): SavedValue<Value> {
  const listeners = new Set<() => void>();
  let lastText: string | null = null;
  let lastValue = parse(null);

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
        lastValue = parse(parseJson(text));
      }
      return lastValue;
    },
    save(value) {
      try {
        getStorage().setItem(key, JSON.stringify(value));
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
