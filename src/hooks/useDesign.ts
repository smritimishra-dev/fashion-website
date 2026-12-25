import { useSearchParams } from 'react-router';

// Temporary: only for choosing between the design directions.
export const DESIGNS = [
  { value: 'now', label: 'Today' },
  { value: 'a', label: 'Direction A' },
  { value: 'b', label: 'Direction B' },
] as const;
export type Design = (typeof DESIGNS)[number]['value'];

const STORAGE_KEY = 'design-preview';

function toDesign(value: string | null): Design | undefined {
  return DESIGNS.find((design) => design.value === value)?.value;
}

function getSavedDesign(): Design | undefined {
  try {
    return toDesign(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return undefined;
  }
}

export function saveDesign(design: Design): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, design);
  } catch {
    // The browser blocks storage. The switch then works only through the address.
  }
}

/** The address decides, then the last choice in this tab. */
export function useDesign(): Design {
  const [searchParams] = useSearchParams();
  return toDesign(searchParams.get('design')) ?? getSavedDesign() ?? 'now';
}
