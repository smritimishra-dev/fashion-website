import { type BagLine, MAX_QUANTITY, isSameLine } from './bagLine';

/**
 * Returns the bag after a customer adds a product.
 *
 * Rules:
 * 1. Same product and same size: keep one line and add the quantities.
 * 2. Same product in another size: make a new line.
 * 3. A line never holds more than MAX_QUANTITY pieces.
 * 4. Do not change "lines" itself. Return a new array.
 */
export function addLine(lines: readonly BagLine[], newLine: BagLine): BagLine[] {
  const isInBag = lines.some((line) => isSameLine(line, newLine));
  if (!isInBag) return [...lines, newLine];

  return lines.map((line) => {
    if (!isSameLine(line, newLine)) return line;
    const quantity = Math.min(line.quantity + newLine.quantity, MAX_QUANTITY);
    return { ...line, quantity };
  });
}
