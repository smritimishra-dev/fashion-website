/*
 * Page header behaviour, shared by all pages.
 *
 * Usage: put <script src="layout.js"></script> directly after the closing
 * </header> tag. It also works with "defer" or at the end of the body.
 *
 * The script adds the menu button. Without it the navigation links stay
 * visible on small screens, so the site can always be navigated.
 */
(function () {
  'use strict';

  const SMALL_SCREEN = '(max-width: 768px)'; // same breakpoint as in style.css
  const SHRINK_AFTER = 12;

  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header || header.classList.contains('has-menu')) return;

    initShrink(header);

    const nav = header.querySelector('.header-nav');
    if (nav) initMenu(header, nav);
  }

  function initShrink(header) {
    const update = () => {
      header.classList.toggle('is-shrunk', window.scrollY > SHRINK_AFTER);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initMenu(header, nav) {
    if (!nav.id) nav.id = 'mainNavigation';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'menu-button';
    button.setAttribute('aria-label', 'Menu');
    button.setAttribute('aria-controls', nav.id);
    button.setAttribute('aria-expanded', 'false');

    const bars = document.createElement('span');
    bars.className = 'menu-button-bars';
    bars.setAttribute('aria-hidden', 'true');
    button.appendChild(bars);

    // Last in the tools row, so the links follow it in the tab order.
    const tools = header.querySelector('.tools') || header.querySelector('.header-top') || header;
    tools.appendChild(button);

    const isOpen = () => header.classList.contains('menu-open');
    const setOpen = (open) => {
      header.classList.toggle('menu-open', open);
      button.setAttribute('aria-expanded', String(open));
    };
    const closeIfOutside = (event) => {
      if (isOpen() && !header.contains(event.target)) setOpen(false);
    };

    button.addEventListener('click', () => setOpen(!isOpen()));

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      setOpen(false);
      button.focus();
    });

    document.addEventListener('click', closeIfOutside);
    document.addEventListener('focusin', closeIfOutside);

    window.matchMedia(SMALL_SCREEN).addEventListener('change', () => setOpen(false));

    header.classList.add('has-menu');
  }

  if (document.querySelector('.site-header .header-nav')) {
    initHeader();
  } else {
    document.addEventListener('DOMContentLoaded', initHeader);
  }
})();
