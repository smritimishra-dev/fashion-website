import { formatDate, getEnd, getIndianDay } from '../../forms/booking';
import type { AppointmentStatus } from '../../data/appointments';
import type { Appointment } from './source';

export const FILTERS = ['waiting', 'upcoming', 'past'] as const;
export type Filter = (typeof FILTERS)[number];

export function readFilter(value: string | null): Filter {
  return FILTERS.find((filter) => filter === value) ?? 'upcoming';
}

/** The shop has to answer: a new request, or a customer who asks to move or cancel. */
function isWaiting({ status, asked }: Appointment): boolean {
  return status === 'new' || asked !== null;
}

export function isOver({ date, time }: { date: string; time: string }, now: Date): boolean {
  return getEnd(date, time) <= now.getTime();
}

/**
 * Waiting: nobody has answered yet, also when the time is already over, so no request gets lost.
 * Upcoming: new and confirmed ones that are still ahead. Past: everything that is settled.
 */
function belongsTo(filter: Filter, appointment: Appointment, now: Date): boolean {
  const { status } = appointment;
  if (filter === 'waiting') return isWaiting(appointment);
  const isAhead = (status === 'new' || status === 'confirmed') && !isOver(appointment, now);
  return filter === 'upcoming' ? isAhead : !isAhead && !isWaiting(appointment);
}

export interface Day {
  readonly date: string;
  readonly appointments: readonly Appointment[];
}

/** The days of one filter. The next appointment comes first, and in the past the latest one. */
export function getDays(appointments: readonly Appointment[], filter: Filter, now: Date): readonly Day[] {
  const getMoment = ({ date, time }: Appointment) => `${date} ${time}`;
  const direction = filter === 'past' ? -1 : 1;
  const chosen = appointments
    .filter((appointment) => belongsTo(filter, appointment, now))
    .sort((a, b) => direction * getMoment(a).localeCompare(getMoment(b)) || a.sentAt.localeCompare(b.sentAt));
  const days = [...new Set(chosen.map(({ date }) => date))];
  return days.map((date) => ({ date, appointments: chosen.filter((appointment) => appointment.date === date) }));
}

export function countShown(appointments: readonly Appointment[], filter: Filter, now: Date): number {
  return appointments.filter((appointment) => belongsTo(filter, appointment, now)).length;
}

export function countWaiting(appointments: readonly Appointment[]): number {
  return appointments.filter(isWaiting).length;
}

/** The confirmed appointment of somebody else at this time. */
export function findConfirmed(
  appointments: readonly Appointment[],
  wanted: { readonly id: string; readonly date: string; readonly time: string },
): Appointment | undefined {
  return appointments.find(
    ({ id, status, date, time }) =>
      status === 'confirmed' && id !== wanted.id && date === wanted.date && time === wanted.time,
  );
}

export interface Change {
  readonly label: string;
  readonly status: AppointmentStatus;
}

/** The appointment after the shop answered what the customer asks for. */
export function applyAnswer(appointment: Appointment, isAccepted: boolean): Appointment {
  const { asked } = appointment;
  const answered = { ...appointment, asked: null };
  if (!asked || !isAccepted) return answered;
  return asked.kind === 'move'
    ? { ...answered, date: asked.date, time: asked.time }
    : { ...answered, status: 'cancelled' };
}

/** What can be done next, when the customer does not ask for anything. Reopen takes back a wrong click. */
export function getChanges(appointment: Appointment, isTimeTaken: boolean, now: Date): readonly Change[] {
  const cancel: Change = { label: 'Cancel', status: 'cancelled' };
  if (appointment.asked) return [];
  switch (appointment.status) {
    case 'new':
      return isTimeTaken || isOver(appointment, now) ? [cancel] : [{ label: 'Confirm', status: 'confirmed' }, cancel];
    case 'confirmed':
      return [{ label: 'Done', status: 'done' }, cancel];
    case 'done':
      return isTimeTaken ? [] : [{ label: 'Reopen', status: 'confirmed' }];
    case 'cancelled':
      return [{ label: 'Reopen', status: 'new' }];
  }
}

/** For example "Tomorrow, Wednesday, 30 December 2026". */
export function describeDay(date: string, now: Date): string {
  const day = formatDate(date);
  if (date === getIndianDay(now)) return `Today, ${day}`;
  if (date === getIndianDay(new Date(now.getTime() + 24 * 60 * 60 * 1000))) return `Tomorrow, ${day}`;
  return day;
}

/** Signs such as "?" in the address must not become a subject or another recipient. */
export function getMailLink(email: string): string {
  return `mailto:${encodeURIComponent(email).replace('%40', '@')}`;
}

export function getCallLink(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}
