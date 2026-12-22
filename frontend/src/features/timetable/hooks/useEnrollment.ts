import { useMutation } from '@tanstack/react-query';
import type { EligibleCourseSummary } from '@/client';
import { confirmEnrollmentMutation } from '@/client/@tanstack/react-query.gen';
import { sectionAvailability } from '../lib/availability';
import type { Booked } from '../lib/conflicts';
import { describeEnrollmentFailure } from '../lib/enrollmentFailure';
import { useRefreshTimetable } from './useRefreshTimetable';
import type { TimetableNotifier } from './useTimetableNotifier';

/** Enrolls the student in one section of one course. */
export function useEnrollment(
  courses: readonly EligibleCourseSummary[],
  enrolled: readonly Booked[],
  notifier: TimetableNotifier,
) {
  const refresh = useRefreshTimetable();

  const mutation = useMutation({
    ...confirmEnrollmentMutation(),
    onSuccess: (data) =>
      notifier.succeeded(
        'enroll',
        data.enrolled.map((course) => course.code).join(', '),
      ),
    onError: (error) =>
      notifier.failed(
        'enroll',
        describeEnrollmentFailure(
          error,
          (courseId) =>
            [...courses, ...enrolled].find(
              (c) => ('id' in c ? c.id : c.courseId) === courseId,
            )?.code,
        ),
      ),
    // Returned so the mutation stays pending until the refetch lands, which also ignores double drops.
    onSettled: refresh,
  });

  function enroll(courseId: number, sectionId: number) {
    if (mutation.isPending) return;

    const course = courses.find((c) => c.id === courseId);
    const section = course?.sections.find((s) => s.id === sectionId);
    if (!course || !section) return;

    // The calendar only offers droppable sections; this keeps the rule true for any caller.
    if (sectionAvailability(course, section, enrolled).kind !== 'available') {
      return;
    }

    mutation.mutate({ body: { selections: [{ courseId, sectionId }] } });
  }

  return { enroll };
}
