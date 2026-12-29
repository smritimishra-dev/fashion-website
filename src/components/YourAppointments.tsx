import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { AppointmentDesk, ChangeAnswer, OwnChange } from '../data/appointments';
import { type TimeValues, checkTime, formatDate, formatTime, getServiceLabel } from '../forms/booking';
import { type OwnItem, type OwnStatus, getOwnItems, removeOwn } from '../forms/ownAppointments';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { useOwnAppointments } from '../hooks/useOwnAppointments';
import { useTakenTimes } from '../hooks/useTakenTimes';
import { catchLostFocus } from '../utils/focusMain';
import { CheckedForm } from './CheckedForm';
import { DateAndTimeFields } from './DateAndTimeFields';
import formStyles from './Form.module.css';
import { Link } from './Link';
import { Question } from './Question';
import { NOT_SAVED, useToast } from './Toast';
import styles from './YourAppointments.module.css';

const STATUS_NAMES: Readonly<Record<OwnStatus, string>> = {
  waiting: 'Waiting for the shop',
  confirmed: 'Confirmed',
  'move-asked': 'Change requested',
  'cancel-asked': 'Cancellation requested',
  cancelled: 'Cancelled',
  done: 'Done',
  deleted: 'No longer at the shop',
  'not-arrived': 'Not sent',
};

type Refusal = 'time-closed' | 'time-taken' | 'too-many' | 'unavailable';

/** The visitor can do something about these, so what is open stays open. */
const REFUSALS: Readonly<Record<Refusal, string>> = {
  'time-taken': 'Somebody else has this time now. Please choose another time.',
  'time-closed': 'This time cannot be booked any more. Please choose another time.',
  'too-many': 'You have changed this appointment five times. Please keep the time, or cancel it and send a new request.',
  unavailable: 'We could not reach the shop, so we do not know if your change arrived. Please try again.',
};

const isRefusal = (answer: ChangeAnswer): answer is Refusal => answer in REFUSALS;

/** What to say after everything else. The list shows the new status by then. */
function describeResult(answer: Exclude<ChangeAnswer, Refusal>, { kind }: OwnChange): string {
  switch (answer) {
    case 'saved':
      if (kind === 'withdraw') return 'You took your request back. The appointment stays as it was.';
      return kind === 'move' ? 'Your request has the new time.' : 'Your request is cancelled.';
    case 'asked':
      return kind === 'move' ? 'The shop now sees which time you would like.' : 'The shop now sees that you want to cancel.';
    case 'already-answered':
      return 'The shop has answered already. Here is the latest status.';
    case 'settled':
      return 'This appointment cannot be changed any more.';
    case 'unknown':
      return 'The shop no longer has this request.';
  }
}

/** The requests of this browser, with the status that the shop gave them. */
export function YourAppointments({ desk }: { desk: AppointmentDesk }) {
  const { requests, answers, isFailed, isAsking, refresh } = useOwnAppointments(desk);
  const items = getOwnItems(requests, answers, new Date());
  useKeepFocus(items.length);
  /** Only one form at a time, because its fields have fixed names. */
  const [movingSecret, setMovingSecret] = useState('');

  return (
    <section className={styles.section} aria-labelledby="your-appointments">
      <div className={styles.titleRow}>
        <h2 id="your-appointments">Your Appointments</h2>
        {requests.length > 0 && (
          <button type="button" className={styles.quiet} aria-disabled={isAsking} onClick={() => void refresh()}>
            {isAsking ? 'Asking the Shop…' : 'Refresh'}
          </button>
        )}
      </div>
      <p className={formStyles.note}>
        {requests.length > 0
          ? 'Only this browser on this device can show them. The site sends no messages, so please look here again.'
          : 'You have not sent a request from this browser. After you send one, you see here when the shop confirms it.'}
      </p>
      <p role="alert" className={formStyles.error}>
        {isFailed && !isAsking && 'We could not reach the shop, so we cannot show your appointments now. Please try again.'}
      </p>
      {items.length > 0 && (
        <ul>
          {items.map((item) => (
            <Appointment
              key={item.secret}
              item={item}
              desk={desk}
              isMoving={item.secret === movingSecret}
              onMoving={(isMoving) => setMovingSecret(isMoving ? item.secret : '')}
              onRefresh={refresh}
            />
          ))}
        </ul>
      )}
      <div className={formStyles.links}>
        <Link to="/book">Book an Appointment</Link>
      </div>
    </section>
  );
}

interface AppointmentProps {
  item: OwnItem;
  desk: AppointmentDesk;
  /** The form for a new time is open. */
  isMoving: boolean;
  onMoving: (isMoving: boolean) => void;
  onRefresh: () => Promise<void>;
}

