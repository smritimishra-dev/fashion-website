// The rules of the Appointments page, the sample data, and the real library with invented answers.
import { createClient } from '@supabase/supabase-js';
import { describe, expect, test } from 'vitest';
import {
  applyAnswer,
  countWaiting,
  describeDay,
  findConfirmed,
  getCallLink,
  getChanges,
  getDays,
  getMailLink,
  readFilter,
} from '../src/admin/appointments/rules';
import { createSampleAppointments, makeSampleAppointments } from '../src/admin/sample/sampleAppointments';
import type { Appointment } from '../src/admin/appointments/source';
import { createSupabaseAppointments, readAppointmentRow } from '../src/admin/appointments/supabaseAppointments';
import { SourceError } from '../src/admin/source';
import type { AppointmentStatus } from '../src/data/appointments';
import { checkBooking } from '../src/forms/booking';

// A Friday in Mumbai. Sample people only.
const NOW = new Date('2026-12-25T10:30+05:30');
const FIRST: Appointment = {
  id: 'first',
  name: 'Asha Sample',
  email: 'asha@example.com',
  phone: '+91 00000 00001',
  service: 'bridal',
  date: '2026-12-28',
  time: '14:00',
  notes: '',
  status: 'new',
  asked: null,
  sentAt: '2026-12-25T04:00:00+00:00',
};
const make = (id: string, changes: Partial<Appointment>): Appointment => ({ ...FIRST, id, ...changes });

const getIds = (list: readonly Appointment[], filter: 'waiting' | 'upcoming' | 'past', now = NOW) =>
  getDays(list, filter, now).map(({ date, appointments }) => [date, ...appointments.map(({ id }) => id)]);

describe('filters', () => {
  const list = [
    make('late', { time: '16:00' }),
    make('confirmed', { status: 'confirmed', time: '10:00' }),
    make('tomorrow', { date: '2026-12-26', time: '10:00' }),
    make('unanswered', { date: '2026-12-24' }),
    make('visited', { date: '2026-12-23', status: 'confirmed' }),
    make('done', { date: '2026-12-24', status: 'done' }),
    make('cancelled', { status: 'cancelled' }),
  ];

  test('upcoming ones are grouped by day, the next one first', () => {
    expect(getIds(list, 'upcoming')).toEqual([
      ['2026-12-26', 'tomorrow'],
      ['2026-12-28', 'confirmed', 'late'],
    ]);
  });

  test('a request without an answer waits, also when its time is over', () => {
    expect(getIds(list, 'waiting')).toEqual([
      ['2026-12-24', 'unanswered'],
      ['2026-12-26', 'tomorrow'],
      ['2026-12-28', 'late'],
    ]);
    expect(countWaiting(list)).toBe(3);
  });

  test('a customer who asks to move or cancel waits as well, also when the old time is over', () => {
    const asking = [
      make('move', { status: 'confirmed', asked: { kind: 'move', date: '2026-12-29', time: '10:00' } }),
      make('cancel', { status: 'confirmed', date: '2026-12-24', asked: { kind: 'cancel' } }),
      make('quiet', { status: 'confirmed', time: '10:00' }),
    ];
    expect(countWaiting(asking)).toBe(2);
    expect(getIds(asking, 'waiting')).toEqual([
      ['2026-12-24', 'cancel'],
      ['2026-12-28', 'move'],
    ]);
    expect(getIds(asking, 'upcoming')).toEqual([['2026-12-28', 'quiet', 'move']]);
    expect(getIds(asking, 'past')).toEqual([]);
  });

  test('the past begins with the latest day and has what is settled', () => {
    expect(getIds(list, 'past')).toEqual([
      ['2026-12-28', 'cancelled'],
      ['2026-12-24', 'done'],
      ['2026-12-23', 'visited'],
    ]);
  });

  test('every appointment is in at least one filter', () => {
    const shown = (['waiting', 'upcoming', 'past'] as const).flatMap((filter) =>
      getDays(list, filter, NOW).flatMap(({ appointments }) => appointments),
    );
    expect(new Set(shown).size).toBe(list.length);
  });

  test('an appointment is over one hour after it began, on the clock in Mumbai', () => {
    const last = [make('last', { date: '2026-12-25', time: '17:00', status: 'confirmed' })];
    expect(getIds(last, 'upcoming', new Date('2026-12-25T12:29:00Z'))).toHaveLength(1);
    expect(getIds(last, 'upcoming', new Date('2026-12-25T12:30:00Z'))).toEqual([]);
    expect(getIds(last, 'past', new Date('2026-12-25T12:30:00Z'))).toHaveLength(1);
  });

  test('an unknown filter in the address opens the upcoming ones', () => {
    expect([readFilter(null), readFilter('x'), readFilter('past')]).toEqual(['upcoming', 'upcoming', 'past']);
  });
});

