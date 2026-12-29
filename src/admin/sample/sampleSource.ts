// Invented data in memory for development and tests. It is never part of the build.
import {
  type CatalogueProduct,
  type ProductDetails,
  fromBuiltIn,
  getPossibleDepartments,
} from '../../data/catalogue';
import type { Sale } from '../../data/offers';
import { PRODUCTS, getDepartment, getSizes } from '../../data/products';
import { makePhotoPath } from '../photos';
import { type AdminSource, type Session, SourceError } from '../source';
import { createSampleAppointments, makeSampleAppointments } from './sampleAppointments';
import { makeSampleQuantities } from './sampleStock';

const SAMPLE_PASSWORD = 'sample';
const SAMPLE_USERS: readonly Session[] = [
  { email: 'admin@example.com', isAdmin: true },
  { email: 'visitor@example.com', isAdmin: false },
];

/**
 * Open /admin?sample=empty, ?sample=error or ?sample=slow to see those states.
 * It refuses the same things as the database, so the pages can be tried out.
 */
export function createSampleSource(mode: string | null = null, delayMs = mode === 'slow' ? 3000 : 250): AdminSource {
  let session: Session | null = null;
  let products: CatalogueProduct[] =
    mode === 'empty'
      ? []
      : PRODUCTS.map((product, index) =>
          fromBuiltIn(product, {
            quantities: makeSampleQuantities(getDepartment(product), index),
            isSample: true,
          }),
        );
  let sale: Sale | null = null;
  const photoUrls = new Map<string, string>();

  const wait = () => new Promise((resolve) => setTimeout(resolve, delayMs));

  async function checkAdmin(): Promise<void> {
    await wait();
    if (!session) throw new SourceError('signed-out');
    if (!session.isAdmin) throw new SourceError('not-allowed');
    if (mode === 'error') throw new SourceError('unavailable');
  }

  function find(id: string): CatalogueProduct {
    const product = products.find((other) => other.id === id);
    if (!product) throw new SourceError('not-allowed');
    return product;
  }

  function checkType({ department, type }: ProductDetails): void {
    if (type && department !== 'couture') throw new SourceError('unavailable');
  }

  function change(id: string, changes: Partial<CatalogueProduct>): void {
    products = products.map((product) => (product.id === id ? { ...product, ...changes } : product));
  }

  return {
    sample: {
      banner: 'Sample mode. Changes are lost on reload and never reach the shop.',
      loginHint: 'This is not a real login. The sample account is filled in, so just continue.',
      email: 'admin@example.com',
      password: SAMPLE_PASSWORD,
    },

    async getSession() {
      await wait();
      return session;
    },
    async signIn(email, password) {
      await wait();
      const user = SAMPLE_USERS.find((other) => other.email === email.toLowerCase());
      if (!user || password !== SAMPLE_PASSWORD) throw new SourceError('wrong-login');
      session = user;
      return user;
    },
    async signOut() {
      await wait();
      session = null;
    },

    async listProducts() {
      await checkAdmin();
      return products;
    },
    async getProduct(id) {
      await checkAdmin();
      return products.find((product) => product.id === id) ?? null;
    },
    async addProduct(product) {
      await checkAdmin();
      if (products.some((other) => other.id === product.id)) throw new SourceError('id-taken');
      checkType(product);
      products = [...products, { ...product, stock: null }];
    },
    async saveProduct(id, details) {
      await checkAdmin();
      if (!getPossibleDepartments(find(id)).includes(details.department)) throw new SourceError('wrong-sizes');
      checkType(details);
      change(id, details);
    },
    async setHidden(id, hidden) {
      await checkAdmin();
      if (!hidden && !find(id).image) throw new SourceError('unavailable');
      change(id, { hidden });
    },
    async deleteProduct(id) {
      await checkAdmin();
      if (!products.find((product) => product.id === id)?.hidden) throw new SourceError('not-hidden');
      products = products.filter((product) => product.id !== id);
      for (const [path, url] of photoUrls) {
        if (!path.startsWith(`${id}/`)) continue;
        URL.revokeObjectURL(url);
        photoUrls.delete(path);
      }
      return { arePhotosDeleted: true };
    },
    async saveStock(id, quantities) {
      await checkAdmin();
      const sizes: readonly string[] = getSizes(find(id).department);
      if (!Object.keys(quantities).every((size) => sizes.includes(size))) throw new SourceError('wrong-sizes');
      change(id, { stock: { quantities, isSample: false } });
    },

    async getSale() {
      await checkAdmin();
      return sale;
    },
    async saveSale(newSale) {
      await checkAdmin();
      const startsAt = newSale.startsAt ?? Date.now();
      if (newSale.endsAt !== null && newSale.endsAt <= startsAt) throw new SourceError('unavailable');
      sale = { ...newSale, startsAt };
    },
    async endSale() {
      await checkAdmin();
      sale = null;
    },

    appointments: createSampleAppointments(checkAdmin, mode === 'empty' ? [] : makeSampleAppointments(new Date())),

    async uploadPhoto(productId, photo) {
      await checkAdmin();
      const path = makePhotoPath(productId, photo);
      photoUrls.set(path, URL.createObjectURL(photo));
      return path;
    },
    getPhotoUrl(image) {
      return photoUrls.get(image) ?? image;
    },
  };
}
