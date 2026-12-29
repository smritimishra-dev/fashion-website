import { getSaleState } from '../data/offers';
import { type ShopCatalogue, getBuiltInCatalogue } from '../data/shopCatalogue';

/** Long enough for a slow phone connection, and short enough not to look broken. */
export const LONGEST_WAIT_MS = 2000;
/** With an older answer, the next page asks the database again. */
export const FRESH_FOR_MS = 60_000;
/** Coming back sends more than one event. Short, so that a price just saved in the admin pages is seen. */
export const SHORTEST_PAUSE_MS = 1000;
/** Right after a page change nobody has read a price yet, so a quick answer can still be shown. */
export const NOT_READING_YET_MS = 1000;
/** How often the bag looks whether the sale is over. */
const BAG_CHECK_MS = 1000;

export interface CatalogueStore {
  /** Null while the shop still waits for the first answer. */
  get(): ShopCatalogue | null;
  /** The first listener starts the request, so the admin pages never make it. */
  subscribe(listener: () => void): () => void;
  /**
   * For every page change. Shows an answer that came while somebody was reading, takes away a sale
   * that is over, and asks the database again when the last answer is old.
   */
  openPage(): void;
  /** For a visitor who comes back to the tab. The same, but it asks the database in any case. */
  comeBack(): void;
  /** For the bag: a right total is more important than a quiet page. Returns the function that ends it. */
  showAnswersAtOnce(): () => void;
}

/**
 * Asks the database at the first page, and again from time to time. No price changes while somebody reads:
 * a later answer waits for the next page. Without a first answer in time the shop shows its built-in products.
 * "load" is null when no database is connected.
 */
export function createCatalogueStore(load: (() => Promise<ShopCatalogue>) | null): CatalogueStore {
  const listeners = new Set<() => void>();
  let shown = load ? null : getBuiltInCatalogue(true);
  let waitingAnswer: ShopCatalogue | null = null;
  /** Null until the first request. */
  let lastAskedAt: number | null = null;
  let lastRequest = 0;
  let notReadingUntil = 0;
  let isInBag = false;

  function show(catalogue: ShopCatalogue): void {
    waitingAnswer = null;
    shown = withoutEndedSale(catalogue);
    listeners.forEach((listener) => listener());
  }

  /** The end of a sale is known, so this needs no answer of the database. */
  function dropEndedSale(): void {
    if (shown && withoutEndedSale(shown) !== shown) show(shown);
  }

  function showBuiltIn(): void {
    if (!shown) show(getBuiltInCatalogue(false));
  }

  function showWhatIsKnown(): void {
    if (waitingAnswer) show(waitingAnswer);
    else dropEndedSale();
  }

  async function ask(): Promise<void> {
    if (!load) return;
    lastAskedAt = Date.now();
    lastRequest += 1;
    const request = lastRequest;
    try {
      const answer = await load();
      // A slow answer must not take the place of a newer one. While nothing is shown, any answer helps.
      if (shown && request !== lastRequest) return;
      if (!shown || isInBag || Date.now() < notReadingUntil) show(answer);
      else waitingAnswer = answer;
    } catch {
      // What is shown stays, and a later page asks again.
      showBuiltIn();
    }
  }

  function start(): void {
    if (lastAskedAt !== null || !load) return;
    const timer = setTimeout(showBuiltIn, LONGEST_WAIT_MS);
    void ask().then(() => clearTimeout(timer));
  }

  function refresh(oldestMs: number): void {
    // The first page asks by itself, see start().
    if (lastAskedAt === null) return;
    notReadingUntil = Date.now() + NOT_READING_YET_MS;
    showWhatIsKnown();
    if (Date.now() - lastAskedAt >= oldestMs) void ask();
  }

  return {
    get: () => shown,
    subscribe(listener) {
      listeners.add(listener);
      start();
      return () => listeners.delete(listener);
    },
    openPage: () => refresh(FRESH_FOR_MS),
    comeBack: () => refresh(SHORTEST_PAUSE_MS),
    showAnswersAtOnce() {
      isInBag = true;
      showWhatIsKnown();
      const timer = setInterval(dropEndedSale, BAG_CHECK_MS);
      return () => {
        isInBag = false;
        clearInterval(timer);
      };
    },
  };
}

/**
 * The same object when there is nothing to take away. Whether a sale has started is not asked here: the database
 * sends only a running one, and the clock of the visitor can be a little behind.
 */
function withoutEndedSale(catalogue: ShopCatalogue): ShopCatalogue {
  const isOver = catalogue.sale && getSaleState(catalogue.sale, Date.now()) === 'ended';
  return isOver ? { ...catalogue, sale: null } : catalogue;
}
