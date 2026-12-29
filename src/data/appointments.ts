import { type BookingValues, type TakenTimes, toTakenTime } from '../forms/booking';

// The words of the database, see send_appointment_request in supabase/migrations.
const ANSWERS = ['sent', 'time-taken', 'time-closed', 'too-many-from-you', 'too-many', 'invalid'] as const;

/** "unavailable" means there was no clear answer, so nobody knows if the request arrived. */
export type RequestAnswer = (typeof ANSWERS)[number] | 'unavailable';

export interface AppointmentDesk {
  /** Fails when the database does not answer. */
  getTakenTimes(): Promise<TakenTimes>;
  /** Never fails. Sending the same request again is safe: the database keeps it only once. */
  send(values: BookingValues): Promise<RequestAnswer>;
}

const LONGEST_WAIT_MS = 15_000;

/** Leaves out what is not a day and a time. The database refuses a taken time in any case. */
export function readTakenTimes(rows: unknown): TakenTimes {
  if (!Array.isArray(rows)) throw new Error('The database did not send a list');
  const taken = new Set<string>();
  for (const row of rows as unknown[]) {
    const { day, start_time: time } = (row ?? {}) as Record<string, unknown>;
    // The database writes 14:00:00, the form 14:00.
    if (typeof day === 'string' && typeof time === 'string') taken.add(toTakenTime(day, time.slice(0, 5)));
  }
  return taken;
}

/** Plain requests with the rights of any visitor. Nobody can read the requests of others this way. */
export function connectAppointments(url: string, publishableKey: string): AppointmentDesk {
  async function call(name: string, body: object): Promise<unknown> {
    const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(LONGEST_WAIT_MS),
    });
    if (!response.ok) throw new Error(`The database answered ${response.status}`);
    return response.json();
  }

  return {
    async getTakenTimes() {
      return readTakenTimes(await call('get_taken_times', {}));
    },
    async send({ name, email, phone, service, date, time, notes }) {
      try {
        const answer = await call('send_appointment_request', {
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          chosen_service: service,
          chosen_day: date,
          chosen_time: time,
          customer_notes: notes,
        });
        return ANSWERS.find((known) => known === answer) ?? 'unavailable';
      } catch {
        return 'unavailable';
      }
    },
  };
}
