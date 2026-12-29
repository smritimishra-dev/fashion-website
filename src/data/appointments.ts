import { type BookingValues, type TakenTimes, type TimeValues, toTakenTime } from '../forms/booking';

// The words of the database, see send_appointment_request in supabase/migrations.
const ANSWERS = ['sent', 'time-taken', 'time-closed', 'too-many-from-you', 'too-many', 'invalid'] as const;

/** "unavailable" means there was no clear answer, so nobody knows if the request arrived. */
export type RequestAnswer = (typeof ANSWERS)[number] | 'unavailable';

// The words of change_own_appointment. "saved" is done, "asked" needs the shop to agree first.
const CHANGE_ANSWERS = [
  'saved',
  'asked',
  'already-answered',
  'settled',
  'time-closed',
  'time-taken',
  'too-many',
  'unknown',
] as const;

/** "unavailable" means there was no clear answer, so nobody knows if the change arrived. */
export type ChangeAnswer = (typeof CHANGE_ANSWERS)[number] | 'unavailable';

/** "withdraw" takes back what was asked and not answered yet. */
export type OwnChange = ({ readonly kind: 'move' } & TimeValues) | { readonly kind: 'cancel' | 'withdraw' };

export interface AppointmentDesk {
  /** Fails when the database does not answer. */
  getTakenTimes(): Promise<TakenTimes>;
  /** Never fails. Sending the same secret again is safe: the database keeps the request only once. */
  send(values: BookingValues, secret: string): Promise<RequestAnswer>;
  /** One answer for each secret, null when the database does not know it. Fails without a clear answer. */
  getOwn(secrets: readonly string[]): Promise<readonly (OwnAppointment | null)[]>;
  /** Never fails. */
  changeOwn(secret: string, change: OwnChange): Promise<ChangeAnswer>;
}

export const APPOINTMENT_STATUSES = ['new', 'confirmed', 'done', 'cancelled'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

/** What a customer asks for. The confirmed time stays valid until the shop accepts it. */
export type AskedChange =
  | { readonly kind: 'move'; readonly date: string; readonly time: string }
  | { readonly kind: 'cancel' };

/** From a row of the database. Null when nothing is asked, undefined when the row cannot be read. */
export function readAskedChange(row: Record<string, unknown>): AskedChange | null | undefined {
  const { asked_change: kind, asked_day: date, asked_time: time } = row;
  if (kind === null) return null;
  if (kind === 'cancel') return { kind };
  // The database writes 14:00:00.
  if (kind === 'move' && typeof date === 'string' && typeof time === 'string') {
    return { kind, date, time: time.slice(0, 5) };
  }
  return undefined;
}

/** What a customer sees of an own request. */
export interface OwnAppointment {
  readonly service: string;
  readonly date: string;
  readonly time: string;
  readonly status: AppointmentStatus;
  readonly asked: AskedChange | null;
  /** The shop said no to the last change that the customer asked for. */
  readonly wasRefused: boolean;
}

/**
 * The answers in the order of the secrets. A row that cannot be read is an error, because leaving it out
 * would tell the customer that the shop does not have the request.
 */
export function readOwnAppointments(rows: unknown, count: number): readonly (OwnAppointment | null)[] {
  if (!Array.isArray(rows)) throw new Error('The database did not send a list');
  const answers = new Array<OwnAppointment | null>(count).fill(null);
  for (const value of rows as unknown[]) {
    const row = (value ?? {}) as Record<string, unknown>;
    const { place, service, day: date, start_time: time, was_refused: wasRefused } = row;
    const status = APPOINTMENT_STATUSES.find((known) => known === row.status);
    const asked = readAskedChange(row);
    if (
      typeof place !== 'number' ||
      answers[place - 1] !== null ||
      typeof service !== 'string' ||
      typeof date !== 'string' ||
      typeof time !== 'string' ||
      typeof wasRefused !== 'boolean' ||
      !status ||
      asked === undefined
    ) {
      throw new Error('The database sent an appointment that cannot be read');
    }
    answers[place - 1] = { service, date, time: time.slice(0, 5), status, asked, wasRefused };
  }
  return answers;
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

/**
 * Plain requests with the rights of any visitor. Nobody can read the requests of others this way.
 * A secret is only in the body, never in an address or an error.
 */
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
    async send({ name, email, phone, service, date, time, notes }, secret) {
      try {
        const answer = await call('send_appointment_request', {
          customer_name: name,
          customer_email: email,
          customer_phone: phone,
          chosen_service: service,
          chosen_day: date,
          chosen_time: time,
          customer_notes: notes,
          customer_secret: secret,
        });
        return ANSWERS.find((known) => known === answer) ?? 'unavailable';
      } catch {
        return 'unavailable';
      }
    },
    async getOwn(secrets) {
      return readOwnAppointments(await call('get_own_appointments', { customer_secrets: secrets }), secrets.length);
    },
    async changeOwn(secret, change) {
      try {
        const answer = await call('change_own_appointment', {
          customer_secret: secret,
          wanted_change: change.kind,
          new_day: change.kind === 'move' ? change.date : null,
          new_time: change.kind === 'move' ? change.time : null,
        });
        return CHANGE_ANSWERS.find((known) => known === answer) ?? 'unavailable';
      } catch {
        return 'unavailable';
      }
    },
  };
}
