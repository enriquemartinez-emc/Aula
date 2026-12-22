import { toast } from 'sonner';
import type { EnrollmentNotifier } from '../hooks/useConfirmEnrollment';
import { EnrollmentFailureDetails } from './EnrollmentFailureDetails';

/** Tells the student how confirming went, as toasts: no room is taken from the timetable. */
export const enrollmentToasts: EnrollmentNotifier = {
  confirmed: (courseCodes) =>
    toast.success('Enrollment confirmed', {
      description: `You're enrolled in ${courseCodes.join(', ')}.`,
    }),
  failed: (failure) =>
    toast.error("Couldn't confirm your enrollment", {
      description: <EnrollmentFailureDetails failure={failure} />,
    }),
};
