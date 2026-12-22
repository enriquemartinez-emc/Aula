import { toast } from 'sonner';
import type {
  TimetableAction,
  TimetableNotifier,
} from '../hooks/useTimetableNotifier';
import { EnrollmentFailureDetails } from './EnrollmentFailureDetails';

const SUCCESS: Record<TimetableAction, (code: string) => string> = {
  enroll: (code) => `Enrolled in ${code}`,
  move: (code) => `Moved ${code} to the new section`,
  drop: (code) => `Dropped ${code}`,
};

const FAILURE: Record<TimetableAction, string> = {
  enroll: "Couldn't enroll you",
  move: "Couldn't change section",
  drop: "Couldn't drop the course",
};

/** Outcomes as toasts: no room is taken from the timetable. */
export const timetableToasts: TimetableNotifier = {
  succeeded: (action, courseCode) => toast.success(SUCCESS[action](courseCode)),
  failed: (action, failure) =>
    toast.error(FAILURE[action], {
      description: <EnrollmentFailureDetails failure={failure} />,
    }),
};
