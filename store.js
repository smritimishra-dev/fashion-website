/*
 * Shop store: the only code that reads or writes the bag and the wishlist.
 *
 * Only ids, sizes and quantities are saved. Name, price and photo always come
 * from the catalogue, so a changed URL or edited storage cannot change a price.
 * A backend would replace readList() and writeList(). They answer at once today,
 * so code that waits for a server also needs its callers to wait.
 */
(function (root) {
  'use strict';

  const BAG_KEY = 'hof_bag_v1';
  const WISHLIST_KEY = 'hof_wishlist_v1';
  const MAX_QUANTITY = 99;

  // getStorage is a function because reading window.localStorage can itself throw.
  function createStore(catalog, getStorage) {
    const listeners = new Set();

    function readList(key) {
      try {
        const value = JSON.parse(getStorage().getItem(key));
        return Array.isArray(value) ? value : [];
      } catch (error) {
        return [];
      }
    }

    // Returns false when the browser refuses to save, for example when storage is full.
    function writeList(key, list) {
      try {
        getStorage().setItem(key, JSON.stringify(list));
      } catch (error) {
        return false;
      }
      refresh();
      return true;
    }

    // The listener runs after every change to the bag or the wishlist.
    function subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }

    function refresh() {
      listeners.forEach(listener => listener());
    }

    function cleanQuantity(value) {
      const quantity = Math.floor(Number(value));
      return quantity >= 1 ? Math.min(quantity, MAX_QUANTITY) : 0;
    }

    function findLine(lines, id, size) {
      return lines.find(line => line.id === id && line.size === size);
    }

    // Adds to the matching line, or starts a new one.
    function mergeLine(lines, id, size, quantity) {
      const line = findLine(lines, id, size);
      if (line) {
        line.quantity = cleanQuantity(line.quantity + quantity);
      } else {
        lines.push({ id, size, quantity });
      }
    }

    // Saved lines as { id, size, quantity }, without unknown products and bad values.
    function readBagLines() {
      const lines = [];
      readList(BAG_KEY).forEach(item => {
        const quantity = cleanQuantity(item?.quantity);
        if (!quantity || !catalog.getProduct(item.id)) return;
        const size = catalog.SIZES.includes(item.size) ? item.size : catalog.DEFAULT_SIZE;
        mergeLine(lines, item.id, size, quantity);
      });
      return lines;
    }

    function getBag() {
      return readBagLines().map(({ id, size, quantity }) => {
        const product = catalog.getProduct(id);
        return { product, size, quantity, lineTotal: product.price * quantity };
      });
    }

    function getBagCount() {
      return readBagLines().reduce((sum, line) => sum + line.quantity, 0);
    }

    function getBagTotal() {
      return getBag().reduce((sum, line) => sum + line.lineTotal, 0);
    }

    // Returns true when the item was saved.
    function addToBag(id, size = catalog.DEFAULT_SIZE, quantity = 1) {
      const amount = cleanQuantity(quantity);
      if (!catalog.getProduct(id) || !catalog.SIZES.includes(size) || !amount) return false;
      const lines = readBagLines();
      mergeLine(lines, id, size, amount);
      return writeList(BAG_KEY, lines);
    }

    // A quantity of 0 removes the line.
    function setBagQuantity(id, size, quantity) {
      const lines = readBagLines();
      const line = findLine(lines, id, size);
      if (!line) return false;
      line.quantity = cleanQuantity(quantity);
      return writeList(BAG_KEY, lines.filter(item => item.quantity > 0));
    }

    function removeFromBag(id, size) {
      return setBagQuantity(id, size, 0);
    }

    function readWishlistIds() {
      const ids = readList(WISHLIST_KEY).map(item => item?.id);
      return [...new Set(ids)].filter(id => catalog.getProduct(id));
    }

    function getWishlist() {
      return readWishlistIds().map(id => catalog.getProduct(id));
    }

    function isInWishlist(id) {
      return readWishlistIds().includes(id);
    }

    // Returns true when the change was saved. isInWishlist() gives the new state.
    function toggleWishlist(id) {
      if (!catalog.getProduct(id)) return false;
      const ids = readWishlistIds();
      const next = ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id];
      return writeList(WISHLIST_KEY, next.map(item => ({ id: item })));
    }

    return Object.freeze({
      MAX_QUANTITY,
      getBag,
      getBagCount,
      getBagTotal,
      addToBag,
      setBagQuantity,
      removeFromBag,
      getWishlist,
      isInWishlist,
      toggleWishlist,
      subscribe,
      refresh
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createStore, BAG_KEY, WISHLIST_KEY };
    return;
  }

  const store = createStore(root.HORCatalog, () => root.localStorage);
  root.HORStore = store;

  // Keep the page current when another tab changes the bag, or when the Back
  // button brings back an old copy of the page.
  root.addEventListener('storage', event => {
    if ([null, BAG_KEY, WISHLIST_KEY].includes(event.key)) store.refresh();
  });
  root.addEventListener('pageshow', event => {
    if (event.persisted) store.refresh();
  });
})(globalThis);
