import { readIndianInput, toIndianInput } from '../data/indianTime';
import { createSavedValue } from '../store/savedValue';
import {
  type FormErrors,
  type FormValues,
  checkEmail,
  checkLength,
  checkPhone,
  checkText,
  collectErrors,
} from './checks';

export const BOOKING_FIELDS = ['name', 'email', 'phone', 'service', 'date', 'time', 'notes'] as const;
export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingValues = FormValues<BookingField>;
export type TimeValues = Pick<BookingValues, 'date' | 'time'>;

export const SERVICES = [
  { value: 'consultation', label: 'Fashion Consultation' },
  { value: 'custom-design', label: 'Custom Design' },
  { value: 'alterations', label: 'Alterations' },
  { value: 'styling', label: 'Personal Styling' },
  { value: 'bridal', label: 'Bridal Consultation' },
] as const;

// The database checks the same rules again, see the two files about appointments in supabase/migrations/.
export const MAX_LENGTHS = { name: 100, email: 254, phone: 30, notes: 1000 } as const;
export const MAX_DAYS_AHEAD = 90;

// Every appointment takes one hour and ends before closing time.
const TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const SATURDAY = 6;
const SATURDAY_TIMES = ['10:00', '11:00', '12:00', '14:00', '15:00'];

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** The day in India at this moment, as a date field needs it: 2026-12-25. */
export function getIndianDay(moment: Date): string {
  return toIndianInput(moment.getTime()).slice(0, 10);
}

/** The last day that can be chosen. */
export function getLastDay(now: Date): string {
  return getIndianDay(new Date(now.getTime() + MAX_DAYS_AHEAD * DAY));
}

/** The moment an appointment begins. Day and time are always those of the shop in Mumbai. */
export function getStart(date: string, time: string): number {
  return readIndianInput(`${date}T${time}`) ?? NaN;
}

export function getEnd(date: string, time: string): number {
  return getStart(date, time) + HOUR;
}

/** The times of a day that are still ahead. Empty when the day is over, too far away or not valid. */
export function getTimes(date: string, now: Date): readonly string[] {
  if (date > getLastDay(now)) return [];
  const isSaturday = new Date(`${date}T00:00Z`).getUTCDay() === SATURDAY;
  return (isSaturday ? SATURDAY_TIMES : TIMES).filter((time) => {
    const start = readIndianInput(`${date}T${time}`);
    return start !== null && start > now.getTime();
  });
}

/** The times that are confirmed for somebody. */
export type TakenTimes = ReadonlySet<string>;

export const NOTHING_TAKEN: TakenTimes = new Set();

/** One entry of TakenTimes, for example "2026-12-28 14:00". */
export function toTakenTime(date: string, time: string): string {
  return `${date} ${time}`;
}

export function formatTime(time: string): string {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00Z`).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getServiceLabel(value: string): string | undefined {
  return SERVICES.find((service) => service.value === value)?.label;
}

function checkDate(date: string, freeTimes: readonly string[], now: Date): string | undefined {
  if (readIndianInput(`${date}T00:00`) === null) return 'Choose a date.';
  if (date < getIndianDay(now)) return 'Choose today or a later date.';
  if (date > getLastDay(now)) return `Choose a date in the next ${MAX_DAYS_AHEAD} days.`;
  return freeTimes.length > 0 ? undefined : 'No times are left on this day. Choose another date.';
}

export function checkTime({ date, time }: TimeValues, now: Date, taken: TakenTimes): FormErrors<'date' | 'time'> {
  const freeTimes = getTimes(date, now).filter((free) => !taken.has(toTakenTime(date, free)));
  const dateError = checkDate(date, freeTimes, now);
  return collectErrors<'date' | 'time'>({
    date: dateError,
    // Without a valid date there are no times yet, so one message is enough.
    time: dateError || freeTimes.includes(time) ? undefined : 'Choose a time.',
  });
}

export function checkBooking(
  values: BookingValues,
  now: Date,
  taken: TakenTimes = NOTHING_TAKEN,
): FormErrors<BookingField> {
  const { date, time } = checkTime(values, now, taken);
  return collectErrors<BookingField>({
    name: checkText(values.name, 'Enter your name.') ?? checkLength(values.name, MAX_LENGTHS.name),
    email: checkEmail(values.email) ?? checkLength(values.email, MAX_LENGTHS.email),
    phone: checkPhone(values.phone) ?? checkLength(values.phone, MAX_LENGTHS.phone),
    service: getServiceLabel(values.service) ? undefined : 'Choose a service.',
    date,
    time,
    notes: checkLength(values.notes, MAX_LENGTHS.notes),
  });
}

// Only new requests are added, so older entries stay as they were saved.
export const bookings = createSavedValue<readonly unknown[]>('bookings', (saved) =>
  Array.isArray(saved) ? saved : [],
);
