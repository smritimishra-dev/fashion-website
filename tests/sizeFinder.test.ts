import { describe, expect, test } from 'vitest';
import { SIZES } from '../src/data/products';
import { PLACES, SIZE_CHART, estimateMeasurements, getFit, suggestSize } from '../src/data/sizeFinder';
import { type Quantity, formatShown, fromShown, speakShown, toShown } from '../src/data/units';
import { createSavedValue } from '../src/store/savedValue';
import { parseYourSize } from '../src/store/yourSize';

const M = SIZE_CHART.M;

describe('the size chart', () => {
  test('every place gets wider from size to size', () => {
    for (const place of PLACES) {
      const values = SIZES.map((size) => SIZE_CHART[size][place]);
      expect(values).toEqual([...new Set(values)].sort((a, b) => a - b));
    }
  });
});

describe('a size from measurements', () => {
  test.each(SIZES)('the measurements of %s give %s', (size) => {
    expect(suggestSize(SIZE_CHART[size])).toEqual({ kind: 'size', size });
  });

  test('the size changes between two neighbours, and the middle names both', () => {
    // Bust 88 is M and 94 is L.
    expect(suggestSize({ ...M, bust: 90 })).toEqual({ kind: 'size', size: 'M' });
    expect(suggestSize({ ...M, bust: 90.5 })).toMatchObject({ kind: 'between', smaller: 'M', larger: 'L', size: 'M' });
    expect(suggestSize({ ...M, bust: 91 })).toMatchObject({ kind: 'between', smaller: 'M', larger: 'L', size: 'L' });
    expect(suggestSize({ ...M, bust: 92 })).toEqual({ kind: 'size', size: 'L' });
  });

  test('there is a middle between all neighbours', () => {
    SIZES.slice(1).forEach((larger, index) => {
      const smaller = SIZES[index]!;
      const waist = (SIZE_CHART[smaller].waist + SIZE_CHART[larger].waist) / 2;
      expect(suggestSize({ ...SIZE_CHART[smaller], waist })).toMatchObject({ kind: 'between', smaller, larger });
    });
  });

  test('the widest place decides', () => {
    expect(suggestSize({ ...M, hips: SIZE_CHART.XL.hips })).toEqual({ kind: 'size', size: 'XL' });
    expect(suggestSize({ ...M, bust: 70, waist: 60 })).toEqual({ kind: 'size', size: 'M' });
  });

  test('outside the chart no size is named', () => {
    // S is made for a bust of 82 and XXL for 108. Half a step further the chart ends.
    expect(suggestSize({ bust: 79, waist: 60, hips: 80 })).toEqual({ kind: 'size', size: 'S' });
    expect(suggestSize({ bust: 78, waist: 60, hips: 80 })).toEqual({ kind: 'outside' });
    expect(suggestSize({ ...SIZE_CHART.XXL, bust: 111 })).toEqual({ kind: 'size', size: 'XXL' });
    expect(suggestSize({ ...SIZE_CHART.XXL, bust: 112 })).toEqual({ kind: 'outside' });
  });
});

describe('the estimate from height and weight', () => {
  test('gives every size and both ends of the chart for one height', () => {
    const suggestions = Array.from({ length: 116 }, (_, index) =>
      suggestSize(estimateMeasurements(160, 35 + index, null)),
    );
    const sizes = suggestions.flatMap((suggestion) => (suggestion.kind === 'size' ? suggestion.size : []));
    expect([...new Set(sizes)]).toEqual(SIZES);
    expect(suggestions.at(0)).toEqual({ kind: 'outside' });
    expect(suggestions.at(-1)).toEqual({ kind: 'outside' });
  });

  test('more weight is never narrower, more height is never wider', () => {
    for (const place of PLACES) {
      const middle = estimateMeasurements(160, 60, null)[place];
      expect(estimateMeasurements(160, 61, null)[place]).toBeGreaterThan(middle);
      expect(estimateMeasurements(161, 60, null)[place]).toBeLessThan(middle);
    }
  });

  test('the place where clothes sit closest gets more room, the others stay', () => {
    const even = estimateMeasurements(160, 58, null);
    const hips = estimateMeasurements(160, 58, 'hips');
    expect(hips.hips).toBeGreaterThan(even.hips);
    expect(hips.bust).toBe(even.bust);
    expect(hips.waist).toBe(even.waist);
  });
});

describe('how a size sits', () => {
  test('goes from tight to loose', () => {
    const words = (cm: number) => SIZES.map((size) => getFit(size, 'bust', cm).word);
    expect(words(94)).toEqual(['tight', 'tight', 'as designed', 'loose', 'loose']);
    expect(words(91)).toEqual(['tight', 'close', 'relaxed', 'loose', 'loose']);
  });

  test('the suggested size is never tight', () => {
    for (let bust = 79; bust <= 111; bust++) {
      const suggestion = suggestSize({ ...SIZE_CHART.S, bust });
      expect(suggestion.kind).not.toBe('outside');
      if (suggestion.kind !== 'outside') expect(getFit(suggestion.size, 'bust', bust).word).not.toBe('tight');
    }
  });
});

describe('units', () => {
  test('known values', () => {
    expect(toShown('imperial', 'height', 160)).toBe(63);
    expect(toShown('imperial', 'weight', 58)).toBe(128);
    expect(toShown('imperial', 'girth', 88)).toBe(34.5);
    expect(fromShown('imperial', 'height', 63)).toBeCloseTo(160.02);
    expect(fromShown('imperial', 'weight', 128)).toBeCloseTo(58.06);
  });

  test('a shown value stays the same after changing it back and forth', () => {
    const ranges: readonly [Quantity, number, number, number][] = [
      ['height', 51, 79, 1],
      ['weight', 77, 331, 1],
      ['girth', 20, 63, 0.5],
    ];
    for (const [quantity, from, to, step] of ranges) {
      for (let shown = from; shown <= to; shown += step) {
        expect(toShown('imperial', quantity, fromShown('imperial', quantity, shown))).toBe(shown);
      }
    }
  });

  test('texts to read and to hear', () => {
    expect(formatShown('metric', 'height', 160)).toBe('160 cm');
    expect(formatShown('imperial', 'height', 63)).toBe('5′ 3″');
    expect(formatShown('imperial', 'height', 72)).toBe('6′ 0″');
    expect(formatShown('imperial', 'girth', 34.5)).toBe('34.5 in');
    expect(speakShown('metric', 'weight', 58)).toBe('58 kilograms');
    expect(speakShown('imperial', 'height', 63)).toBe('5 feet 3 inches');
  });
});

describe('the saved size', () => {
  test.each(SIZES)('%s is kept', (size) => {
    expect(parseYourSize(size)).toBe(size);
  });

  test.each([null, 'XS', 'm', '', 'One size', 3, ['M'], { size: 'M' }])('%j is not a size', (saved) => {
    expect(parseYourSize(saved)).toBeNull();
  });

  test('broken text in the storage is no size, and a deleted size stays deleted', () => {
    let text: string | null = '{"M';
    const storage = { getItem: () => text, setItem: (_key: string, value: string) => void (text = value) };
    const saved = createSavedValue('test', parseYourSize, () => storage);
    expect(saved.get()).toBeNull();
    expect(saved.save('L')).toBe(true);
    expect(saved.get()).toBe('L');
    saved.save(null);
    expect(saved.get()).toBeNull();
  });
});
