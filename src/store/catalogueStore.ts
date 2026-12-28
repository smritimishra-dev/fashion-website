import { type ShopCatalogue, getBuiltInCatalogue } from '../data/shopCatalogue';

/** Long enough for a slow phone connection, and short enough not to look broken. */
export const LONGEST_WAIT_MS = 2000;

export interface CatalogueStore {
  /** Null while the shop still waits for the first answer. */
  get(): ShopCatalogue | null;
  /** The first listener starts the request, so the admin pages never make it. */
  subscribe(listener: () => void): () => void;
  /** Uses an answer that came after the wait. Called when the page changes, so no price jumps while somebody reads. */
  showLateAnswer(): void;
  /** For the bag: a right total is more important than a quiet page. Returns the function that ends it. */
  showLateAnswerAtOnce(): () => void;
}

/**
 * Asks the database once per visit. Without an answer in time the shop shows its built-in products.
 * "load" is null when no database is connected.
 */
export function createCatalogueStore(load: (() => Promise<ShopCatalogue>) | null): CatalogueStore {
  const listeners = new Set<() => void>();
  let shown = load ? null : getBuiltInCatalogue(true);
  let lateAnswer: ShopCatalogue | null = null;
  let isStarted = false;
  let isWaitingInBag = false;

  function show(catalogue: ShopCatalogue): void {
    shown = catalogue;
    lateAnswer = null;
    listeners.forEach((listener) => listener());
  }

  function showBuiltIn(): void {
    if (!shown) show(getBuiltInCatalogue(false));
  }

  function showLateAnswer(): void {
    if (lateAnswer) show(lateAnswer);
  }

  async function start(): Promise<void> {
    if (isStarted || !load) return;
    isStarted = true;
    const timer = setTimeout(showBuiltIn, LONGEST_WAIT_MS);
    try {
      const answer = await load();
      if (!shown || isWaitingInBag) show(answer);
      else lateAnswer = answer;
    } catch {
      showBuiltIn();
    }
    clearTimeout(timer);
  }

  return {
    get: () => shown,
    subscribe(listener) {
      listeners.add(listener);
      void start();
      return () => listeners.delete(listener);
    },
    showLateAnswer,
    showLateAnswerAtOnce() {
      isWaitingInBag = true;
      showLateAnswer();
      return () => {
        isWaitingInBag = false;
      };
    },
  };
}
