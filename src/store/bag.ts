import { type Product, SIZES, type Size, getProduct } from '../data/products';
import { addLine } from './addLine';
import { type BagLine, DEFAULT_SIZE, MAX_QUANTITY, isSameLine } from './bagLine';
import { createSavedValue } from './savedValue';

export interface PricedBagLine extends BagLine {
  readonly product: Product;
  readonly total: number;
}

function isSize(value: unknown): value is Size {
  return SIZES.some((size) => size === value);
}

/** Keeps the lines that make sense, whatever is in the browser's storage. */
export function parseBag(saved: unknown): readonly BagLine[] {
  if (!Array.isArray(saved)) return [];
  let lines: BagLine[] = [];
  for (const item of saved) {
    const product = getProduct(item?.id);
    const quantity = Math.min(Math.floor(Number(item?.quantity)), MAX_QUANTITY);
    if (!product || !(quantity >= 1)) continue;
    lines = addLine(lines, { id: product.id, size: isSize(item.size) ? item.size : DEFAULT_SIZE, quantity });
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

export function priceLines(lines: readonly BagLine[]): PricedBagLine[] {
  return lines.flatMap((line) => {
    const product = getProduct(line.id);
    return product ? [{ ...line, product, total: product.price * line.quantity }] : [];
  });
}

export const bag = createSavedValue('hof_bag_v1', parseBag);
