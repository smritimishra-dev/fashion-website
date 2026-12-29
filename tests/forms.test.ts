import { describe, expect, test } from 'vitest';
import { checkEmail, checkPhone } from '../src/forms/checks';
import { checkContact } from '../src/forms/contact';
import { type Profile, checkProfile, parseProfile, parseProfiles, putProfile } from '../src/forms/profile';

// Sample people only.
const profile: Profile = { name: 'Asha Sample', email: 'asha@example.com', phone: '9876500000' };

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
