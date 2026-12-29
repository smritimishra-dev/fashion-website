// What the Appointments page needs from the place where the requests are kept.

export const APPOINTMENT_STATUSES = ['new', 'confirmed', 'done', 'cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface Appointment {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly service: string;
  /** The day in Mumbai, for example 2026-12-28. */
  readonly date: string;
  /** For example 14:00. */
  readonly time: string;
  readonly notes: string;
  readonly status: AppointmentStatus;
  readonly sentAt: string;
}

/**
 * "time-taken": another appointment is confirmed for this time.
 * "changed": somebody else changed or deleted it since the page was loaded.
 */
export type ChangeResult = 'saved' | 'time-taken' | 'changed';

/** At most this many are loaded, the latest requests first. */
export const LONGEST_LIST = 1000;

/** Every function fails with a SourceError when there is no answer or no right. */
export interface AppointmentSource {
  listAppointments(): Promise<readonly Appointment[]>;
  countNew(): Promise<number>;
  changeStatus(appointment: Appointment, status: AppointmentStatus): Promise<ChangeResult>;
  /** Deletes for good. */
  deleteAppointment(id: string): Promise<ChangeResult>;
}
