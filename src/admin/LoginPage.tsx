import { useRef } from 'react';
import { CheckedForm } from '../components/CheckedForm';
import { FormField } from '../components/FormField';
import type { FormValues } from '../forms/checks';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { LOGIN_FIELDS, type LoginField, checkLogin } from './forms';
import type { Session } from './source';
import { useSubmit } from './useSubmit';

export function LoginPage({ onSignedIn }: { onSignedIn: (session: Session) => void }) {
  usePageTitle('Admin login');
  const { source } = useAdmin();
  const { submit, isSaving, failure } = useSubmit();

  const passwordRef = useRef<HTMLInputElement>(null);

  // The form removes spaces around every value, but in a password they count.
  function getTypedPassword(): string {
    return passwordRef.current?.value ?? '';
  }

  function logIn(values: FormValues<LoginField>): boolean {
    const password = getTypedPassword();
    void submit(async () => onSignedIn(await source.signIn(values.email, password)));
    return true;
  }

  return (
    <div className={styles.narrow}>
      <h1>Log in</h1>
      <p className={styles.intro}>{source.sample?.loginHint ?? 'Only for the people who run the shop.'}</p>
      <CheckedForm
        fields={LOGIN_FIELDS}
        check={(values) => checkLogin({ ...values, password: getTypedPassword() })}
        onSave={logIn}
        submitLabel={isSaving ? 'Logging In…' : 'Log In'}
      >
        {(errors) => (
          <>
            <FormField name="email" label="Email" error={errors.email}>
              {(control) => (
                <input {...control} type="email" autoComplete="username" defaultValue={source.sample?.email} />
              )}
            </FormField>
            <FormField name="password" label="Password" error={errors.password}>
              {(control) => (
                <input
                  {...control}
                  ref={passwordRef}
                  type="password"
                  autoComplete="current-password"
                  defaultValue={source.sample?.password}
                />
              )}
            </FormField>
            <p role="alert" className={styles.failure}>
              {failure}
            </p>
          </>
        )}
      </CheckedForm>
    </div>
  );
}
