// The products that are built into the shop, and what can be asked about a list of products.
// The pages get their list from useCatalogue, because the database can have a newer one.

import { DEPARTMENT_NAMES, type Department } from './departments';

export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export type Size = (typeof SIZES)[number];

/** For products without different sizes, such as a necklace or a bag. */
export const ONE_SIZE = 'One size';
export type StockSize = Size | typeof ONE_SIZE;

const ONLY_ONE_SIZE: readonly StockSize[] = [ONE_SIZE];

/** The sizes in which the products of a department are counted and sold. */
export function getSizes(department: Department): readonly StockSize[] {
  return department === 'couture' ? SIZES : ONLY_ONE_SIZE;
}

/** Kinds of couture, as they appear in the address: /couture/lehengas. */
export const COUTURE_TYPES = ['lehengas', 'sarees', 'anarkalis', 'suits', 'indo-western'] as const;
export type CoutureType = (typeof COUTURE_TYPES)[number];

export const COUTURE_TYPE_NAMES: Readonly<Record<CoutureType, string>> = {
  lehengas: 'Lehengas',
  sarees: 'Sarees',
  anarkalis: 'Anarkalis',
  suits: 'Suits',
  'indo-western': 'Indo-Western',
};

/** Null when the text is not a type of couture. */
export function readCoutureType(text: unknown): CoutureType | null {
  return COUTURE_TYPES.find((type) => type === text) ?? null;
}

export interface Product {
  /** Used in links and in saved bags. Never change it. */
  readonly id: string;
  readonly name: string;
  /** Whole rupees, without any discount. What a customer pays comes from getOffer in offers.ts. */
  readonly price: number;
  /** The product's own discount in percent. */
  readonly discount?: number;
  /** One photo belongs to one product. */
  readonly image: string;
  readonly description: string;
  /** The main colour, as described or as seen in the photo. */
  readonly colour: string;
  /** Only when the name or description gives it. */
  readonly fabric?: string;
  /** Only when the name or description gives it. */
  readonly occasion?: string;
  /** Couture when it is missing. */
  readonly department?: Department;
  /** Only when the name or description gives it. */
  readonly type?: CoutureType;
  /** Also shown on New In. */
  readonly newIn?: boolean;
  /** Also shown on Signature. */
  readonly signature?: boolean;
}

export type CollectionName = 'new-in' | 'signature';

