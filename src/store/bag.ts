import { getOffer } from '../data/offers';
import {
  ONE_SIZE,
  type Product,
  SIZES,
  type StockSize,
  getDepartment,
  getProduct,
  getSizes,
  isProductId,
} from '../data/products';
import { type ShopCatalogue, isSizeSoldOut } from '../data/shopCatalogue';
import { addLine } from './addLine';
import { type BagLine, DEFAULT_SIZE, MAX_QUANTITY, isSameLine } from './bagLine';
import { createSavedValue } from './savedValue';

export interface PricedBagLine extends BagLine {
  readonly product: Product;
  /** Differs from the saved size only when that no longer fits the product. */
  readonly shownSize: StockSize;
  readonly isSoldOut: boolean;
  /** Nothing for a line that is sold out. */
  readonly total: number;
}

const ALL_SIZES: readonly StockSize[] = [...SIZES, ONE_SIZE];

function readSize(value: unknown): StockSize {
  return ALL_SIZES.find((size) => size === value) ?? DEFAULT_SIZE;
}

/**
 * Keeps the lines that make sense, whatever is in the browser's storage. A product that the shop
 * does not know stays saved: maybe the database has not answered, or the product is only hidden.
 */
export function parseBag(saved: unknown): readonly BagLine[] {
  if (!Array.isArray(saved)) return [];
  let lines: BagLine[] = [];
  for (const item of saved) {
    const quantity = Math.min(Math.floor(Number(item?.quantity)), MAX_QUANTITY);
    if (!isProductId(item?.id) || !(quantity >= 1)) continue;
    lines = addLine(lines, { id: item.id, size: readSize(item.size), quantity });
  }
  return lines;
}

export function changeQuantity(lines: readonly BagLine[], changed: BagLine): BagLine[] {
  return lines.map((line) => (isSameLine(line, changed) ? changed : line));
}

export function removeLine(lines: readonly BagLine[], removed: BagLine): BagLine[] {
  return lines.filter((line) => !isSameLine(line, removed));
}

export function countPieces(lines: readonly BagLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

function fitSize(product: Product, size: StockSize): StockSize {
  const sizes = getSizes(getDepartment(product));
  if (sizes.includes(size)) return size;
  return sizes.includes(DEFAULT_SIZE) ? DEFAULT_SIZE : ONE_SIZE;
}

/** The lines whose product is in the shop, with its present price, reduced or not. */
export function priceLines(catalogue: ShopCatalogue, lines: readonly BagLine[]): PricedBagLine[] {
  return lines.flatMap((line) => {
    const product = getProduct(catalogue.products, line.id);
    if (!product) return [];
    const shownSize = fitSize(product, line.size);
    const isSoldOut = isSizeSoldOut(catalogue, product, shownSize);
    const { price } = getOffer(product, catalogue.sale);
    return [{ ...line, product, shownSize, isSoldOut, total: isSoldOut ? 0 : price * line.quantity }];
  });
}

export const bag = createSavedValue('hof_bag_v1', parseBag);
