import type { EnrollmentFailure } from '../lib/enrollmentFailure';

export type TimetableAction = 'enroll' | 'move' | 'drop';

/** How the screen tells the student the outcome. The UI decides how (toasts); the hooks decide when. */
export type TimetableNotifier = {
  succeeded: (action: TimetableAction, courseCode: string) => void;
  failed: (action: TimetableAction, failure: EnrollmentFailure) => void;
};
