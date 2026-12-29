// Invented people for development and tests. It is never part of the build.
import type { AppointmentStatus, AskedChange } from '../../data/appointments';
import { getIndianDay } from '../../forms/booking';
import { applyAnswer, countWaiting, findConfirmed } from '../appointments/rules';
import type { Appointment, AppointmentSource } from '../appointments/source';

const DAY = 24 * 60 * 60 * 1000;

type Sample = [
  daysFromNow: number,
  time: string,
  status: AppointmentStatus,
  name: string,
  service: string,
  notes: string,
  /** What the customer asks for, with the days from now. */
  asked?: 'cancel' | [daysFromNow: number, time: string],
];

// The times are open on every day of the week. The phone numbers cannot exist.
const SAMPLES: readonly Sample[] = [
  [1, '11:00', 'confirmed', 'Meera Sample', 'bridal', 'Coming with two family members.'],
  [1, '14:00', 'new', 'Asha Sample', 'consultation', ''],
  [2, '10:00', 'confirmed', 'Ravi Example', 'alterations', 'The sleeves of a jacket are too long.'],
  [3, '11:00', 'confirmed', 'Isha Sample', 'consultation', '', [4, '15:00']],
  // Wants to move to the time of Ravi.
  [4, '12:00', 'confirmed', 'Farah Example', 'styling', '', [2, '10:00']],
  [5, '14:00', 'confirmed', 'Veer Sample', 'alterations', '', 'cancel'],
  // Wants the time of Ravi.
  [2, '10:00', 'new', 'Kabir Example', 'styling', 'For a wedding in February.\nI can also come later in the day.'],
  [9, '15:00', 'new', 'Leela Sample-Example', 'custom-design', 'A lehenga in green, similar to the one of my sister.'],
  [-1, '12:00', 'new', 'Tara Sample', 'bridal', 'Is this day still free?'],
  [-1, '15:00', 'confirmed', 'Dev Example', 'consultation', ''],
  [-4, '11:00', 'done', 'Nila Sample', 'alterations', ''],
  [3, '14:00', 'cancelled', 'Omar Example', 'styling', 'Please call in the evening.'],
];

export function makeSampleAppointments(now: Date): readonly Appointment[] {
  const getDay = (daysFromNow: number) => getIndianDay(new Date(now.getTime() + daysFromNow * DAY));
  const readAsked = (asked: Sample[6]): AskedChange | null => {
    if (!asked) return null;
    return asked === 'cancel' ? { kind: 'cancel' } : { kind: 'move', date: getDay(asked[0]), time: asked[1] };
  };

  return SAMPLES.map(([daysFromNow, time, status, name, service, notes, asked], index) => ({
    id: `sample-${index + 1}`,
    name,
    email: `${name.split(' ')[0]?.toLowerCase()}@example.com`,
    phone: `+91 00000 000${String(index + 1).padStart(2, '0')}`,
    service,
    date: getDay(daysFromNow),
    time,
    notes,
    status,
    asked: readAsked(asked),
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
    async countWaiting() {
      await checkAccess();
      return countWaiting(appointments);
    },
    async answerAskedChange({ id, asked }, isAccepted) {
      await checkAccess();
      const saved = appointments.find((other) => other.id === id);
      if (!saved?.asked || JSON.stringify(saved.asked) !== JSON.stringify(asked)) return 'changed';
      if (isAccepted && saved.asked.kind === 'move' && findConfirmed(appointments, { id, ...saved.asked })) {
        return 'time-taken';
      }
      appointments = appointments.map((other) => (other.id === id ? applyAnswer(other, isAccepted) : other));
      return 'saved';
    },
    async changeStatus({ id, status: seenStatus, date, time }, status) {
      await checkAccess();
      const saved = appointments.find((other) => other.id === id);
      if (saved?.status !== seenStatus || saved.asked || saved.date !== date || saved.time !== time) return 'changed';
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
