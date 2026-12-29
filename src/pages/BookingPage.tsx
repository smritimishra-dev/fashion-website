import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { CheckedForm } from '../components/CheckedForm';
import { DetailList } from '../components/DetailList';
import styles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { SavedNotice } from '../components/SavedNotice';
import { type AppointmentDesk, type RequestAnswer, connectAppointments } from '../data/appointments';
import { OPENING_HOURS } from '../data/shop';
import {
  BOOKING_FIELDS,
  type BookingValues,
  NOTHING_TAKEN,
  SERVICES,
  type TakenTimes,
  bookings,
  checkBooking,
  formatDate,
  formatTime,
  getIndianDay,
  getLastDay,
  getServiceLabel,
  getTimes,
  toTakenTime,
} from '../forms/booking';
import { currentProfile } from '../forms/profile';
import { usePageTitle } from '../hooks/usePageTitle';

const url: string | undefined = import.meta.env.VITE_SUPABASE_URL;
const publishableKey: string | undefined = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** Null when no database is connected. Then a request can only be saved in the browser. */
const appointmentDesk = url && publishableKey ? connectAppointments(url, publishableKey) : null;

/** What to do when the request was not accepted. Everything typed is still in the form. */
const REFUSALS: Readonly<Record<Exclude<RequestAnswer, 'sent'>, string>> = {
  'time-taken': 'Somebody else has this time now. Please choose another time and send your request again.',
  'time-closed': 'This time cannot be booked any more. Please choose another time and send your request again.',
  'too-many-from-you': 'You already have three open requests. Please wait until the shop answers them.',
  'too-many': 'The shop is getting too many requests right now. Please try again in an hour.',
  invalid: 'The shop could not accept these details. Please check your name, email and phone number.',
  unavailable:
    'We could not reach the shop. Your details are still here. Check your connection and send the request again.',
};
const TRAP_FAILURE = 'Your request was not sent, because a hidden field was filled in. Please reload the page and try again.';

export function BookingPage() {
  usePageTitle('Book an Appointment');
  const [finished, setFinished] = useState<BookingValues | null>(null);

  return (
    <section className="section">
      <PageIntro title="Book an Appointment" text="Choose a service, a day and a time" />
      <div className={styles.columns}>
        <div className={styles.panel}>
          {finished ? (
            <SavedNotice
              {...(appointmentDesk
                ? {
                    title: 'Request sent',
                    text: 'This is not a booking yet. Your appointment is confirmed only when the shop gets in touch with you.',
                  }
                : {
                    title: 'Request saved in this browser',
                    text: 'This is a demo store. Nothing was sent, and no appointment has been booked.',
                  })}
              details={[
                { label: 'Name', value: finished.name },
                { label: 'Email', value: finished.email },
                { label: 'Phone', value: finished.phone },
                { label: 'Service', value: getServiceLabel(finished.service) ?? finished.service },
                { label: 'Date', value: formatDate(finished.date) },
                { label: 'Time in Mumbai', value: formatTime(finished.time) },
              ]}
              againLabel="Make Another Request"
              onAgain={() => setFinished(null)}
            />
          ) : appointmentDesk ? (
            <SendingForm desk={appointmentDesk} onSent={setFinished} />
          ) : (
            <SavingForm onSaved={setFinished} />
          )}
        </div>
        <aside className={styles.aside}>
          <h2>Opening Hours</h2>
          <DetailList details={OPENING_HOURS.map(({ days, hours }) => ({ label: days, value: hours }))} />
        </aside>
      </div>
    </section>
  );
}

