import { useRef } from 'react';
import { useToast } from '../../components/Toast';
import { formatIndianTime } from '../../data/indianTime';
import type { AppointmentStatus, AskedChange } from '../../data/appointments';
import { formatDate, formatTime, getServiceLabel } from '../../forms/booking';
import { catchLostFocus } from '../../utils/focusMain';
import adminStyles from '../admin.module.css';
import { DeleteQuestion } from '../DeleteQuestion';
import { useSubmit } from '../useSubmit';
import styles from './appointments.module.css';
import { applyAnswer, findConfirmed, getCallLink, getChanges, getMailLink, isOver } from './rules';
import type { Appointment, AppointmentSource, ChangeResult } from './source';

const STATUS_NAMES: Readonly<Record<AppointmentStatus, string>> = {
  new: 'New',
  confirmed: 'Confirmed',
  done: 'Done',
  cancelled: 'Cancelled',
};

const ASKED_TEXTS: Readonly<Record<AskedChange['kind'], { status: string; accept: string; keep: string }>> = {
  move: { status: 'Change requested', accept: 'Accept New Time', keep: 'Keep Old Time' },
  cancel: { status: 'Cancellation requested', accept: 'Accept Cancellation', keep: 'Keep Appointment' },
};

const REFUSALS: Readonly<Record<Exclude<ChangeResult, 'saved'>, string>> = {
  'time-taken': 'Not saved. This time was just confirmed for somebody else.',
  changed: 'Not saved. This request was changed or deleted just now. The list is up to date again.',
};

function describeChange({ name, status: oldStatus }: Appointment, status: AppointmentStatus): string {
  if (oldStatus === 'done') return `The appointment of ${name} is confirmed again.`;
  if (status === 'confirmed') return `Confirmed. Please tell ${name}.`;
  if (status === 'cancelled') return `Cancelled. Please tell ${name}.`;
  return status === 'done' ? `The appointment of ${name} is done.` : `The request of ${name} is new again.`;
}

function describeAnswer({ name, asked }: Appointment, isAccepted: boolean): string {
  if (!isAccepted) return `The appointment stays as it was. Please tell ${name}.`;
  return `${asked?.kind === 'move' ? 'The new time is confirmed' : 'Cancelled'}. Please tell ${name}.`;
}

interface AppointmentRowProps {
  appointment: Appointment;
  /** Needed to see who else has the same time. */
  all: readonly Appointment[];
  now: Date;
  source: AppointmentSource;
  onUpdate: (change: (appointments: readonly Appointment[]) => readonly Appointment[]) => void;
  onReload: () => Promise<void>;
}

