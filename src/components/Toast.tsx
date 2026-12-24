import { type ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router';
import styles from './Toast.module.css';

const VISIBLE_MS = 4000;

interface ToastContent {
  text: string;
  link?: { to: string; label: string };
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
  // A new object every time, so the same message twice also starts a new timer.
  const showToast = useCallback((content: ToastContent) => setToast({ ...content }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={showToast}>
      {children}
      {/* Always on the page: screen readers only announce changes inside an existing region. */}
      <div role="status" className={styles.region}>
        {toast && (
          <p className={styles.toast}>
            {toast.text}
            {toast.link && (
              <Link to={toast.link.to} onClick={() => setToast(null)}>
                {toast.link.label}
              </Link>
            )}
          </p>
        )}
      </div>
    </ToastContext>
  );
}

export const NOT_SAVED: ToastContent = { text: 'Your browser could not save this change.' };
