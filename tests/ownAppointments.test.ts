// The appointments of one browser: keeping the secrets, a lost answer, and what the customer sees.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { OwnAppointment, RequestAnswer } from '../src/data/appointments';
import type { BookingValues } from '../src/forms/booking';
import {
  MAX_OWN,
  type OwnStatus,
  type SentRequest,
  createSender,
  getOwnItems,
  makeSecret,
  parseOwn,
  removeOwn,
  updateOwn,
} from '../src/forms/ownAppointments';
import { createSavedValue } from '../src/store/savedValue';

// A Friday in Mumbai. Sample people only.
const NOW = new Date('2026-12-25T10:30+05:30');
const VALUES: BookingValues = {
  name: 'Asha Sample',
  email: 'asha@example.com',
  phone: '+91 00000 00001',
  service: 'bridal',
  date: '2026-12-28',
  time: '14:00',
  notes: '',
};

function createList({ isBlocked = false } = {}) {
  let text: string | null = null;
  return createSavedValue('test', parseOwn, () => ({
    getItem: () => text,
    setItem: (_key, value) => {
      if (isBlocked) throw new Error('No storage');
      text = value;
    },
  }));
}

/** Keeps requests like the database: one for each secret. "lost" means that the answer never arrives. */
function createFakeDatabase() {
  const requests = new Map<string, BookingValues>();
  const plan: ('ok' | 'lost' | 'no connection' | RequestAnswer)[] = [];
  return {
    requests,
    plan,
    async send(values: BookingValues, secret: string): Promise<RequestAnswer> {
      const next = plan.shift() ?? 'ok';
      if (next === 'no connection') return 'unavailable';
      if (next !== 'ok' && next !== 'lost') return requests.has(secret) ? 'sent' : next;
      if (!requests.has(secret)) requests.set(secret, values);
      return next === 'lost' ? 'unavailable' : 'sent';
    },
  };
}

test('a secret is long, random and what the database accepts', () => {
  const secrets = Array.from({ length: 100 }, makeSecret);
  for (const secret of secrets) expect(secret).toMatch(/^[0-9a-f]{64}$/);
  expect(new Set(secrets).size).toBe(100);
  const sql = readFileSync('supabase/migrations/20261231000100_customer_appointments.sql', 'utf8');
  expect(sql).toContain("customer_secret !~ '^[0-9a-f]{64}$'");
  expect(sql).toContain(`customer_secrets[1:${MAX_OWN}]`);
});

describe('sending', () => {
  test('the secret that is kept opens the request', async () => {
    const [database, list] = [createFakeDatabase(), createList()];
    expect(await createSender(database, list)(VALUES)).toEqual({ answer: 'sent', isKept: true });
    expect(list.get()).toMatchObject([{ service: 'bridal', date: '2026-12-28', time: '14:00', isArrived: true }]);
    expect([...database.requests.keys()]).toEqual([list.get()[0]?.secret]);
  });

  test('a name, email, phone or note is not kept', async () => {
    const list = createList();
    await createSender(createFakeDatabase(), list)({ ...VALUES, notes: 'Please call' });
    expect(Object.keys(list.get()[0] ?? {})).toEqual(['secret', 'service', 'date', 'time', 'isArrived']);
  });

  test('the secret is already kept while the request is on its way', async () => {
    const list = createList();
    let kept: readonly SentRequest[] = [];
    const send = createSender(
      {
        send: async () => {
          kept = list.get();
          return 'sent';
        },
      },
      list,
    );
    await send(VALUES);
    expect(kept).toMatchObject([{ isArrived: false }]);
  });

  test.each(['lost', 'no connection'] as const)('after "%s" the second try gives one request that opens', async (first) => {
    const [database, list] = [createFakeDatabase(), createList()];
    const send = createSender(database, list);
    database.plan.push(first);
    expect((await send(VALUES)).answer).toBe('unavailable');
    expect(list.get()).toMatchObject([{ isArrived: false }]);
    expect((await send({ ...VALUES })).answer).toBe('sent');
    expect(database.requests.size).toBe(1);
    expect(list.get()).toMatchObject([{ isArrived: true }]);
    expect(database.requests.has(list.get()[0]?.secret ?? '')).toBe(true);
  });

  test('a request that arrived without an answer is not lost when other values follow', async () => {
    const [database, list] = [createFakeDatabase(), createList()];
    const send = createSender(database, list);
    database.plan.push('lost', 'time-taken');
    await send(VALUES);
    expect((await send({ ...VALUES, time: '15:00' })).answer).toBe('time-taken');
    expect((await send({ ...VALUES, time: '16:00' })).answer).toBe('sent');
    expect(list.get().map(({ time }) => time)).toEqual(['14:00', '16:00']);
    expect(list.get().every(({ secret }) => database.requests.has(secret))).toBe(true);

    // The first values once more: still the same request.
    expect((await send(VALUES)).answer).toBe('sent');
    expect(database.requests.size).toBe(2);
    expect(list.get()).toHaveLength(2);
  });

  test('the same values after a clear answer are a new request', async () => {
    const [database, list] = [createFakeDatabase(), createList()];
    const send = createSender(database, list);
    await send(VALUES);
    await send(VALUES);
    expect(database.requests.size).toBe(2);
    expect(list.get()).toHaveLength(2);
  });

  test('a refused request is not in the list', async () => {
    const [database, list] = [createFakeDatabase(), createList()];
    database.plan.push('too-many');
    expect((await createSender(database, list)(VALUES)).answer).toBe('too-many');
    expect(list.get()).toEqual([]);
  });

  test('without storage the request is sent, and the page knows that it cannot be opened', async () => {
    const [database, list] = [createFakeDatabase(), createList({ isBlocked: true })];
    const send = createSender(database, list);
    database.plan.push('lost');
    await send(VALUES);
    expect(await send(VALUES)).toEqual({ answer: 'sent', isKept: false });
    expect(database.requests.size).toBe(1);
  });
});