function SendingForm({ desk, onSent }: { desk: AppointmentDesk; onSent: (values: BookingValues) => void }) {
  const [taken, setTaken] = useState(NOTHING_TAKEN);
  const [isSending, setIsSending] = useState(false);
  // The state above arrives too late for two clicks at the same moment.
  const isRunning = useRef(false);
  const [failure, setFailure] = useState('');
  const trapRef = useRef<HTMLInputElement>(null);

  // Without an answer all times stay open. The database checks the time again anyway.
  const loadTaken = useCallback(() => {
    desk.getTakenTimes().then(setTaken, () => undefined);
  }, [desk]);
  useEffect(loadTaken, [loadTaken]);

  async function send(values: BookingValues): Promise<void> {
    if (isRunning.current) return;
    if (trapRef.current?.value) {
      setFailure(TRAP_FAILURE);
      return;
    }
    isRunning.current = true;
    setIsSending(true);
    setFailure('');
    const answer = await desk.send(values);
    if (answer === 'sent') {
      onSent(values);
      return;
    }
    if (answer === 'time-taken') loadTaken();
    setFailure(REFUSALS[answer]);
    isRunning.current = false;
    setIsSending(false);
  }

  return (
    <>
      <p className={styles.note}>
        This is a demo store. Your details are sent to the people who run it. <Link to="/privacy">Privacy</Link>
      </p>
      <BookingForm
        taken={taken}
        onSave={(values) => {
          void send(values);
          return true;
        }}
        submitLabel={isSending ? 'Sending…' : 'Send Request'}
        isBusy={isSending}
        failure={failure}
      >
        <div className={styles.trap}>
          <label htmlFor="website">Leave this empty</label>
          <input ref={trapRef} id="website" name="website" type="text" autoComplete="off" />
        </div>
      </BookingForm>
    </>
  );
}

/** Without a database the request only stays in the browser of the visitor. */
function SavingForm({ onSaved }: { onSaved: (values: BookingValues) => void }) {
  function save(values: BookingValues): boolean {
    const isSaved = bookings.save([...bookings.get(), { ...values, submittedAt: new Date().toISOString() }]);
    if (isSaved) onSaved(values);
    return isSaved;
  }

  return (
    <>
      <p className={styles.note}>
        This is a demo store. Your request is saved only in this browser and is not sent to anyone.
      </p>
      <BookingForm onSave={save} submitLabel="Save Request" />
    </>
  );
}

interface BookingFormProps {
  taken?: TakenTimes;
  onSave: (values: BookingValues) => boolean;
  submitLabel: string;
  isBusy?: boolean;
  failure?: string;
  children?: ReactNode;
}

function BookingForm({ taken = NOTHING_TAKEN, children, ...form }: BookingFormProps) {
  const [date, setDate] = useState('');
  const profile = currentProfile.get();
  const now = new Date();
  const times = getTimes(date, now);

  return (
    <CheckedForm
      fields={BOOKING_FIELDS}
      check={(values) => checkBooking(values, new Date(), taken)}
      {...form}
    >
      {(errors) => (
        <>
          <FormField name="name" label="Full name" error={errors.name}>
            {(control) => <input {...control} type="text" autoComplete="name" defaultValue={profile?.name} />}
          </FormField>
          <div className={styles.pair}>
            <FormField name="email" label="Email" error={errors.email}>
              {(control) => <input {...control} type="email" autoComplete="email" defaultValue={profile?.email} />}
            </FormField>
            <FormField name="phone" label="Phone" error={errors.phone}>
              {(control) => <input {...control} type="tel" autoComplete="tel" defaultValue={profile?.phone} />}
            </FormField>
          </div>
          <FormField name="service" label="Service" error={errors.service}>
            {(control) => (
              <select {...control} defaultValue="">
                <option value="">Choose a service</option>
                {SERVICES.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <div className={styles.pair}>
            <FormField name="date" label="Date" error={errors.date}>
              {(control) => (
                <input
                  {...control}
                  type="date"
                  min={getIndianDay(now)}
                  max={getLastDay(now)}
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              )}
            </FormField>
            <FormField name="time" label="Time in Mumbai" error={errors.time}>
              {(control) => (
                // The times depend on the day, so another day starts a new choice.
                <select {...control} key={date} defaultValue="" disabled={times.length === 0}>
                  <option value="">{times.length > 0 ? 'Choose a time' : 'Choose a date first'}</option>
                  {times.map((time) => {
                    const isTaken = taken.has(toTakenTime(date, time));
                    return (
                      <option key={time} value={time} disabled={isTaken}>
                        {formatTime(time)}
                        {isTaken && ' (taken)'}
                      </option>
                    );
                  })}
                </select>
              )}
            </FormField>
          </div>
          <FormField name="notes" label="Notes (optional)" error={errors.notes}>
            {(control) => <textarea {...control} rows={4} />}
          </FormField>
          {children}
        </>
      )}
    </CheckedForm>
  );
}
