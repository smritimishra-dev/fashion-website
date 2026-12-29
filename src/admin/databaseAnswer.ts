import { type FailureReason, SourceError } from './source';

/** The parts of an answer that say what went wrong. */
interface Answer {
  readonly error: { readonly code?: string | undefined } | null;
  readonly status?: number | undefined;
}

export function getReason({ error, status }: Answer): FailureReason {
  // Without a valid login the database answers 401, and 403 when the user has no right.
  if (status === 401) return 'signed-out';
  if (error?.code === 'invalid_credentials') return 'wrong-login';
  if (error?.code === '42501' || status === 403) return 'not-allowed';
  if (error?.code === '23505') return 'id-taken';
  // The only foreign key that a user can break is size_fits_department.
  if (error?.code === '23503') return 'wrong-sizes';
  return 'unavailable';
}

/** Turns a refusal of the database into an error that the pages can put into words. */
export function check(answer: Answer): void {
  if (answer.error) throw new SourceError(getReason(answer));
}
