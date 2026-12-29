import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from './Link';
import styles from './Toast.module.css';

const VISIBLE_MS = 4000;
/** Longer when there is something to press. */
const VISIBLE_WITH_ACTION_MS = 10_000;

interface ToastContent {
  text: string;
  link?: { to: string; label: string };
  action?: { label: string; run: () => void };
}

type ShowToast = (content: ToastContent) => void;

const ToastContext = createContext<ShowToast | null>(null);

/** Shows a short message at the bottom of the page. */
export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast needs a ToastProvider around it');
  return showToast;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastContent | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  /** The pointer or the keyboard is on it, so it does not go away. */
  const [isInUse, setIsInUse] = useState(false);
  // A new object every time, so the same message twice also starts a new timer.
  const showToast = useCallback((content: ToastContent) => {
    setIsLeaving(false);
    setToast({ ...content });
  }, []);

  useEffect(() => {
    if (!toast || (toast.action && isInUse)) return;
    const timer = setTimeout(() => setIsLeaving(true), toast.action ? VISIBLE_WITH_ACTION_MS : VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, isInUse]);

  function close() {
    setToast(null);
    setIsInUse(false);
  }

  return (
    <ToastContext value={showToast}>
      {children}
      {/* Always on the page: screen readers only announce changes inside an existing region. */}
      <div role="status" className={styles.region}>
        {toast && (
          <p
            className={styles.toast}
            data-leaving={isLeaving}
            onAnimationEnd={() => isLeaving && close()}
            onPointerEnter={() => setIsInUse(true)}
            onPointerLeave={() => setIsInUse(false)}
            onFocus={() => setIsInUse(true)}
            onBlur={() => setIsInUse(false)}
          >
            {toast.text}
            {toast.link && (
              <Link to={toast.link.to} onClick={close}>
                {toast.link.label}
              </Link>
            )}
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.run();
                  close();
                }}
              >
                {toast.action.label}
              </button>
            )}
          </p>
        )}
      </div>
    </ToastContext>
  );
}

export const NOT_SAVED: ToastContent = { text: 'Your browser could not save this change.' };
