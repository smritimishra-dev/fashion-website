import type { ProductDetails, Quantities } from '../data/catalogue';
import { DEPARTMENTS, type Department, readDepartment } from '../data/departments';
import { readIndianInput } from '../data/indianTime';
import { LARGEST_PERCENT, SMALLEST_PERCENT, isPercent } from '../data/offers';
import { type StockSize, readCoutureType } from '../data/products';
import { type FormErrors, type FormValues, checkEmail, checkText, collectErrors } from '../forms/checks';
import type { NewSale } from './source';

// Login

export const LOGIN_FIELDS = ['email', 'password'] as const;
export type LoginField = (typeof LOGIN_FIELDS)[number];

export function checkLogin(values: FormValues<LoginField>): FormErrors<LoginField> {
  return collectErrors<LoginField>({
    email: checkEmail(values.email),
    password: checkText(values.password, 'Enter your password.'),
  });
}

// Product

export const PRODUCT_FIELDS = [
  'department',
  'type',
  'photo',
  'name',
  'price',
  'discount',
  'description',
  'colour',
  'fabric',
  'occasion',
  'newIn',
  'signature',
  'shown',
] as const;
export type ProductField = (typeof PRODUCT_FIELDS)[number];
export type ProductValues = FormValues<ProductField>;

const MAX_PRICE = 10_000_000;
const MAX_QUANTITY = 9999;

/** Understands 45000, 45,000 and ₹45,000. Null when it is not a whole number. */
export function readWholeNumber(text: string): number | null {
  const digits = text.replace(/[₹,\s]/g, '');
  return /^\d+$/.test(digits) ? Number(digits) : null;
}

/** Null when it is not a price that a product can have. */
export function readPrice(text: string): number | null {
  const price = readWholeNumber(text);
  return price !== null && price > 0 && price <= MAX_PRICE ? price : null;
}

/** Understands 20 and 20%. Null when it is not a whole number from 1 to 90. */
export function readPercent(text: string): number | null {
  const percent = readWholeNumber(text.replace(/%$/, ''));
  return isPercent(percent) ? percent : null;
}

const PERCENT_RANGE = `a whole number from ${SMALLEST_PERCENT} to ${LARGEST_PERCENT}`;

/** An unticked checkbox sends nothing. */
function isTicked(value: string): boolean {
  return value !== '';
}

export function checkProduct(
  values: ProductValues,
  photo: { hasPhoto: boolean; problem: string | undefined },
): FormErrors<ProductField> {
  const missingPhoto =
    isTicked(values.shown) && !photo.hasPhoto ? 'Add a photo, or untick "Show in the shop" below.' : undefined;
  return collectErrors<ProductField>({
    department: readDepartment(values.department) ? undefined : 'Choose the department.',
    type: undefined,
    photo: photo.problem ?? missingPhoto,
    name: checkText(values.name, 'Enter the name.'),
    price: readPrice(values.price) === null ? 'Enter whole rupees, like 45000.' : undefined,
    discount:
      values.discount && readPercent(values.discount) === null
        ? `Enter ${PERCENT_RANGE}, or leave it empty.`
        : undefined,
    description: checkText(values.description, 'Enter a description.'),
    colour: checkText(values.colour, 'Enter the main colour.'),
    fabric: undefined,
    occasion: undefined,
    newIn: undefined,
    signature: undefined,
    shown: undefined,
  });
}

/** Only for values that passed checkProduct. */
export function readProductDetails(values: ProductValues, image: string | null): ProductDetails {
  return {
    name: values.name,
    department: values.department as Department,
    type: values.department === 'couture' ? readCoutureType(values.type) : null,
    price: readPrice(values.price) ?? 0,
    discount: readPercent(values.discount),
    image,
    description: values.description,
    colour: values.colour,
    fabric: values.fabric,
    occasion: values.occasion,
    newIn: isTicked(values.newIn),
    signature: isTicked(values.signature),
    hidden: !isTicked(values.shown),
  };
}