describe('changes of the status', () => {
  const getStatuses = (status: AppointmentStatus, isTaken = false, now = NOW) =>
    getChanges({ ...FIRST, status }, isTaken, now).map((change) => change.status);

  test('every status offers the next steps', () => {
    expect(getStatuses('new')).toEqual(['confirmed', 'cancelled']);
    expect(getStatuses('confirmed')).toEqual(['done', 'cancelled']);
    expect(getStatuses('done')).toEqual(['confirmed']);
    expect(getStatuses('cancelled')).toEqual(['new']);
  });

  test('a taken time and a time that is over cannot be confirmed', () => {
    expect(getStatuses('new', true)).toEqual(['cancelled']);
    expect(getStatuses('done', true)).toEqual([]);
    expect(getStatuses('new', false, new Date('2026-12-28T15:00+05:30'))).toEqual(['cancelled']);
  });

  test('only a confirmed appointment of somebody else takes the time', () => {
    const other = make('other', { status: 'confirmed' });
    expect(findConfirmed([FIRST, other], FIRST)).toBe(other);
    expect(findConfirmed([other], other)).toBeUndefined();
    expect(findConfirmed([make('new', {}), make('done', { status: 'done' })], FIRST)).toBeUndefined();
    expect(findConfirmed([make('later', { status: 'confirmed', time: '15:00' })], FIRST)).toBeUndefined();
  });
});

describe('answers to a customer', () => {
  const move = make('move', { status: 'confirmed', asked: { kind: 'move', date: '2026-12-29', time: '10:00' } });
  const cancel = make('cancel', { status: 'confirmed', asked: { kind: 'cancel' } });

  test('yes changes the time or cancels, and no leaves the appointment as it was', () => {
    expect(applyAnswer(move, true)).toEqual({ ...move, date: '2026-12-29', time: '10:00', asked: null });
    expect(applyAnswer(cancel, true)).toEqual({ ...cancel, status: 'cancelled', asked: null });
    for (const appointment of [move, cancel]) {
      expect(applyAnswer(appointment, false)).toEqual({ ...appointment, asked: null });
    }
  });

  test('the other buttons come back after the answer', () => {
    expect(getChanges(move, false, NOW)).toEqual([]);
    expect(getChanges(applyAnswer(move, false), false, NOW)).toHaveLength(2);
  });
});

describe('texts and links', () => {
  test('today and tomorrow follow the clock in Mumbai', () => {
    expect(describeDay('2026-12-25', NOW)).toMatch(/^Today, Friday/);
    expect(describeDay('2026-12-26', NOW)).toMatch(/^Tomorrow, Saturday/);
    expect(describeDay('2026-12-27', NOW)).toMatch(/^Sunday/);
    expect(describeDay('2026-12-26', new Date('2026-12-25T18:30:00Z'))).toMatch(/^Today/);
  });

  test('an email address cannot add recipients or a text to the mail', () => {
    expect(getMailLink('asha+shop@example.com')).toBe('mailto:asha%2Bshop@example.com');
    expect(getMailLink('a?bcc=b&body=x@example.com')).toBe('mailto:a%3Fbcc%3Db%26body%3Dx@example.com');
    expect(getCallLink('+91 (000) 000-0001')).toBe('tel:+910000000001');
  });
});

