import { zRejectionResponse } from '@/client/zod.gen';

/** One catalog for every API rejection code. The API only sends codes and payloads. */
const REJECTION_MESSAGES: Record<string, string> = {
  StudentNotFound: "We couldn't find that student record.",
  NoCoursesRequested: 'Add at least one course to your timetable first.',
  CourseNotFound: 'Some of those courses no longer exist.',
  SectionNotFound: 'One of those sections no longer exists.',
  DuplicateCourse: 'A course was picked twice. Remove one and try again.',
  NotEnrolled: "There's no current enrollment in that course anymore.",
  InvalidSemester: 'A student can only move forward, up to the last semester.',
  Forbidden: "Your account can't do that.",
  InvalidCredentials: "That email and password don't match.",
  NotAuthenticated: 'Your session ended. Sign in again.',
  TooManyAttempts: 'Too many attempts. Wait a minute and try again.',
};

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

/** The API's deliberate answer (a typed rejection), or undefined for anything else. */
export function parseRejection(error: unknown) {
  const rejection = zRejectionResponse.safeParse(error);
  return rejection.success ? rejection.data : undefined;
}

/** True when the API refused a request because there is no valid session. */
export function isNotAuthenticated(error: unknown): boolean {
  return parseRejection(error)?.code === 'NotAuthenticated';
}

/** True when the screen's idea of who is signed in no longer matches the API's. */
export function isSessionOutdated(error: unknown): boolean {
  const code = parseRejection(error)?.code;
  return code === 'NotAuthenticated' || code === 'Forbidden';
}

/**
 * User-facing copy for a failed request, shared by every screen.
 * Context ("Couldn't load your courses") belongs to the caller's title.
 */
export function describeError(error: unknown): string {
  const rejection = parseRejection(error);
  return (rejection && REJECTION_MESSAGES[rejection.code]) || FALLBACK_MESSAGE;
}