export function AppointmentRow({ appointment, all, now, source, onUpdate, onReload }: AppointmentRowProps) {
  const { id, name, email, phone, service, date, time, notes, status, asked, sentAt } = appointment;
  const { submit, isSaving, failure } = useSubmit();
  const nameRef = useRef<HTMLHeadingElement>(null);
  const showToast = useToast();

  const confirmed = findConfirmed(all, appointment);
  /** The confirmed appointment that has the time this customer wants to move to. */
  const isInTheWay = asked?.kind === 'move' ? findConfirmed(all, { id, ...asked }) : undefined;
  const isNewTimeOver = asked?.kind === 'move' && isOver(asked, now);
  const isUnanswered = status === 'new' && isOver(appointment, now);

  async function save(
    request: Promise<ChangeResult>,
    change: (appointments: readonly Appointment[]) => readonly Appointment[],
    message: string,
  ): Promise<void> {
    const result = await request;
    if (result === 'saved') onUpdate(change);
    else await onReload();
    showToast({ text: result === 'saved' ? message : REFUSALS[result] });
    // The clicked button is gone now, and with another day or filter the whole row.
    if (nameRef.current) nameRef.current.focus();
    else catchLostFocus();
  }

  const changeStatus = (newStatus: AppointmentStatus) =>
    save(
      source.changeStatus(appointment, newStatus),
      (list) => list.map((other) => (other.id === id ? { ...other, status: newStatus } : other)),
      describeChange(appointment, newStatus),
    );

  const answerAskedChange = (isAccepted: boolean) =>
    save(
      source.answerAskedChange(appointment, isAccepted),
      (list) => list.map((other) => (other.id === id ? applyAnswer(appointment, isAccepted) : other)),
      describeAnswer(appointment, isAccepted),
    );

  const deleteForGood = () =>
    save(
      source.deleteAppointment(id),
      (list) => list.filter((other) => other.id !== id),
      `The request of ${name} is deleted for good.`,
    );

  return (
    <li className={styles.row}>
      <p className={styles.time}>{formatTime(time)}</p>
      <div className={styles.details}>
        <div className={styles.person}>
          <h3 ref={nameRef} tabIndex={-1} className={styles.focusTarget}>
            {name}
          </h3>
          <span className={styles.status} data-status={status}>
            {STATUS_NAMES[status]}
          </span>
          {asked && (
            <span className={styles.status} data-status="asked">
              {ASKED_TEXTS[asked.kind].status}
            </span>
          )}
        </div>
        <p>{getServiceLabel(service) ?? service}</p>
        <p className={styles.contact}>
          <a href={getCallLink(phone)}>
            <span className="visually-hidden">Call {name}: </span>
            {phone}
          </a>
          <a href={getMailLink(email)}>
            <span className="visually-hidden">Write to {name}: </span>
            {email}
          </a>
        </p>
        {notes && <p className={styles.notes}>{notes}</p>}
        <p className={adminStyles.muted}>Sent on {formatIndianTime(Date.parse(sentAt))}</p>
        {isUnanswered && <p className={styles.hint}>This time is over, and the request had no answer.</p>}
        {!isUnanswered && status === 'new' && confirmed && (
          <p className={styles.hint}>This time is already confirmed for {confirmed.name}.</p>
        )}
        {asked?.kind === 'move' && (
          <dl className={styles.move}>
            <dt>Old time</dt>
            <dd>
              {formatDate(date)}, {formatTime(time)}
            </dd>
            <dt>New time</dt>
            <dd>
              {formatDate(asked.date)}, {formatTime(asked.time)}
            </dd>
          </dl>
        )}
        {asked?.kind === 'cancel' && <p>The customer wants to cancel this appointment.</p>}
        {isInTheWay && <p className={styles.hint}>The new time is already confirmed for {isInTheWay.name}.</p>}
        {isNewTimeOver && <p className={styles.hint}>The new time is over.</p>}
        <div className={styles.actions}>
          {asked && !isInTheWay && !isNewTimeOver && (
            <button
              type="button"
              className="button"
              aria-disabled={isSaving}
              onClick={() => void submit(() => answerAskedChange(true))}
            >
              {ASKED_TEXTS[asked.kind].accept}
              <span className="visually-hidden"> of {name}</span>
            </button>
          )}
          {asked && (
            <button
              type="button"
              className={styles.quiet}
              aria-disabled={isSaving}
              onClick={() => void submit(() => answerAskedChange(false))}
            >
              {ASKED_TEXTS[asked.kind].keep}
              <span className="visually-hidden"> of {name}</span>
            </button>
          )}
          {getChanges(appointment, Boolean(confirmed), now).map(({ label, status: newStatus }) => (
            <button
              key={label}
              type="button"
              className={label === 'Confirm' ? 'button' : styles.quiet}
              aria-disabled={isSaving}
              onClick={() => void submit(() => changeStatus(newStatus))}
            >
              {label}
              <span className="visually-hidden"> {name}</span>
            </button>
          ))}
          <DeleteQuestion
            what={`the request of ${name}`}
            label="Delete"
            className={styles.quiet}
            onDelete={deleteForGood}
          />
        </div>
        <p role="alert" className={adminStyles.failure}>
          {failure}
        </p>
      </div>
    </li>
  );
}
