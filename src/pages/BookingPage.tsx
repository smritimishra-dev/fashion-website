import { type ReactNode, useRef, useState } from 'react';
import { CheckedForm } from '../components/CheckedForm';
import { DateAndTimeFields } from '../components/DateAndTimeFields';
import { DetailList } from '../components/DetailList';
import styles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { SavedNotice } from '../components/SavedNotice';
import { appointmentDesk } from '../data/appointmentDesk';
import type { AppointmentDesk, RequestAnswer } from '../data/appointments';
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
  getServiceLabel,
} from '../forms/booking';
import { createSender } from '../forms/ownAppointments';
import { currentProfile } from '../forms/profile';
import { usePageTitle } from '../hooks/usePageTitle';
import { useTakenTimes } from '../hooks/useTakenTimes';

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
  /** The secret of the request is saved, so the visitor can follow it on the account page. */
  const [isKept, setIsKept] = useState(false);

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
                    text: isKept
                      ? 'This is not a booking yet. Look at your appointments to see when the shop confirms it.'
                      : 'This is not a booking yet. Your browser does not allow storage, so you cannot follow the request here. The shop has to call or write to you.',
                    link: isKept ? { to: '/account', label: 'See Your Appointments' } : undefined,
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
            <SendingForm
              desk={appointmentDesk}
              onSent={(values, isListed) => {
                setIsKept(isListed);
                setFinished(values);
              }}
            />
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

interface SendingFormProps {
  desk: AppointmentDesk;
  onSent: (values: BookingValues, isKept: boolean) => void;
}

function SendingForm({ desk, onSent }: SendingFormProps) {
  // One for as long as the form is open: it remembers a request whose answer got lost.
  const [sendRequest] = useState(() => createSender(desk));
  const [taken, loadTaken] = useTakenTimes(desk);
  const [isSending, setIsSending] = useState(false);
  // The state above arrives too late for two clicks at the same moment.
  const isRunning = useRef(false);
  const [failure, setFailure] = useState('');
  const trapRef = useRef<HTMLInputElement>(null);

  async function send(values: BookingValues): Promise<void> {
    if (isRunning.current) return;
    if (trapRef.current?.value) {
      setFailure(TRAP_FAILURE);
      return;
    }
    isRunning.current = true;
    setIsSending(true);
    setFailure('');
    const { answer, isKept } = await sendRequest(values);
    if (answer === 'sent') {
      onSent(values, isKept);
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
  const profile = currentProfile.get();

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
          <DateAndTimeFields errors={errors} taken={taken} />
          <FormField name="notes" label="Notes (optional)" error={errors.notes}>
            {(control) => <textarea {...control} rows={4} />}
          </FormField>
          {children}
        </>
      )}
    </CheckedForm>
  );
}
