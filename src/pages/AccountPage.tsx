import { flushSync } from 'react-dom';
import { CheckedForm } from '../components/CheckedForm';
import { DetailList } from '../components/DetailList';
import styles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { NOT_SAVED, useToast } from '../components/Toast';
import { YourAppointments } from '../components/YourAppointments';
import { appointmentDesk } from '../data/appointmentDesk';
import {
  PROFILE_FIELDS,
  type Profile,
  checkProfile,
  currentProfile,
  isSameProfile,
  profiles,
  putProfile,
} from '../forms/profile';
import { usePageTitle } from '../hooks/usePageTitle';
import { useSavedValue } from '../store/useSavedValue';
import { focusMain } from '../utils/focusMain';

export function AccountPage() {
  usePageTitle('Account');
  const profile = useSavedValue(currentProfile);
  const savedProfiles = useSavedValue(profiles);
  const showToast = useToast();

  /** Opens a profile, or logs out with null. The page changes, so the focus starts at the top. */
  function open(newProfile: Profile | null, message: string): boolean {
    let isSaved = false;
    flushSync(() => {
      isSaved = currentProfile.save(newProfile);
      showToast(isSaved ? { text: message } : NOT_SAVED);
    });
    if (isSaved) focusMain();
    return isSaved;
  }

  function save(newProfile: Profile): boolean {
    const isKnown = savedProfiles.some((other) => isSameProfile(other, newProfile));
    return (
      profiles.save(putProfile(savedProfiles, newProfile)) &&
      open(newProfile, isKnown ? 'Profile updated in this browser.' : 'Profile saved in this browser.')
    );
  }

  return (
    <section className="section">
      <PageIntro
        title="Your Account"
        text={appointmentDesk ? 'Your appointments and a demo profile, in this browser' : 'A demo profile for this browser'}
      />
      <div className={`${styles.panel} ${styles.narrow}`}>
        {/* They belong to the browser, so they are here with and without a profile. */}
        {appointmentDesk && <YourAppointments desk={appointmentDesk} />}
        {profile ? (
          <ProfileDetails
            profile={profile}
            onLogOut={() => open(null, 'You are logged out. The profile is still saved in this browser.')}
          />
        ) : (
          <ProfileForm savedProfiles={savedProfiles} onOpen={(saved) => open(saved, 'Profile opened.')} onSave={save} />
        )}
      </div>
    </section>
  );
}

function ProfileDetails({ profile, onLogOut }: { profile: Profile; onLogOut: () => void }) {
  return (
    <>
      <h2>Welcome, {profile.name}</h2>
      <DetailList
        details={[
          { label: 'Email', value: profile.email },
          { label: 'Phone', value: profile.phone },
        ]}
      />
      <div className={styles.links}>
        <Link to="/wishlist">Your Wishlist</Link>
        <Link to="/bag">Shopping Bag</Link>
        {/* Otherwise the list of appointments above has this link. */}
        {!appointmentDesk && <Link to="/book">Book an Appointment</Link>}
      </div>
      <button type="button" className={`button ${styles.submit}`} onClick={onLogOut}>
        Log Out
      </button>
    </>
  );
}

interface ProfileFormProps {
  savedProfiles: readonly Profile[];
  onOpen: (profile: Profile) => void;
  onSave: (profile: Profile) => boolean;
}

function ProfileForm({ savedProfiles, onOpen, onSave }: ProfileFormProps) {
  return (
    <>
      <h2>Create a Profile</h2>
      <p className={styles.note}>
        This is a demo store without a password. Your profile is saved only in this browser and stays here after you log
        out.
      </p>
      {savedProfiles.length > 0 && (
        <div className={styles.links}>
          {savedProfiles.map((profile) => (
            <button key={profile.email.toLowerCase()} type="button" onClick={() => onOpen(profile)}>
              Continue as {profile.name} ({profile.email})
            </button>
          ))}
        </div>
      )}
      <CheckedForm fields={PROFILE_FIELDS} check={checkProfile} onSave={onSave} submitLabel="Save Profile">
        {(errors) => (
          <>
            <FormField name="name" label="Full name" error={errors.name}>
              {(control) => <input {...control} type="text" autoComplete="name" />}
            </FormField>
            <FormField name="email" label="Email" error={errors.email}>
              {(control) => <input {...control} type="email" autoComplete="email" />}
            </FormField>
            <FormField name="phone" label="Phone" error={errors.phone}>
              {(control) => <input {...control} type="tel" autoComplete="tel" />}
            </FormField>
          </>
        )}
      </CheckedForm>
    </>
  );
}