function Appointment({ item, desk, isMoving, onMoving, onRefresh }: AppointmentProps) {
  const { secret, date, time, status, canChange, canRemove } = item;
  const service = getServiceLabel(item.service) ?? item.service;
  const [isBusy, setIsBusy] = useState(false);
  // The state above arrives too late for two clicks at the same moment.
  const isRunning = useRef(false);
  const [failure, setFailure] = useState<Refusal | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const questionRef = useRef<HTMLDialogElement>(null);
  const showToast = useToast();

  async function change(wanted: OwnChange): Promise<void> {
    if (isRunning.current) return;
    isRunning.current = true;
    setIsBusy(true);
    setFailure(null);
    const answer = await desk.changeOwn(secret, wanted);
    if (isRefusal(answer)) {
      setFailure(answer);
    } else {
      onMoving(false);
      await onRefresh();
      showToast({ text: describeResult(answer, wanted) });
      // The pressed button is gone now. Without an answer from the shop the whole list is.
      if (titleRef.current) titleRef.current.focus();
      else catchLostFocus();
    }
    isRunning.current = false;
    setIsBusy(false);
  }

  function startMoving() {
    if (isBusy) return;
    setFailure(null);
    onMoving(true);
  }

  function stopMoving() {
    onMoving(false);
    setFailure(null);
    titleRef.current?.focus();
  }

  const isConfirmed = status === 'confirmed';
  // Not "disabled", because then a button would lose the keyboard focus.
  const button = { type: 'button', className: styles.quiet, 'aria-disabled': isBusy } as const;
  const which = <span className="visually-hidden">: {service}</span>;

  return (
    <li className={styles.appointment}>
      <div className={styles.titleRow}>
        <h3 ref={titleRef} tabIndex={-1} className={formStyles.focusTarget}>
          {service}
        </h3>
        <span className={styles.status} data-status={status}>
          {STATUS_NAMES[status]}
        </span>
      </div>
      <p>
        {formatDate(date)}, {formatTime(time)} in Mumbai
      </p>
      <StatusText item={item} />
      {canChange && !isMoving && (
        <div className={styles.actions}>
          <button {...button} onClick={startMoving}>
            Change{which}
          </button>
          <button {...button} aria-haspopup="dialog" onClick={() => !isBusy && questionRef.current?.showModal()}>
            Cancel{which}
          </button>
        </div>
      )}
      {(status === 'move-asked' || status === 'cancel-asked') && (
        <div className={styles.actions}>
          <button {...button} onClick={() => void change({ kind: 'withdraw' })}>
            Take Request Back{which}
          </button>
        </div>
      )}
      {canRemove && (
        <div className={styles.actions}>
          <button {...button} onClick={() => !removeOwn(secret) && showToast(NOT_SAVED)}>
            Remove from List{which}
          </button>
        </div>
      )}
      {canChange && isMoving ? (
        <MoveForm
          desk={desk}
          current={{ date, time }}
          isConfirmed={isConfirmed}
          isBusy={isBusy}
          failure={failure}
          onSave={(values) => void change({ kind: 'move', ...values })}
          onClose={stopMoving}
        />
      ) : (
        <p role="alert" className={formStyles.error}>
          {failure && REFUSALS[failure]}
        </p>
      )}
      <Question
        dialogRef={questionRef}
        title={isConfirmed ? 'Ask to cancel this appointment?' : 'Cancel this request?'}
        noLabel="Keep It"
        yesLabel={isConfirmed ? 'Ask to Cancel' : 'Cancel Request'}
        onYes={() => {
          questionRef.current?.close();
          void change({ kind: 'cancel' });
        }}
      >
        <p>
          {service}, {formatDate(date)}, {formatTime(time)}.{' '}
          {isConfirmed
            ? 'The appointment stays confirmed until the shop accepts.'
            : 'The shop has not confirmed it, so it is cancelled at once.'}
        </p>
      </Question>
    </li>
  );
}

/** One sentence about what the status means for the visitor. */
function StatusText({ item: { status, asked, isOver, wasRefused } }: { item: OwnItem }) {
  const text = ((): ReactNode => {
    switch (status) {
      case 'waiting':
        return isOver
          ? 'This time is over, and the shop did not answer. You can choose another time.'
          : 'This is not a booking yet. The shop has not answered.';
      case 'confirmed':
        return wasRefused && !isOver && 'The shop could not accept your last request. This time still stands.';
      case 'move-asked':
        return (
          asked &&
          `You asked for ${formatDate(asked.date)}, ${formatTime(asked.time)}. Until the shop accepts, the time above stays valid.`
        );
      case 'cancel-asked':
        return 'You asked to cancel. Until the shop accepts, the appointment stays confirmed.';
      case 'deleted':
        return 'The shop has deleted this request, so there is no appointment.';
      case 'not-arrived':
        return 'This request did not reach the shop. Please send it again.';
      default:
        return null;
    }
  })();
  return text && <p className={styles.text}>{text}</p>;
}

interface MoveFormProps {
  desk: AppointmentDesk;
  current: TimeValues;
  isConfirmed: boolean;
  isBusy: boolean;
  failure: Refusal | null;
  onSave: (values: TimeValues) => void;
  onClose: () => void;
}

/** The same choice of days and times as in the booking form. */
function MoveForm({ desk, current, isConfirmed, isBusy, failure, onSave, onClose }: MoveFormProps) {
  const [taken, loadTaken] = useTakenTimes(desk);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => formRef.current?.querySelector('input')?.focus(), []);
  useEffect(() => {
    if (failure === 'time-taken') loadTaken();
  }, [failure, loadTaken]);

  function check(values: TimeValues) {
    if (values.date === current.date && values.time === current.time) {
      return { time: 'This is the time you have now. Choose another one.' };
    }
    return checkTime(values, new Date(), taken);
  }

  return (
    <div ref={formRef} className={styles.form}>
      <CheckedForm
        fields={['date', 'time'] as const}
        check={check}
        onSave={(values) => {
          onSave(values);
          return true;
        }}
        submitLabel={isBusy ? 'Sending…' : isConfirmed ? 'Ask for This Time' : 'Save New Time'}
        isBusy={isBusy}
        failure={failure ? REFUSALS[failure] : ''}
      >
        {(errors) => (
          <>
            {isConfirmed && (
              <p className={styles.text}>The shop has to accept the new time. Until then, the time above stays valid.</p>
            )}
            <DateAndTimeFields errors={errors} taken={taken} />
          </>
        )}
      </CheckedForm>
      <button type="button" className={styles.quiet} onClick={onClose}>
        Keep the Time
      </button>
    </div>
  );
}
