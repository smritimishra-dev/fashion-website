import { useEffect } from 'react';

const STORE_NAME = 'House of Rekha';

export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} | ${STORE_NAME}` : STORE_NAME;
  }, [title]);
}
