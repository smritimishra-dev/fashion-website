import { createSavedValue } from '../store/savedValue';
import { type FormErrors, type FormValues, checkEmail, checkPhone, checkText, collectErrors } from './checks';

export const PROFILE_FIELDS = ['name', 'email', 'phone'] as const;
export type ProfileField = (typeof PROFILE_FIELDS)[number];

/** A demo profile without a password. The email identifies it. */
export type Profile = FormValues<ProfileField>;

export function checkProfile(values: Profile): FormErrors<ProfileField> {
  return collectErrors<ProfileField>({
    name: checkText(values.name, 'Enter your name.'),
    email: checkEmail(values.email),
    phone: checkPhone(values.phone),
  });
}

function toText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Copies only the three known fields, so nothing else from an older version is kept. */
export function parseProfile(saved: unknown): Profile | null {
  if (typeof saved !== 'object' || saved === null) return null;
  const { name, email, phone } = saved as Record<string, unknown>;
  return toText(email) ? { name: toText(name), email: toText(email), phone: toText(phone) } : null;
}

export function parseProfiles(saved: unknown): readonly Profile[] {
  return Array.isArray(saved) ? saved.map(parseProfile).filter((profile) => profile !== null) : [];
}

export function isSameProfile(a: Profile, b: Profile): boolean {
  return a.email.toLowerCase() === b.email.toLowerCase();
}

/** Adds the profile, or replaces the one with the same email. */
export function putProfile(profiles: readonly Profile[], profile: Profile): readonly Profile[] {
  return [...profiles.filter((other) => !isSameProfile(other, profile)), profile];
}

export const profiles = createSavedValue('users', parseProfiles);
export const currentProfile = createSavedValue('currentUser', parseProfile);

/**
 * The first version of the site saved passwords as plain text in the browser.
 * Saving again writes only the known fields, so those passwords are gone.
 */
export function removeOldPasswords(): void {
  if (profiles.get().length > 0) profiles.save(profiles.get());
  if (currentProfile.get()) currentProfile.save(currentProfile.get());
}
