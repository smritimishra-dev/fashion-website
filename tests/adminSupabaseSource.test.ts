// The real library with invented answers. The access rules themselves need the real database.
import { createClient } from '@supabase/supabase-js';
import { expect, test } from 'vitest';
import { SourceError } from '../src/admin/source';
import { connectSupabase, createSupabaseSource } from '../src/admin/supabaseSource';

const PROJECT = 'https://example.test';
const COUNT = { S: 1, M: 2, L: 3, XL: 4, XXL: 5 };
const DETAILS = {
  name: 'Silk Saree',
  department: 'couture' as const,
  type: 'sarees' as const,
  price: 45000,
  discount: 20,
  image: null,
  description: 'Red silk',
  colour: 'Red',
  fabric: '',
  occasion: '',
  newIn: false,
  signature: false,
  hidden: true,
};
const LOGIN = {
  access_token: 'invented',
  refresh_token: 'invented',
  token_type: 'bearer',
  expires_in: 3600,
  user: { id: 'user-1', email: 'admin@example.com' },
};

/** Answers every request in order and remembers what was asked. */
function connect(...answers: [status: number, body: unknown][]) {
  const requests: { method: string; path: string; body: unknown }[] = [];
  const fakeFetch = async (input: string | URL | Request, init?: RequestInit) => {
    const { pathname, search } = new URL(String(input));
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
    requests.push({ method: init?.method ?? 'GET', path: decodeURIComponent(pathname + search), body });
    const answer = answers.shift();
    if (!answer) throw new TypeError('No connection');
    return new Response(answer[0] === 204 ? null : JSON.stringify(answer[1]), { status: answer[0] });
  };
  const client = createClient(PROJECT, 'sb_publishable_invented', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: fakeFetch },
  });
  return { source: createSupabaseSource(client), requests };
}

test('only a user with a row in "admins" is an admin', async () => {
  const admin = connect([200, LOGIN], [200, [{ user_id: 'user-1' }]]);
  expect(await admin.source.signIn('admin@example.com', ' secret ')).toEqual({
    email: 'admin@example.com',
    isAdmin: true,
  });
  expect(admin.requests[0]?.body).toMatchObject({ password: ' secret ' });
  expect(admin.requests[1]?.path).toContain('user_id=eq.user-1');

  const other = connect([200, LOGIN], [200, []]);
  expect(await other.source.signIn('visitor@example.com', 'x')).toMatchObject({ isAdmin: false });
});

test('a wrong login is not mixed up with a missing connection', async () => {
  const wrong = connect([400, { error_code: 'invalid_credentials', msg: 'Invalid login credentials' }]);
  await expect(wrong.source.signIn('admin@example.com', 'x')).rejects.toEqual(new SourceError('wrong-login'));
  await expect(connect().source.signIn('admin@example.com', 'x')).rejects.toEqual(new SourceError('unavailable'));
});

test('nobody is logged in at first', async () => {
  expect(await connect().source.getSession()).toBeNull();
});

test('refusals of the database get the right words', async () => {
  const cases = [
    [401, '42501', 'signed-out'],
    [401, 'PGRST303', 'signed-out'],
    [403, '42501', 'not-allowed'],
    [409, '23505', 'id-taken'],
    [409, '23503', 'wrong-sizes'],
    [500, 'XX000', 'unavailable'],
  ] as const;
  for (const [status, code, reason] of cases) {
    const { source } = connect([status, { code, message: '', details: null, hint: null }]);
    await expect(source.addProduct({ id: 'silk-saree', ...DETAILS }), code).rejects.toEqual(new SourceError(reason));
  }
});

test('an update that changes no row counts as refused', async () => {
  await expect(connect([200, []]).source.saveProduct('silk-saree', DETAILS)).rejects.toEqual(
    new SourceError('not-allowed'),
  );
  const { source, requests } = connect([200, [{ id: 'silk-saree' }]]);
  await source.saveProduct('silk-saree', DETAILS);
  expect(requests[0]).toMatchObject({
    method: 'PATCH',
    body: { type: 'sarees', price: 45000, discount_percent: 20, fabric: null, new_in: false },
  });
  // The database gives nobody the right to change the id, so it must not be sent.
  expect(requests[0]?.body).not.toHaveProperty('id');
});

test('removing changes only "hidden", so an old page cannot overwrite anything else', async () => {
  const { source, requests } = connect([200, [{ id: 'silk-saree' }]], [200, []]);
  await source.setHidden('silk-saree', true);
  expect(requests[0]).toMatchObject({ method: 'PATCH', body: { hidden: true } });
  expect(Object.keys(requests[0]?.body as object)).toEqual(['hidden']);
  await expect(source.setHidden('silk-saree', false)).rejects.toEqual(new SourceError('not-allowed'));
});