/** "Floral Lehenga" becomes floral-lehenga, or floral-lehenga-2 when that is taken. */
export function makeProductId(name: string, takenIds: readonly string[]): string {
  const words = name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().match(/[a-z0-9]+/g);
  const base = words?.join('-') ?? 'product';
  let id = base;
  for (let number = 2; takenIds.includes(id); number += 1) id = `${base}-${number}`;
  return id;
}

// Stock

/** What was typed for the sizes of the product. */
export type StockValues = Partial<FormValues<StockSize>>;

export function checkStock(sizes: readonly StockSize[], values: StockValues): FormErrors<StockSize> {
  const checks = sizes.map((size) => {
    const quantity = readWholeNumber(values[size] ?? '');
    const isFine = quantity !== null && quantity <= MAX_QUANTITY;
    return [size, isFine ? undefined : 'Enter a number. 0 means sold out.'];
  });
  return collectErrors<StockSize>(Object.fromEntries(checks) as Record<StockSize, string | undefined>);
}

/** Only for values that passed checkStock. */
export function readQuantities(sizes: readonly StockSize[], values: StockValues): Quantities {
  return Object.fromEntries(sizes.map((size) => [size, readWholeNumber(values[size] ?? '') ?? 0]));
}

// Sale

export const SALE_FIELDS = ['name', 'percent', ...DEPARTMENTS, 'startsAt', 'endsAt'] as const;
export type SaleField = (typeof SALE_FIELDS)[number];
export type SaleValues = FormValues<SaleField>;

/** The line in the shop has to fit on a phone. The database has the same limit. */
export const LONGEST_SALE_NAME = 40;

function checkSaleName(name: string): string | undefined {
  if (!name) return 'Enter a name, like Festive Sale.';
  return name.length <= LONGEST_SALE_NAME ? undefined : `Use ${LONGEST_SALE_NAME} letters or fewer.`;
}

/**
 * "unfinished" says which fields have only a date or only a time. The browser gives those as empty,
 * and an empty end means a sale without an end.
 */
export function checkSale(
  values: SaleValues,
  now: number,
  unfinished: { readonly startsAt: boolean; readonly endsAt: boolean } = { startsAt: false, endsAt: false },
): FormErrors<SaleField> {
  const startsAt = readIndianInput(values.startsAt);
  const endsAt = readIndianInput(values.endsAt);
  const isStartWrong = unfinished.startsAt || (values.startsAt !== '' && startsAt === null);
  const isEndWrong = unfinished.endsAt || (values.endsAt !== '' && endsAt === null);

  function checkEnd(): string | undefined {
    if (isEndWrong) return 'Enter the date and the time, or leave both empty.';
    if (endsAt === null) return undefined;
    if (endsAt <= now) return 'This time is over. Choose a later one.';
    return startsAt !== null && endsAt <= startsAt ? 'The end has to be after the start.' : undefined;
  }

  return collectErrors<SaleField>({
    name: checkSaleName(values.name),
    percent: readPercent(values.percent) === null ? `Enter ${PERCENT_RANGE}.` : undefined,
    // One message for all departments, at the first one.
    couture: DEPARTMENTS.some((department) => isTicked(values[department]))
      ? undefined
      : 'Choose at least one department.',
    jewellery: undefined,
    accessories: undefined,
    startsAt: isStartWrong ? 'Enter the date and the time, or leave both empty.' : undefined,
    endsAt: checkEnd(),
  });
}

/** Only for values that passed checkSale. */
export function readSale(values: SaleValues): NewSale {
  return {
    name: values.name,
    percent: readPercent(values.percent) ?? 0,
    departments: DEPARTMENTS.filter((department) => isTicked(values[department])),
    startsAt: readIndianInput(values.startsAt),
    endsAt: readIndianInput(values.endsAt),
  };
}
