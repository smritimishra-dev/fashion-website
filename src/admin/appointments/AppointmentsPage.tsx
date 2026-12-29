import { useCallback, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { Link, useSearchParams } from 'react-router';
import { useKeepFocus } from '../../hooks/useKeepFocus';
import { usePageTitle } from '../../hooks/usePageTitle';
import adminStyles from '../admin.module.css';
import { useAdmin } from '../adminContext';
import { LoadedContent } from '../LoadedContent';
import { useLoad } from '../useLoad';
import { useSubmit } from '../useSubmit';
import { AppointmentRow } from './AppointmentRow';
import styles from './appointments.module.css';
import { FILTERS, type Filter, countWaiting, countShown, describeDay, getDays, readFilter } from './rules';
import { type Appointment, type AppointmentSource, LONGEST_LIST } from './source';

const FILTER_NAMES: Readonly<Record<Filter, string>> = { waiting: 'To Answer', upcoming: 'Upcoming', past: 'Past' };
const EMPTY_TEXTS: Readonly<Record<Filter, string>> = {
  waiting: 'Nobody waits for an answer.',
  upcoming: 'Nothing is planned. New requests appear here as soon as they are sent.',
  past: 'Nothing here yet. Appointments move here when they are over, done or cancelled.',
};

interface AppointmentsPageProps {
  /** Tells the header how many customers wait for an answer. Has to stay the same function between renders. */
  onWaitingCount: (count: number) => void;
}

export function AppointmentsPage({ onWaitingCount }: AppointmentsPageProps) {
  usePageTitle('Appointments');
  const source = useAdmin().source.appointments;
  const load = useCallback(() => source.listAppointments(), [source]);
  const { state, setState, retry } = useLoad(load);
  const { submit, isSaving: isRefreshing, failure } = useSubmit();
  // In the address, so the choice is still there after going back.
  const [searchParams] = useSearchParams();
  const filter = readFilter(searchParams.get('show'));

  useEffect(() => {
    if (state.status === 'ready') onWaitingCount(countWaiting(state.value));
  }, [state, onWaitingCount]);

  // Also when the last request of all is deleted, so this is not inside of the list.
  useKeepFocus(state.status === 'ready' ? countShown(state.value, filter, new Date()) : 0);

  // Both functions show the change at once, because the focus moves to the changed row right after it.

  /** The list stays on the page until the new one is there. */
  async function reload(): Promise<void> {
    const value = await source.listAppointments();
    flushSync(() => setState({ status: 'ready', value }));
  }

  function update(change: (appointments: readonly Appointment[]) => readonly Appointment[]): void {
    flushSync(() =>
      setState((current) => (current.status === 'ready' ? { ...current, value: change(current.value) } : current)),
    );
  }

  return (
    <>
      <div className={adminStyles.titleRow}>
        <h1>Appointments</h1>
        {state.status === 'ready' && (
          <button type="button" className={adminStyles.quietButton} onClick={() => void submit(reload)}>
            {isRefreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        )}
      </div>
      <p role="alert" className={adminStyles.failure}>
        {failure}
      </p>
      <LoadedContent state={state} onRetry={retry}>
        {(appointments) =>
          appointments.length === 0 ? (
            <NoRequests />
          ) : (
            <>
              <p className={adminStyles.intro}>
                This site sends no messages. Customers see your answer only when they open their account page again, so
                please also call or write.
              </p>
              <FilterLinks chosen={filter} waitingCount={countWaiting(appointments)} />
              <Days
                appointments={appointments}
                filter={filter}
                source={source}
                onUpdate={update}
                onReload={reload}
              />
              {appointments.length >= LONGEST_LIST && (
                <p className={adminStyles.intro}>Only the latest {LONGEST_LIST} requests are shown.</p>
              )}
            </>
          )
        }
      </LoadedContent>
    </>
  );
}

function NoRequests() {
  return (
    <>
      <p className={adminStyles.intro}>
        There are no requests yet. They appear here when somebody sends the form “Book an Appointment” in the shop.
      </p>
      <Link to="/book" className="button">
        See the Form
      </Link>
    </>
  );
}

function FilterLinks({ chosen, waitingCount }: { chosen: Filter; waitingCount: number }) {
  return (
    <nav aria-label="Which appointments" className={adminStyles.filter}>
      {FILTERS.map((filter) => (
        <Link key={filter} to={`?show=${filter}`} aria-current={filter === chosen ? 'page' : undefined}>
          {FILTER_NAMES[filter]}
          {filter === 'waiting' && waitingCount > 0 && ` (${waitingCount})`}
        </Link>
      ))}
    </nav>
  );
}

interface DaysProps {
  appointments: readonly Appointment[];
  filter: Filter;
  source: AppointmentSource;
  onUpdate: (change: (appointments: readonly Appointment[]) => readonly Appointment[]) => void;
  onReload: () => Promise<void>;
}

function Days({ appointments, filter, ...row }: DaysProps) {
  const now = new Date();
  const days = getDays(appointments, filter, now);
  if (days.length === 0) return <p>{EMPTY_TEXTS[filter]}</p>;

  return days.map(({ date, appointments: ofDay }) => (
    <section key={date} className={styles.day}>
      <h2>{describeDay(date, now)}</h2>
      <ul>
        {ofDay.map((appointment) => (
          <AppointmentRow key={appointment.id} appointment={appointment} all={appointments} now={now} {...row} />
        ))}
      </ul>
    </section>
  ));
}