describe('sample data', () => {
  test('every sample is a request that the form would have accepted', () => {
    const samples = makeSampleAppointments(NOW);
    for (const { status: _status, sentAt, id, asked, ...values } of samples) {
      if (asked?.kind === 'move') expect(checkBooking({ ...values, ...asked }, NOW), id).toEqual({});
      expect(checkBooking(values, new Date('2026-12-20T10:00+05:30')), id).toEqual({});
      expect(new Date(sentAt) < NOW).toBe(true);
      expect(values.email.endsWith('@example.com')).toBe(true);
    }
  });

  test('it refuses the same as the database', async () => {
    const source = createSampleAppointments(async () => undefined, [
      FIRST,
      make('second', {}),
      make('third', { time: '15:00' }),
    ]);
    expect(await source.changeStatus(FIRST, 'confirmed')).toBe('saved');
    expect(await source.changeStatus(make('second', {}), 'confirmed')).toBe('time-taken');
    expect(await source.changeStatus(FIRST, 'cancelled')).toBe('changed');
    expect(await source.countWaiting()).toBe(2);
    expect(await source.deleteAppointment('second')).toBe('saved');
    expect(await source.deleteAppointment('second')).toBe('changed');
    expect((await source.listAppointments()).map(({ id }) => id)).toEqual(['first', 'third']);
  });

  test('it answers only what the admin saw, and only when the new time is free', async () => {
    const move = make('move', { status: 'confirmed', asked: { kind: 'move', date: '2026-12-28', time: '15:00' } });
    const other = make('other', { status: 'confirmed', time: '15:00' });
    const source = createSampleAppointments(async () => undefined, [move, other]);
    expect(await source.answerAskedChange({ ...move, asked: { kind: 'cancel' } }, true)).toBe('changed');
    expect(await source.changeStatus({ ...move, asked: null }, 'done')).toBe('changed');
    expect(await source.answerAskedChange(move, true)).toBe('time-taken');
    expect(await source.listAppointments()).toEqual([move, other]);
    expect(await source.changeStatus(other, 'cancelled')).toBe('saved');
    expect(await source.answerAskedChange(move, true)).toBe('saved');
    expect(await source.answerAskedChange(move, true)).toBe('changed');
    expect((await source.listAppointments())[0]).toMatchObject({ time: '15:00', asked: null });
  });
});

