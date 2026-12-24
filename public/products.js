/*
 * Product catalogue: the only source of product data for every page.
 *
 * Fields
 *   id           used in links (product.html?id=...) and in saved bags. Never change it.
 *   name, price  price is in whole rupees
 *   image        exact file name inside assets/ (one photo belongs to one product)
 *   description  text shown on the product page
 *   colour       the main colour, as described or as seen in the photo
 *   fabric       optional, only when the name or description gives it
 *   occasion     optional, only when the name or description gives it
 *   newIn        optional, true shows the product on New In
 *   signature    optional, true shows the product on Signature Designs instead of Explore
 */
(function (root) {
  'use strict';

  const SIZES = Object.freeze(['S', 'M', 'L', 'XL', 'XXL']);
  const DEFAULT_SIZE = 'M';

  const PRODUCTS = Object.freeze([
    {
      id: 'anarkali-kurti',
      name: 'Anarkali Kurti',
      price: 10000,
      image: 'assets/explore 1.jpg',
      description: 'Classic black anarkali with golden border',
      colour: 'Black'
    },
    {
      id: 'jacket-lehenga',
      name: 'Jacket Lehenga Set',
      price: 45000,
      image: 'assets/explore 2.jpg',
      description: 'Mirror Jacket Lehenga Set',
      colour: 'Sage Green'
    },
    {
      id: 'lehenga-choli',
      name: 'Lehenga Choli',
      price: 25000,
      image: 'assets/explore 3.jpg',
      description: 'Royal Green lehenga with hand-stitched details',
      colour: 'Royal Green'
    },
    {
      id: 'bridal-sarees',
      name: 'Bridal Sarees',
      price: 18000,
      image: 'assets/explore 4.jpg',
      description: 'Elegant golden saree paired with contrasting red blouse',
      colour: 'Gold and Red',
      occasion: 'Bridal'
    },
    {
      id: 'flow-light-blue',
      name: 'Flow Of Light Blue',
      price: 12000,
      image: 'assets/explore 5.jpg',
      description: 'Blue Chiffon Cape Floor',
      colour: 'Light Blue',
      fabric: 'Chiffon'
    },
    {
      id: 'indo-western-ensemble',
      name: 'Indo Western Ensemble',
      price: 9500,
      image: 'assets/explore 6.jpg',
      description: 'Pink Silk Zari Collared Embroidered Coat And Pant',
      colour: 'Pink',
      fabric: 'Silk'
    },
    {
      id: 'anarkali-gown',
      name: 'Anarkali Gown',
      price: 11000,
      image: 'assets/explore 7.jpg',
      description: 'Anarkali Gown with embroidery for parties',
      colour: 'Royal Blue',
      occasion: 'Party'
    },
    {
      id: 'black-printed-anarkali',
      name: 'Black Printed Anarkali Suit',
      price: 36000,
      image: 'assets/explore 8.jpg',
      description: 'Organza anarkali, featuring exquisite embroidery',
      colour: 'Black',
      fabric: 'Organza'
    },
    {
      id: 'golden-tissue-anarkali',
      name: 'Golden Tissue Anarkali Gown',
      price: 13000,
      image: 'assets/explore 9.jpg',
      description: 'Hand Embroidered Sequins & Silk Border Detailing',
      colour: 'Gold',
      fabric: 'Tissue with silk border',
      newIn: true
    },
    {
      id: 'sharara-salwar',
      name: 'Sharara Salwar Suit',
      price: 7000,
      image: 'assets/explore 10.jpg',
      description: 'Tabby Organza in Light Pink Laced Sharara Kurti Dupatta Set',
      colour: 'Light Pink',
      fabric: 'Tabby organza',
      newIn: true
    },
    {
      id: 'plazzo-suit',
      name: 'Palazzo Suit Set',
      price: 8500,
      image: 'assets/explore 11.jpg',
      description: 'Festive Special Chinon Silk Partywear Designer Gown With Palazzo & Dupatta Set',
      colour: 'Maroon',
      fabric: 'Chinon silk',
      occasion: 'Festive and party wear',
      newIn: true
    },
    {
      id: 'floral-lehenga-lavender',
      name: 'Floral Printed Lehenga Choli',
      price: 30000,
      image: 'assets/explore 12.jpg',
      description: 'Dark Lavender Organza Floral Printed & Cutdana Embroidered Lehenga Set',
      colour: 'Dark Lavender',
      fabric: 'Organza',
      newIn: true
    },
    {
      id: 'floral-lehenga-red',
      name: 'Floral Printed Lehenga Choli',
      price: 28000,
      image: 'assets/explore 13.jpg',
      description: 'Dark Red Organza Floral Printed & Cutdana Embroidered Lehenga Set',
      colour: 'Dark Red',
      fabric: 'Organza',
      newIn: true
    },
    {
      id: 'plazzo-anarkali',
      name: 'Palazzo Suit Anarkali Style',
      price: 40000,
      image: 'assets/explore 14.jpg',
      description: 'Soft coral pishwas with gold florals, embellished sharara, and ornate dupatta',
      colour: 'Soft Coral',
      newIn: true
    },
    {
      id: 'arka-cape',
      name: 'Arka Cape Set',
      price: 65000,
      image: 'assets/explore 15.jpg',
      description: 'Perfect for festive evenings, parties, and modern celebrations',
      colour: 'Coral Red',
      occasion: 'Festive evenings and parties',
      newIn: true
    },
    {
      id: 'lehenga-suit',
      name: 'Lehenga Suit',
      price: 50000,
      image: 'assets/explore 16.jpg',
      description: 'Green tissue sharara with trims border, raw silk kurta and organza dupatta',
      colour: 'Green',
      fabric: 'Tissue, raw silk and organza',
      newIn: true
    },
    {
      id: 'indo-western-lehenga',
      name: 'Indo Western Lehenga Choli',
      price: 52000,
      image: 'assets/explore 17.jpg',
      description: 'Mirror Indo Western Lehenga Choli Designer Wedding Party Lengha',
      colour: 'Orange',
      occasion: 'Wedding and party'
    },
    {
      id: 'indo-western-set',
      name: 'Indo Western Set',
      price: 9000,
      image: 'assets/explore 18.jpg',
      description: 'Mirror Indo Western Lehenga Choli Pant Designer Wedding Party',
      colour: 'Teal',
      occasion: 'Wedding and party'
    },
    {
      id: 'kurti-sharara',
      name: 'Kurti and Sharara Set',
      price: 12000,
      image: 'assets/explore 19.jpg',
      description: 'Maroon V Neck Embroidered Kurti With Embroidered Bustier & Sharara',
      colour: 'Maroon'
    },
    {
      id: 'sequin-mini-dress',
      name: 'Sequin Mini Dress with Sheer Overlay',
      price: 75000,
      image: 'assets/explore 20.jpg',
      description: 'Chic partywear dress with heavy sequin work',
      colour: 'Gold',
      occasion: 'Party'
    },
    {
      id: 'signature-anarkali',
      name: 'Signature Anarkali',
      price: 35000,
      image: 'assets/sig-21.jpg',
      description: 'Our most iconic design, crafted with intricate embroidery and luxurious fabrics that define timeless elegance',
      colour: 'Olive Green',
      signature: true
    },
    {
      id: 'royal-lehenga',
      name: 'Royal Lehenga',
      price: 55000,
      image: 'assets/sig-22.jpg',
      description: 'Exquisite bridal wear that defines elegance and sophistication for your most special moments',
      colour: 'Multicolour',
      occasion: 'Bridal',
      signature: true
    },
    {
      id: 'designer-saree',
      name: 'Designer Saree',
      price: 25000,
      image: 'assets/red saree.jpg',
      description: 'A handwoven masterpiece that celebrates the timeless beauty of Indian tradition and craftsmanship',
      colour: 'Deep Red',
      signature: true
    },
    {
      id: 'indo-western-fusion',
      name: 'Indo-Western Fusion',
      price: 28000,
      image: 'assets/sig-24.jpg',
      description: 'A contemporary design that blends traditional craftsmanship with modern aesthetics for the global woman',
      colour: 'Red',
      signature: true
    }
  ].map(product => Object.freeze(product)));

  const byId = new Map(PRODUCTS.map(product => [product.id, product]));

  function getProduct(id) {
    return byId.get(id) || null;
  }

  // The named sets that a page can show in a product grid.
  function getCollection(name) {
    switch (name) {
      case 'explore': return PRODUCTS.filter(product => !product.signature);
      case 'new-in': return PRODUCTS.filter(product => product.newIn);
      case 'signature': return PRODUCTS.filter(product => product.signature);
      default: throw new Error(`Unknown product collection: ${name}`);
    }
  }

  // The products that follow this one in the catalogue, starting again at the top.
  function getRelated(id, count) {
    const index = PRODUCTS.findIndex(product => product.id === id);
    return [...PRODUCTS.slice(index + 1), ...PRODUCTS.slice(0, Math.max(index, 0))].slice(0, count);
  }

  function getProductUrl(product) {
    return `product.html?id=${encodeURIComponent(product.id)}`;
  }

  // Indian digit grouping: 45000 is ₹45,000 and 250000 is ₹2,50,000.
  function formatPrice(rupees) {
    return `₹${rupees.toLocaleString('en-IN')}`;
  }

  const catalog = Object.freeze({
    SIZES,
    DEFAULT_SIZE,
    PRODUCTS,
    getProduct,
    getCollection,
    getRelated,
    getProductUrl,
    formatPrice
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = catalog;
  } else {
    root.HORCatalog = catalog;
  }
})(globalThis);
