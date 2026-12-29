import type { SupabaseClient } from '@supabase/supabase-js';
import { APPOINTMENT_STATUSES, readAskedChange } from '../../data/appointments';
import { check } from '../databaseAnswer';
import { SourceError } from '../source';
import { type Appointment, type AppointmentSource, LONGEST_LIST } from './source';

const COLUMNS = 'id, name, email, phone, service, day, start_time, notes, status, sent_at, asked_change, asked_day, asked_time';
const RESULTS = ['saved', 'time-taken', 'changed'] as const;

/** A row that cannot be read is an error. Leaving it out would hide a customer. */
export function readAppointmentRow(row: unknown): Appointment {
  const { day: date, start_time: time, sent_at: sentAt, ...rest } = (row ?? {}) as Record<string, unknown>;
  const { id, name, email, phone, service, notes } = rest;
  const status = APPOINTMENT_STATUSES.find((known) => known === rest.status);
  const asked = readAskedChange(rest);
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
    !status ||
    asked === undefined
  ) {
    throw new SourceError('unavailable');
  }
  // The database writes 14:00:00.
  return { id, name, email, phone, service, date, time: time.slice(0, 5), notes, status, asked, sentAt };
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
    async countWaiting() {
      const answer = await client
        .from('appointments')
        .select('id', { count: 'exact', head: true })
        .or('status.eq.new,asked_change.not.is.null');
      check(answer);
      return answer.count ?? 0;
    },
    async answerAskedChange({ id, asked }, isAccepted) {
      const answer = await client.rpc('answer_asked_change', {
        appointment_id: id,
        is_accepted: isAccepted,
        seen_change: asked?.kind ?? null,
        seen_day: asked?.kind === 'move' ? asked.date : null,
        seen_time: asked?.kind === 'move' ? asked.time : null,
      });
      check(answer);
      const result = RESULTS.find((known) => known === answer.data);
      if (!result) throw new SourceError('unavailable');
      return result;
    },
    async changeStatus({ id, status: seenStatus, date, time }, status) {
      // Only when it is still as the admin saw it. The customer can move a new request, or ask for a change
      // of a confirmed one. An open request has its own buttons, so here there was none.
      const answer = await client
        .from('appointments')
        .update({ status })
        .eq('id', id)
        .eq('status', seenStatus)
        .eq('day', date)
        .eq('start_time', time)
        .is('asked_change', null)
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