describe('database', () => {
  const ROW = {
    id: 'first',
    name: 'Asha Sample',
    email: 'asha@example.com',
    phone: '+91 00000 00001',
    service: 'bridal',
    day: '2026-12-28',
    start_time: '14:00:00',
    notes: '',
    status: 'new',
    sent_at: '2026-12-25T04:00:00+00:00',
    asked_change: null,
    asked_day: null,
    asked_time: null,
  };
  const MOVE_ROW = { ...ROW, status: 'confirmed', asked_change: 'move', asked_day: '2026-12-29', asked_time: '10:00:00' };

  /** Answers every request in order and remembers what was asked. */
  function connect(...answers: [status: number, body: unknown, headers?: Record<string, string>][]) {
    const requests: { method: string; path: string; body: unknown }[] = [];
    const fakeFetch = async (input: string | URL | Request, init?: RequestInit) => {
      const { pathname, search } = new URL(String(input));
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
      requests.push({ method: init?.method ?? 'GET', path: decodeURIComponent(pathname + search), body });
      const [status, answer, headers = {}] = answers.shift() ?? [500, { code: 'XX000' }];
      return new Response(init?.method === 'HEAD' ? null : JSON.stringify(answer), { status, headers });
    };
    const client = createClient('https://example.test', 'sb_publishable_invented', {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: fakeFetch },
    });
    return { source: createSupabaseAppointments(client), requests };
  }

  test('rows become appointments', async () => {
    const { source, requests } = connect([200, [ROW]]);
    expect(await source.listAppointments()).toEqual([FIRST]);
    expect(readAppointmentRow(MOVE_ROW).asked).toEqual({ kind: 'move', date: '2026-12-29', time: '10:00' });
    expect(readAppointmentRow({ ...ROW, asked_change: 'cancel' }).asked).toEqual({ kind: 'cancel' });
    expect(requests[0]?.path).toContain('order=sent_at.desc&limit=1000');
  });

  test('a broken answer is an error, so no customer is hidden without a word', async () => {
    for (const broken of [null, 5, {}, { ...ROW, status: 'lost' }, { ...ROW, start_time: null }, { ...MOVE_ROW, asked_day: null }]) {
      expect(() => readAppointmentRow(broken)).toThrow(SourceError);
      await expect(connect([200, [ROW, broken]]).source.listAppointments()).rejects.toEqual(
        new SourceError('unavailable'),
      );
    }
    await expect(connect([200, { message: 'no list' }]).source.listAppointments()).rejects.toThrow(SourceError);
  });

  test('requests to answer are only counted, without loading anybody', async () => {
    const { source, requests } = connect([200, null, { 'content-range': '*/3' }]);
    expect(await source.countWaiting()).toBe(3);
    expect(requests[0]).toMatchObject({ method: 'HEAD', path: expect.stringContaining('or=(status.eq.new,asked_change.not.is.null)') });
  });

  test('a status is changed only when nobody changed it before', async () => {
    const { source, requests } = connect([200, [{ id: 'first' }]], [200, []], [409, { code: '23505' }]);
    expect(await source.changeStatus(FIRST, 'confirmed')).toBe('saved');
    expect(requests[0]).toMatchObject({ method: 'PATCH', body: { status: 'confirmed' } });
    expect(requests[0]?.path).toContain(
      'id=eq.first&status=eq.new&day=eq.2026-12-28&start_time=eq.14:00&asked_change=is.null',
    );
    expect(await source.changeStatus(FIRST, 'confirmed')).toBe('changed');
    expect(await source.changeStatus(FIRST, 'confirmed')).toBe('time-taken');
  });

  test('an answer names exactly what the admin saw', async () => {
    const { source, requests } = connect([200, 'saved'], [200, 'time-taken'], [200, 'changed'], [200, 'something new']);
    const move = readAppointmentRow(MOVE_ROW);
    expect(await source.answerAskedChange(move, true)).toBe('saved');
    expect(requests[0]).toMatchObject({ method: 'POST', path: '/rest/v1/rpc/answer_asked_change' });
    expect(requests[0]?.body).toEqual({
      appointment_id: 'first',
      is_accepted: true,
      seen_change: 'move',
      seen_day: '2026-12-29',
      seen_time: '10:00',
    });
    expect(await source.answerAskedChange(move, true)).toBe('time-taken');
    expect(await source.answerAskedChange({ ...FIRST, asked: { kind: 'cancel' } }, false)).toBe('changed');
    expect(requests[2]?.body).toMatchObject({ is_accepted: false, seen_change: 'cancel', seen_day: null });
    await expect(source.answerAskedChange(move, true)).rejects.toEqual(new SourceError('unavailable'));
  });

  test('only one request is deleted', async () => {
    const { source, requests } = connect([200, [{ id: 'first' }]], [200, []]);
    expect(await source.deleteAppointment('first')).toBe('saved');
    expect(requests[0]).toMatchObject({ method: 'DELETE', path: expect.stringContaining('id=eq.first') });
    expect(await source.deleteAppointment('first')).toBe('changed');
  });

  test('refusals get the right words', async () => {
    const cases = [
      [401, 'PGRST303', 'signed-out'],
      [403, '42501', 'not-allowed'],
      [404, 'PGRST205', 'unavailable'],
      [500, 'XX000', 'unavailable'],
    ] as const;
    for (const [status, code, reason] of cases) {
      const refusal = [status, { code, message: '', details: null, hint: null }] as [number, unknown];
      await expect(connect(refusal).source.changeStatus(FIRST, 'done'), code).rejects.toEqual(new SourceError(reason));
      await expect(connect(refusal).source.deleteAppointment('first'), code).rejects.toEqual(new SourceError(reason));
    }
  });
});
