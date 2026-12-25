import type { AdminSource } from './source';

/** Null when no database is connected. */
export async function loadSource(): Promise<AdminSource | null> {
  // The build removes this block, and the sample data with it.
  if (import.meta.env.DEV) {
    const { createSampleSource } = await import('./sample/sampleSource');
    return createSampleSource(new URLSearchParams(location.search).get('sample'));
  }
  return null;
}
