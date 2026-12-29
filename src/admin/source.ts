// What the admin pages need from the place where the data is kept.
import type { CatalogueProduct, NewProduct, ProductDetails, Quantities } from '../data/catalogue';
import type { Sale } from '../data/offers';
import type { AppointmentSource } from './appointments/source';

export interface NewSale extends Omit<Sale, 'startsAt'> {
  /** Null to start now. */
  readonly startsAt: number | null;
}

export interface Session {
  readonly email: string;
  readonly isAdmin: boolean;
}

export type FailureReason =
  | 'wrong-login'
  | 'signed-out'
  | 'not-allowed'
  | 'id-taken'
  /** Only a removed product can be deleted for good. */
  | 'not-hidden'
  /** The sizes of the stock and the department do not belong together. */
  | 'wrong-sizes'
  /** No connection, or anything else that went wrong. */
  | 'unavailable';

export class SourceError extends Error {
  readonly reason: FailureReason;

  constructor(reason: FailureReason) {
    super(reason);
    this.reason = reason;
  }
}

export function getFailureReason(error: unknown): FailureReason {
  return error instanceof SourceError ? error.reason : 'unavailable';
}

/** Every function fails with a SourceError. */
export interface AdminSource {
  /** Null when nobody is logged in. */
  getSession(): Promise<Session | null>;
  signIn(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;

  listProducts(): Promise<readonly CatalogueProduct[]>;
  /** Null when there is no such product. */
  getProduct(id: string): Promise<CatalogueProduct | null>;
  addProduct(product: NewProduct): Promise<void>;
  saveProduct(id: string, details: ProductDetails): Promise<void>;
  /** Hidden is what the pages call removed: not in the shop, but still here. */
  setHidden(id: string, hidden: boolean): Promise<void>;
  /** For good, with its stock and its uploaded photos. Only a hidden product can be deleted. */
  deleteProduct(id: string): Promise<{ readonly arePhotosDeleted: boolean }>;
  saveStock(id: string, quantities: Quantities): Promise<void>;

  /** Also a sale that is planned or over. Null when there is none. */
  getSale(): Promise<Sale | null>;
  /** Takes the place of the sale that is there. */
  saveSale(sale: NewSale): Promise<void>;
  endSale(): Promise<void>;

  readonly appointments: AppointmentSource;

  /** Keeps the photo and returns the "image" value for the product. */
  uploadPhoto(productId: string, photo: File): Promise<string>;
  getPhotoUrl(image: string): string;

  /** Only for data that is not real. The pages then say so. */
  readonly sample?: {
    readonly banner: string;
    readonly loginHint: string;
    readonly email: string;
    readonly password: string;
  };
}
