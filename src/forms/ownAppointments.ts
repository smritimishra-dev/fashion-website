// The appointment requests that were sent from this browser. There is no login: whoever has the secret
// of a request can see and change it, so the secret is kept here and sent only to the database.
import type { AppointmentDesk, OwnAppointment, RequestAnswer } from '../data/appointments';
import { createSavedValue, type SavedValue } from '../store/savedValue';
import { type BookingValues, getEnd, getStart } from './booking';

export interface SentRequest {
  readonly secret: string;
  readonly service: string;
  readonly date: string;
  readonly time: string;
  /** False until the database says that it has the request, for example when the answer got lost. */
  readonly isArrived: boolean;
}

// The database answers for at most this many at once, see get_own_appointments in supabase/migrations.
export const MAX_OWN = 50;

/** 256 random bits. It also works without https, for example on a phone during development. */
export function makeSecret(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function parseRequest(saved: unknown): SentRequest | null {
  const { secret, service, date, time, isArrived } = (saved ?? {}) as Record<string, unknown>;
  const isRequest =
    typeof secret === 'string' &&
    /^[0-9a-f]{64}$/.test(secret) &&
    typeof service === 'string' &&
    typeof date === 'string' &&
    typeof time === 'string' &&
    !Number.isNaN(getStart(date, time));
  return isRequest ? { secret, service, date, time, isArrived: isArrived === true } : null;
}

export function parseOwn(saved: unknown): readonly SentRequest[] {
  return Array.isArray(saved) ? saved.map(parseRequest).filter((request) => request !== null) : [];
}

export const ownAppointments = createSavedValue('hof_appointments_v1', parseOwn);

type OwnList = Pick<SavedValue<readonly SentRequest[]>, 'get' | 'save'>;

export function removeOwn(secret: string, list: OwnList = ownAppointments): boolean {
  return list.save(list.get().filter((request) => request.secret !== secret));
}

interface SendResult {
  readonly answer: RequestAnswer;
  /** False when the browser could not keep the secret. Then the customer cannot open the request later. */
  readonly isKept: boolean;
}

/**
 * Sends requests and keeps their secrets. The secret is saved before the request leaves, so it is still there
 * when the answer gets lost or the page is closed too early. The same values after a lost answer use the same
 * secret again. So the database keeps one request, and the secret works whichever of the two tries arrived.
 */
export function createSender(desk: Pick<AppointmentDesk, 'send'>, list: OwnList = ownAppointments) {
  const secretsWithoutAnswer = new Map<string, string>();

  return async (values: BookingValues): Promise<SendResult> => {
    const text = JSON.stringify(values);
    const secret = secretsWithoutAnswer.get(text) ?? makeSecret();
    const { service, date, time } = values;
    const keep = (isArrived: boolean) => {
      const others = list.get().filter((request) => request.secret !== secret);
      return list.save([...others, { secret, service, date, time, isArrived }].slice(-MAX_OWN));
    };

    keep(false);
    const answer = await desk.send(values, secret);
    if (answer === 'unavailable') {
      secretsWithoutAnswer.set(text, secret);
      return { answer, isKept: true };
    }
    secretsWithoutAnswer.delete(text);
    // Every other answer than "sent" means that the database does not have this request.
    return { answer, isKept: answer === 'sent' ? keep(true) : removeOwn(secret, list) };
  };
}

/** What the database said, by secret. Null when it does not know the secret. */
export type OwnAnswers = ReadonlyMap<string, OwnAppointment | null>;

/** Keeps the latest service and time, so a request that is deleted later still has the right name. */
export function updateOwn(requests: readonly SentRequest[], answers: OwnAnswers): readonly SentRequest[] {
  return requests.map((request) => {
    const found = answers.get(request.secret);
    return found
      ? { secret: request.secret, service: found.service, date: found.date, time: found.time, isArrived: true }
      : request;
  });
}

export type OwnStatus =
  | 'waiting'
  | 'confirmed'
  | 'move-asked'
  | 'cancel-asked'
  | 'cancelled'
  | 'done'
  /** The shop had the request and deleted it. */
  | 'deleted'
  /** The answer to sending got lost, and the database does not have the request. */
  | 'not-arrived';

export interface OwnItem {
  readonly secret: string;
  readonly service: string;
  readonly date: string;
  readonly time: string;
  readonly status: OwnStatus;
  /** The new time that the shop has not accepted yet. */
  readonly asked: { readonly date: string; readonly time: string } | null;
  readonly wasRefused: boolean;
  readonly isOver: boolean;
  readonly canChange: boolean;
  /** Nothing is open any more, so the visitor does not need it. */
  readonly canRemove: boolean;
}

function getStatus(request: SentRequest, found: OwnAppointment | null): OwnStatus {
  if (!found) return request.isArrived ? 'deleted' : 'not-arrived';
  if (found.asked) return found.asked.kind === 'move' ? 'move-asked' : 'cancel-asked';
  return found.status === 'new' ? 'waiting' : found.status;
}

function toItem(request: SentRequest, found: OwnAppointment | null, now: Date): OwnItem {
  const { service, date, time } = found ?? request;
  const status = getStatus(request, found);
  const isOver = getEnd(date, time) <= now.getTime();
  return {
    secret: request.secret,
    service,
    date,
    time,
    status,
    asked: found?.asked?.kind === 'move' ? { date: found.asked.date, time: found.asked.time } : null,
    wasRefused: found?.wasRefused ?? false,
    isOver,
    // The database has the same rule: a confirmed appointment that has begun stays as it is.
    canChange: status === 'waiting' || (status === 'confirmed' && getStart(date, time) > now.getTime()),
    canRemove: ['cancelled', 'done', 'deleted', 'not-arrived'].includes(status) || (status === 'confirmed' && isOver),
  };
}

/** Upcoming ones first, the next one at the top. Then the rest, the latest one first. */
export function getOwnItems(requests: readonly SentRequest[], answers: OwnAnswers, now: Date): readonly OwnItem[] {
  const items = requests.flatMap((request) => {
    const found = answers.get(request.secret);
    // Just added in another tab, and not asked yet.
    return found === undefined ? [] : [toItem(request, found, now)];
  });
  const isAhead = ({ isOver, canRemove }: OwnItem) => !isOver && !canRemove;
  const compare = (a: OwnItem, b: OwnItem) => getStart(a.date, a.time) - getStart(b.date, b.time);
  return [
    ...items.filter(isAhead).sort(compare),
    ...items.filter((item) => !isAhead(item)).sort((a, b) => compare(b, a)),
  ];
}
