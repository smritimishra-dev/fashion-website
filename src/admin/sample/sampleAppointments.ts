// Invented people for development and tests. It is never part of the build.
import { getIndianDay } from '../../forms/booking';
import { countNew, findConfirmed } from '../appointments/rules';
import type { Appointment, AppointmentSource, AppointmentStatus } from '../appointments/source';

const DAY = 24 * 60 * 60 * 1000;

type Sample = [
  daysFromNow: number,
  time: string,
  status: AppointmentStatus,
  name: string,
  service: string,
  notes: string,
];

// The times are open on every day of the week. The phone numbers cannot exist.
const SAMPLES: readonly Sample[] = [
  [1, '11:00', 'confirmed', 'Meera Sample', 'bridal', 'Coming with two family members.'],
  [1, '14:00', 'new', 'Asha Sample', 'consultation', ''],
  [2, '10:00', 'confirmed', 'Ravi Example', 'alterations', 'The sleeves of a jacket are too long.'],
  // Wants the time of Ravi.
  [2, '10:00', 'new', 'Kabir Example', 'styling', 'For a wedding in February.\nI can also come later in the day.'],
  [9, '15:00', 'new', 'Leela Sample-Example', 'custom-design', 'A lehenga in green, similar to the one of my sister.'],
  [-1, '12:00', 'new', 'Tara Sample', 'bridal', 'Is this day still free?'],
  [-1, '15:00', 'confirmed', 'Dev Example', 'consultation', ''],
  [-4, '11:00', 'done', 'Nila Sample', 'alterations', ''],
  [3, '14:00', 'cancelled', 'Omar Example', 'styling', 'Please call in the evening.'],
];

export function makeSampleAppointments(now: Date): readonly Appointment[] {
  return SAMPLES.map(([daysFromNow, time, status, name, service, notes], index) => ({
    id: `sample-${index + 1}`,
    name,
    email: `${name.split(' ')[0]?.toLowerCase()}@example.com`,
    phone: `+91 00000 0000${index + 1}`,
    service,
    date: getIndianDay(new Date(now.getTime() + daysFromNow * DAY)),
    time,
    notes,
    status,
    sentAt: new Date(now.getTime() - (index + 1) * 5 * 60 * 60 * 1000 + Math.min(daysFromNow, 0) * DAY).toISOString(),
  }));
}

/** Refuses the same things as the database. "checkAccess" waits a moment and checks the login. */
export function createSampleAppointments(
  checkAccess: () => Promise<void>,
  start: readonly Appointment[],
): AppointmentSource {
  let appointments = start;

  return {
    async listAppointments() {
      await checkAccess();
      return appointments;
    },
    async countNew() {
      await checkAccess();
      return countNew(appointments);
    },
    async changeStatus({ id, status: seenStatus }, status) {
      await checkAccess();
      const saved = appointments.find((other) => other.id === id);
      if (saved?.status !== seenStatus) return 'changed';
      if (status === 'confirmed' && findConfirmed(appointments, saved)) return 'time-taken';
      appointments = appointments.map((other) => (other.id === id ? { ...other, status } : other));
      return 'saved';
    },
    async deleteAppointment(id) {
      await checkAccess();
      if (!appointments.some((other) => other.id === id)) return 'changed';
      appointments = appointments.filter((other) => other.id !== id);
      return 'saved';
    },
  };
}
