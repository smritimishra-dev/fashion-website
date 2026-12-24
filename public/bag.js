// Shopping bag page: lines, quantities, totals and the demo checkout message.
document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const catalog = window.HORCatalog;
  const store = window.HORStore;
  const { el, createProductImage, showNotification, showNotSaved } = window.HORShop;

  const heading = document.getElementById('bag-heading');
  const items = document.getElementById('bag-items');
  const content = document.getElementById('bag-content');
  const emptyMessage = document.getElementById('empty-bag');
  const checkoutMessage = document.getElementById('checkout-message');

  function createLineButton(line, action, text, label, className = '') {
    const button = el('button', {
      type: 'button',
      class: className,
      'data-action': action,
      'data-line': `${line.product.id}/${line.size}`,
      'aria-label': `${label}: ${line.product.name}, ${line.product.colour}, size ${line.size}`
    }, text);
    button.addEventListener('click', () => changeLine(line, action));
    return button;
  }

  function createBagItem(line) {
    const { product, size, quantity, lineTotal } = line;
    return el('article', { class: 'bag-item' },
      createProductImage(product, 'bag-item-image'),
      el('div', { class: 'bag-item-details' },
        el('h2', { class: 'bag-item-name' },
          el('a', { href: catalog.getProductUrl(product) }, product.name)
        ),
        el('p', { class: 'bag-item-price' }, catalog.formatPrice(product.price)),
        el('p', { class: 'bag-item-size' }, `Colour: ${product.colour} · Size:\u00a0${size}`),
        el('div', { class: 'bag-item-controls' },
          el('div', { class: 'bag-quantity' },
            createLineButton(line, 'decrease', '−', quantity > 1 ? 'Decrease quantity' : 'Remove'),
            el('output', { 'aria-label': 'Quantity' }, String(quantity)),
            createLineButton(line, 'increase', '+', 'Increase quantity')
          ),
          createLineButton(line, 'remove', 'Remove', 'Remove', 'bag-remove')
        )
      ),
      el('p', { class: 'bag-item-total' }, catalog.formatPrice(lineTotal))
    );
  }

  function changeLine({ product, size, quantity }, action) {
    const newQuantity = { decrease: quantity - 1, increase: quantity + 1, remove: 0 }[action];
    if (!store.setBagQuantity(product.id, size, newQuantity)) {
      showNotSaved();
    } else if (newQuantity === 0) {
      showNotification(`Removed from bag: ${product.name}`);
    }
  }

  // Redrawing replaces the pressed button, so focus moves to its new copy.
  function restoreFocus(pressed) {
    const copy = [...items.querySelectorAll('button')].find(button =>
      button.dataset.line === pressed.line && button.dataset.action === pressed.action);
    (copy || heading).focus();
  }

  function renderBag() {
    const active = document.activeElement;
    const pressed = items.contains(active) ? { ...active.dataset } : null;
    const lines = store.getBag();
    const total = catalog.formatPrice(store.getBagTotal());

    items.replaceChildren(...lines.map(createBagItem));
    document.getElementById('subtotal').textContent = total;
    document.getElementById('total').textContent = total;
    content.hidden = lines.length === 0;
    emptyMessage.hidden = lines.length > 0;
    checkoutMessage.hidden = true;
    if (pressed) restoreFocus(pressed);
  }

  document.getElementById('checkout-btn').addEventListener('click', () => {
    checkoutMessage.hidden = false;
    checkoutMessage.focus();
  });

  store.subscribe(renderBag);
  renderBag();
});
