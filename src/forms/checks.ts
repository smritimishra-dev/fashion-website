/** What the customer typed, by field name. Spaces around the text are already removed. */
export type FormValues<Field extends string> = Readonly<Record<Field, string>>;

/** One message for each field that needs a correction. */
export type FormErrors<Field extends string> = Partial<Record<Field, string>>;

export function checkText(value: string, message: string): string | undefined {
  return value ? undefined : message;
}

export function checkLength(value: string, longest: number): string | undefined {
  return value.length <= longest ? undefined : `Use at most ${longest} characters.`;
}

export function checkEmail(value: string): string | undefined {
  if (!value) return 'Enter your email.';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : 'Enter an email like name@example.com.';
}

export function checkPhone(value: string): string | undefined {
  if (!value) return 'Enter your phone number.';
  const digits = value.replace(/\D/g, '').length;
  const hasOnlyPhoneCharacters = /^\+?[\d\s()-]+$/.test(value);
  return hasOnlyPhoneCharacters && digits >= 10 && digits <= 15
    ? undefined
    : 'Enter a phone number with 10 to 15 digits.';
}

/** Removes the fields without a message. An empty result means the form is fine. */
export function collectErrors<Field extends string>(
  checks: Readonly<Record<Field, string | undefined>>,
): FormErrors<Field> {
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message)) as FormErrors<Field>;
}