test('deleting for good also takes every uploaded photo of the product', async () => {
  const [now, earlier] = ['silk-saree/0a.webp', 'silk-saree/0b.webp'];
  const { source, requests } = connect(
    [200, [{ id: 'silk-saree', image: now }]],
    [200, [{ name: '0a.webp' }, { name: '0b.webp' }]],
    [200, [{ name: now }, { name: earlier }]],
  );
  expect(await source.deleteProduct('silk-saree')).toEqual({ arePhotosDeleted: true });
  expect(requests[0]).toMatchObject({ method: 'DELETE' });
  expect(requests[0]?.path).toContain('id=eq.silk-saree');
  expect(requests[1]?.body).toMatchObject({ prefix: 'silk-saree' });
  expect(requests[2]).toMatchObject({ method: 'DELETE', body: { prefixes: [now, earlier] } });
  expect(requests).toHaveLength(3);
});

test('a photo of the first catalogue is never deleted', async () => {
  const { source, requests } = connect([200, [{ id: 'silk-saree', image: '/assets/explore 1.jpg' }]], [200, []]);
  expect(await source.deleteProduct('silk-saree')).toEqual({ arePhotosDeleted: true });
  expect(requests.map(({ path }) => path).filter((path) => path.includes('/assets/'))).toEqual([]);
  expect(requests).toHaveLength(2);
});

test('when the database deletes nothing, no photo is touched', async () => {
  const { source, requests } = connect([200, []]);
  await expect(source.deleteProduct('silk-saree')).rejects.toEqual(new SourceError('not-hidden'));
  expect(requests).toHaveLength(1);
});

test('a photo that stays behind is reported, not hidden', async () => {
  const row = { id: 'silk-saree', image: 'silk-saree/0a.webp' };
  const refused = connect([200, [row]], [200, [{ name: '0a.webp' }]], [200, []]);
  expect(await refused.source.deleteProduct('silk-saree')).toEqual({ arePhotosDeleted: false });
  const noConnection = connect([200, [row]]);
  expect(await noConnection.source.deleteProduct('silk-saree')).toEqual({ arePhotosDeleted: false });
});

test('all sizes are saved in one step', async () => {
  const { source, requests } = connect([204, null]);
  await source.saveStock('silk-saree', COUNT);
  expect(requests).toMatchObject([
    { method: 'POST', path: '/rest/v1/rpc/save_stock', body: { target_product: 'silk-saree', quantities: COUNT } },
  ]);
});

const SALE_ROW = {
  name: 'Festive Sale',
  percent: 20,
  departments: ['couture'],
  starts_at: '2026-12-31T18:30:00+00:00',
  ends_at: null,
};
const STARTS_AT = Date.parse(SALE_ROW.starts_at);

test('the sale is read with its times, or is not there', async () => {
  const { source, requests } = connect([200, [SALE_ROW]], [200, []]);
  expect(await source.getSale()).toEqual({
    name: 'Festive Sale',
    percent: 20,
    departments: ['couture'],
    startsAt: STARTS_AT,
    endsAt: null,
  });
  expect(await source.getSale()).toBeNull();
  expect(requests[0]?.path).toContain('/rest/v1/sale?select=');
});

test('a sale without a start is started by the clock of the database', async () => {
  const { source, requests } = connect([204, null], [204, null]);
  const sale = { name: 'Festive Sale', percent: 20, departments: ['couture'] as const, startsAt: null, endsAt: null };
  await source.saveSale(sale);
  await source.saveSale({ ...sale, startsAt: STARTS_AT, endsAt: STARTS_AT + 60_000 });
  expect(requests).toMatchObject([
    {
      method: 'POST',
      path: '/rest/v1/rpc/save_sale',
      body: {
        sale_name: 'Festive Sale',
        sale_percent: 20,
        sale_departments: ['couture'],
        sale_starts_at: null,
        sale_ends_at: null,
      },
    },
    { body: { sale_starts_at: '2026-12-31T18:30:00.000Z', sale_ends_at: '2026-12-31T18:31:00.000Z' } },
  ]);
});

test('ending a sale is only done when the sale is really gone', async () => {
  const good = connect([204, null], [200, []]);
  await good.source.endSale();
  expect(good.requests[0]).toMatchObject({ method: 'DELETE', path: '/rest/v1/sale?id=eq.true' });
  const refused = connect([204, null], [200, [SALE_ROW]]);
  await expect(refused.source.endSale()).rejects.toEqual(new SourceError('not-allowed'));
});

test('photos go to their own folder, and a refused photo is not saved', async () => {
  const photo = new File(['x'], 'my photo.png', { type: 'image/png' });
  const good = connect([200, { Id: '1', Key: 'x' }]);
  const image = await good.source.uploadPhoto('silk-saree', photo);
  expect(image).toMatch(/^silk-saree\/[0-9a-f-]{36}\.png$/);
  expect(good.source.getPhotoUrl(image)).toBe(`${PROJECT}/storage/v1/object/public/product-photos/${image}`);
  expect(good.source.getPhotoUrl('/assets/explore 1.jpg')).toBe('/assets/explore 1.jpg');

  const refused = connect([400, { statusCode: '403', error: 'Unauthorized', message: 'row-level security' }]);
  await expect(refused.source.uploadPhoto('silk-saree', photo)).rejects.toEqual(new SourceError('not-allowed'));
});

test('the secret key is refused', () => {
  expect(() => connectSupabase(PROJECT, 'sb_secret_invented')).toThrow('secret key');
});
