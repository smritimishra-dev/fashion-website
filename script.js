/*
 * Shared shop interface: product cards, bag and wishlist buttons, header counts
 * and notifications. Load products.js and store.js before this file.
 */
(function () {
  'use strict';

  const catalog = window.HORCatalog;
  const store = window.HORStore;

  // Drawn in code, so the fallback itself can never be a missing file.
  const FALLBACK_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400">' +
    '<rect width="300" height="400" fill="#f3e6d5"/>' +
    '<text x="150" y="205" font-family="serif" font-size="18" fill="#6b574c" text-anchor="middle">' +
    'Photo not available</text></svg>'
  );

  // Creates an element. Text goes in as text, never as HTML.
  function el(tag, attributes = {}, ...children) {
    const element = document.createElement(tag);
    Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
    element.append(...children);
    return element;
  }

  // Shows a photo and, if it is missing, replaces it once.
  function setImage(image, src, alt) {
    image.onerror = () => {
      image.onerror = null;
      image.src = FALLBACK_IMAGE;
    };
    image.alt = alt;
    image.src = src;
  }

  function createProductImage(product, className) {
    const image = el('img', { class: className, loading: 'lazy' });
    setImage(image, product.image, `${product.name}, ${product.colour}`);
    return image;
  }

  /* Product cards */

  function createIconButton(className, dataName, product, label, icon) {
    return el('button', {
      type: 'button',
      class: `action-btn ${className}`,
      [dataName]: product.id,
      'aria-label': label,
      title: label
    }, el('span', { 'aria-hidden': 'true' }, icon));
  }

  function createCardActions(product, className) {
    const name = `${product.name}, ${product.colour}`;
    return el('div', { class: className },
      createIconButton('wishlist', 'data-wishlist-toggle', product, `Wishlist: ${name}`, '♡'),
      createIconButton('bag', 'data-add-to-bag', product, `Add to bag: ${name}`, '👜')
    );
  }

  function createCardLink(product) {
    return el('a', { class: 'card-link', href: catalog.getProductUrl(product) }, product.name);
  }

  // Card with a visible "Add to Bag" button.
  function createProductCard(product) {
    return el('article', { class: 'luxury-product-card shop-card' },
      el('div', { class: 'product-image-container' },
        createProductImage(product, 'product-image'),
        createCardActions(product, 'product-actions')
      ),
      el('div', { class: 'product-info' },
        el('h3', { class: 'product-title' }, createCardLink(product)),
        el('p', { class: 'product-price' }, catalog.formatPrice(product.price)),
        el('button', {
          type: 'button',
          class: 'add-to-bag-btn',
          'data-add-to-bag': product.id,
          'aria-label': `Add to bag: ${product.name}, ${product.colour}`
        }, 'Add to Bag')
      )
    );
  }

  // Simpler card of the Explore gallery.
  function createGalleryCard(product) {
    return el('article', { class: 'design-card shop-card' },
      el('div', { class: 'card-media' },
        createProductImage(product, 'card-image'),
        createCardActions(product, 'card-actions')
      ),
      el('h3', {}, createCardLink(product)),
      el('p', { class: 'price' }, catalog.formatPrice(product.price))
    );
  }

  function renderProducts(container, products, createCard = createProductCard) {
    container.replaceChildren(...products.map(createCard));
    updateWishlistButtons();
  }

  // Fills every <div data-collection="explore | new-in | signature"> on the page.
  function renderCollections() {
    document.querySelectorAll('[data-collection]').forEach(container => {
      const createCard = container.dataset.card === 'gallery' ? createGalleryCard : createProductCard;
      renderProducts(container, catalog.getCollection(container.dataset.collection), createCard);
    });
  }

  /* Bag and wishlist */

  function addToBag(id, size = catalog.DEFAULT_SIZE, quantity = 1) {
    const saved = store.addToBag(id, size, quantity);
    if (saved) {
      const amount = quantity > 1 ? `${quantity} × ` : '';
      showNotification(`Added to bag: ${amount}${catalog.getProduct(id).name}, size ${size}`, 'success');
    } else {
      showNotSaved();
    }
    return saved;
  }

  function toggleWishlist(id) {
    if (!store.toggleWishlist(id)) {
      showNotSaved();
      return;
    }
    const { name } = catalog.getProduct(id);
    if (store.isInWishlist(id)) {
      showNotification(`Added to wishlist: ${name}`, 'success');
    } else {
      showNotification(`Removed from wishlist: ${name}`);
    }
  }

  function showNotSaved() {
    showNotification('Your browser could not save this change', 'error');
  }

  function updateWishlistButtons() {
    document.querySelectorAll('[data-wishlist-toggle]').forEach(button => {
      const active = store.isInWishlist(button.dataset.wishlistToggle);
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function updateHeaderCounts() {
    showCount('.icon-btn[href="wishlist.html"]', 'Wishlist', store.getWishlist().length);
    showCount('.icon-btn[href="bag.html"]', 'Shopping bag', store.getBagCount());
  }

  function showCount(selector, label, count) {
    document.querySelectorAll(selector).forEach(link => {
      link.style.position = 'relative';
      link.toggleAttribute('data-count', count > 0);
      if (count > 0) link.dataset.count = count > 99 ? '99+' : count;
      link.setAttribute('aria-label', count > 0 ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}` : label);
    });
  }

  function handleShopClick(event) {
    const bagButton = event.target.closest('[data-add-to-bag]');
    if (bagButton) addToBag(bagButton.dataset.addToBag);

    const wishlistButton = event.target.closest('[data-wishlist-toggle]');
    if (wishlistButton) toggleWishlist(wishlistButton.dataset.wishlistToggle);
  }

  /* Notification */

  let notification;
  let notificationTimer;

  // One message at a time. It is a live region, so screen readers announce it.
  function showNotification(message, type = 'info') {
    if (!notification) {
      notification = el('div', { role: 'status' });
      document.body.append(notification);
    }
    clearTimeout(notificationTimer);
    notification.className = `shop-notification shop-notification-${type}`;
    // The short delay lets a new live region exist before its text changes.
    notificationTimer = setTimeout(() => {
      notification.textContent = message;
      notification.classList.add('is-visible');
      notificationTimer = setTimeout(() => notification.classList.remove('is-visible'), 3000);
    }, 50);
  }

  /* Header */

  function initializeHeader() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const updateHeader = () => header.classList.toggle('is-shrunk', window.scrollY > 12);
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  function initializeShop() {
    initializeHeader();
    renderCollections();
    updateWishlistButtons();
    updateHeaderCounts();
    document.addEventListener('click', handleShopClick);
    store.subscribe(updateWishlistButtons);
    store.subscribe(updateHeaderCounts);
  }

  window.HORShop = Object.freeze({
    el,
    setImage,
    createProductImage,
    renderProducts,
    addToBag,
    showNotification,
    showNotSaved,
    updateHeaderCounts
  });

  // The page's own DOMContentLoaded handlers run after this one.
  document.addEventListener('DOMContentLoaded', initializeShop);
})();
