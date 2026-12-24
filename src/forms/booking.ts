import { createSavedValue } from '../store/savedValue';
import { type FormErrors, type FormValues, checkEmail, checkPhone, checkText, collectErrors } from './checks';

export const BOOKING_FIELDS = ['name', 'email', 'phone', 'service', 'date', 'time', 'notes'] as const;
export type BookingField = (typeof BOOKING_FIELDS)[number];
export type BookingValues = FormValues<BookingField>;

export const SERVICES = [
  { value: 'consultation', label: 'Fashion Consultation' },
  { value: 'custom-design', label: 'Custom Design' },
  { value: 'alterations', label: 'Alterations' },
  { value: 'styling', label: 'Personal Styling' },
  { value: 'bridal', label: 'Bridal Consultation' },
] as const;

// Every appointment takes one hour and ends before closing time.
const TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const SATURDAY = 6;
const SATURDAY_TIMES = ['10:00', '11:00', '12:00', '14:00', '15:00'];

/** The day in the visitor's own time zone, as a date field needs it: 2026-12-25. */
export function toDateValue(date: Date): string {
  const pad = (part: number) => String(part).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The times a customer can choose on a day. Empty when the day is over or not valid. */
export function getTimes(date: string, now: Date): readonly string[] {
  const day = new Date(`${date}T00:00`);
  if (Number.isNaN(day.getTime()) || date < toDateValue(now)) return [];
  const times = day.getDay() === SATURDAY ? SATURDAY_TIMES : TIMES;
  return times.filter((time) => new Date(`${date}T${time}`) > now);
}

export function formatTime(time: string): string {
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(date: string): string {
  return new Date(`${date}T00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function getServiceLabel(value: string): string | undefined {
  return SERVICES.find((service) => service.value === value)?.label;
}

function checkDate(date: string, now: Date): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'Choose a date.';
  if (date < toDateValue(now)) return 'Choose today or a later date.';
  return getTimes(date, now).length > 0 ? undefined : 'No times are left on this day. Choose another date.';
}

export function checkBooking(values: BookingValues, now: Date): FormErrors<BookingField> {
  const dateError = checkDate(values.date, now);
  const isTimeOpen = getTimes(values.date, now).includes(values.time);
  return collectErrors<BookingField>({
    name: checkText(values.name, 'Enter your name.'),
    email: checkEmail(values.email),
    phone: checkPhone(values.phone),
    service: getServiceLabel(values.service) ? undefined : 'Choose a service.',
    date: dateError,
    // Without a valid date there are no times yet, so one message is enough.
    time: dateError || isTimeOpen ? undefined : 'Choose a time.',
    notes: undefined,
  });
}

// Only new requests are added, so older entries stay as they were saved.
export const bookings = createSavedValue<readonly unknown[]>('bookings', (saved) =>
  Array.isArray(saved) ? saved : [],
);
