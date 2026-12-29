import { type SupabaseClient, createClient } from '@supabase/supabase-js';
import { type ProductRow, readProductRow, toDetailsRow } from '../data/catalogue';
import { readSaleRow } from '../data/offers';
import { makePhotoPath } from './photos';
import { type AdminSource, type FailureReason, type Session, SourceError } from './source';

const PHOTO_BUCKET = 'product-photos';
const PRODUCT_COLUMNS =
  'id, name, department, type, price, discount_percent, image, description, colour, fabric, occasion, new_in, signature, hidden, stock (size, quantity, is_sample)';
const SALE_COLUMNS = 'name, percent, departments, starts_at, ends_at';
const ONE_YEAR_IN_SECONDS = '31536000';

/** The parts of an answer that say what went wrong. */
interface Answer {
  readonly error: { readonly code?: string | undefined } | null;
  readonly status?: number | undefined;
}

function getReason({ error, status }: Answer): FailureReason {
  // Without a valid login the database answers 401, and 403 when the user has no right.
  if (status === 401) return 'signed-out';
  if (error?.code === 'invalid_credentials') return 'wrong-login';
  if (error?.code === '42501' || status === 403) return 'not-allowed';
  if (error?.code === '23505') return 'id-taken';
  // The only foreign key that a user can break is size_fits_department.
  if (error?.code === '23503') return 'wrong-sizes';
  return 'unavailable';
}

function check(answer: Answer): void {
  if (answer.error) throw new SourceError(getReason(answer));
}

function toDatabaseTime(time: number | null): string | null {
  return time === null ? null : new Date(time).toISOString();
}

/**
 * The database decides what the user may do. These functions only ask,
 * and turn a refusal into words that the pages can show.
 */
export function createSupabaseSource(client: SupabaseClient): AdminSource {
  // Users can read only their own row of "admins", so this cannot tell who else is one.
  async function makeSession(user: { id: string; email?: string }): Promise<Session> {
    const answer = await client.from('admins').select('user_id').eq('user_id', user.id);
    check(answer);
    return { email: user.email ?? '', isAdmin: answer.data?.length === 1 };
  }

  async function getSale() {
    const answer = await client.from('sale').select(SALE_COLUMNS);
    check(answer);
    return readSaleRow(answer.data?.[0]);
  }

  return {
    async getSession() {
      const { data, error } = await client.auth.getSession();
      check({ error });
      return data.session && makeSession(data.session.user);
    },
    async signIn(email, password) {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw new SourceError(getReason({ error }));
      return makeSession(data.user);
    },
    async signOut() {
      // Only this browser. Other devices of the user stay logged in.
      const { error } = await client.auth.signOut({ scope: 'local' });
      check({ error });
    },

    async listProducts() {
      const answer = await client
        .from('products')
        .select(PRODUCT_COLUMNS)
        .order('position')
        .overrideTypes<ProductRow[], { merge: false }>();
      check(answer);
      return (answer.data ?? []).map(readProductRow);
    },
    async getProduct(id) {
      const answer = await client
        .from('products')
        .select(PRODUCT_COLUMNS)
        .eq('id', id)
        .overrideTypes<ProductRow[], { merge: false }>();
      check(answer);
      const row = answer.data?.[0];
      return row ? readProductRow(row) : null;
    },
    async addProduct(product) {
      check(await client.from('products').insert({ id: product.id, ...toDetailsRow(product) }));
    },
    async saveProduct(id, details) {
      const answer = await client.from('products').update(toDetailsRow(details)).eq('id', id).select('id');
      check(answer);
      // A refused update is not an error for the database: it just changes no row.
      if (answer.data?.length !== 1) throw new SourceError('not-allowed');
    },
    async saveStock(id, quantities) {
      check(await client.rpc('save_stock', { target_product: id, quantities }));
    },

    getSale,
    async saveSale(sale) {
      check(
        await client.rpc('save_sale', {
          sale_name: sale.name,
          sale_percent: sale.percent,
          sale_departments: sale.departments,
          sale_starts_at: toDatabaseTime(sale.startsAt),
          sale_ends_at: toDatabaseTime(sale.endsAt),
        }),
      );
    },
    async endSale() {
      check(await client.from('sale').delete().eq('id', true));
      // A refused delete is not an error for the database, so look whether the sale is really gone.
      if (await getSale()) throw new SourceError('not-allowed');
    },

    async uploadPhoto(productId, photo) {
      const path = makePhotoPath(productId, photo);
      const { error } = await client.storage
        .from(PHOTO_BUCKET)
        .upload(path, photo, { contentType: photo.type, cacheControl: ONE_YEAR_IN_SECONDS });
      // Storage gives the real status as text, also when the answer itself has another one.
      if (error) throw new SourceError(getReason({ error: {}, status: Number(error.statusCode ?? error.status) }));
      return path;
    },
    getPhotoUrl(image) {
      if (image.startsWith('/assets/')) return image;
      return client.storage.from(PHOTO_BUCKET).getPublicUrl(image).data.publicUrl;
    },
  };
}

export function connectSupabase(url: string, publishableKey: string): AdminSource {
  if (publishableKey.startsWith('sb_secret_')) {
    throw new Error('This is the secret key. Put the publishable key into .env.local and replace the secret key.');
  }
  return createSupabaseSource(createClient(url, publishableKey));
}