export const PRODUCTS: readonly Product[] = [
  {
    id: 'anarkali-kurti',
    name: 'Anarkali Kurti',
    price: 10000,
    image: '/assets/explore 1.jpg',
    description: 'Classic black anarkali with golden border',
    colour: 'Black',
    type: 'anarkalis',
  },
  {
    id: 'jacket-lehenga',
    name: 'Jacket Lehenga Set',
    price: 45000,
    image: '/assets/explore 2.jpg',
    description: 'Mirror Jacket Lehenga Set',
    colour: 'Sage Green',
    type: 'lehengas',
  },
  {
    id: 'lehenga-choli',
    name: 'Lehenga Choli',
    price: 25000,
    image: '/assets/explore 3.jpg',
    description: 'Royal Green lehenga with hand-stitched details',
    colour: 'Royal Green',
    type: 'lehengas',
  },
  {
    id: 'bridal-sarees',
    name: 'Bridal Sarees',
    price: 18000,
    image: '/assets/explore 4.jpg',
    description: 'Elegant golden saree paired with contrasting red blouse',
    colour: 'Gold and Red',
    type: 'sarees',
    occasion: 'Bridal',
  },
  {
    id: 'flow-light-blue',
    name: 'Flow Of Light Blue',
    price: 12000,
    image: '/assets/explore 5.jpg',
    description: 'Blue Chiffon Cape Floor',
    colour: 'Light Blue',
    fabric: 'Chiffon',
  },
  {
    id: 'indo-western-ensemble',
    name: 'Indo Western Ensemble',
    price: 9500,
    image: '/assets/explore 6.jpg',
    description: 'Pink Silk Zari Collared Embroidered Coat And Pant',
    colour: 'Pink',
    type: 'indo-western',
    fabric: 'Silk',
  },
  {
    id: 'anarkali-gown',
    name: 'Anarkali Gown',
    price: 11000,
    image: '/assets/explore 7.jpg',
    description: 'Anarkali Gown with embroidery for parties',
    colour: 'Royal Blue',
    type: 'anarkalis',
    occasion: 'Party',
  },
  {
    id: 'black-printed-anarkali',
    name: 'Black Printed Anarkali Suit',
    price: 36000,
    image: '/assets/explore 8.jpg',
    description: 'Organza anarkali, featuring exquisite embroidery',
    colour: 'Black',
    type: 'anarkalis',
    fabric: 'Organza',
  },
  {
    id: 'golden-tissue-anarkali',
    name: 'Golden Tissue Anarkali Gown',
    price: 13000,
    image: '/assets/explore 9.jpg',
    description: 'Hand Embroidered Sequins & Silk Border Detailing',
    colour: 'Gold',
    type: 'anarkalis',
    fabric: 'Tissue with silk border',
    newIn: true,
  },
  {
    id: 'sharara-salwar',
    name: 'Sharara Salwar Suit',
    price: 7000,
    image: '/assets/explore 10.jpg',
    description: 'Tabby Organza in Light Pink Laced Sharara Kurti Dupatta Set',
    colour: 'Light Pink',
    type: 'suits',
    fabric: 'Tabby organza',
    newIn: true,
  },
  {
    id: 'plazzo-suit',
    name: 'Palazzo Suit Set',
    price: 8500,
    image: '/assets/explore 11.jpg',
    description: 'Festive Special Chinon Silk Partywear Designer Gown With Palazzo & Dupatta Set',
    colour: 'Maroon',
    type: 'suits',
    fabric: 'Chinon silk',
    occasion: 'Festive and party wear',
    newIn: true,
  },
  {
    id: 'floral-lehenga-lavender',
    name: 'Floral Printed Lehenga Choli',
    price: 30000,
    image: '/assets/explore 12.jpg',
    description: 'Dark Lavender Organza Floral Printed & Cutdana Embroidered Lehenga Set',
    colour: 'Dark Lavender',
    type: 'lehengas',
    fabric: 'Organza',
    newIn: true,
  },
  {
    id: 'floral-lehenga-red',
    name: 'Floral Printed Lehenga Choli',
    price: 28000,
    image: '/assets/explore 13.jpg',
    description: 'Dark Red Organza Floral Printed & Cutdana Embroidered Lehenga Set',
    colour: 'Dark Red',
    type: 'lehengas',
    fabric: 'Organza',
    newIn: true,
  },
  {
    id: 'plazzo-anarkali',
    name: 'Palazzo Suit Anarkali Style',
    price: 40000,
    image: '/assets/explore 14.jpg',
    description: 'Soft coral pishwas with gold florals, embellished sharara, and ornate dupatta',
    colour: 'Soft Coral',
    type: 'suits',
    newIn: true,
  },
  {
    id: 'arka-cape',
    name: 'Arka Cape Set',
    price: 65000,
    image: '/assets/explore 15.jpg',
    description: 'Perfect for festive evenings, parties, and modern celebrations',
    colour: 'Coral Red',
    occasion: 'Festive evenings and parties',
    newIn: true,
  },
  {
    id: 'lehenga-suit',
    name: 'Lehenga Suit',
    price: 50000,
    image: '/assets/explore 16.jpg',
    description: 'Green tissue sharara with trims border, raw silk kurta and organza dupatta',
    colour: 'Green',
    type: 'suits',
    fabric: 'Tissue, raw silk and organza',
    newIn: true,
  },
  {
    id: 'indo-western-lehenga',
    name: 'Indo Western Lehenga Choli',
    price: 52000,
    image: '/assets/explore 17.jpg',
    description: 'Mirror Indo Western Lehenga Choli Designer Wedding Party Lengha',
    colour: 'Orange',
    type: 'lehengas',
    occasion: 'Wedding and party',
  },
  {
    id: 'indo-western-set',
    name: 'Indo Western Set',
    price: 9000,
    image: '/assets/explore 18.jpg',
    description: 'Mirror Indo Western Lehenga Choli Pant Designer Wedding Party',
    colour: 'Teal',
    type: 'indo-western',
    occasion: 'Wedding and party',
  },
  {
    id: 'kurti-sharara',
    name: 'Kurti and Sharara Set',
    price: 12000,
    image: '/assets/explore 19.jpg',
    description: 'Maroon V Neck Embroidered Kurti With Embroidered Bustier & Sharara',
    colour: 'Maroon',
    type: 'suits',
  },
  {
    id: 'sequin-mini-dress',
    name: 'Sequin Mini Dress with Sheer Overlay',
    price: 75000,
    image: '/assets/explore 20.jpg',
    description: 'Chic partywear dress with heavy sequin work',
    colour: 'Gold',
    occasion: 'Party',
  },
  {
    id: 'signature-anarkali',
    name: 'Signature Anarkali',
    price: 35000,
    image: '/assets/sig-21.jpg',
    description: 'Our most iconic design, crafted with intricate embroidery and luxurious fabrics that define timeless elegance',
    colour: 'Olive Green',
    type: 'anarkalis',
    signature: true,
  },
  {
    id: 'royal-lehenga',
    name: 'Royal Lehenga',
    price: 55000,
    image: '/assets/sig-22.jpg',
    description: 'Exquisite bridal wear that defines elegance and sophistication for your most special moments',
    colour: 'Multicolour',
    type: 'lehengas',
    occasion: 'Bridal',
    signature: true,
  },
  {
    id: 'designer-saree',
    name: 'Designer Saree',
    price: 25000,
    image: '/assets/red saree.jpg',
    description: 'A handwoven masterpiece that celebrates the timeless beauty of Indian tradition and craftsmanship',
    colour: 'Deep Red',
    type: 'sarees',
    signature: true,
  },
  {
    id: 'indo-western-fusion',
    name: 'Indo-Western Fusion',
    price: 28000,
    image: '/assets/sig-24.jpg',
    description: 'A contemporary design that blends traditional craftsmanship with modern aesthetics for the global woman',
    colour: 'Red',
    type: 'indo-western',
    signature: true,
  },
];

