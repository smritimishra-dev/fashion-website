import type { SupabaseClient } from '@supabase/supabase-js';
import { check } from '../databaseAnswer';
import { SourceError } from '../source';
import { APPOINTMENT_STATUSES, type Appointment, type AppointmentSource, LONGEST_LIST } from './source';

const COLUMNS = 'id, name, email, phone, service, day, start_time, notes, status, sent_at';

/** A row that cannot be read is an error. Leaving it out would hide a customer. */
export function readAppointmentRow(row: unknown): Appointment {
  const { day: date, start_time: time, sent_at: sentAt, ...rest } = (row ?? {}) as Record<string, unknown>;
  const { id, name, email, phone, service, notes } = rest;
  const status = APPOINTMENT_STATUSES.find((known) => known === rest.status);
  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof phone !== 'string' ||
    typeof service !== 'string' ||
    typeof date !== 'string' ||
    typeof time !== 'string' ||
    typeof notes !== 'string' ||
    typeof sentAt !== 'string' ||
    !status
  ) {
    throw new SourceError('unavailable');
  }
  // The database writes 14:00:00.
  return { id, name, email, phone, service, date, time: time.slice(0, 5), notes, status, sentAt };
}

/** The database decides who may read and change appointments. These functions only ask. */
export function createSupabaseAppointments(client: SupabaseClient): AppointmentSource {
  return {
    async listAppointments() {
      const answer = await client
        .from('appointments')
        .select(COLUMNS)
        .order('sent_at', { ascending: false })
        .limit(LONGEST_LIST);
      check(answer);
      if (!Array.isArray(answer.data)) throw new SourceError('unavailable');
      return answer.data.map(readAppointmentRow);
    },
    async countNew() {
      const answer = await client
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new');
      check(answer);
      return answer.count ?? 0;
    },
    async changeStatus({ id, status: seenStatus }, status) {
      // Only when it still has the status that the admin saw, so two people do not undo each other.
      const answer = await client
        .from('appointments')
        .update({ status })
        .eq('id', id)
        .eq('status', seenStatus)
        .select('id');
      // The only unique rule that a new status can break is one_confirmed_appointment_per_time.
      if (answer.error?.code === '23505') return 'time-taken';
      check(answer);
      return answer.data?.length === 1 ? 'saved' : 'changed';
    },
    async deleteAppointment(id) {
      const answer = await client.from('appointments').delete().eq('id', id).select('id');
      check(answer);
      return answer.data?.length === 1 ? 'saved' : 'changed';
    },
  };
}
