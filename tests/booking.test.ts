import { describe, expect, test } from 'vitest';
import {
  type BookingValues,
  MAX_LENGTHS,
  SERVICES,
  checkBooking,
  formatDate,
  formatTime,
  getIndianDay,
  getLastDay,
  getTimes,
  toTakenTime,
} from '../src/forms/booking';

// A Friday in Mumbai. Sample people only.
const NOW = new Date('2026-12-25T10:30+05:30');
const BOOKING: BookingValues = {
  name: 'Asha Sample',
  email: 'asha@example.com',
  phone: '+91 00000 00001',
  service: 'bridal',
  date: '2026-12-28',
  time: '17:00',
  notes: '',
};

test('a complete request has no errors, and notes are optional', () => {
  expect(checkBooking(BOOKING, NOW)).toEqual({});
});

test('an empty form names every required field', () => {
  const empty = { name: '', email: '', phone: '', service: '', date: '', time: '', notes: '' };
  expect(Object.keys(checkBooking(empty, NOW))).toEqual(['name', 'email', 'phone', 'service', 'date']);
});

test('texts that are too long are refused, and the longest allowed ones are fine', () => {
  const longEmail = (length: number) => `${'a'.repeat(length - '@example.com'.length)}@example.com`;
  const fill = (more: number) => ({
    ...BOOKING,
    name: 'a'.repeat(MAX_LENGTHS.name + more),
    email: longEmail(MAX_LENGTHS.email + more),
    phone: '0000000001'.padEnd(MAX_LENGTHS.phone + more, '-'),
    notes: 'a'.repeat(MAX_LENGTHS.notes + more),
  });
  expect(checkBooking(fill(0), NOW)).toEqual({});
  expect(Object.keys(checkBooking(fill(1), NOW))).toEqual(['name', 'email', 'phone', 'notes']);
});

test('an unknown service is refused', () => {
  expect(checkBooking({ ...BOOKING, service: 'free-gift' }, NOW)).toHaveProperty('service');
  for (const { value } of SERVICES) expect(checkBooking({ ...BOOKING, service: value }, NOW)).toEqual({});
});

describe('opening hours', () => {
  test('Saturday has fewer times, because the shop closes at 4 PM', () => {
    expect(getTimes('2026-12-26', NOW)).toEqual(['10:00', '11:00', '12:00', '14:00', '15:00']);
    expect(checkBooking({ ...BOOKING, date: '2026-12-26' }, NOW)).toHaveProperty('time');
  });

  test('today offers only the times that are still ahead', () => {
    expect(getTimes('2026-12-25', NOW)).toEqual(['11:00', '12:00', '14:00', '15:00', '16:00', '17:00']);
    expect(getTimes('2026-12-25', new Date('2026-12-25T11:00+05:30'))[0]).toBe('12:00');
  });

  test('a past day, a finished day and a broken date are refused', () => {
    expect(checkBooking({ ...BOOKING, date: '2026-12-24' }, NOW)).toHaveProperty('date');
    expect(checkBooking({ ...BOOKING, date: '2026-12-25' }, new Date('2026-12-25T18:00+05:30'))).toHaveProperty('date');
    for (const date of ['tomorrow', '2026-13-45', '2027-02-31', '12026-12-28']) {
      expect(checkBooking({ ...BOOKING, date }, NOW), date).toHaveProperty('date');
    }
  });

  test('the 90th day is the last one', () => {
    expect(getLastDay(NOW)).toBe('2027-03-25');
    expect(checkBooking({ ...BOOKING, date: '2027-03-25' }, NOW)).toEqual({});
    expect(checkBooking({ ...BOOKING, date: '2027-03-26' }, NOW)).toHaveProperty('date');
  });
});

describe('time in India, wherever the visitor is', () => {
  test('a new day begins at midnight in Mumbai', () => {
    expect(getIndianDay(new Date('2026-12-25T18:29:59Z'))).toBe('2026-12-25');
    expect(getIndianDay(new Date('2026-12-25T18:30:00Z'))).toBe('2026-12-26');
  });

  test('just after midnight in Mumbai, the day before is over and the new day is complete', () => {
    // Still Friday evening in London and Friday morning in New York.
    const afterMidnight = new Date('2026-12-25T18:31:00Z');
    expect(checkBooking({ ...BOOKING, date: '2026-12-25' }, afterMidnight).date).toBe('Choose today or a later date.');
    expect(getTimes('2026-12-26', afterMidnight)).toHaveLength(5);
  });

  test('just before midnight in Mumbai, the next day is not today yet', () => {
    const beforeMidnight = new Date('2026-12-25T18:29:00Z');
    expect(getTimes('2026-12-25', beforeMidnight)).toEqual([]);
    expect(getLastDay(beforeMidnight)).toBe('2027-03-25');
    expect(getLastDay(new Date('2026-12-25T18:31:00Z'))).toBe('2027-03-26');
  });

  test('days and times read like in the shop', () => {
    expect(formatDate('2026-12-28')).toMatch(/^Monday,? 28 December,? 2026$/);
    expect(formatTime('14:00')).toMatch(/^2:00\sPM$/);
  });
});

describe('taken times', () => {
  test('a taken time is refused, the same time on another day is not', () => {
    const taken = new Set([toTakenTime('2026-12-28', '17:00')]);
    expect(checkBooking(BOOKING, NOW, taken)).toHaveProperty('time');
    expect(checkBooking({ ...BOOKING, time: '16:00' }, NOW, taken)).toEqual({});
    expect(checkBooking({ ...BOOKING, date: '2026-12-29' }, NOW, taken)).toEqual({});
  });

  test('a day without a free time asks for another day', () => {
    const taken = new Set(getTimes('2026-12-26', NOW).map((time) => toTakenTime('2026-12-26', time)));
    const errors = checkBooking({ ...BOOKING, date: '2026-12-26', time: '10:00' }, NOW, taken);
    expect(errors).toEqual({ date: 'No times are left on this day. Choose another date.' });
  });
});
