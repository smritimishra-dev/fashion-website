import { describe, expect, test } from 'vitest';
import { type BookingValues, checkBooking, formatTime, getTimes, toDateValue } from '../src/forms/booking';
import { checkEmail, checkPhone } from '../src/forms/checks';
import { checkContact } from '../src/forms/contact';
import { type Profile, checkProfile, parseProfile, parseProfiles, putProfile } from '../src/forms/profile';

// A Friday. Sample people only.
const NOW = new Date('2026-12-25T10:30');
const booking: BookingValues = {
  name: 'Asha Sample',
  email: 'asha@example.com',
  phone: '+91 98765 00000',
  service: 'bridal',
  date: '2026-12-28',
  time: '17:00',
  notes: '',
};
const profile: Profile = { name: 'Asha Sample', email: 'asha@example.com', phone: '9876500000' };

describe('booking', () => {
  test('a complete request has no errors, and notes are optional', () => {
    expect(checkBooking(booking, NOW)).toEqual({});
  });

  test('an empty form names every required field', () => {
    const empty = { name: '', email: '', phone: '', service: '', date: '', time: '', notes: '' };
    expect(Object.keys(checkBooking(empty, NOW))).toEqual(['name', 'email', 'phone', 'service', 'date']);
  });

  test('Saturday has fewer times, because the shop closes at 4 PM', () => {
    expect(getTimes('2026-12-26', NOW)).toEqual(['10:00', '11:00', '12:00', '14:00', '15:00']);
    expect(checkBooking({ ...booking, date: '2026-12-26' }, NOW)).toHaveProperty('time');
  });

  test('today offers only the times that are still ahead', () => {
    expect(getTimes('2026-12-25', NOW)).toEqual(['11:00', '12:00', '14:00', '15:00', '16:00', '17:00']);
  });

  test('a past day, a finished day and a broken date are refused', () => {
    expect(checkBooking({ ...booking, date: '2026-12-24' }, NOW)).toHaveProperty('date');
    expect(checkBooking({ ...booking, date: '2026-12-25' }, new Date('2026-12-25T18:00'))).toHaveProperty('date');
    expect(checkBooking({ ...booking, date: 'tomorrow' }, NOW)).toHaveProperty('date');
    expect(checkBooking({ ...booking, date: '2026-13-45' }, NOW)).toHaveProperty('date');
  });

  test('an unknown service is refused', () => {
    expect(checkBooking({ ...booking, service: 'free-gift' }, NOW)).toHaveProperty('service');
  });

  test('dates use the local day and times read like a clock', () => {
    expect(toDateValue(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
    expect(formatTime('14:00')).toMatch(/^2:00\sPM$/);
  });
});

describe('email and phone', () => {
  test.each(['asha@example.com', 'a.b+c@mail.example.in'])('email is fine: %s', (email) => {
    expect(checkEmail(email)).toBeUndefined();
  });

  test.each(['', 'asha', 'asha@', 'asha@example', 'a b@example.com'])('email is refused: "%s"', (email) => {
    expect(checkEmail(email)).toBeTypeOf('string');
  });

  test.each(['9876500000', '+91 98765 00000', '(022) 1234-5678'])('phone is fine: %s', (phone) => {
    expect(checkPhone(phone)).toBeUndefined();
  });

  test.each(['', '12345', 'call me maybe', '98765000001234567', '98765+00000'])('phone is refused: "%s"', (phone) => {
    expect(checkPhone(phone)).toBeTypeOf('string');
  });
});

test('a message needs a name, an email, a subject and a text', () => {
  expect(Object.keys(checkContact({ name: '', email: '', subject: '', message: '' }))).toHaveLength(4);
  expect(checkContact({ name: 'Asha', email: 'asha@example.com', subject: 'Fitting', message: 'Hello' })).toEqual({});
});

describe('profile', () => {
  test('the same email updates a profile instead of adding a second one', () => {
    const other = { ...profile, email: 'ravi@example.com' };
    const renamed = { ...profile, name: 'Asha New', email: 'ASHA@example.com' };
    expect(putProfile([profile, other], renamed)).toEqual([other, renamed]);
  });

  test('passwords and other fields of old profiles are dropped', () => {
    const old = { ...profile, id: 1, password: 'sample-only', createdAt: '2025-01-01' };
    expect(parseProfiles([old, null, 5, { name: 'No email' }])).toEqual([profile]);
    expect(parseProfile(old)).toEqual(profile);
  });

  test('damaged data reads as no profile', () => {
    for (const saved of [null, 42, 'text', [], {}]) expect(parseProfile(saved)).toBeNull();
    expect(parseProfiles({ email: 'asha@example.com' })).toEqual([]);
  });

  test('a profile needs a name, an email and a phone', () => {
    expect(checkProfile(profile)).toEqual({});
    expect(Object.keys(checkProfile({ name: '', email: 'x', phone: '1' }))).toEqual(['name', 'email', 'phone']);
  });
});
