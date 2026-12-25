import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { LOGO_OPTIONS, saveLogo, useLogo } from '../hooks/useLogo';
import styles from './LogoSwitch.module.css';

/** Temporary: shows the three symbols in the real header. */
export function LogoSwitch() {
  const current = useLogo();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => saveLogo(current), [current]);

  return (
    <div role="group" className={styles.switch} aria-label="Symbol preview">
      <span>Symbol</span>
      {LOGO_OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === current}
          onClick={() => {
            const params = new URLSearchParams(searchParams);
            params.set('logo', option);
            setSearchParams(params, { replace: true, preventScrollReset: true });
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
