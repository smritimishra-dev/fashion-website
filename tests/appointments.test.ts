// Invented answers of the database: what the form makes of them.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { connectAppointments, readOwnAppointments, readTakenTimes } from '../src/data/appointments';
import type { BookingValues } from '../src/forms/booking';

const REQUEST: BookingValues = {
  name: 'Asha Sample',
  email: 'asha@example.com',
  phone: '+91 00000 00001',
  service: 'bridal',
  date: '2026-12-28',
  time: '17:00',
  notes: '',
};

const SECRET = 'a'.repeat(64);

/** Every request gets this answer. The result remembers what was asked. */
function answerWith(status: number, body: string) {
  const fakeFetch = vi.fn(async (_url: string, _init: RequestInit) => new Response(body, { status }));
  vi.stubGlobal('fetch', fakeFetch);
  return fakeFetch;
}

const desk = connectAppointments('https://example.test', 'sb_publishable_invented');

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sending a request', () => {
  test('all fields go to the one function that visitors may call', async () => {
    const fakeFetch = answerWith(200, '"sent"');
    expect(await desk.send(REQUEST, SECRET)).toBe('sent');
    expect(fakeFetch).toHaveBeenCalledTimes(1);
    const [url, init] = fakeFetch.mock.calls[0] ?? [];
    expect(url).toBe('https://example.test/rest/v1/rpc/send_appointment_request');
    expect(init).toMatchObject({ method: 'POST', headers: { apikey: 'sb_publishable_invented' } });
    expect(JSON.parse(String(init?.body))).toEqual({
      customer_name: 'Asha Sample',
      customer_email: 'asha@example.com',
      customer_phone: '+91 00000 00001',
      chosen_service: 'bridal',
      chosen_day: '2026-12-28',
      chosen_time: '17:00',
      customer_notes: '',
      customer_secret: SECRET,
    });
  });

  test.each(['time-taken', 'time-closed', 'too-many-from-you', 'too-many', 'invalid'] as const)(
    'a refusal is passed on: %s',
    async (answer) => {
      answerWith(200, JSON.stringify(answer));
      expect(await desk.send(REQUEST, SECRET)).toBe(answer);
    },
  );

  test.each([
    [404, '{"code":"PGRST202"}'],
    [500, '"sent"'],
    [200, 'null'],
    [200, '"something new"'],
    [200, '{"status":"sent"}'],
    [200, '<html>'],
    [200, ''],
  ])('a broken answer never counts as sent: %i %s', async (status, body) => {
    answerWith(status, body);
    expect(await desk.send(REQUEST, SECRET)).toBe('unavailable');
  });

  test('no connection never counts as sent', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('No connection')));
    expect(await desk.send(REQUEST, SECRET)).toBe('unavailable');
    await expect(desk.getTakenTimes()).rejects.toThrow();
  });
});

describe('taken times', () => {
  test('the seconds of the database are left out', () => {
    expect([...readTakenTimes([{ day: '2026-12-28', start_time: '14:00:00' }])]).toEqual(['2026-12-28 14:00']);
  });

  test('broken rows are left out, and an answer without a list is an error', () => {
    expect(readTakenTimes([null, 5, {}, { day: '2026-12-28' }, { day: 1, start_time: 2 }]).size).toBe(0);
    for (const answer of [null, 'text', { message: 'no' }]) expect(() => readTakenTimes(answer)).toThrow();
  });
});

describe('own appointments', () => {
  const ROW = {
    place: 2,
    service: 'bridal',
    day: '2026-12-28',
    start_time: '14:00:00',
    status: 'confirmed',
    asked_change: 'move',
    asked_day: '2026-12-29',
    asked_time: '10:00:00',
    was_refused: false,
  };
  const FOUND = {
    service: 'bridal',
    date: '2026-12-28',
    time: '14:00',
    status: 'confirmed',
    asked: { kind: 'move', date: '2026-12-29', time: '10:00' },
    wasRefused: false,
  };

  test('every secret gets its own answer, and an unknown one gets none', async () => {
    const fakeFetch = answerWith(200, JSON.stringify([ROW]));
    expect(await desk.getOwn(['wrong', SECRET, 'deleted'])).toEqual([null, FOUND, null]);
    const [url, init] = fakeFetch.mock.calls[0] ?? [];
    expect(url).toBe('https://example.test/rest/v1/rpc/get_own_appointments');
    expect(init?.method).toBe('POST');
    expect(JSON.parse(String(init?.body))).toEqual({ customer_secrets: ['wrong', SECRET, 'deleted'] });
  });

  test('a broken answer is an error, so nothing looks deleted that is not', async () => {
    const broken = [
      null,
      { message: 'no' },
      [null],
      [{ ...ROW, place: 4 }],
      [{ ...ROW, place: 0 }],
      [ROW, ROW],
      [{ ...ROW, status: 'lost' }],
      [{ ...ROW, asked_day: null }],
      [{ ...ROW, asked_change: undefined }],
      [{ ...ROW, was_refused: null }],
    ];
    for (const rows of broken) expect(() => readOwnAppointments(rows, 3), JSON.stringify(rows)).toThrow();
    answerWith(500, '[]');
    await expect(desk.getOwn([SECRET])).rejects.toThrow();
  });

  test('an error never has the secret in it', async () => {
    answerWith(500, '[]');
    const error: unknown = await desk.getOwn([SECRET]).catch((reason: unknown) => reason);
    expect(String(error)).not.toContain(SECRET);
  });

  test('a change names the new time only when there is one', async () => {
    const fakeFetch = answerWith(200, '"asked"');
    expect(await desk.changeOwn(SECRET, { kind: 'move', date: '2026-12-29', time: '10:00' })).toBe('asked');
    expect(await desk.changeOwn(SECRET, { kind: 'withdraw' })).toBe('asked');
    expect(fakeFetch.mock.calls.map(([url]) => url)).toEqual(
      Array(2).fill('https://example.test/rest/v1/rpc/change_own_appointment'),
    );
    expect(fakeFetch.mock.calls.map(([, init]) => JSON.parse(String(init.body)))).toEqual([
      { customer_secret: SECRET, wanted_change: 'move', new_day: '2026-12-29', new_time: '10:00' },
      { customer_secret: SECRET, wanted_change: 'withdraw', new_day: null, new_time: null },
    ]);
  });

  test('only the known words count as an answer', async () => {
    const sql = readFileSync('supabase/migrations/20261231000100_customer_appointments.sql', 'utf8').replaceAll('\r\n', '\n');
    const change = sql.split('create function public.change_own_appointment(')[1]?.split('\n$$;')[0] ?? '';
    const words = new Set([...change.matchAll(/return '([a-z-]+)';/g)].map(([, word]) => word ?? ''));
    // The website asks only for the three changes that exist.
    words.delete('invalid');
    expect(words.size).toBe(8);
    for (const word of words) {
      answerWith(200, JSON.stringify(word));
      expect(await desk.changeOwn(SECRET, { kind: 'cancel' })).toBe(word);
    }
    for (const [status, body] of [[200, '"something new"'], [200, ''], [500, '"saved"']] as const) {
      answerWith(status, body);
      expect(await desk.changeOwn(SECRET, { kind: 'cancel' })).toBe('unavailable');
    }
  });
});
