import type { GetCurrentStudentResponse } from '@/client';
import { isNotAuthenticated } from './errors';

export type Session =
  | { status: 'loading' }
  | { status: 'anonymous' }
  /** The session couldn't be checked (network or server failure). */
  | { status: 'unavailable'; error: unknown }
  | { status: 'signed-in'; student: GetCurrentStudentResponse };

/**
 * Who is signed in, from the current-student request. "Not authenticated" wins over cached data:
 * that is how a session that expired mid-use shows up.
 */
export function resolveSession(
  student: GetCurrentStudentResponse | undefined,
  error: unknown,
): Session {
  if (isNotAuthenticated(error)) return { status: 'anonymous' };
  if (student) return { status: 'signed-in', student };
  if (error) return { status: 'unavailable', error };
  return { status: 'loading' };
}