/** The form of an id. It does not say that there is such a product. */
export function isProductId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);
}

export function getProduct(products: readonly Product[], id: string | null | undefined): Product | null {
  return products.find((product) => product.id === id) ?? null;
}

/** The wanted products as far as they are in the list, then others from it, until there are enough. */
export function pickProducts(products: readonly Product[], wantedIds: readonly string[], count: number): Product[] {
  const wanted = wantedIds.flatMap((id) => getProduct(products, id) ?? []);
  return [...new Set([...wanted, ...products])].slice(0, count);
}

const COLLECTION_FILTERS: Record<CollectionName, (product: Product) => boolean> = {
  'new-in': (product) => Boolean(product.newIn),
  signature: (product) => Boolean(product.signature),
};

export function getCollection(products: readonly Product[], name: CollectionName): Product[] {
  return products.filter(COLLECTION_FILTERS[name]);
}

export function getDepartment(product: Product): Department {
  return product.department ?? 'couture';
}

export function getDepartmentProducts(products: readonly Product[], department: Department): Product[] {
  return products.filter((product) => getDepartment(product) === department);
}

export function getProductsOfType(products: readonly Product[], type: CoutureType): Product[] {
  return products.filter((product) => product.type === type);
}

function getWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

/** Every word must be the start of a word in the name, colour, fabric, type or department. */
export function searchProducts(products: readonly Product[], query: string): Product[] {
  // Without the last "s", so "gowns" finds a gown.
  const wanted = getWords(query).map((word) => word.replace(/(?<=...)s$/, ''));
  if (wanted.length === 0) return [];
  return products.filter((product) => {
    const { name, colour, fabric = '', type } = product;
    const typeName = type ? COUTURE_TYPE_NAMES[type] : '';
    const words = getWords([name, colour, fabric, typeName, DEPARTMENT_NAMES[getDepartment(product)]].join(' '));
    return wanted.every((start) => words.some((word) => word.startsWith(start)));
  });
}

/** The page with all couture, or with one type of it. */
export function getCouturePath(type?: CoutureType): string {
  return type ? `/couture/${type}` : '/couture';
}

export function getProductPath(product: Pick<Product, 'id'>): string {
  return `/products/${encodeURIComponent(product.id)}`;
}

export function countDesigns(count: number): string {
  if (count === 0) return 'No designs at the moment';
  return count === 1 ? '1 design' : `${count} designs`;
}

export function getSignatureText(count: number): string {
  if (count === 0) return 'No pieces at the moment';
  return count === 4 ? 'Four pieces that define the house' : 'The pieces that define the house';
}

const rupees = new Intl.NumberFormat('en-IN');

/** Indian digit grouping: 45000 is ₹45,000 and 250000 is ₹2,50,000. */
export function formatPrice(price: number): string {
  return `₹${rupees.format(price)}`;
}
