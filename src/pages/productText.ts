import type { Detail } from '../components/DetailList';
import type { Product } from '../data/products';

export function getCollectionLabel(product: Product): string {
  if (product.signature) return 'Signature Designs';
  return product.newIn ? 'New In' : 'Explore Designs';
}

/** Only what the catalogue knows about this design. */
export function getDetails({ colour, fabric, occasion }: Product): Detail[] {
  return [
    { label: 'Colour', value: colour },
    { label: 'Fabric', value: fabric },
    { label: 'Occasion', value: occasion },
  ].filter((detail): detail is Detail => Boolean(detail.value));
}
