import type { ReactNode } from 'react';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import type { FailureReason } from './source';
import type { Loaded } from './useLoad';
import { FAILURE_TEXTS } from './wording';

interface LoadedContentProps<Value> {
  state: Loaded<Value>;
  onRetry: () => void;
  children: (value: Value) => ReactNode;
}

/** Shows the content, or says in words why it is not there yet. */
export function LoadedContent<Value>({ state, onRetry, children }: LoadedContentProps<Value>) {
  if (state.status === 'ready') return children(state.value);
  if (state.status === 'failed') return <LoadFailure reason={state.reason} onRetry={onRetry} />;
  return (
    <p role="status" className={styles.intro}>
      Loading…
    </p>
  );
}

function LoadFailure({ reason, onRetry }: { reason: FailureReason; onRetry: () => void }) {
  const { showLogin } = useAdmin();
  const isLoggedOut = reason === 'signed-out';
  return (
    <div role="alert">
      <p className={styles.intro}>{isLoggedOut ? 'You are logged out.' : FAILURE_TEXTS[reason]}</p>
      <button type="button" className={`button ${styles.action}`} onClick={isLoggedOut ? showLogin : onRetry}>
        {isLoggedOut ? 'Log In Again' : 'Try Again'}
      </button>
    </div>
  );
}
