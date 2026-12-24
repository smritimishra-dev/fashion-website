// Wishlist page: shows the saved products as shop cards.
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const store = window.HORStore;
  const shop = window.HORShop;
  const heading = document.getElementById('wishlist-heading');
  const items = document.getElementById('wishlist-items');
  const emptyMessage = document.getElementById('empty-wishlist');

  let shownIds;

  function renderWishlist() {
    const products = store.getWishlist();
    const ids = products.map(product => product.id).join();
    if (ids === shownIds) return; // for example when only the bag changed
    shownIds = ids;

    const hadFocus = items.contains(document.activeElement);
    shop.renderProducts(items, products);
    items.hidden = products.length === 0;
    emptyMessage.hidden = products.length > 0;
    // The button that was pressed is gone or new, so keep keyboard users on the page.
    if (hadFocus) heading.focus();
  }

  store.subscribe(renderWishlist);
  renderWishlist();
});
