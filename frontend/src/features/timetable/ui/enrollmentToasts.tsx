import { toast } from 'sonner';
import type { EnrollmentNotifier } from '../hooks/useEnrollment';
import { EnrollmentFailureDetails } from './EnrollmentFailureDetails';

/** Tells the student how enrolling went, as toasts: no room is taken from the timetable. */
export const enrollmentToasts: EnrollmentNotifier = {
  enrolled: (courseCodes) =>
    toast.success(`Enrolled in ${courseCodes.join(', ')}`),
  failed: (failure) =>
    toast.error("Couldn't enroll you", {
      description: <EnrollmentFailureDetails failure={failure} />,
    }),
};