describe('the saved list', () => {
  const request: SentRequest = { secret: 'a'.repeat(64), service: 'bridal', date: '2026-12-28', time: '14:00', isArrived: true };

  test('damaged entries are left out, and only known fields are kept', () => {
    const { secret: _, ...withoutSecret } = request;
    const damaged = [null, 5, {}, withoutSecret, { ...request, secret: 'short' }, { ...request, date: 'x' }];
    expect(parseOwn([...damaged, { ...request, name: 'Asha' }])).toEqual([request]);
    expect(parseOwn({ request })).toEqual([]);
  });

  test('it has at most as many as the database answers for', async () => {
    const list = createList();
    list.save(Array.from({ length: MAX_OWN }, () => ({ ...request, secret: makeSecret() })));
    const oldest = list.get()[0];
    await createSender(createFakeDatabase(), list)(VALUES);
    expect(list.get()).toHaveLength(MAX_OWN);
    expect(list.get()).not.toContainEqual(oldest);
  });

  test('one can be removed, and the others stay', () => {
    const list = createList();
    const other = { ...request, secret: 'b'.repeat(64) };
    list.save([request, other]);
    expect(removeOwn(request.secret, list)).toBe(true);
    expect(list.get()).toEqual([other]);
  });
});

describe('what the customer sees', () => {
  const FOUND: OwnAppointment = {
    service: 'bridal',
    date: '2026-12-28',
    time: '14:00',
    status: 'new',
    asked: null,
    wasRefused: false,
  };
  const request: SentRequest = { secret: 'one', service: 'bridal', date: '2026-12-28', time: '14:00', isArrived: true };
  const show = (found: OwnAppointment | null, now = NOW, sent = request) =>
    getOwnItems([sent], new Map([[sent.secret, found]]), now)[0];

  test.each<[OwnStatus, OwnAppointment | null]>([
    ['waiting', FOUND],
    ['confirmed', { ...FOUND, status: 'confirmed' }],
    ['move-asked', { ...FOUND, status: 'confirmed', asked: { kind: 'move', date: '2026-12-29', time: '10:00' } }],
    ['cancel-asked', { ...FOUND, status: 'confirmed', asked: { kind: 'cancel' } }],
    ['done', { ...FOUND, status: 'done' }],
    ['cancelled', { ...FOUND, status: 'cancelled' }],
    ['deleted', null],
  ])('%s', (status, found) => {
    const item = show(found);
    expect(item?.status).toBe(status);
    expect(item?.canChange).toBe(status === 'waiting' || status === 'confirmed');
    expect(item?.canRemove).toBe(['done', 'cancelled', 'deleted'].includes(status));
  });

  test('the old time is shown until the shop accepts the new one', () => {
    const asked = { kind: 'move', date: '2026-12-29', time: '10:00' } as const;
    expect(show({ ...FOUND, status: 'confirmed', asked })).toMatchObject({
      date: '2026-12-28',
      time: '14:00',
      asked: { date: '2026-12-29', time: '10:00' },
    });
  });

  test('a request that never arrived is not called deleted', () => {
    expect(show(null, NOW, { ...request, isArrived: false })?.status).toBe('not-arrived');
    expect(updateOwn([{ ...request, isArrived: false }], new Map([['one', { ...FOUND, time: '15:00' }]]))).toEqual([
      { ...request, time: '15:00' },
    ]);
    expect(updateOwn([request], new Map([['one', null]]))).toEqual([request]);
  });

  test('a confirmed appointment that has begun stays, and an old request can still get a new time', () => {
    const begun = new Date('2026-12-28T14:00+05:30');
    expect(show({ ...FOUND, status: 'confirmed' }, begun)).toMatchObject({ canChange: false, canRemove: false });
    expect(show(FOUND, begun)?.canChange).toBe(true);
    const over = new Date('2026-12-28T15:00+05:30');
    expect(show({ ...FOUND, status: 'confirmed' }, over)).toMatchObject({ isOver: true, canRemove: true });
  });

  test('upcoming ones come first, and what was not asked yet is not shown', () => {
    const list: [string, OwnAppointment | null | undefined][] = [
      ['cancelled', { ...FOUND, status: 'cancelled', date: '2026-12-26' }],
      ['later', { ...FOUND, date: '2026-12-30' }],
      ['done', { ...FOUND, status: 'done', date: '2026-12-22' }],
      ['next', { ...FOUND, status: 'confirmed', date: '2026-12-28', time: '09:00' }],
      ['unanswered', { ...FOUND, date: '2026-12-24' }],
      ['unknown', undefined],
    ];
    const requests = list.map(([secret]) => ({ ...request, secret }));
    const answers = new Map(list.flatMap(([secret, found]) => (found === undefined ? [] : [[secret, found]])));
    expect(getOwnItems(requests, answers, NOW).map(({ secret }) => secret)).toEqual([
      'next',
      'later',
      'cancelled',
      'unanswered',
      'done',
    ]);
  });
});
