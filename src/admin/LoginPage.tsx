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

  function logIn(values: FormValues<LoginField>): boolean {
    void submit(async () => onSignedIn(await source.signIn(values.email, values.password)));
    return true;
  }

  return (
    <div className={styles.narrow}>
      <h1>Log in</h1>
      <p className={styles.intro}>{source.sample?.loginHint ?? 'Only for the people who run the shop.'}</p>
      <CheckedForm
        fields={LOGIN_FIELDS}
        check={checkLogin}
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
