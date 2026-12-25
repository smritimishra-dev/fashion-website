import { useSearchParams } from 'react-router';

// Temporary: only for choosing the symbol of the shop.
export const LOGO_OPTIONS = ['1', '2', '3'] as const;
export type LogoOption = (typeof LOGO_OPTIONS)[number];

const STORAGE_KEY = 'logo-preview';

function toLogo(value: string | null): LogoOption | undefined {
  return LOGO_OPTIONS.find((option) => option === value);
}

function getSavedLogo(): LogoOption | undefined {
  try {
    return toLogo(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function saveLogo(logo: LogoOption): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, logo);
  } catch {
    // The browser blocks storage. The switch then works only through the address.
  }
}

/** The address decides, then the last choice in this tab. */
export function useLogo(): LogoOption {
  const [searchParams] = useSearchParams();
  return toLogo(searchParams.get('logo')) ?? getSavedLogo() ?? '1';
}
