// Invented answers of the database: what the form makes of them.
import { afterEach, describe, expect, test, vi } from 'vitest';
import { connectAppointments, readTakenTimes } from '../src/data/appointments';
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
    expect(await desk.send(REQUEST)).toBe('sent');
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
    });
  });

  test.each(['time-taken', 'time-closed', 'too-many-from-you', 'too-many', 'invalid'] as const)(
    'a refusal is passed on: %s',
    async (answer) => {
      answerWith(200, JSON.stringify(answer));
      expect(await desk.send(REQUEST)).toBe(answer);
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
    expect(await desk.send(REQUEST)).toBe('unavailable');
  });

  test('no connection never counts as sent', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('No connection')));
    expect(await desk.send(REQUEST)).toBe('unavailable');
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
