import type { GetCurrentUserResponse, Role } from '@/client';
import { isNotAuthenticated } from './errors';

export type Session =
  | { status: 'loading' }
  | { status: 'anonymous' }
  /** The session couldn't be checked (network or server failure). */
  | { status: 'unavailable'; error: unknown }
  | { status: 'signed-in'; user: GetCurrentUserResponse };

/**
 * Who is signed in, from the current-user request. "Not authenticated" wins over cached data:
 * that is how a session that expired mid-use shows up.
 */
export function resolveSession(
  user: GetCurrentUserResponse | undefined,
  error: unknown,
): Session {
  if (isNotAuthenticated(error)) return { status: 'anonymous' };
  if (user) return { status: 'signed-in', user };
  if (error) return { status: 'unavailable', error };
  return { status: 'loading' };
}

/** Where each role starts, and where it is sent from a page that isn't its own. */
export function homePath(role: Role): string {
  return role === 'Admin' ? '/admin/students' : '/timetable';
}
