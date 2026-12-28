// Values are always kept in centimetres and kilograms. This file shows them in the units a visitor knows.

export type UnitSystem = 'metric' | 'imperial';
export type Quantity = 'height' | 'weight' | 'girth';

const CM_PER_INCH = 2.54;
const KG_PER_POUND = 0.45359237;

interface Unit {
  /** Centimetres or kilograms in one of this unit. */
  readonly size: number;
  readonly step: number;
  readonly short: string;
  readonly spoken: string;
}

const UNITS: Readonly<Record<UnitSystem, Readonly<Record<Quantity, Unit>>>> = {
  metric: {
    height: { size: 1, step: 1, short: 'cm', spoken: 'centimetres' },
    weight: { size: 1, step: 1, short: 'kg', spoken: 'kilograms' },
    girth: { size: 1, step: 1, short: 'cm', spoken: 'centimetres' },
  },
  imperial: {
    height: { size: CM_PER_INCH, step: 1, short: 'in', spoken: 'inches' },
    weight: { size: KG_PER_POUND, step: 1, short: 'lb', spoken: 'pounds' },
    girth: { size: CM_PER_INCH, step: 0.5, short: 'in', spoken: 'inches' },
  },
};

export function getStep(system: UnitSystem, quantity: Quantity): number {
  return UNITS[system][quantity].step;
}

/** The value in the shown unit, on the nearest step. */
export function toShown(system: UnitSystem, quantity: Quantity, value: number): number {
  const { size, step } = UNITS[system][quantity];
  return Math.round(value / size / step) * step;
}

/** Back to centimetres or kilograms. */
export function fromShown(system: UnitSystem, quantity: Quantity, shown: number): number {
  return shown * UNITS[system][quantity].size;
}

/** For example "160 cm" or "5′ 3″". */
export function formatShown(system: UnitSystem, quantity: Quantity, shown: number): string {
  if (system === 'imperial' && quantity === 'height') return `${Math.floor(shown / 12)}′ ${shown % 12}″`;
  return `${shown} ${UNITS[system][quantity].short}`;
}

/** The same for screen readers, for example "5 feet 3 inches". */
export function speakShown(system: UnitSystem, quantity: Quantity, shown: number): string {
  if (system === 'imperial' && quantity === 'height') return `${Math.floor(shown / 12)} feet ${shown % 12} inches`;
  return `${shown} ${UNITS[system][quantity].spoken}`;
}
